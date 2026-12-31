from typing import Optional, Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.feature import Feature
from app.api.deps import get_current_user, require_role
from app.services.ai_brain import bootstrap_product_with_ai, ask_ai_brain

router = APIRouter(prefix="/ai", tags=["OmniAI Inbuilt Brain"])


class BootstrapProductRequest(BaseModel):
    name: str
    description: str = ""
    stage: str = "Discovery"
    target_market: str = "B2B SaaS"
    product_id: Optional[str] = None


class AskAiRequest(BaseModel):
    product_id: Optional[str] = None
    prompt: str


@router.post("/bootstrap-product", status_code=status.HTTP_201_CREATED)
def bootstrap_product(
    data: BootstrapProductRequest,
    current_user: User = Depends(require_role(["product_manager", "developer", "executive"])),
    db: Session = Depends(get_db),
):
    """
    Inbuilt AI Brain: Automatically drafts and persists a complete product workspace —
    roadmap features, role-assigned tasks (PM, Developer, Marketer, Executive),
    competitors, NLP customer feedback, and 6-month ML sales forecast.
    """
    try:
        return bootstrap_product_with_ai(
            db=db,
            owner=current_user,
            name=data.name,
            description=data.description,
            stage=data.stage,
            target_market=data.target_market,
            product_id=data.product_id,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/my-tasks")
def get_role_assigned_tasks(
    product_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Returns AI-assigned tasks for the authenticated user's role,
    plus a cross-role breakdown for visibility.
    """
    query = db.query(Feature)
    if product_id:
        query = query.filter(Feature.product_id == product_id)
    features = query.order_by(Feature.ai_priority_score.desc()).all()

    users_by_id = {u.id: u for u in db.query(User).all()}
    my_tasks = []
    team_tasks: Dict[str, List[Dict[str, Any]]] = {
        "product_manager": [],
        "developer": [],
        "marketer": [],
        "executive": [],
    }

    for f in features:
        assignee = users_by_id.get(f.assignee_id) if f.assignee_id else None
        role_key = assignee.role if assignee else "product_manager"
        item = {
            "id": f.id,
            "product_id": f.product_id,
            "title": f.title,
            "description": f.description,
            "horizon": f.horizon,
            "status": f.status,
            "ai_priority_score": f.ai_priority_score,
            "ai_recommendation_reason": f.ai_recommendation_reason,
            "target_date": str(f.target_date) if f.target_date else None,
            "dependencies": f.dependencies,
            "assignee_name": assignee.full_name if assignee else "Unassigned",
            "assignee_role": role_key,
        }
        if role_key in team_tasks:
            team_tasks[role_key].append(item)
        if f.assignee_id == current_user.id or role_key == current_user.role:
            my_tasks.append(item)

    return {
        "role": current_user.role,
        "user_name": current_user.full_name,
        "my_tasks": my_tasks,
        "team_tasks": team_tasks,
    }


@router.post("/ask")
def ask_brain(
    data: AskAiRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Queries the inbuilt OmniAI Brain with live product context."""
    return ask_ai_brain(db=db, product_id=data.product_id, prompt=data.prompt, user=current_user)
