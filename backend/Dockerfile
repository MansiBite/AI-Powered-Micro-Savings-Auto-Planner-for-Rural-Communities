# Use an official Python runtime as a parent image
FROM python:3.9-slim

# Set environment variables
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONPATH="/app" \
    PYTHONFAULTHANDLER=1 \
    PYTHONHASHSEED=random \
    PIP_NO_CACHE_DIR=off \
    PIP_DISABLE_PIP_VERSION_CHECK=on \
    PIP_DEFAULT_TIMEOUT=100

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    netcat-openbsd \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Install pip and setuptools
RUN pip install --no-cache-dir --upgrade pip setuptools wheel

# Copy requirements first to leverage Docker cache
COPY requirements.txt .

# Install Python dependencies
ENV PYTHONPATH=/app
RUN pip install --no-cache-dir -r requirements.txt && \
    pip install --no-cache-dir --force-reinstall alembic==1.10.2 && \
    python -c "import alembic; print(f'Alembic installed at: {alembic.__file__}')"""

# Copy the rest of the application
COPY . .

# Create a script to run migrations
RUN echo '#!/bin/sh\n\
if [ "$RUN_MIGRATIONS" = "true" ]; then \
    echo "Running migrations..." \
    cd /app && \
    PYTHONPATH=/app alembic -c /app/alembic.ini upgrade head \
fi' > /usr/local/bin/run-migrations && \
    chmod +x /usr/local/bin/run-migrations

# Expose the port the app runs on
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

# Command to run the application with PostgreSQL check
CMD ["/bin/sh", "-c", "\
    echo 'Waiting for PostgreSQL...' && \
    until nc -z $POSTGRES_SERVER 5432; do \
      echo 'PostgreSQL is unavailable - sleeping' && \
      sleep 1; \
    done && \
    if [ \"$RUN_MIGRATIONS\" = \"true\" ]; then \
        echo 'Running migrations...' && \
        PYTHONPATH=/app python -m alembic.config -c /app/alembic.ini upgrade head; \
    fi && \
    echo 'Starting server...' && \
    PYTHONPATH=/app uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"]
