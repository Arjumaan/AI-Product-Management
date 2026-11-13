from typing import Optional, List
from datetime import datetime, date
from pydantic import BaseModel

class SalesMetricBase(BaseModel):
    metric_date: date
    mrr: float
    arr: float
    active_users: int
    new_customers: int
    churn_rate: float
    nps_score: float

class SalesMetricCreate(SalesMetricBase):
    product_id: str

class SalesMetricResponse(SalesMetricBase):
    id: str
    product_id: str
    created_at: datetime

    class Config:
        from_attributes = True

class ForecastPoint(BaseModel):
    month_label: str
    predicted_mrr: float
    lower_bound: float
    upper_bound: float
    predicted_active_users: int
    confidence_level: float = 0.95

class ForecastResponse(BaseModel):
    product_id: str
    model_used: str # Linear/Polynomial Time-Series Forecaster
    historical_growth_rate_pct: float
    r2_score: float
    forecast_points: List[ForecastPoint]
    churn_risk_warning: Optional[str] = None
    ai_growth_takeaway: str

class ExecutiveSummaryResponse(BaseModel):
    product_name: str
    current_arr: float
    current_mrr: float
    active_users: int
    net_promoter_score: float
    churn_rate: float
    growth_mom_pct: float
    top_risks: List[str]
    top_opportunities: List[str]
    quarterly_verdict: str
