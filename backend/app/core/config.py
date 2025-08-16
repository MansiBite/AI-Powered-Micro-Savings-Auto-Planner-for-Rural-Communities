from pydantic_settings import BaseSettings
from typing import Optional
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Settings(BaseSettings):
    # Application settings
    APP_NAME: str = "AI-Powered Micro-Savings & Investment Advisor"
    DEBUG: bool = os.getenv("DEBUG", "False").lower() == "true"
    
    # API settings
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = os.getenv("JWT_SECRET", "dev_secret_key_change_in_production")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    ALGORITHM: str = "HS256"
    
    # Database settings
    POSTGRES_USER: str = os.getenv("POSTGRES_USER", "fin")
    POSTGRES_PASSWORD: str = os.getenv("POSTGRES_PASSWORD", "fin")
    POSTGRES_DB: str = os.getenv("POSTGRES_DB", "fintech")
    POSTGRES_HOST: str = os.getenv("POSTGRES_HOST", "postgres")
    POSTGRES_PORT: str = os.getenv("POSTGRES_PORT", "5432")
    # Use the DATABASE_URL from environment if provided, otherwise construct it from components
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        f"postgresql://{POSTGRES_USER}:{POSTGRES_PASSWORD}@{POSTGRES_HOST}:{POSTGRES_PORT}/{POSTGRES_DB}"
    )
    
    # Ensure the DATABASE_URL is properly formatted
    if not DATABASE_URL.startswith('postgresql://'):
        DATABASE_URL = f"postgresql://{DATABASE_URL}"
    
    # External APIs
    COINGECKO_BASE_URL: str = os.getenv("COINGECKO_BASE", "https://api.coingecko.com/api/v3")
    MFAPI_BASE_URL: str = os.getenv("MFAPI_BASE", "https://api.mfapi.in/v1")
    
    # Frontend URL for CORS
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:5173")
    
    # First superuser
    FIRST_SUPERUSER_EMAIL: str = os.getenv("FIRST_SUPERUSER_EMAIL", "demo@fin.com")
    FIRST_SUPERUSER_PASSWORD: str = os.getenv("FIRST_SUPERUSER_PASSWORD", "Demo@1234")
    
    class Config:
        case_sensitive = True

settings = Settings()
