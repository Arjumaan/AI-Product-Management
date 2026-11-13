import uuid
from datetime import datetime, date
from sqlalchemy import Column, String, Float, Integer, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class SalesMetric(Base):
    __tablename__ = "sales_metrics"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    metric_date = Column(Date, default=date.today, nullable=False)
    mrr = Column(Float, default=0.0, nullable=False)
    arr = Column(Float, default=0.0, nullable=False)
    active_users = Column(Integer, default=0, nullable=False)
    new_customers = Column(Integer, default=0, nullable=False)
    churn_rate = Column(Float, default=0.0, nullable=False) # e.g. 2.4 for 2.4%
    nps_score = Column(Float, default=50.0, nullable=False) # -100 to +100
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    product = relationship("Product", back_populates="sales_metrics")
