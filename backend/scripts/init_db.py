#!/usr/bin/env python3
"""
Database initialization script.
This script runs migrations and seeds the database with demo data.
"""

import os
import sys
import logging
from pathlib import Path

# Add the app directory to the Python path
app_dir = Path(__file__).parent.parent
sys.path.insert(0, str(app_dir))

from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.db.init_db import init_db
from app.db.base import Base
from app.core.database import engine

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def run_migrations():
    """Run Alembic migrations"""
    try:
        import alembic.config
        import alembic.command
        
        # Get the alembic.ini path
        alembic_ini_path = app_dir / "alembic.ini"
        
        # Create Alembic configuration
        alembic_cfg = alembic.config.Config(str(alembic_ini_path))
        alembic_cfg.set_main_option("script_location", str(app_dir / "migrations"))
        
        # Run upgrade to head
        logger.info("Running database migrations...")
        alembic.command.upgrade(alembic_cfg, "head")
        logger.info("Migrations completed successfully")
        
    except Exception as e:
        logger.warning(f"Migration failed, creating tables directly: {e}")
        # Fallback: create tables directly
        Base.metadata.create_all(bind=engine)
        logger.info("Tables created directly")

def main():
    """Main initialization function"""
    logger.info("Starting database initialization...")
    
    # Run migrations
    run_migrations()
    
    # Initialize demo data
    db = SessionLocal()
    try:
        init_db(db)
        logger.info("Database initialization completed successfully")
    except Exception as e:
        logger.error(f"Error initializing database: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    main()
