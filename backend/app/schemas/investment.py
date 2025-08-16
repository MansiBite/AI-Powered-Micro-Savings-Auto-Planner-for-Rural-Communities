from pydantic import BaseModel, Field, validator, HttpUrl
from typing import Optional, List, Dict, Any, Union
from datetime import date, datetime
from enum import Enum

from .base import ResponseBase, SuccessResponse, ListResponse, Pagination

class InvestmentType(str, Enum):
    FIXED_DEPOSIT = "fixed_deposit"
    MUTUAL_FUND = "mutual_fund"
    CRYPTO = "crypto"
    STOCKS = "stocks"
    BONDS = "bonds"

class InvestmentStatus(str, Enum):
    ACTIVE = "active"
    MATURED = "matured"
    CANCELLED = "cancelled"
    WITHDRAWN = "withdrawn"

class InvestmentBase(BaseModel):
    """Base schema for investment"""
    name: str = Field(..., max_length=100, description="Name of the investment")
    investment_type: InvestmentType
    amount: float = Field(..., gt=0, description="Initial investment amount")
    start_date: date = Field(default_factory=date.today)
    end_date: Optional[date] = None
    interest_rate: Optional[float] = Field(
        None, 
        ge=0, 
        le=100, 
        description="Annual interest rate in percentage"
    )
    metadata: Optional[Dict[str, Any]] = Field(
        None, 
        description="Additional metadata specific to the investment type"
    )

class InvestmentCreate(InvestmentBase):
    """Schema for creating a new investment"""
    pass

class InvestmentUpdate(BaseModel):
    """Schema for updating an investment"""
    name: Optional[str] = Field(None, max_length=100)
    amount: Optional[float] = Field(None, gt=0)
    end_date: Optional[date] = None
    interest_rate: Optional[float] = Field(None, ge=0, le=100)
    status: Optional[InvestmentStatus] = None
    metadata: Optional[Dict[str, Any]] = None

class Investment(InvestmentBase):
    """Schema for investment response"""
    id: int
    user_id: int
    current_value: float = Field(..., description="Current value of the investment")
    status: InvestmentStatus = InvestmentStatus.ACTIVE
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class InvestmentResponse(SuccessResponse):
    """Response schema for a single investment"""
    data: Investment

class InvestmentListResponse(ListResponse):
    """Response schema for paginated list of investments"""
    data: List[Investment]

class InvestmentStats(BaseModel):
    """Schema for investment statistics"""
    total_invested: float = 0.0
    total_value: float = 0.0
    total_returns: float = 0.0
    roi: float = 0.0  # Return on Investment in percentage
    by_type: Dict[str, float] = {}
    
    class Config:
        from_attributes = True

class InvestmentStatsResponse(SuccessResponse):
    """Response schema for investment statistics"""
    data: InvestmentStats


class InvestmentSimulationParams(BaseModel):
    """Parameters for investment simulation"""
    initial_amount: float = Field(..., gt=0, description="Initial investment amount")
    monthly_contribution: float = Field(0.0, ge=0, description="Monthly contribution amount")
    years: int = Field(..., gt=0, le=50, description="Investment period in years")
    expected_return_rate: float = Field(
        ..., 
        gt=0, 
        le=50, 
        description="Expected annual return rate in percentage"
    )
    inflation_rate: Optional[float] = Field(
        3.0, 
        ge=0, 
        le=20, 
        description="Expected annual inflation rate in percentage"
    )
    tax_rate: Optional[float] = Field(
        None,
        ge=0,
        le=100,
        description="Tax rate in percentage (if applicable)"
    )
    fee_rate: Optional[float] = Field(
        None,
        ge=0,
        le=10,
        description="Annual fee rate in percentage (if applicable)"
    )


class InvestmentSimulationRequest(InvestmentSimulationParams):
    """Schema for investment simulation request"""
    initial_amount: float = Field(..., gt=0, description="Initial investment amount")
    monthly_contribution: float = Field(0.0, ge=0, description="Monthly contribution amount")
    years: int = Field(..., gt=0, le=50, description="Investment period in years")
    expected_return_rate: float = Field(
        ..., 
        gt=0, 
        le=50, 
        description="Expected annual return rate in percentage"
    )
    inflation_rate: float = Field(
        3.0, 
        ge=0, 
        le=20, 
        description="Expected annual inflation rate in percentage"
    )
    
    @validator('expected_return_rate')
    def validate_return_rate(cls, v):
        if v > 30:  # Warn about unusually high return rates
            print("Warning: Expected return rate seems unusually high")
        return v

class InvestmentSimulationResult(BaseModel):
    """Schema for investment simulation result"""
    total_invested: float
    total_value: float
    total_interest: float
    yearly_breakdown: List[Dict[str, float]]
    
    class Config:
        from_attributes = True

class InvestmentPortfolio(BaseModel):
    """Schema for investment portfolio summary"""
    total_invested: float
    current_value: float
    total_return: float
    return_percentage: float
    by_type: Dict[str, Dict[str, float]]
    investments: List[Any]
    
    class Config:
        from_attributes = True


class InvestmentSimulationResponse(SuccessResponse):
    """Response schema for investment simulation"""
    data: InvestmentSimulationResult

class MutualFundScheme(BaseModel):
    """Schema for mutual fund scheme details"""
    scheme_code: str
    scheme_name: str
    category: Optional[str] = None
    fund_house: Optional[str] = None
    nav: Optional[float] = None
    last_updated: Optional[date] = None
    
    class Config:
        from_attributes = True

class MutualFundSearchResponse(SuccessResponse):
    """Response schema for mutual fund search"""
    data: List[MutualFundScheme]
