import pytest
from fastapi import status
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.investment import Investment, InvestmentType
from app.models.transaction import Transaction, TransactionType
from datetime import datetime, timedelta

# Test getting recommendations for a new user
def test_get_recommendations_new_user(authenticated_client, db_session: Session):
    # Make the request to get recommendations
    response = authenticated_client.get("/recommendations")
    
    # Assert the response
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    
    # Check the response structure
    assert "risk_profile" in data
    assert "recommended_portfolio" in data
    assert "suggested_actions" in data
    assert "next_review_date" in data
    
    # For a new user, the recommendations should be based on their risk profile
    assert isinstance(data["risk_profile"], str)
    assert isinstance(data["recommended_portfolio"], dict)
    assert isinstance(data["suggested_actions"], list)
    assert len(data["suggested_actions"]) > 0

def test_get_recommendations_with_investments(authenticated_client, test_user, db_session: Session):
    # Add some sample investments for the test user
    mf_investment = Investment(
        user_id=test_user.id,
        name="Test Mutual Fund",
        code="TESTMF",
        investment_type=InvestmentType.MUTUAL_FUND,
        amount_invested=100000,
        current_value=120000,
        units=100,
        nav=1200,
        purchase_date=datetime.utcnow() - timedelta(days=180),
        is_active=True
    )
    db_session.add(mf_investment)
    
    fd_investment = Investment(
        user_id=test_user.id,
        name="Test Fixed Deposit",
        code="TESTFD",
        investment_type=InvestmentType.FIXED_DEPOSIT,
        amount_invested=200000,
        current_value=210000,
        units=1,
        nav=210000,
        purchase_date=datetime.utcnow() - timedelta(days=90),
        maturity_date=datetime.utcnow() + timedelta(days=275),
        interest_rate=6.5,
        is_active=True
    )
    db_session.add(fd_investment)
    db_session.commit()
    
    # Add transactions for the mutual fund
    transaction1 = Transaction(
        investment_id=mf_investment.id,
        transaction_type=TransactionType.BUY,
        amount=50000,
        units=50,
        nav=1000,
        transaction_date=datetime.utcnow() - timedelta(days=180),
        notes="Initial investment"
    )
    transaction2 = Transaction(
        investment_id=mf_investment.id,
        transaction_type=TransactionType.BUY,
        amount=50000,
        units=41.67,  # At NAV of 1200
        nav=1200,
        transaction_date=datetime.utcnow() - timedelta(days=30),
        notes="Additional investment"
    )
    db_session.add_all([transaction1, transaction2])
    db_session.commit()
    
    # Make the request to get recommendations
    response = authenticated_client.get("/recommendations")
    
    # Assert the response
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    
    # Check the response structure
    assert "current_portfolio" in data
    assert "risk_profile" in data
    assert "recommended_portfolio" in data
    assert "suggested_actions" in data
    assert "next_review_date" in data
    
    # Check that current portfolio includes the test investments
    assert len(data["current_portfolio"]) == 2  # MF and FD
    
    # Check that suggested actions make sense based on the test data
    assert len(data["suggested_actions"]) > 0
    
    # Check that the recommended portfolio is balanced according to risk profile
    assert sum(data["recommended_portfolio"].values()) == 100  # Should total 100%

def test_get_recommendations_unauthorized(client):
    # Try to access recommendations without authentication
    response = client.get("/recommendations")
    
    # Should return 401 Unauthorized
    assert response.status_code == status.HTTP_401_UNAUTHORIZED

# Test with different risk profiles
@pytest.mark.parametrize("risk_tolerance,expected_equity_percentage", [
    ("conservative", (0, 40)),
    ("moderate", (40, 70)),
    ("aggressive", (70, 100)),
])
def test_recommendations_by_risk_profile(authenticated_client, test_user, db_session, risk_tolerance, expected_equity_percentage):
    # Update user's risk profile
    test_user.risk_tolerance = risk_tolerance
    db_session.commit()
    
    # Get recommendations
    response = authenticated_client.get("/recommendations")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    
    # Check that the recommended portfolio matches the risk profile
    equity_percentage = data["recommended_portfolio"].get("equity", 0)
    assert expected_equity_percentage[0] <= equity_percentage <= expected_equity_percentage[1]

# Test with different investment horizons
@pytest.mark.parametrize("horizon_years,expected_fd_percentage", [
    (1, (30, 60)),
    (5, (10, 40)),
    (10, (0, 20)),
])
def test_recommendations_by_investment_horizon(authenticated_client, test_user, db_session, horizon_years, expected_fd_percentage):
    # Update user's investment horizon
    test_user.investment_horizon = horizon_years
    db_session.commit()
    
    # Get recommendations
    response = authenticated_client.get("/recommendations")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    
    # Check that the recommended portfolio matches the investment horizon
    fd_percentage = data["recommended_portfolio"].get("fixed_income", 0)
    assert expected_fd_percentage[0] <= fd_percentage <= expected_fd_percentage[1]
