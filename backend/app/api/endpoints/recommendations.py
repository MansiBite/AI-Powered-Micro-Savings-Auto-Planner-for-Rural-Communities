from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.api import deps
from app.services.recommendation_engine import get_recommendation_engine

router = APIRouter()

@router.get("/analyze-risk", response_model=schemas.RiskAssessment)
async def analyze_risk_profile(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Analyze the user's risk profile based on their profile and preferences.
    """
    try:
        engine = get_recommendation_engine(db)
        risk_assessment = await engine.analyze_risk_profile(current_user.id)
        return risk_assessment
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error analyzing risk profile: {str(e)}"
        )

@router.get("/portfolio", response_model=schemas.InvestmentRecommendation)
async def get_investment_recommendations(
    risk_profile: Optional[str] = None,
    investment_horizon: Optional[int] = None,
    amount: Optional[float] = None,
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Get personalized investment recommendations.
    
    - **risk_profile**: Optional override for risk profile (conservative, moderate, aggressive)
    - **investment_horizon**: Optional override for investment horizon in years
    - **amount**: Optional investment amount for more specific recommendations
    """
    try:
        engine = get_recommendation_engine(db)
        
        # Get recommendations from the engine
        recommendations = await engine.generate_recommendations(
            user_id=current_user.id,
            risk_profile=risk_profile,
            investment_horizon=investment_horizon,
            amount=amount
        )
        
        return recommendations
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating recommendations: {str(e)}"
        )

@router.get("/goals", response_model=List[schemas.InvestmentGoal])
async def get_investment_goals(
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Get the user's investment goals.
    """
    try:
        engine = get_recommendation_engine(db)
        goals = await engine._get_investment_goals(current_user.id)
        return goals
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching investment goals: {str(e)}"
        )

@router.post("/goals", response_model=schemas.InvestmentGoal)
async def create_investment_goal(
    goal_in: schemas.InvestmentGoalCreate,
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Create a new investment goal.
    """
    try:
        # In a real implementation, this would save to the database
        # For now, we'll just return the input with an ID
        return schemas.InvestmentGoal(
            id=1,  # Would come from database in a real implementation
            name=goal_in.name,
            target_amount=goal_in.target_amount,
            current_amount=goal_in.current_amount or 0,
            target_date=goal_in.target_date,
            priority=goal_in.priority or 1,
            description=goal_in.description or "",
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating investment goal: {str(e)}"
        )

@router.get("/clusters", response_model=Dict)
async def get_user_clusters(
    n_clusters: int = 3,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Cluster users based on their investment profiles (Admin only).
    
    - **n_clusters**: Number of clusters to create (default: 3)
    """
    try:
        engine = get_recommendation_engine(db)
        clusters = await engine.cluster_users(n_clusters=n_clusters)
        return clusters
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error clustering users: {str(e)}"
        )

@router.get("/simulate", response_model=schemas.InvestmentSimulationResult)
async def simulate_investment(
    initial_amount: float,
    monthly_contribution: float,
    years: int,
    expected_return: float,
    current_user: models.User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Simulate an investment over time.
    
    - **initial_amount**: Initial investment amount
    - **monthly_contribution**: Monthly contribution amount
    - **years**: Number of years to simulate
    - **expected_return**: Expected annual return rate (as a decimal, e.g., 0.07 for 7%)
    """
    try:
        # Validate inputs
        if initial_amount < 0 or monthly_contribution < 0 or years <= 0:
            raise ValueError("Invalid input parameters")
            
        # Calculate monthly return rate
        monthly_rate = (1 + expected_return) ** (1/12) - 1
        
        # Initialize variables
        months = years * 12
        current_value = initial_amount
        total_contributions = initial_amount
        
        # Initialize results
        simulation = []
        
        # Run simulation
        for month in range(1, months + 1):
            # Add monthly contribution at the beginning of the month
            current_value += monthly_contribution
            total_contributions += monthly_contribution
            
            # Apply returns at the end of the month
            current_value *= (1 + monthly_rate)
            
            # Record yearly results
            if month % 12 == 0 or month == months:
                year = month // 12
                if month % 12 != 0:
                    year = month / 12
                    
                simulation.append({
                    "year": year,
                    "value": current_value,
                    "contributions": total_contributions,
                    "interest_earned": current_value - total_contributions
                })
        
        # Calculate summary
        total_interest = current_value - total_contributions
        
        return {
            "initial_amount": initial_amount,
            "monthly_contribution": monthly_contribution,
            "years": years,
            "expected_return": expected_return,
            "final_value": current_value,
            "total_contributions": total_contributions,
            "total_interest": total_interest,
            "simulation": simulation,
            "timestamp": datetime.utcnow()
        }
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error running simulation: {str(e)}"
        )
