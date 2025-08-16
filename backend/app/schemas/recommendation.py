from pydantic import BaseModel, Field, HttpUrl
from typing import List, Dict, Optional, Any, Union
from datetime import date, datetime
from enum import Enum

from .base import ResponseBase, SuccessResponse, ListResponse

class RiskTolerance(str, Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"

class InvestmentGoal(str, Enum):
    RETIREMENT = "retirement"
    HOUSE = "house"
    EDUCATION = "education"
    VACATION = "vacation"
    EMERGENCY = "emergency"
    WEALTH_BUILDING = "wealth_building"
    OTHER = "other"

class InvestmentHorizon(str, Enum):
    SHORT_TERM = "short_term"  # 0-3 years
    MEDIUM_TERM = "medium_term"  # 3-7 years
    LONG_TERM = "long_term"  # 7+ years

class RecommendationBase(BaseModel):
    """Base schema for investment recommendations"""
    user_id: int
    risk_tolerance: RiskTolerance
    investment_goals: List[InvestmentGoal]
    investment_horizon: InvestmentHorizon
    initial_investment: float = Field(..., gt=0)
    monthly_contribution: float = Field(0.0, ge=0)

class RecommendationCreate(RecommendationBase):
    """Schema for creating a new recommendation"""
    pass

class AssetAllocation(BaseModel):
    """Schema for asset allocation in a recommendation"""
    asset_class: str  # e.g., "stocks", "bonds", "crypto", "fixed_income", "real_estate"
    percentage: float  # 0-100
    tickers: Optional[List[str]] = None  # Specific tickers for this asset class
    etfs: Optional[List[str]] = None  # Specific ETFs for this asset class
    description: Optional[str] = None  # Description of why this allocation is recommended

class RecommendedPortfolio(BaseModel):
    """Schema for recommended portfolio"""
    allocations: List[AssetAllocation]
    expected_return: float  # Annual expected return in percentage
    expected_volatility: float  # Annual expected volatility in percentage
    sharpe_ratio: Optional[float] = None  # Risk-adjusted return metric

class Recommendation(RecommendationBase):
    """Schema for recommendation response"""
    id: int
    recommended_portfolio: RecommendedPortfolio
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class RecommendationResponse(SuccessResponse):
    """Response schema for a single recommendation"""
    data: Recommendation

class RecommendationListResponse(ListResponse):
    """Response schema for paginated list of recommendations"""
    data: List[Recommendation]

class RiskAssessmentQuestion(BaseModel):
    """Schema for risk assessment questions"""
    id: int
    question: str
    options: List[Dict[str, Union[str, int]]]  # { "text": "...", "score": 1-5 }
    
class RiskAssessmentResponse(SuccessResponse):
    """Response schema for risk assessment"""
    questions: List[RiskAssessmentQuestion]
    total_questions: int

class RiskProfileResult(BaseModel):
    """Schema for risk profile result"""
    risk_tolerance: RiskTolerance
    risk_score: int  # 1-10
    description: str
    recommended_asset_allocation: Dict[str, float]  # asset_class: percentage
    
class RiskProfileResponse(SuccessResponse):
    """Response schema for risk profile"""
    data: RiskProfileResult

class InvestmentSuggestion(BaseModel):
    """Schema for investment suggestion"""
    symbol: str
    name: str
    asset_class: str
    allocation_percentage: float  # 0-100
    current_price: Optional[float] = None
    one_year_return: Optional[float] = None
    expense_ratio: Optional[float] = None  # For funds/ETFs
    risk_level: Optional[RiskTolerance] = None

class InvestmentSuggestionsResponse(SuccessResponse):
    """Response schema for investment suggestions"""
    data: List[InvestmentSuggestion]

class PortfolioRebalancingRecommendation(BaseModel):
    """Schema for portfolio rebalancing recommendation"""
    current_allocation: Dict[str, float]  # asset_class: percentage
    target_allocation: Dict[str, float]  # asset_class: percentage
    rebalancing_actions: List[Dict[str, Any]]  # List of actions to take
    
class PortfolioRebalancingResponse(SuccessResponse):
    """Response schema for portfolio rebalancing"""
    data: PortfolioRebalancingRecommendation

class MarketCondition(str, Enum):
    BULL = "bull"
    BEAR = "bear"
    SIDEWAYS = "sideways"
    VOLATILE = "volatile"

class MarketInsight(BaseModel):
    """Schema for market insights"""
    current_condition: MarketCondition
    outlook: str  # Short description of market outlook
    recommended_actions: List[str]  # List of recommended actions
    affected_asset_classes: Dict[str, str]  # asset_class: impact (positive/negative/neutral)
    
class MarketInsightResponse(SuccessResponse):
    """Response schema for market insights"""
    data: MarketInsight

class AIDrivenInsight(BaseModel):
    """Schema for AI-driven insights"""
    insight_type: str  # e.g., "savings_opportunity", "risk_alert", etc.
    title: str
    description: str
    priority: str  # "high", "medium", "low"
    action_items: List[str]
    related_assets: Optional[List[str]] = None
    
class AIDrivenInsightsResponse(SuccessResponse):
    """Response schema for AI-driven insights"""
    data: List[AIDrivenInsight]


class RiskAssessment(BaseModel):
    """Schema for risk assessment results."""
    risk_score: float
    risk_category: str
    description: str


class PortfolioAllocation(BaseModel):
    """Schema for portfolio allocation details."""
    asset_class: str
    percentage: float
    amount: Optional[float] = None
    description: str
    recommended_products: List[str]


class InvestmentRecommendation(BaseModel):
    """Schema for investment recommendations."""
    risk_profile: str
    risk_score: float
    investment_horizon_years: int
    portfolio_allocation: List[PortfolioAllocation]
    investment_goals: List[Dict[str, Any]]
    last_updated: datetime
