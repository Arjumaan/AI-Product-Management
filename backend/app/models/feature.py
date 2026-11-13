import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Feature(Base):
    __tablename__ = "features"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(50), default="Backlog", nullable=False) # Backlog, In_Analysis, Ready, In_Progress, Done
    horizon = Column(String(50), default="Now", nullable=False) # Now, Next, Later
    
    # RICE Framework Metrics
    reach = Column(Float, default=100.0, nullable=False)
    impact = Column(Float, default=1.0, nullable=False) # 0.25 (minimal), 0.5, 1.0 (medium), 2.0 (high), 3.0 (massive)
    confidence = Column(Float, default=0.8, nullable=False) # 0.5 (low), 0.8 (medium), 1.0 (high)
    effort = Column(Float, default=2.0, nullable=False) # >= 0.5
    rice_score = Column(Float, default=0.0, nullable=False)
    
    # WSJF Framework Metrics
    cost_of_delay = Column(Float, default=5.0, nullable=False)
    wsjf_score = Column(Float, default=0.0, nullable=False)
    
    # AI Blended Score & Rationale
    ai_priority_score = Column(Float, default=0.0, nullable=False)
    ai_recommendation_reason = Column(Text, nullable=True)
    
    # Integrations Link
    jira_issue_key = Column(String(50), nullable=True)
    trello_card_id = Column(String(50), nullable=True)
    
    assignee_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    target_date = Column(DateTime, nullable=True)
    dependencies = Column(String(255), nullable=True) # comma-separated feature IDs
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    product = relationship("Product", back_populates="features")
