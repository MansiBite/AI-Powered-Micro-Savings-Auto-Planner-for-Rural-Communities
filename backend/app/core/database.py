from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from typing import Generator
from .config import settings

# Import the Base class from the centralized location
from app.db.base_class import Base

# Create database engine
SQLALCHEMY_DATABASE_URL = settings.DATABASE_URL

# Create SQLAlchemy engine
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    pool_pre_ping=True,
    pool_size=20,
    max_overflow=10,
    pool_recycle=300,
    pool_timeout=30
)

# Create a SessionLocal class for database sessions
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db() -> Generator:
    """
    Dependency that provides DB session to path operations.
    
    Yields:
        Session: A database session.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
