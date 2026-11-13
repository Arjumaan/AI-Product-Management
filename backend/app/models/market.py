import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class MarketData(Base):
    __tablename__ = "market_data"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    competitor_name = Column(String(255), nullable=False)
    competitor_url = Column(String(255), nullable=True)
    pricing_model = Column(String(100), nullable=True) # Freemium, $49/mo, Enterprise
    market_share_pct = Column(Float, default=15.0, nullable=False)
    strengths = Column(Text, nullable=True)
    weaknesses = Column(Text, nullable=True)
    features_supported = Column(Text, nullable=True) # JSON array as string
    opportunity_gap = Column(Text, nullable=True)
    trend_tag = Column(String(100), nullable=True) # e.g. "Generative AI", "Real-Time Collaboration"
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    product = relationship("Product", back_populates="market_data")
