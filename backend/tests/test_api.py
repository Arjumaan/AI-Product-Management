import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"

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
    assert "ai_priority_score" in features[0]

def test_customer_feedback_sentiment():
    # Submit a feedback item and check real-time NLP classification
    products_res = client.get("/api/products")
    p_id = products_res.json()[0]["id"]
    
    payload = {
        "product_id": p_id,
        "channel": "Review",
        "customer_name": "Test Customer",
        "customer_email": "test@domain.com",
        "content": "The new release is amazing, intuitive, and extremely fast! We love it."
    }
    response = client.post("/api/feedback", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["sentiment_label"] == "Positive"
    assert data["sentiment_score"] > 0.3

def test_predictive_sales_forecasting():
    products_res = client.get("/api/products")
    p_id = products_res.json()[0]["id"]
    
    response = client.get(f"/api/analytics/forecast?product_id={p_id}&months=6")
    assert response.status_code == 200
    forecast = response.json()
    assert len(forecast["forecast_points"]) == 6
    assert forecast["r2_score"] > 0.7
    assert forecast["forecast_points"][-1]["predicted_mrr"] > 0
