from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional
from datetime import datetime

from .base import UserBase, UserCreate, User, Token, LoginRequest, LoginResponse, ErrorResponse, SuccessResponse

class RegisterRequest(UserCreate):
    """Schema for user registration request"""
    password_confirm: str = Field(..., min_length=8, max_length=100)
    
    @validator('password_confirm')
    def passwords_match(cls, v, values, **kwargs):
        if 'password' in values and v != values['password']:
            raise ValueError('Passwords do not match')
        return v

class RegisterResponse(SuccessResponse):
    """Schema for user registration response"""
    user: User
    access_token: str
    token_type: str = "bearer"

class ForgotPasswordRequest(BaseModel):
    """Schema for forgot password request"""
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    """Schema for resetting password"""
    token: str
    new_password: str = Field(..., min_length=8, max_length=100)
    confirm_password: str = Field(..., min_length=8, max_length=100)
    
    @validator('confirm_password')
    def passwords_match(cls, v, values, **kwargs):
        if 'new_password' in values and v != values['new_password']:
            raise ValueError('Passwords do not match')
        return v

class TokenPayload(BaseModel):
    """Payload stored in JWT token"""
    sub: Optional[int] = None  # user id
    email: Optional[str] = None
    exp: Optional[datetime] = None
    
class TokenResponse(SuccessResponse):
    """Schema for token response"""
    access_token: str
    token_type: str = "bearer"
    user: User
    
class RefreshTokenRequest(BaseModel):
    """Schema for refresh token request"""
    refresh_token: str

class VerifyEmailRequest(BaseModel):
    """Schema for email verification request"""
    token: str

class ChangePasswordRequest(BaseModel):
    """Schema for changing password"""
    current_password: str
    new_password: str = Field(..., min_length=8, max_length=100)
    confirm_password: str = Field(..., min_length=8, max_length=100)
    
    @validator('confirm_password')
    def passwords_match(cls, v, values, **kwargs):
        if 'new_password' in values and v != values['new_password']:
            raise ValueError('New passwords do not match')
        return v
    
    @validator('new_password')
    def new_password_different(cls, v, values, **kwargs):
        if 'current_password' in values and v == values['current_password']:
            raise ValueError('New password must be different from current password')
        return v
