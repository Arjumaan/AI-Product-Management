import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class IntegrationConfig(Base):
    __tablename__ = "integration_configs"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    provider = Column(String(50), nullable=False) # JIRA, TRELLO
    base_url = Column(String(255), nullable=True) # e.g. https://company.atlassian.net
    api_key = Column(String(255), nullable=True) # Trello API key
    api_token = Column(String(255), nullable=True) # Jira / Trello Token
    client_id = Column(String(255), nullable=True) # Trello Client ID / OAuth 2.0 app ID
    client_secret = Column(String(255), nullable=True) # Trello Client Secret
    user_email = Column(String(255), nullable=True) # Jira account email
    target_project_key = Column(String(100), nullable=True) # e.g. "AI-PM"
    target_board_id = Column(String(100), nullable=True) # Trello board id
    sync_active = Column(Boolean, default=True, nullable=False)
    last_sync_status = Column(String(100), default="Idle")
    last_synced_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    product = relationship("Product", back_populates="integrations")
