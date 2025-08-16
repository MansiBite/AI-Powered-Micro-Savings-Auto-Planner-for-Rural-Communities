from typing import Any, List, Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app import crud, models
from app.schemas import investment as investment_schemas
from app.schemas.base import Msg
from app.schemas.recommendation import RecommendationResponse
from app.api import deps
from app.core.config import settings

router = APIRouter()

# Investment Portfolio Endpoints

@router.get("/portfolio", response_model=investment_schemas.InvestmentPortfolio)
def get_investment_portfolio(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """Get the current user's investment portfolio."""
    # Get all investments for the current user
    investments = crud.investment.get_multi_by_owner(
        db, owner_id=current_user.id
    )
    
    # Calculate portfolio summary
    total_invested = sum(inv.amount for inv in investments)
    current_value = sum(inv.current_value for inv in investments)
    total_return = current_value - total_invested
    return_percentage = (total_return / total_invested * 100) if total_invested > 0 else 0
    
    # Group by investment type
    by_type = {}
    for inv in investments:
        if inv.investment_type not in by_type:
            by_type[inv.investment_type] = {
                "amount": 0,
                "current_value": 0,
                "return_amount": 0,
                "return_percentage": 0,
                "count": 0
            }
        by_type[inv.investment_type]["amount"] += inv.amount
        by_type[inv.investment_type]["current_value"] += inv.current_value
        by_type[inv.investment_type]["count"] += 1
    
    # Calculate returns for each type
    for inv_type in by_type:
        amount = by_type[inv_type]["amount"]
        current_val = by_type[inv_type]["current_value"]
        by_type[inv_type]["return_amount"] = current_val - amount
        by_type[inv_type]["return_percentage"] = (
            (current_val - amount) / amount * 100
        ) if amount > 0 else 0
    
    return {
        "total_invested": total_invested,
        "current_value": current_value,
        "total_return": total_return,
        "return_percentage": return_percentage,
        "by_type": by_type,
        "investments": investments,
    }

@router.get("", response_model=List[investment_schemas.Investment])
def get_investments(
    current_user: models.User = Depends(deps.get_current_active_user),
    skip: int = 0,
    limit: int = 100,
    investment_type: Optional[str] = None,
    db: Session = Depends(deps.get_db),
) -> Any:
    """Get investments for the current user with optional filtering."""
    filters = {"owner_id": current_user.id}
    if investment_type:
        filters["investment_type"] = investment_type
    
    return crud.investment.get_multi(
        db, 
        skip=skip, 
        limit=limit,
        **filters
    )

@router.post("", response_model=investment_schemas.Investment)
def create_investment(
    *,
    db: Session = Depends(deps.get_db),
    investment_in: investment_schemas.InvestmentCreate,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Create a new investment."""
    # Set the owner to the current user
    investment_in.owner_id = current_user.id
    
    # If no current_value is provided, set it to the initial amount
    if not hasattr(investment_in, 'current_value') or investment_in.current_value is None:
        investment_in.current_value = investment_in.amount
    
    return crud.investment.create(db, obj_in=investment_in)

@router.get("/{investment_id}", response_model=investment_schemas.Investment)
def get_investment(
    investment_id: int,
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """Get a specific investment by ID."""
    investment = crud.investment.get(db, id=investment_id)
    if not investment:
        raise HTTPException(
            status_code=404,
            detail="Investment not found",
        )
    
    # Ensure the user owns this investment
    if investment.owner_id != current_user.id and not current_user.is_superuser:
        raise HTTPException(
            status_code=403,
            detail="Not enough permissions to access this investment",
        )
    
    return investment

@router.put("/{investment_id}", response_model=investment_schemas.Investment)
def update_investment(
    *,
    db: Session = Depends(deps.get_db),
    investment_id: int,
    investment_in: investment_schemas.InvestmentUpdate,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Update an investment."""
    investment = crud.investment.get(db, id=investment_id)
    if not investment:
        raise HTTPException(
            status_code=404,
            detail="Investment not found",
        )
    
    # Ensure the user owns this investment
    if investment.owner_id != current_user.id and not current_user.is_superuser:
        raise HTTPException(
            status_code=403,
            detail="Not enough permissions to update this investment",
        )
    
    return crud.investment.update(db, db_obj=investment, obj_in=investment_in)

@router.delete("/{investment_id}", response_model=Msg)
def delete_investment(
    *,
    db: Session = Depends(deps.get_db),
    investment_id: int,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Delete an investment."""
    investment = crud.investment.get(db, id=investment_id)
    if not investment:
        raise HTTPException(
            status_code=404,
            detail="Investment not found",
        )
    
    # Ensure the user owns this investment
    if investment.owner_id != current_user.id and not current_user.is_superuser:
        raise HTTPException(
            status_code=403,
            detail="Not enough permissions to delete this investment",
        )
    
    crud.investment.remove(db, id=investment_id)
    return {"msg": "Investment deleted successfully"}

# Investment Simulation Endpoint

@router.post("/simulate", response_model=investment_schemas.InvestmentListResponse)
def simulate_investment(
    *,
    simulation_params: investment_schemas.InvestmentSimulationParams,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Simulate an investment based on the provided parameters.
    
    This endpoint calculates the projected value of an investment over time
    based on initial amount, regular contributions, expected returns, and time horizon.
    """
    from app.services.investment_simulator import simulate_investment_growth
    
    try:
        result = simulate_investment_growth(
            initial_amount=simulation_params.initial_amount,
            monthly_contribution=simulation_params.monthly_contribution,
            years=simulation_params.years,
            expected_return_rate=simulation_params.expected_return_rate / 100,  # Convert percentage to decimal
            inflation_rate=simulation_params.inflation_rate / 100 if simulation_params.inflation_rate else 0.03,  # Default 3%
            tax_rate=simulation_params.tax_rate / 100 if simulation_params.tax_rate else 0.15,  # Default 15%
            fee_rate=simulation_params.fee_rate / 100 if simulation_params.fee_rate else 0.001,  # Default 0.1%
        )
        return result
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Error running simulation: {str(e)}",
        )

# Investment Recommendation Endpoint

@router.get("/recommendations", response_model=RecommendationResponse)
def get_investment_recommendations(
    current_user: models.User = Depends(deps.get_current_active_user),
    risk_profile: Optional[str] = None,
    investment_horizon: Optional[int] = None,
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Get personalized investment recommendations based on user profile and preferences.
    
    If no parameters are provided, the system will use the user's saved profile.
    """
    from app.services.investment_recommender import get_recommendations
    
    # Get user profile if no specific risk profile is provided
    if risk_profile is None or investment_horizon is None:
        user_profile = crud.user_profile.get_by_user_id(db, user_id=current_user.id)
        if not user_profile:
            # Create default profile if it doesn't exist
            user_profile = crud.user_profile.create_with_user(
                db, 
                obj_in=schemas.UserProfileCreate(), 
                user_id=current_user.id
            )
        
        risk_profile = risk_profile or user_profile.risk_tolerance or "moderate"
        
        # If investment horizon is not provided, default based on age
        if investment_horizon is None:
            # Default to 10 years if we can't calculate from age
            investment_horizon = 10
            
            # Try to calculate from user's age if available
            if user_profile.date_of_birth:
                from datetime import date
                today = date.today()
                age = today.year - user_profile.date_of_birth.year - (
                    (today.month, today.day) < 
                    (user_profile.date_of_birth.month, user_profile.date_of_birth.day)
                )
                
                # Simple rule of thumb: (65 - age) years until retirement
                investment_horizon = max(5, min(40, 65 - age))
    
    # Get recommendations based on risk profile and investment horizon
    recommendations = get_recommendations(
        risk_profile=risk_profile,
        investment_horizon=investment_horizon,
        current_investments=[]  # Could be populated with user's current investments
    )
    
    return recommendations
