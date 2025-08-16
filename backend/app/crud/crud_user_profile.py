from typing import Any, Dict, Optional, Union

from sqlalchemy.orm import Session

from app.crud.base import CRUDBase
from app.models.user import UserProfile
from app.schemas.user import UserProfileCreate, UserProfileUpdate

class CRUDUserProfile(CRUDBase[UserProfile, UserProfileCreate, UserProfileUpdate]):
    """CRUD operations for UserProfile model."""
    
    def get_by_user_id(self, db: Session, *, user_id: int) -> Optional[UserProfile]:
        """Get a user profile by user ID."""
        return db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    
    def create_with_user(
        self, db: Session, *, obj_in: UserProfileCreate, user_id: int
    ) -> UserProfile:
        """Create a new user profile associated with a user."""
        obj_in_data = obj_in.dict()
        db_obj = UserProfile(**obj_in_data, user_id=user_id)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
    
    def update(
        self, 
        db: Session, 
        *, 
        db_obj: UserProfile, 
        obj_in: Union[UserProfileUpdate, Dict[str, Any]]
    ) -> UserProfile:
        """Update a user profile."""
        if isinstance(obj_in, dict):
            update_data = obj_in
        else:
            update_data = obj_in.dict(exclude_unset=True)
        
        # Handle investment_goals list
        if "investment_goals" in update_data and update_data["investment_goals"] is not None:
            update_data["investment_goals"] = ",".join(update_data["investment_goals"])
        
        return super().update(db, db_obj=db_obj, obj_in=update_data)
    
    def get_or_create(
        self, db: Session, *, user_id: int, defaults: Optional[Dict[str, Any]] = None
    ) -> UserProfile:
        """Get a user profile by user ID, or create it if it doesn't exist."""
        profile = self.get_by_user_id(db, user_id=user_id)
        if profile:
            return profile
        
        # Create default profile if not exists
        defaults = defaults or {}
        if "risk_tolerance" not in defaults:
            defaults["risk_tolerance"] = "medium"
        
        return self.create_with_user(
            db, 
            obj_in=UserProfileCreate(**defaults), 
            user_id=user_id
        )

# Create a user profile CRUD instance
user_profile = CRUDUserProfile(UserProfile)
