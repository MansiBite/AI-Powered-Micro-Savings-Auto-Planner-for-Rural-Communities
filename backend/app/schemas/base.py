from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional, List, Dict, Any, Union, ForwardRef
from datetime import datetime, date
from enum import Enum
from pydantic import field_validator

# Base schemas for common fields

class ResponseBase(BaseModel):
    """Base response schema with common fields"""
    success: bool = True
    message: Optional[str] = None
    
class Pagination(BaseModel):
    """Pagination information for list responses"""
    total: int
    page: int
    size: int
    total_pages: int
    
class OrderDirection(str, Enum):
    ASC = "asc"
    DESC = "desc"

class Token(BaseModel):
    """JWT token schema"""
    access_token: str
    token_type: str = "bearer"
    
class TokenData(BaseModel):
    """Token data schema"""
    user_id: Optional[int] = None
    email: Optional[str] = None

class TokenPayload(BaseModel):
    """Payload stored in JWT token"""
    sub: Optional[int] = None  # user id
    email: Optional[str] = None
    exp: Optional[datetime] = None
    
class UserRole(str, Enum):
    USER = "user"
    ADMIN = "admin"
    
class UserBase(BaseModel):
    """Base user schema"""
    email: EmailStr
    full_name: Optional[str] = None
    
class UserCreate(UserBase):
    """Schema for creating a new user"""
    password: str = Field(..., min_length=8, max_length=100)
    
class UserUpdate(BaseModel):
    """Schema for updating user information"""
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    password: Optional[str] = Field(None, min_length=8, max_length=100)
    
class UserInDBBase(ResponseBase):
    """Base schema for user in database"""
    id: int
    email: EmailStr
    is_active: bool = True
    is_superuser: bool = False
    full_name: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)
        
class User(UserInDBBase):
    """User schema for API responses"""
    pass

class UserInDB(UserInDBBase):
    """User schema for internal use (includes hashed password)"""
    hashed_password: str

class UserResponse(ResponseBase):
    """User response schema for API responses"""
    data: User
    profile: Optional[Dict[str, Any]] = None
    settings: Optional[Dict[str, Any]] = None

class UserProfileResponse(ResponseBase):
    """User profile response schema"""
    data: Dict[str, Any]

class UserSettingsResponse(ResponseBase):
    """User settings response schema"""
    data: Dict[str, Any]
    
class LoginRequest(BaseModel):
    """Schema for login request"""
    email: EmailStr
    password: str
    
class LoginResponse(ResponseBase):
    """Schema for login response"""
    access_token: str
    token_type: str = "bearer"
    user: User
    
class ErrorResponse(ResponseBase):
    """Schema for error responses"""
    success: bool = False
    error: str
    details: Optional[Dict[str, Any]] = None
    
class Msg(ResponseBase):
    """Schema for simple message responses"""
    msg: str = ""

class SuccessResponse(ResponseBase):
    """Schema for success responses"""
    data: Optional[Union[Dict[str, Any], List[Any]]] = None
    
class ListResponse(SuccessResponse):
    """Schema for paginated list responses"""
    pagination: Pagination

class RefreshTokenRequest(BaseModel):
    """Schema for refresh token request"""
    refresh_token: str

class VerifyEmailRequest(BaseModel):
    """Schema for email verification request"""
    token: str

class ChangePasswordRequest(BaseModel):
    """Schema for change password request"""
    current_password: str
    new_password: str = Field(..., min_length=8, max_length=100)
    confirm_password: str = Field(..., min_length=8, max_length=100)

class ResetPasswordRequest(BaseModel):
    """Schema for password reset request"""
    email: EmailStr

class ResetPasswordConfirm(BaseModel):
    """Schema for password reset confirmation"""
    token: str
    new_password: str = Field(..., min_length=8, max_length=100)
    confirm_password: str = Field(..., min_length=8, max_length=100)

# User Profile Schemas
class UserProfileBase(BaseModel):
    """Base schema for user profile"""
    date_of_birth: Optional[date] = None
    phone_number: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    postal_code: Optional[str] = None
    bio: Optional[str] = None
    profile_picture: Optional[str] = None
    risk_tolerance: Optional[str] = None
    investment_goals: Optional[List[str]] = None
    time_horizon: Optional[str] = None
    
