from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.api import deps
from app.models.gamification import BadgeType, MilestoneType, StreakType
from app.services.gamification import get_gamification_service

router = APIRouter()

@router.post("/milestones/check", response_model=List[Dict])
async def check_milestone_completion(
    milestone_type: MilestoneType,
    progress_value: float,
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Check for milestone completion based on progress.
    
    - **milestone_type**: Type of milestone to check
    - **progress_value**: Current progress value to check against milestone targets
    """
    gamification = get_gamification_service(db)
    return gamification.check_milestone_completion(
        user_id=current_user.id,
        milestone_type=milestone_type,
        progress_value=progress_value
    )

# Streak Endpoints

@router.get("/streaks/login", response_model=Dict)
async def get_login_streak(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Get the current user's login streak information.
    """
    gamification = get_gamification_service(db)
    streak_info = gamification.get_streak_info(current_user.id, StreakType.LOGIN)
    
    if not streak_info:
        # If no streak exists, return zeros
        return {
            "current_streak": 0,
            "longest_streak": 0,
            "days_until_next_badge": 7
        }
    
    return streak_info

@router.post("/streaks/login/update", response_model=Dict)
async def update_login_streak(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Update the current user's login streak.
    """
    gamification = get_gamification_service(db)
    return gamification.update_login_streak(current_user.id)

# Reward Points Endpoints

@router.get("/rewards/balance", response_model=int)
async def get_reward_points_balance(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Get the current user's reward points balance.
    """
    gamification = get_gamification_service(db)
    user_profile = crud.user_profile.get_by_user_id(db, user_id=current_user.id)
    return user_profile.reward_points if user_profile else 0

@router.get("/rewards/history", response_model=List[schemas.RewardTransaction])
async def get_reward_history(
    limit: int = 10,
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Get the current user's reward point transaction history.
    
    - **limit**: Maximum number of transactions to return (default: 10)
    """
    gamification = get_gamification_service(db)
    return gamification.get_reward_history(current_user.id, limit=limit)

@router.post("/rewards/add", response_model=int)
async def add_reward_points(
    points: int,
    reason: str,
    user_id: Optional[int] = None,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Add reward points to a user's account (Admin only).
    
    - **points**: Number of points to add (can be negative)
    - **reason**: Reason for adding/removing points
    - **user_id**: ID of the user to add points to (defaults to current user if not provided)
    """
    target_user_id = user_id or current_user.id
    gamification = get_gamification_service(db)
    return gamification.add_reward_points(target_user_id, points, reason)

# Fixed Deposit Bonus Endpoints

@router.get("/fd/bonus-rates", response_model=Dict[str, float])
async def get_fd_bonus_rates(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Get the current bonus rates for fixed deposits.
    """
    gamification = get_gamification_service(db)
    return gamification.get_fd_bonus_rates()

@router.get("/fd/calculate-bonus", response_model=float)
async def calculate_fd_bonus(
    amount: float,
    duration_months: int,
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Calculate the bonus for a fixed deposit.
    
    - **amount**: Principal amount of the FD
    - **duration_months**: Duration of the FD in months
    """
    if amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Amount must be greater than zero"
        )
    
    if duration_months < 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Duration must be at least 1 month"
        )
    
    gamification = get_gamification_service(db)
    return gamification.calculate_fd_bonus(amount, duration_months)

# Activity Tracking Endpoints

@router.post("/activity/investment", status_code=status.HTTP_204_NO_CONTENT)
async def track_investment_activity(
    amount: float,
    asset_type: str,
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Track an investment activity for gamification purposes.
    
    - **amount**: Amount invested
    - **asset_type**: Type of asset (e.g., 'stocks', 'mutual_funds', 'fd', 'crypto')
    """
    if amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Amount must be greater than zero"
        )
    
    valid_asset_types = ['stocks', 'mutual_funds', 'fd', 'crypto', 'bonds', 'etfs']
    if asset_type not in valid_asset_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid asset type. Must be one of: {', '.join(valid_asset_types)}"
        )
    
    gamification = get_gamification_service(db)
    gamification.track_investment_activity(current_user.id, amount, asset_type)
    
    return {"status": "success"}
