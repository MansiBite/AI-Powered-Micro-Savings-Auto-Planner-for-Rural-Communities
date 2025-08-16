from typing import Any, Dict, List, Optional, Union
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app import crud, models
from app.api import deps
from app.services.coingecko_client import get_coingecko_client, CoinGeckoClient
from app.core.config import settings
from app.schemas.crypto import (
    CryptoMarketData, 
    CryptoPriceHistoryResponse, 
    CryptoPortfolio, 
    CryptoTrendingResponse
)
from app.schemas.base import Msg as BaseMsg

router = APIRouter()

# Market Data Endpoints

@router.get("/market-data", response_model=List[CryptoMarketData])
async def get_market_data(
    vs_currency: str = "usd",
    ids: Optional[str] = None,
    category: Optional[str] = None,
    order: str = "market_cap_desc",
    per_page: int = Query(100, le=250),
    page: int = 1,
    sparkline: bool = False,
    price_change_percentage: Optional[str] = None,
    client: CoinGeckoClient = Depends(get_coingecko_client),
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get current market data for cryptocurrencies.
    
    - **vs_currency**: The target currency of market data (usd, eur, jpy, etc.)
    - **ids**: Filter by coin ids (comma-separated string). Example: 'bitcoin,ethereum'
    - **category**: Filter by coin category. Example: 'decentralized_finance_defi'
    - **order**: Sort results by field. Default: market_cap_desc. 
      Valid values: market_cap_desc, market_cap_asc, volume_asc, volume_desc, id_asc, id_desc
    - **per_page**: Total results per page (1-250)
    - **page**: Page number for pagination
    - **sparkline**: Include sparkline 7 days data
    - **price_change_percentage**: Include price change percentage in specified time period.
      Comma-separated values. Example: '1h,24h,7d,30d,1y'
    """
    try:
        return await client.get_coin_market_data(
            vs_currency=vs_currency,
            ids=ids,
            category=category,
            order=order,
            per_page=per_page,
            page=page,
            sparkline=sparkline,
            price_change_percentage=price_change_percentage
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching market data: {str(e)}"
        )

@router.get("/global", response_model=Dict[str, Any])
async def get_global_market_data(
    client: CoinGeckoClient = Depends(get_coingecko_client),
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Get global cryptocurrency market data."""
    try:
        return await client.get_global_market_data()
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching global market data: {str(e)}"
        )

# Coin Information Endpoints

@router.get("/coins/{coin_id}", response_model=Dict[str, Any])
async def get_coin_info(
    coin_id: str,
    client: CoinGeckoClient = Depends(get_coingecko_client),
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get detailed information about a specific cryptocurrency.
    
    - **coin_id**: The coin id (e.g., 'bitcoin', 'ethereum')
    """
    try:
        return await client.get_coin_info(coin_id=coin_id)
    except HTTPException as e:
        if e.status_code == 404:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Cryptocurrency with id '{coin_id}' not found"
            )
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching coin info: {str(e)}"
        )

@router.get("/coins/{coin_id}/market-chart", response_model=CryptoPriceHistoryResponse)
async def get_coin_market_chart(
    coin_id: str,
    vs_currency: str = "usd",
    days: Union[int, str] = 30,
    interval: Optional[str] = None,
    client: CoinGeckoClient = Depends(get_coingecko_client),
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get historical market data for a specific cryptocurrency.
    
    - **coin_id**: The coin id (e.g., 'bitcoin', 'ethereum')
    - **vs_currency**: The target currency of market data (usd, eur, jpy, etc.)
    - **days**: Data up to number of days ago (e.g. 1,14,30,max)
    - **interval**: Data interval. Possible values: daily
    """
    try:
        return await client.get_coin_price_history(
            coin_id=coin_id,
            vs_currency=vs_currency,
            days=days,
            interval=interval
        )
    except HTTPException as e:
        if e.status_code == 404:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Cryptocurrency with id '{coin_id}' not found"
            )
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching coin market chart: {str(e)}"
        )

# Portfolio Endpoints

