import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.integration import IntegrationConfig
from app.models.feature import Feature
from app.schemas.integration import (
    IntegrationConfigCreate, IntegrationConfigResponse, SyncResultResponse
)
from app.services.jira_client import JiraClient
from app.services.trello_client import TrelloClient
from app.api.deps import require_role

router = APIRouter(prefix="/integrations", tags=["Jira & Trello Integrations"])

@router.get("", response_model=List[IntegrationConfigResponse])
def get_integrations(product_id: Optional[str] = None, db: Session = Depends(get_db)):
    """Lists configured third-party connectors (Jira, Trello)."""
    query = db.query(IntegrationConfig)
    if product_id:
        query = query.filter(IntegrationConfig.product_id == product_id)
    return query.all()

@router.post("", response_model=IntegrationConfigResponse)
def save_integration_config(
    data: IntegrationConfigCreate,
    current_user = Depends(require_role(["product_manager", "developer"])),
    db: Session = Depends(get_db)
):
    """Saves or updates Jira or Trello integration credentials."""
    existing = db.query(IntegrationConfig).filter(
        IntegrationConfig.product_id == data.product_id,
        IntegrationConfig.provider == data.provider
    ).first()
    
    if existing:
        existing.base_url = data.base_url
        existing.api_key = data.api_key
        existing.api_token = data.api_token
        existing.user_email = data.user_email
        existing.target_project_key = data.target_project_key
        existing.target_board_id = data.target_board_id
        existing.sync_active = data.sync_active
        db.commit()
        db.refresh(existing)
        return existing
        
    cfg = IntegrationConfig(
        id=str(uuid.uuid4()),
        product_id=data.product_id,
        provider=data.provider,
        base_url=data.base_url,
        api_key=data.api_key,
        api_token=data.api_token,
        user_email=data.user_email,
        target_project_key=data.target_project_key,
        target_board_id=data.target_board_id,
        sync_active=data.sync_active,
        last_sync_status="Configured"
    )
    db.add(cfg)
    db.commit()
    db.refresh(cfg)
    return cfg

@router.post("/test/{provider}")
def test_connection(
    provider: str,
    product_id: str,
    db: Session = Depends(get_db)
):
    """Tests connection to Jira Cloud or Trello."""
    cfg = db.query(IntegrationConfig).filter(
        IntegrationConfig.product_id == product_id,
        IntegrationConfig.provider == provider.upper()
    ).first()
    
    if not cfg:
        raise HTTPException(status_code=404, detail=f"No configuration found for {provider}")
        
    if provider.upper() == "JIRA":
        result = JiraClient.test_connection(
            base_url=cfg.base_url or "",
            user_email=cfg.user_email or "",
            api_token=cfg.api_token or ""
        )
    elif provider.upper() == "TRELLO":
        result = TrelloClient.test_connection(
            api_key=cfg.api_key or "",
            api_token=cfg.api_token or ""
        )
    else:
        raise HTTPException(status_code=400, detail="Invalid provider. Must be JIRA or TRELLO.")
        
    cfg.last_sync_status = "Connected" if result.get("success") else "Connection Failed"
    db.commit()
    return result

@router.post("/sync/{provider}", response_model=SyncResultResponse)
def trigger_sync(
    provider: str,
    product_id: str,
    current_user = Depends(require_role(["product_manager", "developer"])),
    db: Session = Depends(get_db)
):
    """Synchronizes product backlog and roadmap features with Jira Epics or Trello Cards."""
    cfg = db.query(IntegrationConfig).filter(
        IntegrationConfig.product_id == product_id,
        IntegrationConfig.provider == provider.upper()
    ).first()
    
    if not cfg:
        raise HTTPException(status_code=404, detail=f"No integration configuration found for {provider}")
        
    features = db.query(Feature).filter(Feature.product_id == product_id).all()
    
    if provider.upper() == "JIRA":
        result = JiraClient.sync_issues(
            base_url=cfg.base_url or "https://demo.atlassian.net",
            user_email=cfg.user_email or "pm@aiproduct.io",
            api_token=cfg.api_token or "demo-token",
            project_key=cfg.target_project_key or "AIP",
            features=features
        )
    elif provider.upper() == "TRELLO":
        result = TrelloClient.sync_cards(
            board_id=cfg.target_board_id or "board-alpha",
            features=features
        )
    else:
        raise HTTPException(status_code=400, detail="Invalid provider")
        
    cfg.last_synced_at = datetime.utcnow()
    cfg.last_sync_status = f"Synced {result['items_synced']} items at {datetime.utcnow().strftime('%H:%M:%S')}"
    db.commit()
    
    return SyncResultResponse(
        provider=provider.upper(),
        success=result["success"],
        items_synced=result["items_synced"],
        details=result["details"],
        synced_items=result["synced_items"]
    )
