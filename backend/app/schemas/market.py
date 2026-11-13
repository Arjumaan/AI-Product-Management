from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel

class MarketDataBase(BaseModel):
    competitor_name: str
    competitor_url: Optional[str] = None
    pricing_model: Optional[str] = None
    market_share_pct: float = 15.0
    strengths: Optional[str] = None
    weaknesses: Optional[str] = None
    features_supported: Optional[str] = None
    opportunity_gap: Optional[str] = None
    trend_tag: Optional[str] = None

class MarketDataCreate(MarketDataBase):
    product_id: str

class MarketDataResponse(MarketDataBase):
    id: str
    product_id: str
    created_at: datetime

    class Config:
        from_attributes = True

class SWOTAnalysisResponse(BaseModel):
    strengths: List[str]
    weaknesses: List[str]
    opportunities: List[str]
    threats: List[str]
    ai_strategic_recommendation: str
