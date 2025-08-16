from pydantic import BaseModel, Field, validator, HttpUrl
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

from .base import ResponseBase, SuccessResponse, ListResponse, Pagination

class TimeRange(str, Enum):
    """Time range for price history"""
    DAY = "1d"
    WEEK = "7d"
    MONTH = "30d"
    YEAR = "1y"
    FIVE_YEARS = "5y"
    MAX = "max"

class CryptoTradeType(str, Enum):
    """Type of crypto trade"""
    BUY = "buy"
    SELL = "sell"

class CryptoTradeStatus(str, Enum):
    """Status of a crypto trade"""
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"

class CryptoAssetBase(BaseModel):
    """Base schema for a cryptocurrency asset"""
    coin_id: str = Field(..., description="CoinGecko ID of the cryptocurrency")
    symbol: str = Field(..., description="Ticker symbol (e.g., BTC, ETH)")
    name: str = Field(..., description="Full name of the cryptocurrency")

class CryptoHoldingBase(BaseModel):
    """Base schema for cryptocurrency holding"""
    coin_id: str = Field(..., description="CoinGecko ID of the cryptocurrency")
    symbol: str = Field(..., description="Ticker symbol (e.g., BTC, ETH)")
    amount: float = Field(..., gt=0, description="Amount of cryptocurrency held")
    average_buy_price: float = Field(..., gt=0, description="Average buy price in USD")

class CryptoHoldingCreate(CryptoHoldingBase):
    """Schema for creating a new crypto holding"""
    pass

class CryptoHoldingUpdate(BaseModel):
    """Schema for updating a crypto holding"""
    amount: Optional[float] = Field(None, gt=0)
    average_buy_price: Optional[float] = Field(None, gt=0)

class CryptoHolding(CryptoHoldingBase):
    """Schema for crypto holding response"""
    id: int
    user_id: int
    current_price: Optional[float] = Field(None, description="Current price in USD")
    current_value: Optional[float] = Field(None, description="Current value in USD")
    profit_loss: Optional[float] = Field(None, description="Profit/loss in USD")
    profit_loss_percentage: Optional[float] = Field(None, description="Profit/loss in percentage")
    last_updated: Optional[datetime] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

class CryptoHoldingResponse(SuccessResponse):
    """Response schema for a single crypto holding"""
    data: CryptoHolding

class CryptoHoldingListResponse(ListResponse):
    """Response schema for paginated list of crypto holdings"""
    data: List[CryptoHolding]

class CryptoTradeBase(BaseModel):
    """Base schema for a crypto trade"""
    trade_type: CryptoTradeType
    coin_id: str = Field(..., description="CoinGecko ID of the cryptocurrency")
    symbol: str = Field(..., description="Ticker symbol (e.g., BTC, ETH)")
    amount: float = Field(..., gt=0, description="Amount of cryptocurrency")
    price_per_unit: float = Field(..., gt=0, description="Price per unit in USD")
    total_amount: float = Field(..., gt=0, description="Total amount in USD")
    fee: float = Field(0.0, ge=0, description="Trading fee in USD")
    notes: Optional[str] = Field(None, max_length=500)

class CryptoTradeCreate(CryptoTradeBase):
    """Schema for creating a new crypto trade"""
    pass

class CryptoTrade(CryptoTradeBase):
    """Schema for crypto trade response"""
    id: int
    user_id: int
    status: CryptoTradeStatus = CryptoTradeStatus.COMPLETED
    trade_date: datetime
    created_at: datetime
    
    class Config:
        from_attributes = True

class CryptoTradeResponse(SuccessResponse):
    """Response schema for a single crypto trade"""
    data: CryptoTrade

class CryptoTradeListResponse(ListResponse):
    """Response schema for paginated list of crypto trades"""
    data: List[CryptoTrade]

class CryptoPriceHistoryPoint(BaseModel):
    """Schema for a single price history data point"""
    timestamp: int
    price: float
    market_cap: Optional[float] = None
    total_volume: Optional[float] = None

class CryptoPriceHistoryResponse(SuccessResponse):
    """Response schema for cryptocurrency price history"""
    coin_id: str
    symbol: str
    name: str
    current_price: float
    price_change_24h: Optional[float] = None
    price_change_percentage_24h: Optional[float] = None
    market_cap: Optional[float] = None
    market_cap_rank: Optional[int] = None
    total_volume: Optional[float] = None
    price_history: List[CryptoPriceHistoryPoint]
    
    class Config:
        from_attributes = True

class CryptoMarketData(BaseModel):
    """Schema for cryptocurrency market data"""
    coin_id: str
    symbol: str
    name: str
    current_price: float
    price_change_24h: Optional[float] = None
    price_change_percentage_24h: Optional[float] = None
    market_cap: Optional[float] = None
    market_cap_rank: Optional[int] = None
    total_volume: Optional[float] = None
    image: Optional[HttpUrl] = None
    last_updated: Optional[datetime] = None

class CryptoMarketListResponse(SuccessResponse):
    """Response schema for list of cryptocurrencies with market data"""
    data: List[CryptoMarketData]
    pagination: Pagination

class CryptoTrendingCoin(BaseModel):
    """Schema for trending cryptocurrency"""
    coin_id: str
    symbol: str
    name: str
    market_cap_rank: Optional[int] = None
    thumb: Optional[HttpUrl] = None
    small: Optional[HttpUrl] = None
    large: Optional[HttpUrl] = None
    price_btc: Optional[float] = None

class CryptoTrendingResponse(SuccessResponse):
    """Response schema for trending cryptocurrencies"""
    coins: List[CryptoTrendingCoin]
    exchanges: List[Any] = []  # Placeholder for exchanges if needed

class CryptoGlobalData(BaseModel):
    """Schema for global cryptocurrency market data"""
    active_cryptocurrencies: int
    markets: int
    total_market_cap: Dict[str, float]  # currency: amount
    total_volume: Dict[str, float]  # currency: amount
    market_cap_percentage: Dict[str, float]  # coin_id: percentage
    market_cap_change_percentage_24h_usd: float
    updated_at: int

class CryptoGlobalDataResponse(SuccessResponse):
    """Response schema for global cryptocurrency market data"""
    data: CryptoGlobalData

class CryptoPortfolioHolding(BaseModel):
    """Schema for a single holding in a crypto portfolio"""
    coin_id: str
    symbol: str
    name: str
    amount: float
    current_price: float
    value: float
    allocation: float
    profit_loss: Optional[float] = None
    profit_loss_percentage: Optional[float] = None

class CryptoPortfolio(SuccessResponse):
    """Schema for cryptocurrency portfolio"""
    total_value: float
    total_invested: float
    total_profit_loss: float
    total_profit_loss_percentage: float
    holdings: List[CryptoPortfolioHolding]
    last_updated: datetime
    
    class Config:
        from_attributes = True
