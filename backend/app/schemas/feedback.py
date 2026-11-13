from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel

class FeedbackBase(BaseModel):
    channel: str = "Review" # Survey, Review, Social, Helpdesk, Interview
    customer_name: str
    customer_email: Optional[str] = None
    content: str

class FeedbackCreate(FeedbackBase):
    product_id: str

class FeedbackResponse(FeedbackBase):
    id: str
    product_id: str
    sentiment_score: float
    sentiment_label: str
    aspect_category: str
    key_phrases: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class FeedbackSentimentSummary(BaseModel):
    total_count: int
    positive_count: int
    neutral_count: int
    negative_count: int
    average_sentiment: float
    aspect_breakdown: dict
    top_pain_points: List[str]
    top_praises: List[str]
