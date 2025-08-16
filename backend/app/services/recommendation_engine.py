import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple, Union

import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler, MinMaxScaler

from app import crud, models, schemas
from app.core.config import settings
from app.models.user import UserProfile
from app.schemas.recommendation import (
    InvestmentRecommendation,
    PortfolioAllocation,
    RiskAssessment,
    InvestmentGoal,
)

logger = logging.getLogger(__name__)

class InvestmentRecommendationEngine:
    """AI-powered investment recommendation engine."""
    
    def __init__(self, db):
        self.db = db
        self.risk_profiles = {
            "conservative": {
                "equity": 0.3,
                "fixed_income": 0.5,
                "cash": 0.2,
                "crypto": 0.0,
                "expected_return": 0.05,
                "max_drawdown": 0.1,
            },
            "moderate": {
                "equity": 0.5,
                "fixed_income": 0.3,
                "cash": 0.1,
                "crypto": 0.1,
                "expected_return": 0.07,
                "max_drawdown": 0.2,
            },
            "aggressive": {
                "equity": 0.6,
                "fixed_income": 0.2,
                "cash": 0.05,
                "crypto": 0.15,
                "expected_return": 0.1,
                "max_drawdown": 0.3,
            },
        }
        
        # Initialize with default values
        self.user_profile = None
        self.user_risk_score = 5  # 1-10 scale
        self.investment_horizon = 5  # years
        self.financial_goals = []
        self.current_portfolio = {}
    
    async def analyze_risk_profile(
        self, 
        user_id: int
    ) -> RiskAssessment:
        """
        Analyze user's risk profile based on their profile and questionnaire.
        
        Args:
            user_id: ID of the user to analyze
            
        Returns:
            RiskAssessment: User's risk profile analysis
        """
        # Get user profile and risk assessment
        self.user_profile = crud.user_profile.get_by_user_id(self.db, user_id=user_id)
        
        if not self.user_profile:
            raise ValueError("User profile not found")
        
        # Calculate risk score based on profile (1-10 scale)
        risk_score = 5  # Default
        
        # Adjust based on age (younger = higher risk tolerance)
        if self.user_profile.date_of_birth:
            age = (datetime.utcnow().date() - self.user_profile.date_of_birth).days / 365.25
            if age < 30:
                risk_score += 2
            elif age < 50:
                risk_score += 1
            else:
                risk_score -= 1
        
        # Adjust based on income stability
        if self.user_profile.income_stability == "high":
            risk_score += 1
        elif self.user_profile.income_stability == "low":
            risk_score -= 1
        
        # Adjust based on existing investments
        if self.user_profile.existing_investments:
            if "stocks" in self.user_profile.existing_investments.lower():
                risk_score += 1
            if "crypto" in self.user_profile.existing_investments.lower():
                risk_score += 2
        
        # Adjust based on self-reported risk tolerance
        if self.user_profile.risk_tolerance == "low":
            risk_score -= 2
        elif self.user_profile.risk_tolerance == "high":
            risk_score += 2
        
        # Cap the score between 1 and 10
        risk_score = max(1, min(10, risk_score))
        self.user_risk_score = risk_score
        
        # Determine risk profile category
        if risk_score <= 3:
            risk_category = "conservative"
        elif risk_score <= 7:
            risk_category = "moderate"
        else:
            risk_category = "aggressive"
        
        return RiskAssessment(
            risk_score=risk_score,
            risk_category=risk_category,
            description=self._get_risk_description(risk_category)
        )
    
    def _get_risk_description(self, risk_category: str) -> str:
        """Get a human-readable description of the risk category."""
        descriptions = {
            "conservative": (
                "You prefer safety over high returns and are comfortable with lower returns "
                "in exchange for capital preservation. Your portfolio will be weighted "
                "towards fixed income and cash equivalents."
            ),
            "moderate": (
                "You're willing to accept moderate risk for potentially higher returns. "
                "Your portfolio will include a balanced mix of equities and fixed income "
                "with some exposure to alternative assets."
            ),
            "aggressive": (
                "You're comfortable with high risk in pursuit of higher returns. "
                "Your portfolio will be weighted towards equities and may include "
                "more volatile assets like cryptocurrencies."
            ),
        }
        return descriptions.get(risk_category, "")
    
    async def generate_recommendations(
        self,
        user_id: int,
        risk_profile: Optional[str] = None,
        investment_horizon: Optional[int] = None,
        amount: Optional[float] = None
    ) -> InvestmentRecommendation:
        """
        Generate personalized investment recommendations.
        
        Args:
            user_id: ID of the user
            risk_profile: Optional override for risk profile
            investment_horizon: Optional override for investment horizon in years
            amount: Optional investment amount for more specific recommendations
            
        Returns:
            InvestmentRecommendation: Personalized investment recommendations
        """
        # Get or analyze user's risk profile
        if not risk_profile:
            risk_assessment = await self.analyze_risk_profile(user_id)
            risk_profile = risk_assessment.risk_category
        
        # Get investment horizon from profile or use default
        if not investment_horizon:
            if self.user_profile and self.user_profile.investment_horizon:
                investment_horizon = self.user_profile.investment_horizon
            else:
                investment_horizon = 5  # Default to 5 years
        
        # Get target allocation based on risk profile
        target_allocation = self._get_target_allocation(risk_profile)
        
        # Generate recommended portfolio
        portfolio = self._generate_portfolio(
            target_allocation, 
            amount=amount
        )
        
        # Get investment goals
        goals = await self._get_investment_goals(user_id)
        
        return InvestmentRecommendation(
            risk_profile=risk_profile,
            risk_score=self.user_risk_score,
            investment_horizon_years=investment_horizon,
            portfolio_allocation=portfolio,
            investment_goals=goals,
            last_updated=datetime.utcnow()
        )
    
    def _get_target_allocation(self, risk_profile: str) -> Dict[str, float]:
        """Get target asset allocation based on risk profile."""
        return self.risk_profiles.get(risk_profile, self.risk_profiles["moderate"])
    
    def _generate_portfolio(
        self, 
        target_allocation: Dict[str, float],
        amount: Optional[float] = None
    ) -> List[PortfolioAllocation]:
        """Generate portfolio allocation based on target percentages."""
        portfolio = []
        
        # Fixed Income allocation
        if target_allocation["fixed_income"] > 0:
            portfolio.append(
                PortfolioAllocation(
                    asset_class="fixed_income",
                    percentage=target_allocation["fixed_income"] * 100,
                    amount=amount * target_allocation["fixed_income"] if amount else None,
                    description=(
                        "Government bonds, corporate bonds, and other fixed income securities "
                        "that provide stable returns with lower risk."
                    ),
                    recommended_products=["Short-term bonds", "Corporate bond funds", "Fixed deposits"]
                )
            )
        
        # Equity allocation
        if target_allocation["equity"] > 0:
            portfolio.append(
                PortfolioAllocation(
                    asset_class="equity",
                    percentage=target_allocation["equity"] * 100,
                    amount=amount * target_allocation["equity"] if amount else None,
                    description=(
                        "Stocks and equity funds that offer higher growth potential "
                        "with higher volatility over the long term."
                    ),
                    recommended_products=["Index funds", "Large-cap stocks", "Dividend stocks"]
                )
            )
        
        # Crypto allocation
        if target_allocation.get("crypto", 0) > 0:
            portfolio.append(
                PortfolioAllocation(
                    asset_class="crypto",
                    percentage=target_allocation["crypto"] * 100,
                    amount=amount * target_allocation["crypto"] if amount else None,
                    description=(
                        "Cryptocurrencies and digital assets that offer high growth potential "
                        "with very high volatility. Recommended for long-term holdings only."
                    ),
                    recommended_products=["Bitcoin (BTC)", "Ethereum (ETH)", "Stablecoins"]
                )
            )
        
        # Cash allocation
        if target_allocation.get("cash", 0) > 0:
            portfolio.append(
                PortfolioAllocation(
                    asset_class="cash",
                    percentage=target_allocation["cash"] * 100,
                    amount=amount * target_allocation["cash"] if amount else None,
                    description=(
                        "Cash and cash equivalents for liquidity and emergency funds. "
                        "Offers the lowest risk and return."
                    ),
                    recommended_products=["High-yield savings", "Money market funds"]
                )
            )
        
        return portfolio
    
    async def _get_investment_goals(self, user_id: int) -> List[InvestmentGoal]:
        """Get or generate investment goals for the user."""
        # In a real implementation, this would fetch from the database
        # For now, we'll return some default goals
        return [
            InvestmentGoal(
                name="Emergency Fund",
                target_amount=10000,
                current_amount=2000,
                target_date=datetime.utcnow() + timedelta(days=365),
                priority=1,
                description="3-6 months of living expenses in a liquid account"
            ),
            InvestmentGoal(
                name="Retirement",
                target_amount=1000000,
                current_amount=50000,
                target_date=datetime.utcnow() + timedelta(days=365*30),  # 30 years
                priority=2,
                description="Long-term growth for retirement"
            )
        ]
    
    async def cluster_users(self, n_clusters: int = 3) -> Dict:
        """
        Cluster users based on their investment profiles.
        
        This can be used to provide more personalized recommendations
        based on similar users' behavior.
        
        Args:
            n_clusters: Number of clusters to create
            
        Returns:
            Dict: Cluster information and user assignments
        """
        # Get all user profiles
        user_profiles = crud.user_profile.get_multi(self.db)
        
        if not user_profiles:
            return {"n_clusters": 0, "clusters": []}
        
        # Prepare features for clustering
        features = []
        valid_profiles = []
        
        for profile in user_profiles:
            try:
                # Skip profiles without required data
                if not all([profile.risk_tolerance, profile.investment_horizon]):
                    continue
                    
                # Convert risk tolerance to numerical value
                risk_map = {"low": 1, "medium": 5, "high": 10}
                risk_score = risk_map.get(
                    profile.risk_tolerance.lower(), 
                    5  # Default to medium
                )
                
                # Create feature vector
                feature_vector = [
                    risk_score,
                    profile.investment_horizon or 5,
                    # Add more features as needed
                ]
                
                features.append(feature_vector)
                valid_profiles.append(profile)
                
            except Exception as e:
                logger.error(f"Error processing user profile {profile.id}: {str(e)}")
                continue
        
        if not features:
            return {"n_clusters": 0, "clusters": []}
        
        # Standardize features
        scaler = StandardScaler()
        features_scaled = scaler.fit_transform(features)
        
        # Apply K-means clustering
        kmeans = KMeans(n_clusters=min(n_clusters, len(features_scaled)), random_state=42)
        clusters = kmeans.fit_predict(features_scaled)
        
        # Prepare cluster information
        cluster_info = []
        for i in range(n_clusters):
            cluster_indices = [j for j, c in enumerate(clusters) if c == i]
            if not cluster_indices:
                continue
                
            cluster_profiles = [valid_profiles[j] for j in cluster_indices]
            cluster_risks = [
                p.risk_tolerance for p in cluster_profiles if p.risk_tolerance
            ]
            
            cluster_info.append({
                "cluster_id": i,
                "size": len(cluster_profiles),
                "avg_risk_tolerance": (
                    sum(risk_map.get(r.lower(), 5) for r in cluster_risks) / len(cluster_risks)
                    if cluster_risks else 5
                ),
                "avg_investment_horizon": (
                    sum(p.investment_horizon or 5 for p in cluster_profiles) / 
                    len(cluster_profiles)
                ),
                "user_ids": [p.user_id for p in cluster_profiles]
            })
        
        return {
            "n_clusters": len(cluster_info),
            "clusters": cluster_info,
            "total_users": len(valid_profiles)
        }

# Create a singleton instance
recommendation_engine = None

def get_recommendation_engine(db):
    """Get or create the recommendation engine instance."""
    global recommendation_engine
    if recommendation_engine is None:
        recommendation_engine = InvestmentRecommendationEngine(db)
    return recommendation_engine
