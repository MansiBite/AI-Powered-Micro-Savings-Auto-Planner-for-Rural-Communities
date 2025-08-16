import json
from typing import Dict, List, Optional, Any
import httpx
from fastapi import HTTPException, status

from app.core.config import settings
from app.schemas.investment import MutualFundScheme, MutualFundNavHistory

class MFAPIClient:
    """Client for interacting with the MFAPI.in API for mutual fund data."""
    
    def __init__(self, base_url: str = None):
        self.base_url = base_url or settings.MFAPI_BASE_URL
        self.client = httpx.AsyncClient(base_url=self.base_url, timeout=30.0)
    
    async def close(self):
        """Close the HTTP client."""
        await self.client.aclose()
    
    async def _make_request(self, endpoint: str, params: Optional[Dict] = None) -> Dict:
        """Make an HTTP request to the MFAPI.in API."""
        try:
            headers = {
                "Content-Type": "application/json",
                "User-Agent": "FinTech-AI-Advisor/1.0"
            }
            
            response = await self.client.get(
                endpoint,
                params=params,
                headers=headers,
                follow_redirects=True
            )
            
            response.raise_for_status()
            return response.json()
            
        except httpx.HTTPStatusError as e:
            status_code = e.response.status_code
            if status_code == 404:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="The requested mutual fund data was not found."
                )
            elif status_code == 429:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Rate limit exceeded. Please try again later."
                )
            else:
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail=f"Error fetching data from MFAPI.in: {str(e)}"
                )
        except (httpx.RequestError, json.JSONDecodeError) as e:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"Error connecting to MFAPI.in service: {str(e)}"
            )
    
    async def get_all_schemes(self) -> List[MutualFundScheme]:
        """Get a list of all mutual fund schemes."""
        data = await self._make_request("/api/v1/schemes")
        return [
            MutualFundScheme(
                scheme_code=item.get("scheme_code"),
                scheme_name=item.get("scheme_name"),
                fund_house=item.get("fund_house"),
                scheme_type=item.get("scheme_type"),
                scheme_category=item.get("scheme_category"),
                nav=item.get("nav"),
                last_updated=item.get("last_updated"),
                risk_level=item.get("risk_level"),
                aum=item.get("aum"),
                expense_ratio=item.get("expense_ratio"),
                returns_1yr=item.get("returns_1yr"),
                returns_3yr=item.get("returns_3yr"),
                returns_5yr=item.get("returns_5yr")
            )
            for item in data.get("data", [])
        ]
    
    async def get_scheme_details(self, scheme_code: str) -> MutualFundScheme:
        """Get details for a specific mutual fund scheme."""
        data = await self._make_request(f"/api/v1/schemes/{scheme_code}")
        scheme_data = data.get("data", {})
        return MutualFundScheme(**scheme_data)
    
    async def get_nav_history(
        self, 
        scheme_code: str, 
        start_date: Optional[str] = None, 
        end_date: Optional[str] = None
    ) -> List[MutualFundNavHistory]:
        """Get NAV history for a mutual fund scheme."""
        params = {}
        if start_date:
            params["start_date"] = start_date
        if end_date:
            params["end_date"] = end_date
            
        data = await self._make_request(
            f"/api/v1/schemes/{scheme_code}/nav-history",
            params=params
        )
        
        return [
            MutualFundNavHistory(
                date=item.get("date"),
                nav=item.get("nav"),
                nav_change=item.get("nav_change"),
                nav_change_pct=item.get("nav_change_pct")
            )
            for item in data.get("data", [])
        ]
    
    async def search_schemes(
        self, 
        query: str, 
        limit: int = 10
    ) -> List[MutualFundScheme]:
        """Search for mutual fund schemes by name or code."""
        data = await self._make_request(
            "/api/v1/search",
            params={"q": query, "limit": limit}
        )
        return [
            MutualFundScheme(
                scheme_code=item.get("scheme_code"),
                scheme_name=item.get("scheme_name"),
                fund_house=item.get("fund_house"),
                scheme_type=item.get("scheme_type")
            )
            for item in data.get("data", [])
        ]
    
    async def get_top_performing_schemes(
        self, 
        category: Optional[str] = None,
        period: str = "1y",
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """Get top performing mutual fund schemes."""
        params = {"period": period, "limit": limit}
        if category:
            params["category"] = category
            
        data = await self._make_request(
            "/api/v1/top-performing",
            params=params
        )
        return data.get("data", [])
    
    async def get_scheme_returns(
        self, 
        scheme_code: str,
        period: str = "1y"
    ) -> Dict[str, float]:
        """Get returns for a specific scheme over different time periods."""
        data = await self._make_request(
            f"/api/v1/schemes/{scheme_code}/returns",
            params={"period": period}
        )
        return data.get("data", {})

# Create a singleton instance
mfapi_client = MFAPIClient()

# Dependency to get the MFAPI client
async def get_mfapi_client() -> MFAPIClient:
    """Dependency to get the MFAPI client."""
    return mfapi_client
