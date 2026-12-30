from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel

class IntegrationConfigBase(BaseModel):
    provider: str # JIRA, TRELLO
    base_url: Optional[str] = None
    api_key: Optional[str] = None
    api_token: Optional[str] = None
    client_id: Optional[str] = None
    client_secret: Optional[str] = None
    user_email: Optional[str] = None
    target_project_key: Optional[str] = None
    target_board_id: Optional[str] = None
    sync_active: bool = True

class IntegrationConfigCreate(IntegrationConfigBase):
    product_id: str

class IntegrationConfigResponse(IntegrationConfigBase):
    id: str
    product_id: str
    last_sync_status: str
    last_synced_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True

class SyncResultResponse(BaseModel):
    provider: str
    success: bool
    items_synced: int
    details: str
    synced_items: List[dict]
