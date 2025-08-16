from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.api import deps
from app.models.gamification import BadgeType, MilestoneType, StreakType
from app.services.gamification import get_gamification_service

router = APIRouter()

# Badge Endpoints

@router.get("/badges", response_model=List[schemas.Badge])
async def get_user_badges(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Get all badges earned by the current user.
    """
    gamification = get_gamification_service(db)
    return gamification.get_user_badges(current_user.id)

@router.get("/badges/available", response_model=List[schemas.Badge])
async def get_available_badges(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Get all badges that the user can earn.
    """
    gamification = get_gamification_service(db)
    return gamification.get_available_badges(current_user.id)

@router.post("/badges/{badge_id}/award", response_model=schemas.UserBadge)
async def award_badge_to_user(
    badge_id: int,
    user_id: int,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Award a badge to a user (Admin only).
    """
    # Get the badge
    badge = crud.badge.get(db, id=badge_id)
    if not badge:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Badge not found"
        )
    
    # Award the badge
    gamification = get_gamification_service(db)
    user_badge = gamification.award_badge(user_id, badge.name)
    
    if not user_badge:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already has this badge"
        )
    
    return user_badge

# Milestone Endpoints

@router.get("/milestones", response_model=Dict[str, List[schemas.Milestone]])
async def get_user_milestones(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Get all milestones for the current user, categorized by completion status.
    """
    gamification = get_gamification_service(db)
    return gamification.get_user_milestones(current_user.id)
