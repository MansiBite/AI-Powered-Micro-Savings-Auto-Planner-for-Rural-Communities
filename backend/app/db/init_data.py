import logging
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.core.config import settings
from app.core.security import get_password_hash
from app.db import base  # noqa: F401
from app.models.gamification import BadgeType, MilestoneType, StreakType
from app.models.investment import InvestmentType, TransactionType
from app.services.gamification import get_gamification_service
from app.services.mfapi_client import MFAPIClient

logger = logging.getLogger(__name__)

# Initialize with a default superuser
def init_db(db: Session) -> None:
    ""
    Initialize the database with demo data.
    """
    # Create demo user if it doesn't exist
    user = crud.user.get_by_email(db, email=settings.DEMO_USER_EMAIL)
    
    if not user:
        logger.info("Creating demo user...")
        user_in = schemas.UserCreate(
            email=settings.DEMO_USER_EMAIL,
            password=settings.DEMO_USER_PASSWORD,
            full_name="Demo User",
            is_superuser=False,
        )
        user = crud.user.create(db, obj_in=user_in)
        logger.info(f"Created demo user: {user.email}")
        
        # Create user profile
        profile_in = schemas.UserProfileCreate(
            user_id=user.id,
            date_of_birth=datetime(1990, 1, 1).date(),
            phone_number="+1234567890",
            address="123 Demo Street, Demo City",
            pan_number="ABCDE1234F",
            aadhar_number="123456789012",
            income=1000000,  # 10 LPA
            income_stability="high",
            employment_type="salaried",
            company_name="Demo Corp",
            occupation="Software Engineer",
            risk_tolerance="moderate",
            investment_experience="beginner",
            investment_horizon=5,  # years
            existing_investments="FD, PPF",
            financial_goals="Retirement, Buying a house",
            risk_assessment_score=6,  # out of 10
            reward_points=500,
        )
        profile = crud.user_profile.create(db, obj_in=profile_in)
        logger.info(f"Created profile for user: {user.email}")
        
        # Create user settings
        settings_in = schemas.UserSettingsCreate(
            user_id=user.id,
            theme="light",
            language="en",
            currency="INR",
            notifications_enabled=True,
            email_notifications=True,
            push_notifications=True,
            sms_notifications=False,
            two_factor_auth=False,
            risk_profile_updated=True,
            kyc_completed=True,
            email_verified=True,
        )
        user_settings = crud.user_settings.create(db, obj_in=settings_in)
        logger.info(f"Created settings for user: {user.email}")
        
        # Create some investments for the demo user
        await create_sample_investments(db, user.id)
        
        # Initialize gamification for the user
        await initialize_gamification(db, user.id)
        
        logger.info("Demo data initialization complete!")
    else:
        logger.info("Demo user already exists, skipping initialization")

async def create_sample_investments(db: Session, user_id: int) -> None:
    """Create sample investments for the demo user."""
    logger.info("Creating sample investments...")
    
    # Sample mutual funds
    mf_client = MFAPIClient()
    
    # Get some popular mutual funds
    try:
        mf_schemes = await mf_client.get_schemes()
        
        # Take first 3 mutual funds for demo
        demo_mfs = mf_schemes[:3] if mf_schemes else []
        
        for i, mf in enumerate(demo_mfs):
            investment_in = schemas.InvestmentCreate(
                user_id=user_id,
                name=mf.get("scheme_name", f"Mutual Fund {i+1}"),
                code=mf.get("scheme_code", f"MF00{i+1}"),
                investment_type=InvestmentType.MUTUAL_FUND,
                amount_invested=50000 * (i + 1),  # 50K, 1L, 1.5L
                current_value=55000 * (i + 1),    # Some appreciation
                units=100 * (i + 1),
                nav=500 + (i * 50),  # NAV between 500-600
                purchase_date=datetime.utcnow() - timedelta(days=180 * (i + 1)),
                is_active=True,
                metadata={
                    "scheme_code": mf.get("scheme_code"),
                    "scheme_category": mf.get("scheme_category", "Equity"),
                    "fund_house": mf.get("fund_house", "Unknown"),
                },
            )
            investment = crud.investment.create(db, obj_in=investment_in)
            
            # Add some transactions
            transaction1_in = schemas.TransactionCreate(
                investment_id=investment.id,
                transaction_type=TransactionType.BUY,
                amount=investment_in.amount_invested / 2,
                units=investment_in.units / 2,
                nav=investment_in.nav,
                transaction_date=investment_in.purchase_date,
                notes="Initial investment",
            )
            crud.transaction.create(db, obj_in=transaction1_in)
            
            transaction2_in = schemas.TransactionCreate(
                investment_id=investment.id,
                transaction_type=TransactionType.BUY,
                amount=investment_in.amount_invested / 2,
                units=investment_in.units / 2,
                nav=investment_in.nav * 1.05,  # Slightly higher NAV
                transaction_date=investment_in.purchase_date + timedelta(days=30),
                notes="Additional investment",
            )
            crud.transaction.create(db, obj_in=transaction2_in)
            
    except Exception as e:
        logger.error(f"Error fetching mutual funds: {str(e)}")
        # Fallback to creating dummy investments if API fails
        create_dummy_investments(db, user_id)
    
    # Create a fixed deposit
    fd_in = schemas.InvestmentCreate(
        user_id=user_id,
        name="Fixed Deposit",
        code="FD123456",
        investment_type=InvestmentType.FIXED_DEPOSIT,
        amount_invested=200000,
        current_value=220000,  # Including interest
        units=1,
        nav=220000,
        purchase_date=datetime.utcnow() - timedelta(days=180),
        maturity_date=datetime.utcnow() + timedelta(days=180),
        interest_rate=7.5,
        is_active=True,
        metadata={
            "bank_name": "Demo Bank",
            "account_number": "XXXXXX7890",
            "tenure_months": 12,
            "interest_payout": "quarterly",
        },
    )
    fd = crud.investment.create(db, obj_in=fd_in)
    
    # Create a crypto investment
    crypto_in = schemas.InvestmentCreate(
        user_id=user_id,
        name="Bitcoin",
        code="BTC",
        investment_type=InvestmentType.CRYPTO,
        amount_invested=100000,
        current_value=150000,  # 50% profit
        units=0.2,  # 0.2 BTC
        nav=750000,  # Current price per BTC
        purchase_date=datetime.utcnow() - timedelta(days=90),
        is_active=True,
        metadata={
            "crypto_id": "bitcoin",
            "symbol": "btc",
            "exchange": "Binance",
        },
    )
    crypto = crud.investment.create(db, obj_in=crypto_in)
    
    # Add some transactions for crypto
    crypto_tx1 = schemas.TransactionCreate(
        investment_id=crypto.id,
        transaction_type=TransactionType.BUY,
        amount=50000,
        units=0.1,
        nav=500000,  # Bought at 5L per BTC
        transaction_date=crypto.purchase_date,
        notes="Initial purchase",
    )
    crud.transaction.create(db, obj_in=crypto_tx1)
    
    crypto_tx2 = schemas.TransactionCreate(
        investment_id=crypto.id,
        transaction_type=TransactionType.BUY,
        amount=50000,
        units=0.1,
        nav=500000,  # Bought more at same price
        transaction_date=crypto.purchase_date + timedelta(days=30),
        notes="Additional purchase",
    )
    crud.transaction.create(db, obj_in=crypto_tx2)
    
    logger.info(f"Created sample investments for user {user_id}")

def create_dummy_investments(db: Session, user_id: int) -> None:
    """Create dummy investments when API is not available."""
    logger.warning("Using dummy investment data")
    
    # Dummy mutual funds
    mf_names = [
        "Axis Bluechip Fund - Growth",
        "Mirae Asset Large Cap Fund - Growth",
        "Parag Parikh Flexi Cap Fund - Growth",
    ]
    
    for i, name in enumerate(mf_names):
        investment_in = schemas.InvestmentCreate(
            user_id=user_id,
            name=name,
            code=f"MF00{i+1}",
            investment_type=InvestmentType.MUTUAL_FUND,
            amount_invested=50000 * (i + 1),  # 50K, 1L, 1.5L
            current_value=55000 * (i + 1),    # Some appreciation
            units=100 * (i + 1),
            nav=500 + (i * 50),  # NAV between 500-600
            purchase_date=datetime.utcnow() - timedelta(days=180 * (i + 1)),
            is_active=True,
            metadata={
                "scheme_code": f"MF00{i+1}",
                "scheme_category": "Equity",
                "fund_house": name.split()[0] + " AMC",
            },
        )
        investment = crud.investment.create(db, obj_in=investment_in)
        
        # Add some transactions
        transaction1_in = schemas.TransactionCreate(
            investment_id=investment.id,
            transaction_type=TransactionType.BUY,
            amount=investment_in.amount_invested / 2,
            units=investment_in.units / 2,
            nav=investment_in.nav,
            transaction_date=investment_in.purchase_date,
            notes="Initial investment",
        )
        crud.transaction.create(db, obj_in=transaction1_in)
        
        transaction2_in = schemas.TransactionCreate(
            investment_id=investment.id,
            transaction_type=TransactionType.BUY,
            amount=investment_in.amount_invested / 2,
            units=investment_in.units / 2,
            nav=investment_in.nav * 1.05,  # Slightly higher NAV
            transaction_date=investment_in.purchase_date + timedelta(days=30),
            notes="Additional investment",
        )
        crud.transaction.create(db, obj_in=transaction2_in)

async def initialize_gamification(db: Session, user_id: int) -> None:
    """Initialize gamification elements for the demo user."""
    logger.info("Initializing gamification...")
    gamification = get_gamification_service(db)
    
    # Award some badges
    badges = [
        "First Investment",
        "Saver",
        "Goal Setter",
        "Risk Taker",
    ]
    
    for badge_name in badges:
        gamification.award_badge(user_id, badge_name)
    
    # Update login streak (simulate 5-day streak)
    today = datetime.utcnow().date()
    for i in range(5, 0, -1):
        streak_date = today - timedelta(days=i)
        crud.streak.create(
            db,
            obj_in=schemas.StreakCreate(
                user_id=user_id,
                streak_type=StreakType.LOGIN,
                current_streak=i,
                longest_streak=5,
                last_updated=streak_date
            )
        )
    
    # Create some reward transactions
    rewards = [
        (100, "Welcome bonus"),
        (50, "Profile completion"),
        (100, "First investment"),
        (50, "Risk assessment completed"),
        (200, "7-day login streak"),
    ]
    
    for points, reason in rewards:
        gamification.add_reward_points(user_id, points, reason)
    
    # Mark some milestones as completed
    milestones = [
        (MilestoneType.SAVINGS, 10000, "First ₹10,000 saved"),
        (MilestoneType.INVESTMENT, 1, "First investment"),
        (MilestoneType.GOAL, 1, "First goal set"),
    ]
    
    for milestone_type, target_value, reason in milestones:
        gamification.check_milestone_completion(
            user_id=user_id,
            milestone_type=milestone_type,
            progress_value=target_value
        )
    
    logger.info(f"Gamification initialized for user {user_id}")

# Function to be called from the main app
def init() -> None:
    ""Initialize the database with demo data.""
    from app.db.session import SessionLocal
    
    db = SessionLocal()
    try:
        init_db(db)
    except Exception as e:
        logger.error(f"Error initializing database: {str(e)}")
        raise
    finally:
        db.close()

# For running this script directly
if __name__ == "__main__":
    import asyncio
    from app.db.session import SessionLocal
    
    db = SessionLocal()
    try:
        asyncio.run(init_db(db))
    finally:
        db.close()
