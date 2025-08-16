from pydantic import BaseModel, Field, HttpUrl
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

from .base import ResponseBase, SuccessResponse, ListResponse, Pagination

class BadgeType(str, Enum):
    SAVINGS = "savings"
    INVESTMENT = "investment"
    STREAK = "streak"
    MILESTONE = "milestone"
    REFERRAL = "referral"
    ACHIEVEMENT = "achievement"

class BadgeBase(BaseModel):
    """Base schema for badges"""
    name: str = Field(..., max_length=100)
    description: str = Field(..., max_length=255)
    badge_type: BadgeType
    icon_url: Optional[HttpUrl] = None
    criteria: Optional[Dict[str, Any]] = Field(
        None, 
        description="Criteria for earning the badge in JSON format"
    )

class BadgeCreate(BadgeBase):
    """Schema for creating a new badge"""
    pass

class BadgeUpdate(BaseModel):
    """Schema for updating a badge"""
    name: Optional[str] = Field(None, max_length=100)
    description: Optional[str] = Field(None, max_length=255)
    badge_type: Optional[BadgeType] = None
    icon_url: Optional[HttpUrl] = None
    criteria: Optional[Dict[str, Any]] = None

class Badge(BadgeBase):
    """Schema for badge response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class BadgeResponse(SuccessResponse):
    """Response schema for a single badge"""
    data: Badge

class BadgeListResponse(ListResponse):
    """Response schema for paginated list of badges"""
    data: List[Badge]

class UserBadgeBase(BaseModel):
    """Base schema for user badges"""
    user_id: int
    badge_id: int
    progress: float = Field(0.0, ge=0, le=1, description="Progress from 0.0 to 1.0")
    is_unlocked: bool = False
    unlocked_at: Optional[datetime] = None

class UserBadgeCreate(UserBadgeBase):
    """Schema for creating a user badge"""
    pass

class UserBadgeUpdate(BaseModel):
    """Schema for updating a user badge"""
    progress: Optional[float] = Field(None, ge=0, le=1)
    is_unlocked: Optional[bool] = None
    unlocked_at: Optional[datetime] = None

class UserBadge(UserBadgeBase):
    """Schema for user badge response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class UserBadgeWithDetails(UserBadge):
    """Schema for user badge with badge details"""
    badge: Badge

class UserBadgeResponse(SuccessResponse):
    """Response schema for a single user badge"""
    data: UserBadgeWithDetails

class UserBadgeListResponse(ListResponse):
    """Response schema for paginated list of user badges"""
    data: List[UserBadgeWithDetails]

class MilestoneType(str, Enum):
    SAVINGS = "savings"
    INVESTMENT = "investment"
    STREAK = "streak"
    REFERRAL = "referral"

class MilestoneBase(BaseModel):
    """Base schema for milestones"""
    user_id: int
    milestone_type: MilestoneType
    title: str = Field(..., max_length=100)
    description: str = Field(..., max_length=255)
    target_value: float = Field(..., gt=0)
    current_value: float = Field(0.0, ge=0)
    is_achieved: bool = False
    achieved_at: Optional[datetime] = None
    rewards: Optional[Dict[str, Any]] = Field(
        None, 
        description="Rewards for achieving the milestone in JSON format"
    )

class MilestoneCreate(MilestoneBase):
    """Schema for creating a new milestone"""
    pass

class MilestoneUpdate(BaseModel):
    """Schema for updating a milestone"""
    current_value: Optional[float] = Field(None, ge=0)
    is_achieved: Optional[bool] = None
    achieved_at: Optional[datetime] = None
    rewards: Optional[Dict[str, Any]] = None

class Milestone(MilestoneBase):
    """Schema for milestone response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class MilestoneResponse(SuccessResponse):
    """Response schema for a single milestone"""
    data: Milestone

class MilestoneListResponse(ListResponse):
    """Response schema for paginated list of milestones"""
    data: List[Milestone]

class StreakBase(BaseModel):
    """Base schema for streaks"""
    user_id: int
    current_streak: int = Field(0, ge=0)
    longest_streak: int = Field(0, ge=0)
    last_activity_date: Optional[datetime] = None
    total_logins: int = Field(0, ge=0)
    total_savings: float = Field(0.0, ge=0)
    total_investments: float = Field(0.0, ge=0)

class StreakCreate(StreakBase):
    """Schema for creating a new streak"""
    pass

class StreakUpdate(BaseModel):
    """Schema for updating a streak"""
    current_streak: Optional[int] = Field(None, ge=0)
    longest_streak: Optional[int] = Field(None, ge=0)
    last_activity_date: Optional[datetime] = None
    total_logins: Optional[int] = Field(None, ge=0)
    total_savings: Optional[float] = Field(None, ge=0)
    total_investments: Optional[float] = Field(None, ge=0)

class Streak(StreakBase):
    """Schema for streak response"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class StreakResponse(SuccessResponse):
    """Response schema for a single streak"""
    data: Streak

class StreakListResponse(ListResponse):
    """Response schema for paginated list of streaks"""
    data: List[Streak]

class UserProgress(BaseModel):
    """Schema for user progress in gamification"""
    total_badges: int = 0
    unlocked_badges: int = 0
    total_milestones: int = 0
    completed_milestones: int = 0
    current_streak: int = 0
    longest_streak: int = 0
    level: int = 1
    xp: int = 0
    xp_to_next_level: int = 100
    
    class Config:
        from_attributes = True

class UserProgressResponse(SuccessResponse):
    """Response schema for user progress"""
    data: UserProgress
