import logging
from datetime import datetime
from typing import Any

from sqlalchemy.orm import Session
from app.core.database import engine, SessionLocal
from app.db.base import Base
from app.core.security import get_password_hash
from app.models.user import User, UserProfile, Transaction
from app.models.investment import Investment, InvestmentType, InvestmentStatus
from app.models.crypto import CryptoHolding
from app.models.gamification import Badge, UserBadge, Milestone, Streak
from app.core.config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def init_db(db: Session) -> None:
    """Initialize database with demo data"""
    
    # Create all tables
    Base.metadata.create_all(bind=engine)
    
    # Check if demo user already exists
    demo_user = db.query(User).filter(User.email == settings.FIRST_SUPERUSER_EMAIL).first()
    if demo_user:
        logger.info("Demo user already exists, skipping initialization")
        return
    
    # Create demo user
    demo_user = User(
        email=settings.FIRST_SUPERUSER_EMAIL,
        hashed_password=get_password_hash(settings.FIRST_SUPERUSER_PASSWORD),
        full_name="Demo User",
        is_active=True,
        role="admin"
    )
    db.add(demo_user)
    db.flush()  # Get the user ID
    
    # Create user profile
    user_profile = UserProfile(
        user_id=demo_user.id,
        phone_number="+1234567890",
        date_of_birth=datetime(1990, 1, 1),
        monthly_income=50000,
        monthly_expenses=30000,
        risk_tolerance="medium",
        investment_goals="retirement"
    )
    db.add(user_profile)
    
    # Create demo investments
    demo_investments = [
        Investment(
            user_id=demo_user.id,
            name="HDFC Mid-Cap Opportunities Fund",
            investment_type="mutual_fund",
            amount=50000,
            current_value=52000,
            interest_rate=4.0,
            investment_metadata={"fund_code": "HDFM"}
        ),
        Investment(
            user_id=demo_user.id,
            name="SBI Bluechip Fund",
            investment_type="mutual_fund",
            amount=30000,
            current_value=31500,
            interest_rate=5.0,
            investment_metadata={"fund_code": "SBIB"}
        ),
        Investment(
            user_id=demo_user.id,
            name="Fixed Deposit",
            investment_type="fixed_deposit",
            amount=100000,
            current_value=102500,
            interest_rate=5.0
        )
    ]
    
    for investment in demo_investments:
        db.add(investment)
    
    # Create demo crypto holdings
    demo_crypto = [
        CryptoHolding(
            user_id=demo_user.id,
            coin_id="bitcoin",
            symbol="BTC",
            name="Bitcoin",
            amount=0.5,
            average_buy_price=45000,
            current_price=48000
        ),
        CryptoHolding(
            user_id=demo_user.id,
            coin_id="ethereum",
            symbol="ETH",
            name="Ethereum",
            amount=2.0,
            average_buy_price=2800,
            current_price=3000
        )
    ]
    
    for crypto in demo_crypto:
        db.add(crypto)
    
    # Create demo badges
    badges = [
        Badge(
            name="First Investment", 
            description="Made your first investment",
            badge_type="investment"
        ),
        Badge(
            name="Crypto Explorer", 
            description="Started crypto investing",
            badge_type="investment"
        ),
        Badge(
            name="Diversifier", 
            description="Invested in multiple asset classes",
            badge_type="achievement"
        ),
        Badge(
            name="Saver", 
            description="Saved for 30 consecutive days",
            badge_type="savings"
        )
    ]
    
    for badge in badges:
        db.add(badge)
    db.flush()
    
    # Assign badges to demo user
    user_badges = [
        UserBadge(user_id=demo_user.id, badge_id=badges[0].id),
        UserBadge(user_id=demo_user.id, badge_id=badges[1].id),
        UserBadge(user_id=demo_user.id, badge_id=badges[2].id)
    ]
    
    for user_badge in user_badges:
        db.add(user_badge)
    
    # Create demo milestones
    milestones = [
        Milestone(
            user_id=demo_user.id,
            milestone_type="savings",
            title="First $100 Saved",
            description="Saved your first $100",
            target_value=100.0,
            current_value=100.0,
            is_achieved=True
        ),
        Milestone(
            user_id=demo_user.id,
            milestone_type="streak",
            title="7-Day Streak",
            description="Maintained a 7-day login streak",
            target_value=7.0,
            current_value=7.0,
            is_achieved=True
        )
    ]
    
    for milestone in milestones:
        db.add(milestone)
    
    # Create demo streak
    streak = Streak(
        user_id=demo_user.id,
        current_streak=15,
        longest_streak=15,
        last_activity_date=datetime(2024, 2, 15)
    )
    db.add(streak)
    
    db.commit()
    logger.info("Database initialized with demo data")


def main() -> None:
    logger.info("Creating initial data")
    init_db(SessionLocal())
    logger.info("Initial data created")


if __name__ == "__main__":
    main()