class UserProfileCreate(UserProfileBase):
    """Schema for creating a user profile"""
    pass

class UserProfileUpdate(UserProfileBase):
    """Schema for updating a user profile"""
    date_of_birth: Optional[date] = None
    phone_number: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    postal_code: Optional[str] = None
    bio: Optional[str] = None
    profile_picture: Optional[str] = None
    risk_tolerance: Optional[str] = None
    investment_goals: Optional[List[str]] = None
    time_horizon: Optional[str] = None

# User Settings Schemas
class UserSettingsBase(BaseModel):
    """Base schema for user settings"""
    email_notifications: bool = True
    push_notifications: bool = True
    sms_notifications: bool = False
    theme: str = "light"
    language: str = "en"
    timezone: str = "UTC"
    currency: str = "USD"
    
class UserSettingsCreate(UserSettingsBase):
    """Schema for creating user settings"""
    pass

class UserSettingsUpdate(UserSettingsBase):
    """Schema for updating user settings"""
    email_notifications: Optional[bool] = None
    push_notifications: Optional[bool] = None
    sms_notifications: Optional[bool] = None
    theme: Optional[str] = None
    language: Optional[str] = None
    timezone: Optional[str] = None
    currency: Optional[str] = None

class NotificationPreference(BaseModel):
    """Schema for notification preferences"""
    email_notifications: bool = True
    push_notifications: bool = True
    sms_notifications: bool = False
    marketing_emails: bool = False
    account_activity: bool = True
    price_alerts: bool = True
    news_updates: bool = True
    portfolio_updates: bool = True

class InvestmentBase(BaseModel):
    """Base schema for investments"""
    amount: float
    currency: str = "USD"
    investment_type: str
    name: str
    symbol: Optional[str] = None
    purchase_price: float
    current_price: Optional[float] = None
    quantity: float
    purchase_date: date
    sector: Optional[str] = None
    risk_level: Optional[str] = None
    notes: Optional[str] = None

class InvestmentCreate(InvestmentBase):
    """Schema for creating a new investment"""
    pass

class InvestmentUpdate(BaseModel):
    """Schema for updating an investment"""
    amount: Optional[float] = None
    current_price: Optional[float] = None
    quantity: Optional[float] = None
    notes: Optional[str] = None

class InvestmentInDB(InvestmentBase):
    """Schema for investment data in database"""
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class InvestmentPortfolio(BaseModel):
    """Schema for investment portfolio summary"""
    total_value: float
    total_invested: float
    total_profit_loss: float
    total_profit_loss_percentage: float
    investments: List[InvestmentInDB]
    asset_allocation: Dict[str, float]  # e.g., {"stocks": 60.5, "bonds": 30.0, "crypto": 9.5}
    sector_allocation: Dict[str, float]  # e.g., {"technology": 40.0, "healthcare": 30.0, ...}
    performance_history: Optional[Dict[str, float]] = None  # e.g., {"1d": 1.2, "1w": -0.5, "1m": 5.0, "1y": 15.2}

# Investment Goal Schemas
class InvestmentGoalBase(BaseModel):
    """Base schema for investment goals"""
    name: str
    target_amount: float
    current_amount: float = 0.0
    target_date: date
    priority: int = 1
    description: Optional[str] = None

class InvestmentGoalCreate(InvestmentGoalBase):
    """Schema for creating an investment goal"""
    pass

class InvestmentGoalUpdate(BaseModel):
    """Schema for updating an investment goal"""
    name: Optional[str] = None
    target_amount: Optional[float] = None
    current_amount: Optional[float] = None
    target_date: Optional[date] = None
    priority: Optional[int] = None
    description: Optional[str] = None

class InvestmentGoal(InvestmentGoalBase):
    """Schema for investment goal response"""
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# Investment Simulation Schemas
class InvestmentSimulationResult(BaseModel):
    """Schema for investment simulation results"""
    initial_amount: float
    monthly_contribution: float
    years: int
    expected_return: float
    final_value: float
    total_contributions: float
    total_returns: float
    simulation_data: List[Dict[str, Any]]  # Yearly breakdown
    
    class Config:
        from_attributes = True
