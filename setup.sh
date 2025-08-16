#!/bin/bash

# Exit on error
set -e

echo "🚀 Setting up FinTech AI Advisor..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "🔧 Creating .env file from .env.example..."
    cp .env.example .env
    echo "✅ Created .env file"
    echo "   Please update the .env file with your configuration"
    exit 0
fi

# Load environment variables
set -a
source .env
set +a

echo "🐳 Starting Docker containers..."
docker-compose up -d

echo "🔄 Waiting for PostgreSQL to be ready..."
until docker exec fintech_db pg_isready -U $POSTGRES_USER -d $POSTGRES_DB >/dev/null 2>&1; do
    echo "   PostgreSQL is not ready yet. Retrying in 5 seconds..."
    sleep 5
done

echo "✅ Setup complete!"
echo ""
echo "🌐 Access the application at:"
echo "   - Backend API: http://localhost:8000"
echo "   - API Docs: http://localhost:8000/docs"
echo "   - PgAdmin: http://localhost:5050"
echo ""
echo "🔑 Default credentials:"
echo "   - Demo User: $DEMO_USER_EMAIL / $DEMO_USER_PASSWORD"
echo "   - Admin User: $FIRST_SUPERUSER_EMAIL / $FIRST_SUPERUSER_PASSWORD"
echo ""
echo "🛑 To stop the application, run: docker-compose down"
