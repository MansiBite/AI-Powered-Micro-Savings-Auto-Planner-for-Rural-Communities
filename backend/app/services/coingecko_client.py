import json
import os
from typing import Dict, List, Optional, Any, Union
import httpx
from fastapi import HTTPException, status
from datetime import datetime, timedelta

from app.core.config import settings
from app.schemas.crypto import (
    CryptoMarketData as CoinMarketData,
    CryptoPriceHistoryResponse as CoinPriceHistory,
    CryptoMarketData as CoinInfo,
    CryptoTrendingResponse as TrendingCoins,
    CryptoGlobalDataResponse as GlobalMarketData
)

class CoinGeckoClient:
    """Client for interacting with the CoinGecko API for cryptocurrency data."""
    
    def __init__(self, base_url: str = None):
        self.base_url = base_url or settings.COINGECKO_BASE_URL
        self.client = httpx.AsyncClient(base_url=self.base_url, timeout=30.0)
        self.api_key = os.getenv('COINGECKO_API_KEY', '')
    
    async def close(self):
        """Close the HTTP client."""
        await self.client.aclose()
    
    async def _make_request(self, endpoint: str, params: Optional[Dict] = None) -> Dict:
        """Make an HTTP request to the CoinGecko API."""
        try:
            headers = {
                "Content-Type": "application/json",
                "User-Agent": "FinTech-AI-Advisor/1.0"
            }
            
            # Add API key if available
            if self.api_key:
                headers["x-cg-pro-api-key"] = self.api_key
            
            response = await self.client.get(
                endpoint,
                params=params or {},
                headers=headers,
                follow_redirects=True
            )
            
            # Handle rate limiting
            if response.status_code == 429:
                retry_after = int(response.headers.get("Retry-After", 60))
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail={
                        "error": "Rate limit exceeded",
                        "retry_after_seconds": retry_after
                    }
                )
                
            response.raise_for_status()
            return response.json()
            
        except httpx.HTTPStatusError as e:
            status_code = e.response.status_code
            if status_code == 404:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="The requested cryptocurrency data was not found."
                )
            elif status_code == 429:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Rate limit exceeded. Please try again later."
                )
            else:
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail=f"Error fetching data from CoinGecko: {str(e)}"
                )
        except (httpx.RequestError, json.JSONDecodeError) as e:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"Error connecting to CoinGecko service: {str(e)}"
            )
    
    async def get_coin_list(self) -> List[Dict[str, Any]]:
        """Get list of all supported coins with basic info."""
        data = await self._make_request("/api/v3/coins/list")
        return data
    
    async def get_coin_market_data(
        self,
        vs_currency: str = "usd",
        ids: Optional[str] = None,
        category: Optional[str] = None,
        order: str = "market_cap_desc",
        per_page: int = 100,
        page: int = 1,
        sparkline: bool = False,
        price_change_percentage: Optional[str] = None
    ) -> List[CoinMarketData]:
        """Get current market data for coins."""
        params = {
            "vs_currency": vs_currency,
            "order": order,
            "per_page": per_page,
            "page": page,
            "sparkline": str(sparkline).lower(),
        }
        
        if ids:
            params["ids"] = ids
        if category:
            params["category"] = category
        if price_change_percentage:
            params["price_change_percentage"] = price_change_percentage
        
        data = await self._make_request("/api/v3/coins/markets", params=params)
        return [
            CoinMarketData(**coin_data) for coin_data in data
        ]
    
    async def get_coin_info(
        self,
        coin_id: str,
        localization: bool = True,
        tickers: bool = True,
        market_data: bool = True,
        community_data: bool = True,
        developer_data: bool = True,
        sparkline: bool = False
    ) -> CoinInfo:
        """Get detailed info about a specific coin."""
        params = {
            "localization": str(localization).lower(),
            "tickers": str(tickers).lower(),
            "market_data": str(market_data).lower(),
            "community_data": str(community_data).lower(),
            "developer_data": str(developer_data).lower(),
            "sparkline": str(sparkline).lower()
        }
        
        data = await self._make_request(f"/api/v3/coins/{coin_id}", params=params)
        return CoinInfo(**data)
    
    async def get_coin_price_history(
        self,
        coin_id: str,
        vs_currency: str = "usd",
        days: Union[int, str] = 30,
        interval: Optional[str] = None
    ) -> CoinPriceHistory:
        """Get historical market data for a coin."""
        params = {
            "vs_currency": vs_currency,
            "days": days
        }
        
        if interval:
            params["interval"] = interval
        
        data = await self._make_request(
            f"/api/v3/coins/{coin_id}/market_chart",
            params=params
        )
        
        return CoinPriceHistory(
            prices=data.get("prices", []),
            market_caps=data.get("market_caps", []),
            total_volumes=data.get("total_volumes", [])
        )
    
    async def get_coin_price(
        self,
        ids: List[str],
        vs_currencies: List[str],
        include_market_cap: bool = False,
        include_24hr_vol: bool = False,
        include_24hr_change: bool = False,
        include_last_updated_at: bool = False
    ) -> Dict[str, Any]:
        """Get current price of cryptocurrencies in other currencies."""
        params = {
            "ids": ",".join(ids),
            "vs_currencies": ",".join(vs_currencies),
            "include_market_cap": str(include_market_cap).lower(),
            "include_24hr_vol": str(include_24hr_vol).lower(),
            "include_24hr_change": str(include_24hr_change).lower(),
            "include_last_updated_at": str(include_last_updated_at).lower()
        }
        
        return await self._make_request("/api/v3/simple/price", params=params)
    
    async def get_trending_coins(self) -> TrendingCoins:
        """Get trending search coins."""
        data = await self._make_request("/api/v3/search/trending")
        return TrendingCoins(**data)
    
    async def get_global_market_data(self) -> GlobalMarketData:
        """Get global cryptocurrency market data."""
        data = await self._make_request("/api/v3/global")
        return GlobalMarketData(
            active_cryptocurrencies=data["data"].get("active_cryptocurrencies"),
            upcoming_icos=data["data"].get("upcoming_icos"),
            ongoing_icos=data["data"].get("ongoing_icos"),
            ended_icos=data["data"].get("ended_icos"),
            markets=data["data"].get("markets"),
            total_market_cap=data["data"].get("total_market_cap"),
            total_volume=data["data"].get("total_volume"),
            market_cap_percentage=data["data"].get("market_cap_percentage"),
            market_cap_change_percentage_24h_usd=data["data"].get("market_cap_change_percentage_24h_usd"),
            updated_at=data["data"].get("updated_at")
        )
    
    async def get_supported_vs_currencies(self) -> List[str]:
        """Get list of supported vs_currencies."""
        return await self._make_request("/api/v3/simple/supported_vs_currencies")

# Create a singleton instance
coingecko_client = CoinGeckoClient()

# Dependency to get the CoinGecko client
async def get_coingecko_client() -> CoinGeckoClient:
    """Dependency to get the CoinGecko client."""
    return coingecko_client
