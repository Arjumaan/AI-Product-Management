import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Feedback(Base):
    __tablename__ = "feedbacks"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    channel = Column(String(50), default="Review", nullable=False) # Survey, Review, Social, Helpdesk, Interview
    customer_name = Column(String(255), nullable=False)
    customer_email = Column(String(255), nullable=True)
    content = Column(Text, nullable=False)
    
    # NLP Sentiment & Categorization
    sentiment_score = Column(Float, default=0.0, nullable=False) # -1.0 to +1.0
    sentiment_label = Column(String(50), default="Neutral", nullable=False) # Positive, Neutral, Negative
    aspect_category = Column(String(50), default="Feature Request", nullable=False) # UI/UX, Performance, Pricing, Bug, Feature Request
    key_phrases = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    product = relationship("Product", back_populates="feedbacks")
