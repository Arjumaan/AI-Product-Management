import uuid
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def _get_token(role: str) -> str:
    res = client.post(f"/api/auth/login-as/{role}")
    assert res.status_code == 200
    return res.json()["access_token"]


def test_root_and_health():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"

    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["status"] == "healthy"


def test_auth_signup_verify_and_login():
    email = f"qa-{uuid.uuid4().hex[:8]}@aiproduct.io"
    signup_res = client.post("/api/auth/signup", json={
        "email": email,
        "password": "password123",
        "full_name": "QA Tester",
        "role": "developer"
    })
    assert signup_res.status_code == 201
    user_data = signup_res.json()["user"]
    assert user_data["is_verified"] is False

    # Login before verification should fail with 403 and provide verification token
    login_unverified = client.post("/api/auth/login", json={
        "email": email,
        "password": "password123"
    })
    assert login_unverified.status_code == 403
    detail = login_unverified.json()["detail"]
    token_str = detail.split("Verification token: ")[1].strip()

    # Verify email
    verify_res = client.post("/api/auth/verify-email", json={"token": token_str})
    assert verify_res.status_code == 200

    # Login after verification succeeds
    login_res = client.post("/api/auth/login", json={
        "email": email,
        "password": "password123"
    })
    assert login_res.status_code == 200
    assert "access_token" in login_res.json()


def test_rbac_enforcement():
    # Missing token must return 401
    unauth_res = client.get("/api/auth/me")
    assert unauth_res.status_code == 401

    # Invalid token must return 401
    bad_res = client.get("/api/auth/me", headers={"Authorization": "Bearer invalid.jwt.token"})
    assert bad_res.status_code == 401

    # Marketer cannot create or delete products (403)
    marketer_token = _get_token("marketer")
    create_denied = client.post(
        "/api/products",
        json={"name": "Unauthorized Product", "description": "Test", "stage": "Ideation"},
        headers={"Authorization": f"Bearer {marketer_token}"}
    )
    assert create_denied.status_code == 403

    # Product Manager can create and delete products
    pm_token = _get_token("product_manager")
    create_ok = client.post(
        "/api/products",
        json={"name": "RBAC Verified Product", "description": "Created by PM", "stage": "Ideation"},
        headers={"Authorization": f"Bearer {pm_token}"}
    )
    assert create_ok.status_code == 201
    created_id = create_ok.json()["id"]

    # Developer cannot delete products (403)
    dev_token = _get_token("developer")
    del_denied = client.delete(
        f"/api/products/{created_id}",
        headers={"Authorization": f"Bearer {dev_token}"}
    )
    assert del_denied.status_code == 403

    # PM can delete the temporary product
    del_ok = client.delete(
        f"/api/products/{created_id}",
        headers={"Authorization": f"Bearer {pm_token}"}
    )
    assert del_ok.status_code == 204


def test_list_products():
    response = client.get("/api/products")
    assert response.status_code == 200
    products = response.json()
    assert len(products) >= 3
    assert any("AI Pulse" in p["name"] for p in products)


def test_features_and_ai_prioritization():
    products_res = client.get("/api/products")
    p_id = products_res.json()[0]["id"]

    response = client.get(f"/api/features?product_id={p_id}")
    assert response.status_code == 200
    features = response.json()
    assert len(features) > 0
    assert "rice_score" in features[0]
    assert "wsjf_score" in features[0]
    assert "ai_priority_score" in features[0]

    pm_token = _get_token("product_manager")
    prio_res = client.post(
        "/api/features/prioritize",
        json={"product_id": p_id, "weight_rice": 0.5, "weight_feedback": 0.3, "weight_market": 0.2},
        headers={"Authorization": f"Bearer {pm_token}"}
    )
    assert prio_res.status_code == 200
    assert len(prio_res.json()) == len(features)


def test_customer_feedback_sentiment_and_summary():
    products_res = client.get("/api/products")
    p_id = products_res.json()[0]["id"]

    pos_payload = {
        "product_id": p_id,
        "channel": "Review",
        "customer_name": "Test Customer",
        "customer_email": "test@domain.com",
        "content": "The new release is amazing, intuitive, and extremely fast! We love it."
    }
    res_pos = client.post("/api/feedback", json=pos_payload)
    assert res_pos.status_code == 201
    assert res_pos.json()["sentiment_label"] == "Positive"
    assert res_pos.json()["sentiment_score"] > 0.2

    neg_payload = {
        "product_id": p_id,
        "channel": "Survey",
        "customer_name": "Unhappy User",
        "customer_email": "unhappy@domain.com",
        "content": "The dashboard is slow, buggy, and crashes during export."
    }
    res_neg = client.post("/api/feedback", json=neg_payload)
    assert res_neg.status_code == 201
    assert res_neg.json()["sentiment_label"] == "Negative"
    assert res_neg.json()["sentiment_score"] < -0.2

    summary_res = client.get(f"/api/feedback/summary?product_id={p_id}")
    assert summary_res.status_code == 200
    assert summary_res.json()["total_count"] >= 2


def test_market_intelligence_and_swot():
    products_res = client.get("/api/products")
    p_id = products_res.json()[0]["id"]

    comp_res = client.get(f"/api/market?product_id={p_id}")
    assert comp_res.status_code == 200

    swot_res = client.get(f"/api/market/swot?product_id={p_id}")
    assert swot_res.status_code == 200
    swot = swot_res.json()
    assert len(swot["strengths"]) > 0
    assert len(swot["opportunities"]) > 0
    assert swot["ai_strategic_recommendation"]


def test_predictive_sales_forecasting_and_reporting():
    products_res = client.get("/api/products")
    p_id = products_res.json()[0]["id"]

    response = client.get(f"/api/analytics/forecast?product_id={p_id}&months=6")
    assert response.status_code == 200
    forecast = response.json()
    assert len(forecast["forecast_points"]) == 6
    assert forecast["r2_score"] > 0.7
    assert forecast["forecast_points"][-1]["predicted_mrr"] > 0

    json_report = client.get(f"/api/analytics/report?product_id={p_id}&format=json")
    assert json_report.status_code == 200
    assert "executive_summary" in json_report.json()

    csv_report = client.get(f"/api/analytics/report?product_id={p_id}&format=csv")
    assert csv_report.status_code == 200
    assert "text/csv" in csv_report.headers["content-type"]
    assert "ML Forecast" in csv_report.text


def test_jira_and_trello_integrations():
    products_res = client.get("/api/products")
    p_id = products_res.json()[0]["id"]
    pm_token = _get_token("product_manager")
    headers = {"Authorization": f"Bearer {pm_token}"}

    # Trello test & sync
    trello_test = client.post(f"/api/integrations/test?product_id={p_id}&provider=TRELLO")
    assert trello_test.status_code == 200
    assert trello_test.json()["success"] is True

    trello_sync = client.post(f"/api/integrations/sync?product_id={p_id}&provider=TRELLO", headers=headers)
    assert trello_sync.status_code == 200
    assert trello_sync.json()["provider"] == "TRELLO"
    assert trello_sync.json()["items_synced"] > 0

    # Jira test & sync
    jira_test = client.post(f"/api/integrations/test?product_id={p_id}&provider=JIRA")
    assert jira_test.status_code == 200
    assert jira_test.json()["success"] is True

    jira_sync = client.post(f"/api/integrations/sync?product_id={p_id}&provider=JIRA", headers=headers)
    assert jira_sync.status_code == 200
    assert jira_sync.json()["provider"] == "JIRA"
    assert jira_sync.json()["items_synced"] > 0
