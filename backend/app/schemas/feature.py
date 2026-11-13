from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel

class FeatureBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: str = "Backlog" # Backlog, In_Analysis, Ready, In_Progress, Done
    horizon: str = "Now" # Now, Next, Later
    reach: float = 100.0
    impact: float = 1.0 # 0.25 to 3.0
    confidence: float = 0.8 # 0.5 to 1.0
    effort: float = 2.0 # >= 0.5
    cost_of_delay: float = 5.0
    jira_issue_key: Optional[str] = None
    trello_card_id: Optional[str] = None
    assignee_id: Optional[str] = None
    target_date: Optional[datetime] = None
    dependencies: Optional[str] = None

class FeatureCreate(FeatureBase):
    product_id: str

class FeatureUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    horizon: Optional[str] = None
    reach: Optional[float] = None
    impact: Optional[float] = None
    confidence: Optional[float] = None
    effort: Optional[float] = None
    cost_of_delay: Optional[float] = None
    jira_issue_key: Optional[str] = None
    trello_card_id: Optional[str] = None
    assignee_id: Optional[str] = None
    target_date: Optional[datetime] = None
    dependencies: Optional[str] = None

class FeatureResponse(FeatureBase):
    id: str
    product_id: str
    rice_score: float
    wsjf_score: float
    ai_priority_score: float
    ai_recommendation_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class FeaturePrioritizeRequest(BaseModel):
    product_id: str
    weight_rice: float = 0.5
    weight_feedback: float = 0.3
    weight_market: float = 0.2
