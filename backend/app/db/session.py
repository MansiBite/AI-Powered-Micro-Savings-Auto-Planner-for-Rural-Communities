from app.core.database import SessionLocal, get_db

# Re-export for backward compatibility
__all__ = ["SessionLocal", "get_db"]
