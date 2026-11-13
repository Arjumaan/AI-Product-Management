from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel

class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    stage: str = "Ideation"
    target_launch_date: Optional[datetime] = None

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    stage: Optional[str] = None
    target_launch_date: Optional[datetime] = None

class ProductResponse(ProductBase):
    id: str
    owner_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    feature_count: Optional[int] = 0
    feedback_count: Optional[int] = 0

    class Config:
        from_attributes = True
