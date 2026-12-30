import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.feedback import Feedback
from app.models.product import Product
from app.schemas.feedback import FeedbackCreate, FeedbackResponse, FeedbackSentimentSummary
from app.services.nlp_engine import analyze_sentiment
from app.api.deps import get_current_user

router = APIRouter(prefix="/feedback", tags=["Customer Feedback & NLP Sentiment"])

@router.get("", response_model=List[FeedbackResponse])
def list_feedback(
    product_id: Optional[str] = None,
    channel: Optional[str] = None,
    sentiment_label: Optional[str] = None,
    aspect_category: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieves customer feedback items with optional filtering and resolved product names."""
    query = db.query(Feedback)
    if product_id:
        query = query.filter(Feedback.product_id == product_id)
    if channel:
        query = query.filter(Feedback.channel == channel)
    if sentiment_label:
        query = query.filter(Feedback.sentiment_label == sentiment_label)
    if aspect_category:
        query = query.filter(Feedback.aspect_category == aspect_category)
        
    items = query.order_by(Feedback.created_at.desc()).all()
    for item in items:
        item.product_name = item.product.name if item.product else None
    return items

@router.post("", response_model=FeedbackResponse, status_code=status.HTTP_201_CREATED)
def submit_feedback(data: FeedbackCreate, db: Session = Depends(get_db)):
    """
    Submits a customer feedback item and automatically executes advanced NLP sentiment analysis,
    polarity scoring (-1.0 to +1.0), and aspect-based classification.
    """
    score, label, aspect, phrases = analyze_sentiment(data.content)
    
    fb = Feedback(
        id=str(uuid.uuid4()),
        product_id=data.product_id,
        channel=data.channel,
        customer_name=data.customer_name,
        customer_email=data.customer_email,
        content=data.content,
        sentiment_score=score,
        sentiment_label=label,
        aspect_category=aspect,
        key_phrases=phrases
    )
    db.add(fb)
    db.commit()
    db.refresh(fb)
    fb.product_name = fb.product.name if fb.product else None
    return fb

@router.get("/summary", response_model=FeedbackSentimentSummary)
def get_feedback_summary(product_id: Optional[str] = None, db: Session = Depends(get_db)):
    """
    Returns aggregated customer sentiment metrics:
    Distribution (Positive, Neutral, Negative), Average Polarity, Aspect Breakdown, and Key Themes.
    """
    query = db.query(Feedback)
    if product_id:
        query = query.filter(Feedback.product_id == product_id)
    items = query.all()
    
    if not items:
        return FeedbackSentimentSummary(
            total_count=0,
            positive_count=0,
            neutral_count=0,
            negative_count=0,
            average_sentiment=0.0,
            average_polarity=0.0,
            aspect_breakdown={},
            sentiment_distribution={"Positive": 0, "Neutral": 0, "Negative": 0},
            top_pain_points=[],
            top_praises=[]
        )
        
    pos = [f for f in items if f.sentiment_label == "Positive"]
    neu = [f for f in items if f.sentiment_label == "Neutral"]
    neg = [f for f in items if f.sentiment_label == "Negative"]
    
    avg_score = round(sum(f.sentiment_score for f in items) / len(items), 2)
    
    aspect_counts = {}
    for f in items:
        aspect_counts[f.aspect_category] = aspect_counts.get(f.aspect_category, 0) + 1
        
    # Extract pain points from negative feedback
    pain_points = [f.content[:120] + "..." if len(f.content) > 120 else f.content for f in neg[:5]]
    praises = [f.content[:120] + "..." if len(f.content) > 120 else f.content for f in pos[:5]]
    
    return FeedbackSentimentSummary(
        total_count=len(items),
        positive_count=len(pos),
        neutral_count=len(neu),
        negative_count=len(neg),
        average_sentiment=avg_score,
        average_polarity=avg_score,
        aspect_breakdown=aspect_counts,
        sentiment_distribution={
            "Positive": len(pos),
            "Neutral": len(neu),
            "Negative": len(neg)
        },
        top_pain_points=pain_points,
        top_praises=praises
    )
