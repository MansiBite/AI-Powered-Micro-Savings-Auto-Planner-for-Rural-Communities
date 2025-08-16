# Import the centralized database configuration
from app.core.database import engine, SessionLocal, get_db
from app.db.base_class import Base

# Import all models to ensure they are registered with SQLAlchemy
from app.models import user, investment, crypto, gamification
