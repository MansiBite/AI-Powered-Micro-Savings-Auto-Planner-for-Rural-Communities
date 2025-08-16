from pydantic import BaseModel, Field, validator, HttpUrl
from typing import Optional, List, Dict, Any
from datetime import date, datetime
from enum import Enum

from .base import ResponseBase, SuccessResponse, ListResponse, Pagination, UserBase, User, UserInDB, UserCreate, UserUpdate, UserRole

class RiskTolerance(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"

class UserProfileBase(BaseModel):
    """Base schema for user profile"""
    date_of_birth: Optional[date] = None
    phone_number: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    postal_code: Optional[str] = None
    
    # Financial Information
    monthly_income: float = Field(0.0, ge=0, description="Monthly income in USD")
    monthly_expenses: float = Field(0.0, ge=0, description="Monthly expenses in USD")
    risk_tolerance: RiskTolerance = RiskTolerance.MEDIUM
    investment_goals: Optional[List[str]] = Field(
        None, 
        description="List of investment goals (e.g., [\"retirement\", \"buying a house\"])"
    )
    profile_picture: Optional[HttpUrl] = None
    
class UserProfileCreate(UserProfileBase):
    """Schema for creating a user profile"""
    pass

class UserProfileUpdate(UserProfileBase):
    """Schema for updating a user profile"""
    monthly_income: Optional[float] = Field(None, ge=0)
    monthly_expenses: Optional[float] = Field(None, ge=0)
    risk_tolerance: Optional[RiskTolerance] = None
    
class UserProfile(UserProfileBase):
    """Schema for user profile response"""
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class UserProfileResponse(SuccessResponse):
    """Response schema for user profile"""
    data: UserProfile

class UserResponse(SuccessResponse):
    """Response schema for user data with profile"""
    data: User
    profile: Optional[UserProfile] = None

class UserListResponse(ListResponse):
    """Response schema for paginated list of users"""
    data: List[User]

class UserStats(BaseModel):
    """Schema for user statistics"""
    total_invested: float = 0.0
    total_savings: float = 0.0
    total_returns: float = 0.0
    portfolio_diversity: Dict[str, float] = {}
    risk_score: float = 0.0
    
    class Config:
        from_attributes = True

class UserDashboardResponse(SuccessResponse):
    """Response schema for user dashboard"""
    user: User
    profile: Optional[UserProfile] = None
    stats: Optional[UserStats] = None
    recent_transactions: List[Dict[str, Any]] = []
    upcoming_goals: List[Dict[str, Any]] = []
    
class NotificationPreference(BaseModel):
    """Schema for user notification preferences"""
    email: bool = True
    push: bool = True
    sms: bool = False
    
    class Config:
        from_attributes = True

class UserSettings(BaseModel):
    """Schema for user settings"""
    currency: str = "USD"
    language: str = "en"
    timezone: str = "UTC"
    theme: str = "light"
    notifications: NotificationPreference = NotificationPreference()
    
    class Config:
        from_attributes = True


class UserSettingsCreate(BaseModel):
    """Schema for creating user settings"""
    currency: str = "USD"
    language: str = "en"
    timezone: str = "UTC"
    theme: str = "light"
    notifications: NotificationPreference = NotificationPreference()

class UserSettingsUpdate(BaseModel):
    """Schema for updating user settings"""
    currency: Optional[str] = None
    language: Optional[str] = None
    timezone: Optional[str] = None
    theme: Optional[str] = None
    notifications: Optional[NotificationPreference] = None

class UserSettingsResponse(SuccessResponse):
    """Response schema for user settings"""
    data: UserSettings

class ChangePasswordRequest(BaseModel):
    """Schema for changing password"""
    current_password: str
    new_password: str = Field(..., min_length=8, max_length=100)
    confirm_password: str = Field(..., min_length=8, max_length=100)
    
    @validator('confirm_password')
    def passwords_match(cls, v, values, **kwargs):
        if 'new_password' in values and v != values['new_password']:
            raise ValueError('New passwords do not match')
        return v
    
    @validator('new_password')
    def new_password_different(cls, v, values, **kwargs):
        if 'current_password' in values and v == values['current_password']:
            raise ValueError('New password must be different from current password')
        return v
