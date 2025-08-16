from datetime import timedelta, datetime
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, status, Response, Request, Body
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from jose import JWTError

from app import crud, models
from app.api import deps
from app.core import security
from app.core.config import settings
from app.core.security import get_password_hash
from app.schemas.base import Token, User, UserCreate, Msg
from app.schemas.auth import TokenResponse, RefreshTokenRequest
from app.db.session import SessionLocal

router = APIRouter()

@router.post("/login", response_model=TokenResponse)
def login_access_token(
    response: Response,
    db: Session = Depends(deps.get_db),
    form_data: OAuth2PasswordRequestForm = Depends(),
) -> Any:
    """OAuth2 compatible token login, get an access token for future requests"""
    # Check if user exists and password is correct
    user = crud.user.authenticate(
        db, email=form_data.username, password=form_data.password
    )
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect email or password",
        )
    elif not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        user.id, expires_delta=access_token_expires
    )
    
    # Create refresh token
    refresh_token_expires = timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    refresh_token = security.create_refresh_token(
        user.id, expires_delta=refresh_token_expires
    )
    
    # Set refresh token as HTTP-only cookie
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,  # in seconds
        samesite="lax",
        secure=not settings.DEBUG,  # Only send over HTTPS in production
    )
    
    # Update user's last login time
    user = crud.user.update_login_time(db, db_obj=user)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }

@router.post("/refresh-token", response_model=TokenResponse)
def refresh_token(
    request: Request,
    db: Session = Depends(deps.get_db),
) -> Any:
    """Refresh access token using refresh token from cookies"""
    refresh_token = request.cookies.get("refresh_token")
    if not refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token is missing",
        )
    
    try:
        payload = security.verify_token(refresh_token)
        if payload.get("type") != "refresh":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type",
            )
        
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token",
            )
        
        user = crud.user.get(db, id=user_id)
        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found or inactive",
            )
        
        # Create new access token
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = security.create_access_token(
            user.id, expires_delta=access_token_expires
        )
        
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": user,
        }
    except JWTError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        ) from e

@router.post("/register", response_model=User)
def create_user(
    *,
    db: Session = Depends(deps.get_db),
    user_in: UserCreate,
) -> Any:
    """Create new user"""
    # Check if user with this email already exists
    user = crud.user.get_by_email(db, email=user_in.email)
    if user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The user with this email already exists in the system.",
        )
    
    # Create user
    user = crud.user.create(db, obj_in=user_in)
    
    # Create user profile with default values
    # Create default profile with empty values
    profile_in = {"risk_tolerance": "medium", "investment_goals": "long_term_growth"}
    crud.user_profile.create_with_user(db, obj_in=profile_in, user_id=user.id)
    
    # Create default settings
    settings_in = {"notifications_enabled": True, "theme": "light"}
    crud.user_settings.create_with_user(db, obj_in=settings_in, user_id=user.id)
    
    # Generate email verification token (if email verification is enabled)
    if settings.EMAILS_ENABLED and user_in.email:
        token = security.generate_email_verification_token(user.email)
        # In a real app, send email with verification link
        # send_email_verification(user.email, token)
    
    # Generate welcome email (if enabled)
    if settings.EMAILS_ENABLED and user_in.email:
        # In a real app, send welcome email
        # send_welcome_email(user.email, user.full_name)
        pass
    
    return user

@router.post("/logout")
def logout(response: Response):
    """Logout user by removing refresh token cookie"""
    response.delete_cookie("refresh_token")
    return {"message": "Successfully logged out"}

@router.post("/forgot-password", response_model=Msg)
def forgot_password(
    email_in: str,
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Password Recovery
    """
    user = crud.user.get_by_email(db, email=email_in.email)
    
    if not user:
        # Don't reveal that the user doesn't exist
        return {"msg": "If this email is registered, you will receive a password reset link."}
    
    # Generate password reset token
    password_reset_token = security.generate_password_reset_token(email=email_in.email)
    
    # In a real app, send email with reset link
    # send_reset_password_email(email=email_in.email, token=password_reset_token)
    
    return {"msg": "If this email is registered, you will receive a password reset link."}

@router.post("/reset-password/", response_model=Msg)
def reset_password(
    token: str = Body(...),
    new_password: str = Body(...),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Reset password
    """
    email = security.verify_password_reset_token(token)
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired token",
        )
    
    user = crud.user.get_by_email(db, email=email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    
    # Update password
    hashed_password = get_password_hash(new_password)
    user.hashed_password = hashed_password
    user.updated_at = datetime.utcnow()
    db.add(user)
    db.commit()
    
    # In a real app, send email notification
    # send_password_changed_notification(email=email)
    
    return {"msg": "Password updated successfully"}

@router.post("/verify-email/", response_model=Msg)
def verify_email(
    token: str = Body(...),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Verify email
    """
    email = security.verify_email_verification_token(token)
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired token",
        )
    
    user = crud.user.get_by_email(db, email=email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    
    if user.is_verified:
        return {"msg": "Email already verified"}
    
    # Update user as verified
    user.is_verified = True
    user.verified_at = datetime.utcnow()
    db.add(user)
    db.commit()
    
    return {"msg": "Email verified successfully"}
