from typing import Any, List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.api import deps
from app.core.config import settings

router = APIRouter()

# User Profile Endpoints

@router.get("/me", response_model=schemas.UserResponse)
def read_user_me(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """Get current user information."""
    # Get user profile if it exists
    profile = crud.user_profile.get_by_user_id(db, user_id=current_user.id)
    
    # Get user settings if they exist
    settings = crud.user_settings.get_by_user_id(db, user_id=current_user.id)
    
    return {
        "data": current_user,
        "profile": profile,
        "settings": settings
    }

@router.put("/me", response_model=schemas.UserResponse)
def update_user_me(
    *,
    db: Session = Depends(deps.get_db),
    user_in: schemas.UserUpdate,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Update current user information."""
    user = crud.user.update(db, db_obj=current_user, obj_in=user_in)
    return {"data": user}

@router.patch("/me/password", response_model=schemas.Msg)
def update_password_me(
    *,
    db: Session = Depends(deps.get_db),
    current_password: str,
    new_password: str,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Update current user password."""
    # Verify current password
    if not crud.user.authenticate(
        db, 
        email=current_user.email, 
        password=current_password
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect current password",
        )
    
    # Update password
    crud.user.update_password(
        db, 
        user=current_user, 
        new_password=new_password
    )
    
    return {"msg": "Password updated successfully"}

# User Profile Endpoints

@router.get("/me/profile", response_model=schemas.UserProfileResponse)
def read_user_profile_me(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """Get current user profile."""
    profile = crud.user_profile.get_by_user_id(db, user_id=current_user.id)
    if not profile:
        # Create default profile if not exists
        profile = crud.user_profile.create_with_user(
            db, 
            obj_in=schemas.UserProfileCreate(), 
            user_id=current_user.id
        )
    return {"data": profile}

@router.put("/me/profile", response_model=schemas.UserProfileResponse)
def update_user_profile_me(
    *,
    db: Session = Depends(deps.get_db),
    profile_in: schemas.UserProfileUpdate,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Update current user profile."""
    profile = crud.user_profile.get_by_user_id(db, user_id=current_user.id)
    if not profile:
        # Create profile if it doesn't exist
        profile = crud.user_profile.create_with_user(
            db, 
            obj_in=profile_in, 
            user_id=current_user.id
        )
    else:
        # Update existing profile
        profile = crud.user_profile.update(
            db, 
            db_obj=profile, 
            obj_in=profile_in
        )
    
    return {"data": profile}

# User Settings Endpoints

@router.get("/me/settings", response_model=schemas.UserSettingsResponse)
def read_user_settings_me(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """Get current user settings."""
    settings = crud.user_settings.get_by_user_id(db, user_id=current_user.id)
    if not settings:
        # Create default settings if not exists
        settings = crud.user_settings.create_with_user(
            db, 
            obj_in=schemas.UserSettingsCreate(), 
            user_id=current_user.id
        )
    return {"data": settings}

@router.put("/me/settings", response_model=schemas.UserSettingsResponse)
def update_user_settings_me(
    *,
    db: Session = Depends(deps.get_db),
    settings_in: schemas.UserSettingsUpdate,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Update current user settings."""
    settings = crud.user_settings.get_by_user_id(db, user_id=current_user.id)
    if not settings:
        # Create settings if they don't exist
        settings = crud.user_settings.create_with_user(
            db, 
            obj_in=settings_in, 
            user_id=current_user.id
        )
    else:
        # Update existing settings
        settings = crud.user_settings.update(
            db, 
            db_obj=settings, 
            obj_in=settings_in
        )
    
    return {"data": settings}

@router.patch("/me/settings/notifications", response_model=schemas.UserSettingsResponse)
def update_notification_preferences_me(
    *,
    db: Session = Depends(deps.get_db),
    notifications_in: schemas.NotificationPreference,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Update current user notification preferences."""
    settings = crud.user_settings.get_by_user_id(db, user_id=current_user.id)
    if not settings:
        # Create settings with notification preferences if they don't exist
        settings = crud.user_settings.create_with_user(
            db, 
            obj_in=schemas.UserSettingsCreate(notifications=notifications_in.dict()),
            user_id=current_user.id
        )
    else:
        # Update notification preferences
        settings = crud.user_settings.update_notification_preferences(
            db,
            db_obj=settings,
            **notifications_in.dict()
        )
    
    return {"data": settings}

# Admin-only endpoints (protected by get_current_active_superuser dependency)

@router.get("/", response_model=List[schemas.User])
def read_users(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(deps.get_current_active_superuser),
) -> Any:
    """Retrieve users (admin only)."""
    users = crud.user.get_multi(db, skip=skip, limit=limit)
    return users

@router.post("/", response_model=schemas.User)
def create_user(
    *,
    db: Session = Depends(deps.get_db),
    user_in: schemas.UserCreate,
    current_user: models.User = Depends(deps.get_current_active_superuser),
) -> Any:
    """Create new user (admin only)."""
    user = crud.user.get_by_email(db, email=user_in.email)
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system.",
        )
    user = crud.user.create(db, obj_in=user_in)
    return user

@router.get("/{user_id}", response_model=schemas.User)
def read_user_by_id(
    user_id: int,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: Session = Depends(deps.get_db),
) -> Any:
    """Get a specific user by id (admin only)."""
    user = crud.user.get(db, id=user_id)
    if not user:
        raise HTTPException(
            status_code=404,
            detail="The user does not exist in the system",
        )
    return user

@router.put("/{user_id}", response_model=schemas.User)
def update_user(
    *,
    db: Session = Depends(deps.get_db),
    user_id: int,
    user_in: schemas.UserUpdate,
    current_user: models.User = Depends(deps.get_current_active_superuser),
) -> Any:
    """Update a user (admin only)."""
    user = crud.user.get(db, id=user_id)
    if not user:
        raise HTTPException(
            status_code=404,
            detail="The user does not exist in the system",
        )
    user = crud.user.update(db, db_obj=user, obj_in=user_in)
    return user

@router.delete("/{user_id}", response_model=schemas.Msg)
def delete_user(
    *,
    db: Session = Depends(deps.get_db),
    user_id: int,
    current_user: models.User = Depends(deps.get_current_active_superuser),
) -> Any:
    """Delete a user (admin only)."""
    user = crud.user.get(db, id=user_id)
    if not user:
        raise HTTPException(
            status_code=404,
            detail="The user does not exist in the system",
        )
    crud.user.remove(db, id=user_id)
    return {"msg": "User deleted successfully"}
