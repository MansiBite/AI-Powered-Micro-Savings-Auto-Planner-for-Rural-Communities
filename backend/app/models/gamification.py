from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean, Enum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import enum

from app.db.base_class import Base

class BadgeType(str, enum.Enum):
    SAVINGS = "savings"
    INVESTMENT = "investment"
    STREAK = "streak"
    MILESTONE = "milestone"
    REFERRAL = "referral"
    ACHIEVEMENT = "achievement"

class Badge(Base):
    __tablename__ = "badges"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Badge details
    name = Column(String(100), nullable=False, unique=True)
    description = Column(String(255), nullable=False)
    badge_type = Column(Enum(BadgeType), nullable=False)
    icon_url = Column(String(255), nullable=True)
    criteria = Column(String(255), nullable=True)  # JSON string with criteria for earning the badge
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user_badges = relationship("UserBadge", back_populates="badge")
    
    def __repr__(self):
        return f"<Badge {self.name}>"

class UserBadge(Base):
    __tablename__ = "user_badges"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    badge_id = Column(Integer, ForeignKey("badges.id", ondelete="CASCADE"), nullable=False)
    
    # Additional data
    progress = Column(Float, default=0.0)  # 0.0 to 1.0 representing 0% to 100%
    is_unlocked = Column(Boolean, default=False)
    unlocked_at = Column(DateTime(timezone=True), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="badges")
    badge = relationship("Badge", back_populates="user_badges")
    
    def __repr__(self):
        return f"<UserBadge {self.user_id} - {self.badge_id}>"

class MilestoneType(str, enum.Enum):
    SAVINGS = "savings"
    INVESTMENT = "investment"
    STREAK = "streak"
    REFERRAL = "referral"

class Milestone(Base):
    __tablename__ = "milestones"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # Milestone details
    milestone_type = Column(Enum(MilestoneType), nullable=False)
    title = Column(String(100), nullable=False)
    description = Column(String(255), nullable=False)
    target_value = Column(Float, nullable=False)  # The target value to reach
    current_value = Column(Float, default=0.0)    # Current progress towards the target
    is_achieved = Column(Boolean, default=False)
    achieved_at = Column(DateTime(timezone=True), nullable=True)
    
    # Rewards (stored as JSON)
    rewards = Column(String(500), nullable=True)  # JSON string with rewards data
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User")
    
    def __repr__(self):
        return f"<Milestone {self.title} - {self.current_value}/{self.target_value}>"

class Streak(Base):
    __tablename__ = "streaks"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    # Streak details
    current_streak = Column(Integer, default=0)  # Current streak count
    longest_streak = Column(Integer, default=0)  # Longest streak ever achieved
    last_activity_date = Column(DateTime(timezone=True), nullable=True)  # Last time user was active
    
    # Activity tracking
    total_logins = Column(Integer, default=0)
    total_savings = Column(Float, default=0.0)
    total_investments = Column(Float, default=0.0)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="streaks")
    
    def __repr__(self):
        return f"<Streak {self.user_id} - {self.current_streak} days>"
