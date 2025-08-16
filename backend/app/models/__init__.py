"""
Centralized model imports to ensure all models are properly registered with SQLAlchemy.
This file ensures that all models are imported and associated with the Base metadata.
"""
from app.core.database import Base

# Import all models here to ensure they are registered with SQLAlchemy
from app.models.user import User, UserProfile, Transaction
from app.models.investment import Investment
from app.models.crypto import CryptoHolding, CryptoTrade
from app.models.gamification import Badge, UserBadge, Milestone, Streak

# This ensures that all models are imported and associated with the Base metadata
__all__ = [
    'User', 'UserProfile', 'Transaction',
    'Investment',
    'CryptoHolding', 'CryptoTrade',
    'Badge', 'UserBadge', 'Milestone', 'Streak'
]
