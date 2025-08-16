from typing import Any, Dict, Optional, Union

from sqlalchemy.orm import Session

from app.crud.base import CRUDBase
from app.models.user import UserSettings
from app.schemas.user import UserSettingsCreate, UserSettingsUpdate

class CRUDUserSettings(CRUDBase[UserSettings, UserSettingsCreate, UserSettingsUpdate]):
    """CRUD operations for UserSettings model."""
    
    def get_by_user_id(self, db: Session, *, user_id: int) -> Optional[UserSettings]:
        """Get user settings by user ID."""
        return db.query(UserSettings).filter(UserSettings.user_id == user_id).first()
    
    def create_with_user(
        self, db: Session, *, obj_in: UserSettingsCreate, user_id: int
    ) -> UserSettings:
        """Create new user settings for a user."""
        obj_in_data = obj_in.dict()
        db_obj = UserSettings(**obj_in_data, user_id=user_id)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
    
    def get_or_create(
        self, db: Session, *, user_id: int, defaults: Optional[Dict[str, Any]] = None
    ) -> UserSettings:
        """Get user settings by user ID, or create it if it doesn't exist."""
        settings = self.get_by_user_id(db, user_id=user_id)
        if settings:
            return settings
        
        # Create default settings if not exists
        defaults = defaults or {
            "theme": "light",
            "language": "en",
            "currency": "USD",
            "timezone": "UTC",
            "notifications": {
                "email": True,
                "push": True,
                "sms": False
            }
        }
        
        return self.create_with_user(
            db, 
            obj_in=UserSettingsCreate(**defaults), 
            user_id=user_id
        )
    
    def update_notification_preferences(
        self, 
        db: Session, 
        *, 
        db_obj: UserSettings, 
        email: Optional[bool] = None,
        push: Optional[bool] = None,
        sms: Optional[bool] = None
    ) -> UserSettings:
        """Update user notification preferences."""
        if email is not None:
            db_obj.notifications["email"] = email
        if push is not None:
            db_obj.notifications["push"] = push
        if sms is not None:
            db_obj.notifications["sms"] = sms
            
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

# Create a user settings CRUD instance
user_settings = CRUDUserSettings(UserSettings)