@router.get("/portfolio", response_model=CryptoPortfolio)
async def get_crypto_portfolio(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
    client: CoinGeckoClient = Depends(get_coingecko_client),
) -> Any:
    """
    Get the user's cryptocurrency portfolio with current values.
    """
    try:
        # Get user's crypto holdings from the database
        holdings = crud.crypto_holding.get_multi_by_owner(
            db, owner_id=current_user.id
        )
        
        if not holdings:
            return {
                "total_value": 0,
                "total_invested": 0,
                "total_profit_loss": 0,
                "total_profit_loss_percentage": 0,
                "holdings": [],
                "last_updated": datetime.utcnow()
            }
        
        # Get current prices for all coins in the portfolio
        coin_ids = list({h.coin_id for h in holdings if h.coin_id})
        prices = await client.get_coin_price(
            ids=coin_ids,
            vs_currencies=["usd"],
            include_market_cap=False,
            include_24hr_vol=False,
            include_24hr_change=True
        )
        
        portfolio_value = 0
        total_invested = 0
        portfolio_holdings = []
        
        # Calculate current value for each holding
        for holding in holdings:
            if not holding.coin_id or holding.coin_id not in prices:
                continue
                
            current_price = prices[holding.coin_id]["usd"]
            price_change_24h = prices[holding.coin_id].get("usd_24h_change", 0)
            
            current_value = holding.quantity * current_price
            invested_value = holding.average_buy_price * holding.quantity
            profit_loss = current_value - invested_value
            profit_loss_percentage = (profit_loss / invested_value * 100) if invested_value > 0 else 0
            
            portfolio_value += current_value
            total_invested += invested_value
            
            portfolio_holdings.append({
                "id": holding.id,
                "coin_id": holding.coin_id,
                "symbol": holding.coin_symbol.upper(),
                "name": holding.coin_name,
                "quantity": holding.quantity,
                "average_buy_price": holding.average_buy_price,
                "current_price": current_price,
                "price_change_24h": price_change_24h,
                "current_value": current_value,
                "invested_value": invested_value,
                "profit_loss": profit_loss,
                "profit_loss_percentage": profit_loss_percentage,
                "allocation": 0,  # Will be calculated after we have total value
                "last_updated": holding.updated_at or holding.created_at
            })
        
        # Calculate allocation percentages
        for holding in portfolio_holdings:
            if portfolio_value > 0:
                holding["allocation"] = (holding["current_value"] / portfolio_value) * 100
        
        total_profit_loss = portfolio_value - total_invested
        total_profit_loss_percentage = (
            (total_profit_loss / total_invested * 100) 
            if total_invested > 0 
            else 0
        )
        
        return {
            "total_value": portfolio_value,
            "total_invested": total_invested,
            "total_profit_loss": total_profit_loss,
            "total_profit_loss_percentage": total_profit_loss_percentage,
            "holdings": portfolio_holdings,
            "last_updated": datetime.utcnow()
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching portfolio: {str(e)}"
        )

# Watchlist Endpoints

@router.get("/watchlist", response_model=List[CryptoMarketData])
async def get_watchlist(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
    client: CoinGeckoClient = Depends(get_coingecko_client),
) -> Any:
    """
    Get the user's cryptocurrency watchlist with current market data.
    """
    try:
        # Get user's watchlist from the database
        watchlist = crud.crypto_watchlist.get_multi_by_owner(
            db, owner_id=current_user.id
        )
        
        if not watchlist:
            return []
        
        # Get current market data for all coins in the watchlist
        coin_ids = [w.coin_id for w in watchlist if w.coin_id]
        if not coin_ids:
            return []
            
        # Get detailed market data for each coin
        market_data = await client.get_coin_market_data(
            ids=",".join(coin_ids),
            vs_currency="usd",
            order="market_cap_desc",
            per_page=len(coin_ids),
            page=1,
            sparkline=False,
            price_change_percentage="24h,7d"
        )
        
        return market_data
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching watchlist: {str(e)}"
        )

@router.post("/watchlist/{coin_id}", response_model=BaseMsg)
async def add_to_watchlist(
    coin_id: str,
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
    client: CoinGeckoClient = Depends(get_coingecko_client),
) -> Any:
    """
    Add a cryptocurrency to the user's watchlist.
    """
    try:
        # Verify the coin exists by trying to get its info
        coin_info = await client.get_coin_info(coin_id=coin_id)
        
        # Check if already in watchlist
        existing = crud.crypto_watchlist.get_by_coin(
            db, owner_id=current_user.id, coin_id=coin_id
        )
        
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"{coin_info.name} is already in your watchlist"
            )
        
        # Add to watchlist
        crud.crypto_watchlist.create(
            db,
            obj_in={
                "owner_id": current_user.id,
                "coin_id": coin_id,
                "coin_name": coin_info.name,
                "coin_symbol": coin_info.symbol
            }
        )
        
        return {"msg": f"{coin_info.name} added to watchlist"}
        
    except HTTPException as e:
        if e.status_code == 404:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Cryptocurrency with id '{coin_id}' not found"
            )
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error adding to watchlist: {str(e)}"
        )

@router.delete("/watchlist/{coin_id}", response_model=BaseMsg)
async def remove_from_watchlist(
    coin_id: str,
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Remove a cryptocurrency from the user's watchlist.
    """
    watchlist_item = crud.crypto_watchlist.get_by_coin(
        db, owner_id=current_user.id, coin_id=coin_id
    )
    
    if not watchlist_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Coin not found in watchlist"
        )
    
    crud.crypto_watchlist.remove(db, id=watchlist_item.id)
    
    return {"msg": f"{watchlist_item.coin_name} removed from watchlist"}

# Trending and Discovery Endpoints

@router.get("/trending", response_model=CryptoTrendingResponse)
async def get_trending_coins(
    client: CoinGeckoClient = Depends(get_coingecko_client),
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get trending search coins (top-7) on CoinGecko as searched by users in the last 24 hours.
    """
    try:
        return await client.get_trending_coins()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching trending coins: {str(e)}"
        )

@router.get("/search", response_model=List[Dict[str, Any]])
async def search_coins(
    query: str,
    client: CoinGeckoClient = Depends(get_coingecko_client),
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Search for cryptocurrencies by name or symbol.
    """
    try:
        # First try to get a list of all coins
        all_coins = await client.get_coin_list()
        
        # Filter coins by query (case-insensitive search in name and symbol)
        query = query.lower()
        results = [
            {
                "id": coin["id"],
                "name": coin["name"],
                "symbol": coin["symbol"].upper(),
            }
            for coin in all_coins
            if query in coin["name"].lower() or query in coin["symbol"].lower()
        ]
        
        return results[:10]  # Limit to top 10 results
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error searching coins: {str(e)}"
        )
