from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from typing import List
import uvicorn
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="AI-Powered Micro-Savings & Investment Advisor",
    description="Backend API for the FinTech application",
    version="1.0.0",
)

# CORS middleware configuration
origins = [
    "http://localhost:5173",  # Default Vite dev server
    "http://localhost:3000",  # Default CRA dev server
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# OAuth2 scheme for token authentication
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

# Root endpoint
@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Welcome to the AI-Powered Micro-Savings & Investment Advisor API",
        "status": "running",
        "docs": "/docs"
    }

# Import and include routers
from app.api.endpoints import health, auth, users, investments, crypto, recommendations

# Health check endpoint
app.include_router(health.router, tags=["Health"])

# Other endpoints
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/users", tags=["Users"])
app.include_router(investments.router, prefix="/investments", tags=["Investments"])
app.include_router(crypto.router, prefix="/crypto", tags=["Crypto"])
app.include_router(recommendations.router, prefix="/recommendations", tags=["Recommendations"])

# Run the application
if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
