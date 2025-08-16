import os
import sys
import pytest
from pathlib import Path
from typing import Generator
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import StaticPool

# Add the backend directory to the Python path
backend_dir = str(Path(__file__).parent.parent)
if backend_dir not in sys.path:
    sys.path.append(backend_dir)

from app.main import app
from app.core.config import settings
from app.db.base_class import Base
from app.db.session import get_db
from app.core.security import get_password_hash

# Override the database URL for testing
TEST_SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

# Create a test engine with SQLite in-memory database
test_engine = create_engine(
    TEST_SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

# Create test session factory
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

# Import all models to ensure they are registered with SQLAlchemy
from app.models.user import User, UserProfile, Transaction
from app.models.investment import Investment
from app.models.crypto import CryptoHolding, CryptoTrade
from app.models.gamification import Badge, UserBadge, Milestone, Streak

# Create all tables
Base.metadata.create_all(bind=test_engine)

# Override the get_db dependency to use the test database
def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

# Apply the override
app.dependency_overrides[get_db] = override_get_db

# Test client with overridden dependencies
client = TestClient(app)

# Fixtures
@pytest.fixture(scope="function")
def db() -> Generator[Session, None, None]:
    """Create a new database session for testing."""
    # Create all tables
    Base.metadata.create_all(bind=test_engine)
    
    # Create a new connection with a transaction
    connection = test_engine.connect()
    transaction = connection.begin()
    session = TestingSessionLocal(bind=connection)
    
    # Start a nested transaction
    nested = connection.begin_nested()
    
    # If the application code calls session.commit, it will end the nested
    # transaction. Need to start a new one when that happens.
    @event.listens_for(session, 'after_transaction_end')
    def end_savepoint(session, transaction):
        nonlocal nested
        if not nested.is_active:
            nested = connection.begin_nested()
    
    yield session
    
    # Cleanup
    session.close()
    transaction.rollback()
    connection.close()
    
    # Drop all data after the test
    Base.metadata.drop_all(bind=test_engine)

@pytest.fixture(scope="function")
def test_user(db: Session):
    """Create a test user."""
    user = User(
        email="test@example.com",
        hashed_password=get_password_hash("testpassword"),
        full_name="Test User",
        is_active=True,
        role="user"
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Create user profile
    profile = UserProfile(
        user_id=user.id,
        date_of_birth="1990-01-01",
        phone_number="+1234567890",
        address="123 Test St"
    )
    db.add(profile)
    db.commit()
    db.refresh(user)
    
    return user

# Fixture to get an authenticated client
@pytest.fixture(scope="function")
def authenticated_client(client, test_user):
    # Login to get the token
    login_data = {
        "username": "test@example.com",
        "password": "testpassword"
    }
    response = client.post("/auth/login", data=login_data)
    assert response.status_code == 200
    token = response.json()["access_token"]
    
    # Set the authorization header
    client.headers.update({"Authorization": f"Bearer {token}"})
    return client
