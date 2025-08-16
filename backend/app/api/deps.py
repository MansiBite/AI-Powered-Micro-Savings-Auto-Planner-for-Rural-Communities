from typing import Generator, Optional, Union

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, SecurityScopes
from jose import JWTError
from pydantic import ValidationError
from sqlalchemy.orm import Session

from app.core import security
from app.core.config import settings
from app.core.database import SessionLocal
from app.models.user import User
from app.schemas.base import TokenData, UserRole

# OAuth2 scheme for token authentication
oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login",
    scopes={
        "user": "Read information about the current user.",
        "admin": "Admin access to all operations.",
    },
)

# Database dependency
def get_db() -> Generator:
    """Dependency that provides DB session to path operations"""
    try:
        db = SessionLocal()
        yield db
    finally:
        db.close()

async def get_current_user(
    security_scopes: SecurityScopes,
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Dependency to get the current authenticated user.
    
    Args:
        security_scopes: Security scopes required for the endpoint
        token: JWT token from the Authorization header
        db: Database session
        
    Returns:
        User: The authenticated user
        
    Raises:
        HTTPException: If authentication fails or user doesn't have required scopes
    """
    if security_scopes.scopes:
        authenticate_value = f'Bearer scope=\"{security_scopes.scope_str}\"'
    else:
        authenticate_value = "Bearer"
    
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": authenticate_value},
    )
    
    try:
        payload = security.verify_token(token)
        if payload is None:
            raise credentials_exception
        
        token_data = TokenData(**payload)
        if token_data.sub is None:
            raise credentials_exception
    except (JWTError, ValidationError) as e:
        raise credentials_exception from e
    
    user = db.query(User).filter(User.id == int(token_data.sub)).first()
    if user is None:
        raise credentials_exception
    
    # Check if the token was issued before the user's last password reset
    if user.last_password_reset and token_data.iat < int(user.last_password_reset.timestamp()):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token is no longer valid. Please log in again.",
            headers={"WWW-Authenticate": authenticate_value},
        )
    
    # Check if the user is active
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user",
        )
    
    # Check scopes if any are required
    if security_scopes.scopes:
        if not token_data.scopes:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions",
                headers={"WWW-Authenticate": authenticate_value},
            )
        
        # Check if the token has all the required scopes
        for scope in security_scopes.scopes:
            if scope not in token_data.scopes:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Not enough permissions. Required scope: {scope}",
                    headers={"WWW-Authenticate": authenticate_value},
                )
    
    return user

def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    """Dependency to get the current active user.
    
    Args:
        current_user: The current authenticated user
        
    Returns:
        User: The active user
        
    Raises:
        HTTPException: If the user is inactive
    """
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

def get_current_active_superuser(
    current_user: User = Depends(get_current_user),
) -> User:
    """Dependency to get the current active superuser.
    
    Args:
        current_user: The current authenticated user
        
    Returns:
        User: The active superuser
        
    Raises:
        HTTPException: If the user is not a superuser or is inactive
    """
    if not current_user.is_superuser:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="The user doesn't have enough privileges",
        )
    return current_user

def get_current_user_with_optional_auth(
    token: Optional[str] = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> Optional[User]:
    """Dependency that returns the current user if authenticated, None otherwise.
    
    Args:
        token: Optional JWT token from the Authorization header
        db: Database session
        
    Returns:
        Optional[User]: The authenticated user if token is valid, None otherwise
    """
    if not token:
        return None
    
    try:
        payload = security.verify_token(token)
        if payload is None:
            return None
            
        token_data = TokenData(**payload)
        if token_data.sub is None:
            return None
            
        user = db.query(User).filter(User.id == int(token_data.sub)).first()
        if user is None or not user.is_active:
            return None
            
        # Check if the token was issued before the user's last password reset
        if user.last_password_reset and token_data.iat < int(user.last_password_reset.timestamp()):
            return None
            
        return user
    except (JWTError, ValidationError):
        return None
