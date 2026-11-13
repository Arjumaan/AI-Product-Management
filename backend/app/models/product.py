import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    stage = Column(String(50), default="Ideation", nullable=False) # Ideation, Discovery, Development, Testing, Launch, Maintenance
    target_launch_date = Column(DateTime, nullable=True)
    owner_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    features = relationship("Feature", back_populates="product", cascade="all, delete-orphan")
    feedbacks = relationship("Feedback", back_populates="product", cascade="all, delete-orphan")
    market_data = relationship("MarketData", back_populates="product", cascade="all, delete-orphan")
    sales_metrics = relationship("SalesMetric", back_populates="product", cascade="all, delete-orphan")
    integrations = relationship("IntegrationConfig", back_populates="product", cascade="all, delete-orphan")

class ProductMember(Base):
    __tablename__ = "product_members"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    role_in_product = Column(String(50), default="Contributor")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
