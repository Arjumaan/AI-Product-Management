import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.product import Product
from app.models.feature import Feature
from app.models.feedback import Feedback
from app.models.user import User
from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse
from app.api.deps import get_current_user, require_role

router = APIRouter(prefix="/products", tags=["Product Lifecycle"])

@router.get("", response_model=List[ProductResponse])
def list_products(db: Session = Depends(get_db)):
    """Retrieves all tracked products with feature and feedback counts."""
    products = db.query(Product).all()
    results = []
    for p in products:
        feat_count = db.query(Feature).filter(Feature.product_id == p.id).count()
        feed_count = db.query(Feedback).filter(Feedback.product_id == p.id).count()
        p_dict = ProductResponse.model_validate(p)
        p_dict.feature_count = feat_count
        p_dict.feedback_count = feed_count
        results.append(p_dict)
    return results

@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: str, db: Session = Depends(get_db)):
    """Retrieves single product details."""
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    feat_count = db.query(Feature).filter(Feature.product_id == p.id).count()
    feed_count = db.query(Feedback).filter(Feedback.product_id == p.id).count()
    p_dict = ProductResponse.model_validate(p)
    p_dict.feature_count = feat_count
    p_dict.feedback_count = feed_count
    return p_dict

@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    data: ProductCreate,
    current_user: User = Depends(require_role(["product_manager", "executive"])),
    db: Session = Depends(get_db)
):
    """Creates a new product initiative (Product Manager or Executive)."""
    p = Product(
        id=str(uuid.uuid4()),
        name=data.name,
        description=data.description,
        stage=data.stage,
        target_launch_date=data.target_launch_date,
        owner_id=current_user.id
    )
    db.add(p)
    db.commit()
    db.refresh(p)
    return p

@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: str,
    data: ProductUpdate,
    current_user: User = Depends(require_role(["product_manager", "executive"])),
    db: Session = Depends(get_db)
):
    """Updates product stage (e.g. Ideation -> Launch) or specifications."""
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
        
    if data.name is not None:
        p.name = data.name
    if data.description is not None:
        p.description = data.description
    if data.stage is not None:
        p.stage = data.stage
    if data.target_launch_date is not None:
        p.target_launch_date = data.target_launch_date
        
    db.commit()
    db.refresh(p)
    return p

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: str,
    current_user: User = Depends(require_role(["product_manager"])),
    db: Session = Depends(get_db)
):
    """Deletes product (Product Manager only)."""
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(p)
    db.commit()
    return None
