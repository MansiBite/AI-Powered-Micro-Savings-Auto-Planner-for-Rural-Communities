"""
Schemas package initialization.
Exports all schemas for easy access.
"""
from .base import (
    # Base schemas
    ResponseBase,
    Pagination,
    OrderDirection,
    SuccessResponse,
    ListResponse,
    ErrorResponse,
    
    # User related
    UserBase,
    User,
    UserCreate,
    UserUpdate,
    UserInDB,
    UserResponse,
    
    # Auth related
    Token,
    TokenData,
    TokenPayload,
    Msg,
    LoginRequest,
    LoginResponse,
    RefreshTokenRequest,
    VerifyEmailRequest,
    ChangePasswordRequest,
    ResetPasswordRequest,
    ResetPasswordConfirm,
    
    # Investment Goal related
    InvestmentGoalBase,
    InvestmentGoalCreate,
    InvestmentGoalUpdate,
    InvestmentGoal,
    
    # Investment Simulation related
    InvestmentSimulationResult,
)

from .user import (
    # User profile related
    UserProfileBase,
    UserProfileCreate,
    UserProfileUpdate,
    UserProfile,
    UserProfileResponse,
    UserResponse,
    UserListResponse,
    UserStats,
    UserDashboardResponse,
    
    # Notification related
    NotificationPreference,
    
    # Settings related
    UserSettings,
    UserSettingsUpdate,
    UserSettingsResponse,
    
    # Auth related
    ChangePasswordRequest,
)

from .investment import (
    # Investment enums
    InvestmentType,
    InvestmentStatus,
    
    # Investment schemas
    InvestmentBase,
    InvestmentCreate,
    InvestmentUpdate,
    Investment,  # This is the main Investment model used in endpoints
    InvestmentResponse,
    InvestmentListResponse,
    InvestmentStats,
    InvestmentStatsResponse,
    InvestmentSimulationParams,
    InvestmentSimulationRequest,
    InvestmentSimulationResult,
    InvestmentSimulationResponse,
    InvestmentPortfolio,
    MutualFundScheme,
    MutualFundSearchResponse,
)

from .recommendation import (
    # Enums
    RiskTolerance,
    InvestmentGoal,
    InvestmentHorizon,
    MarketCondition,
    
    # Risk Assessment
    RiskAssessment,
    RiskAssessmentQuestion,
    RiskAssessmentResponse,
    RiskProfileResult,
    RiskProfileResponse,
    
    # Portfolio and Allocation
    PortfolioAllocation,
    AssetAllocation,
    RecommendedPortfolio,
    
    # Recommendations
    RecommendationBase,
    RecommendationCreate,
    Recommendation,
    RecommendationResponse,
    RecommendationListResponse,
    
    # Investment related
    InvestmentSuggestion,
    InvestmentSuggestionsResponse,
    
    # Portfolio Management
    PortfolioRebalancingRecommendation,
    PortfolioRebalancingResponse,
    
    # Market and AI Insights
    MarketInsight,
    MarketInsightResponse,
    AIDrivenInsight,
    AIDrivenInsightsResponse,
    
    # Main schemas
    InvestmentRecommendation,
)

# Re-export all schemas
__all__ = [
    # Base schemas
    'ResponseBase',
    'Pagination',
    'SuccessResponse',
    'ListResponse',
    'ErrorResponse',
    'OrderDirection',
    
    # User related
    'User',
    'UserBase',
    'UserCreate',
    'UserUpdate',
    'UserInDB',
    'UserResponse',
    
    # Profile related
    'UserProfileBase',
    'UserProfileCreate',
    'UserProfileUpdate',
    'UserProfileResponse',
    
    # Settings related
    'UserSettings',
    'UserSettingsUpdate',
    'UserSettingsResponse',
    'NotificationPreference',
    
    # Auth related
    'Token',
    'TokenData',
    'TokenPayload',
    'Msg',
    'LoginRequest',
    'LoginResponse',
    'RefreshTokenRequest',
    'VerifyEmailRequest',
    'ChangePasswordRequest',
    'ResetPasswordRequest',
    'ResetPasswordConfirm',
    
    # Investment related
    'InvestmentType',
    'InvestmentStatus',
    'Investment',
    'InvestmentBase',
    'InvestmentCreate',
    'InvestmentUpdate',
    'InvestmentResponse',
    'InvestmentListResponse',
    'InvestmentStats',
    'InvestmentStatsResponse',
    'InvestmentSimulationParams',
    'InvestmentSimulationRequest',
    'InvestmentSimulationResult',
    'InvestmentSimulationResponse',
    'InvestmentPortfolio',
    'MutualFundScheme',
    'MutualFundSearchResponse',
    
    # Investment Goal related
    'InvestmentGoalBase',
    'InvestmentGoalCreate',
    'InvestmentGoalUpdate',
    'InvestmentGoal',
    
    # Investment Simulation related
    'InvestmentSimulationResult',
    
    # Recommendation related
    'RiskTolerance',
    'InvestmentGoal',
    'InvestmentHorizon',
    'MarketCondition',
    'RiskAssessment',
    'RiskAssessmentQuestion',
    'RiskAssessmentResponse',
    'RiskProfileResult',
    'RiskProfileResponse',
    'PortfolioAllocation',
    'AssetAllocation',
    'RecommendedPortfolio',
    'RecommendationBase',
    'RecommendationCreate',
    'Recommendation',
    'RecommendationResponse',
    'RecommendationListResponse',
    'InvestmentSuggestion',
    'InvestmentSuggestionsResponse',
    'PortfolioRebalancingRecommendation',
    'PortfolioRebalancingResponse',
    'MarketInsight',
    'MarketInsightResponse',
    'AIDrivenInsight',
    'AIDrivenInsightsResponse',
    'InvestmentRecommendation',
]
