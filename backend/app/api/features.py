import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.feature import Feature
from app.models.feedback import Feedback
from app.models.user import User
from app.schemas.feature import (
    FeatureCreate, FeatureUpdate, FeatureResponse, FeaturePrioritizeRequest
)
from app.services.prioritizer import compute_rice, compute_wsjf, calculate_blended_ai_priority
from app.api.deps import get_current_user, require_role

router = APIRouter(prefix="/features", tags=["Feature Prioritization & Roadmap"])

@router.get("", response_model=List[FeatureResponse])
def list_features(product_id: Optional[str] = None, db: Session = Depends(get_db)):
    """Lists backlog and roadmap features, optionally filtered by product_id."""
    query = db.query(Feature)
    if product_id:
        query = query.filter(Feature.product_id == product_id)
    return query.order_by(Feature.ai_priority_score.desc()).all()

@router.post("", response_model=FeatureResponse, status_code=status.HTTP_201_CREATED)
def create_feature(
    data: FeatureCreate,
    current_user: User = Depends(require_role(["product_manager", "developer"])),
    db: Session = Depends(get_db)
):
    """Creates a new feature proposal and computes initial RICE/WSJF/AI scores."""
    rice = compute_rice(data.reach, data.impact, data.confidence, data.effort)
    wsjf = compute_wsjf(data.cost_of_delay, data.effort)
    
    feat = Feature(
        id=str(uuid.uuid4()),
        product_id=data.product_id,
        title=data.title,
        description=data.description,
        status=data.status,
        horizon=data.horizon,
        reach=data.reach,
        impact=data.impact,
        confidence=data.confidence,
        effort=data.effort,
        cost_of_delay=data.cost_of_delay,
        rice_score=rice,
        wsjf_score=wsjf,
        jira_issue_key=data.jira_issue_key,
        trello_card_id=data.trello_card_id,
        assignee_id=data.assignee_id or current_user.id,
        target_date=data.target_date,
        dependencies=data.dependencies
    )
    
    # Compute initial AI blended priority
    ai_eval = calculate_blended_ai_priority(feat)
    feat.ai_priority_score = ai_eval["ai_priority_score"]
    feat.ai_recommendation_reason = ai_eval["ai_recommendation_reason"]
    
    db.add(feat)
    db.commit()
    db.refresh(feat)
    return feat

@router.put("/{feature_id}", response_model=FeatureResponse)
def update_feature(
    feature_id: str,
    data: FeatureUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Updates feature specifications, RICE criteria, status (Kanban movement), or horizon."""
    feat = db.query(Feature).filter(Feature.id == feature_id).first()
    if not feat:
        raise HTTPException(status_code=404, detail="Feature not found")
        
    for field, val in data.model_dump(exclude_unset=True).items():
        setattr(feat, field, val)
        
    # Recalculate RICE and WSJF
    feat.rice_score = compute_rice(feat.reach, feat.impact, feat.confidence, feat.effort)
    feat.wsjf_score = compute_wsjf(feat.cost_of_delay, feat.effort)
    
    ai_eval = calculate_blended_ai_priority(feat)
    feat.ai_priority_score = ai_eval["ai_priority_score"]
    feat.ai_recommendation_reason = ai_eval["ai_recommendation_reason"]
    
    db.commit()
    db.refresh(feat)
    return feat

@router.post("/prioritize", response_model=List[FeatureResponse])
def run_ai_prioritization(
    data: FeaturePrioritizeRequest,
    current_user: User = Depends(require_role(["product_manager", "executive"])),
    db: Session = Depends(get_db)
):
    """
    Executes AI prioritization optimization algorithm:
    Blends RICE score with live customer sentiment weight and market urgency factor.
    """
    features = db.query(Feature).filter(Feature.product_id == data.product_id).all()
    if not features:
        raise HTTPException(status_code=404, detail="No features found for this product")
        
    # Get average sentiment of product feedback
    feedbacks = db.query(Feedback).filter(Feedback.product_id == data.product_id).all()
    avg_sentiment = (
        sum(f.sentiment_score for f in feedbacks) / len(feedbacks)
        if feedbacks else 0.5
    )
    
    for feat in features:
        ai_eval = calculate_blended_ai_priority(
            feat,
            avg_customer_sentiment=avg_sentiment,
            market_urgency_factor=0.75,
            weight_rice=data.weight_rice,
            weight_feedback=data.weight_feedback,
            weight_market=data.weight_market
        )
        feat.ai_priority_score = ai_eval["ai_priority_score"]
        feat.ai_recommendation_reason = ai_eval["ai_recommendation_reason"]
        
    db.commit()
    return db.query(Feature).filter(Feature.product_id == data.product_id).order_by(Feature.ai_priority_score.desc()).all()

@router.delete("/{feature_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_feature(
    feature_id: str,
    current_user: User = Depends(require_role(["product_manager"])),
    db: Session = Depends(get_db)
):
    """Deletes feature from backlog (Product Manager only)."""
    feat = db.query(Feature).filter(Feature.id == feature_id).first()
    if not feat:
        raise HTTPException(status_code=404, detail="Feature not found")
    db.delete(feat)
    db.commit()
    return None
