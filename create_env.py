#!/usr/bin/env python3
"""
Script to create the .env file with development configuration.
"""

import os

def create_env_file():
    """Create .env file with development configuration."""
    
    env_content = """# Database Configuration
POSTGRES_USER=fin
POSTGRES_PASSWORD=fin
POSTGRES_DB=fintech
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
DATABASE_URL=postgresql://fin:fin@localhost:5432/fintech

# JWT Configuration
JWT_SECRET=dev_secret_key_change_in_production
ACCESS_TOKEN_EXPIRE_MINUTES=60
REFRESH_TOKEN_EXPIRE_DAYS=7

# Application URLs
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:8000

# External APIs
COINGECKO_BASE=https://api.coingecko.com/api/v3
MFAPI_BASE=https://api.mfapi.in

# Demo User Credentials
DEMO_USER_EMAIL=demo@fin.com
DEMO_USER_PASSWORD=Demo@1234
FIRST_SUPERUSER_EMAIL=demo@fin.com
FIRST_SUPERUSER_PASSWORD=Demo@1234

# PgAdmin Configuration
PGADMIN_DEFAULT_EMAIL=admin@admin.com
PGADMIN_DEFAULT_PASSWORD=admin

# Development Settings
DEBUG=true
ENVIRONMENT=development
"""
    
    # Write .env file
    with open('.env', 'w') as f:
        f.write(env_content)
    
    print("✅ Created .env file with development configuration")
    print("📝 Please review and modify the .env file if needed")

if __name__ == "__main__":
    create_env_file()
