import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.schemas.auth import (
    UserSignup, UserLogin, TokenResponse, UserResponse,
    VerifyEmailRequest, RoleUpdateRequest, ProfileUpdateRequest
)
from app.services.auth_service import hash_password, verify_password, create_access_token
from app.api.deps import get_current_user, require_role

VALID_ROLES = {"product_manager", "developer", "marketer", "executive"}

router = APIRouter(prefix="/auth", tags=["Authentication & RBAC"])

@router.post("/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def signup(data: UserSignup, db: Session = Depends(get_db)):
    """Registers a new user and issues a verification token."""
    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists"
        )
        
    verification_token = f"verify-{uuid.uuid4().hex[:12]}"
    user = User(
        id=str(uuid.uuid4()),
        email=data.email,
        hashed_password=hash_password(data.password),
        full_name=data.full_name,
        role=data.role,
        is_verified=False,
        verification_token=verification_token,
        avatar_url="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    token = create_access_token({"sub": user.email, "role": user.role, "id": user.id})
    return TokenResponse(access_token=token, token_type="bearer", user=user)

@router.post("/login", response_model=TokenResponse)
def login(data: UserLogin, db: Session = Depends(get_db)):
    """Authenticates credentials, verifies email status, and issues JWT token."""
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
        
    if not user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Please verify your email address. Verification token: {user.verification_token}"
        )
        
    token = create_access_token({"sub": user.email, "role": user.role, "id": user.id})
    return TokenResponse(access_token=token, token_type="bearer", user=user)

@router.post("/login-as/{role}", response_model=TokenResponse)
def login_as_role(role: str, db: Session = Depends(get_db)):
    """
    1-Click instant authentication for the 4 pre-seeded personas.
    Returns the real user entity and a fresh valid JWT token.
    """
    role_email_map = {
        "product_manager": "pm@aiproduct.io",
        "developer": "dev@aiproduct.io",
        "marketer": "marketer@aiproduct.io",
        "executive": "exec@aiproduct.io",
    }
    email = role_email_map.get(role.lower())
    if not email:
        raise HTTPException(status_code=400, detail=f"Unknown role '{role}'")
        
    user = db.query(User).filter(User.email == email).first()
    if not user:
        user = db.query(User).filter(User.role == role.lower()).first()
        
    if not user:
        raise HTTPException(status_code=404, detail=f"No user found for role '{role}'")
        
    token = create_access_token({"sub": user.email, "role": user.role, "id": user.id})
    return TokenResponse(access_token=token, token_type="bearer", user=user)

@router.post("/verify-email")
def verify_email(data: VerifyEmailRequest, db: Session = Depends(get_db)):
    """Verifies a user's account using the token dispatched to their email."""
    user = db.query(User).filter(User.verification_token == data.token).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification token"
        )
        
    user.is_verified = True
    user.verification_token = None
    db.commit()
    return {"message": "Email address verified successfully. You may now log in.", "email": user.email}

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    """Returns the authenticated user's profile and active role."""
    return current_user

@router.get("/users", response_model=List[UserResponse])
def list_users(db: Session = Depends(get_db)):
    """Lists system users and stakeholders."""
    return db.query(User).all()

@router.put("/users/{user_id}/role", response_model=UserResponse)
def update_user_role(
    user_id: str,
    data: RoleUpdateRequest,
    current_user: User = Depends(require_role(["product_manager", "executive"])),
    db: Session = Depends(get_db)
):
    """Updates a stakeholder's RBAC role (Product Manager / Executive only)."""
    if data.role not in VALID_ROLES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid role '{data.role}'. Must be one of {sorted(VALID_ROLES)}"
        )
    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    target.role = data.role
    db.commit()
    db.refresh(target)
    return target

@router.put("/profile", response_model=UserResponse)
def update_profile(
    data: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Updates the authenticated user's profile details."""
    if data.full_name is not None:
        current_user.full_name = data.full_name
    if data.avatar_url is not None:
        current_user.avatar_url = data.avatar_url
    db.commit()
    db.refresh(current_user)
    return current_user
