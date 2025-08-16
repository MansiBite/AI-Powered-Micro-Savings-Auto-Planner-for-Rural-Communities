import pytest
from fastapi import status
from sqlalchemy.orm import Session

from app.core.security import verify_password
from app.models.user import User

# Test user registration
def test_register_new_user(client, db_session: Session):
    # Test data
    user_data = {
        "email": "newuser@example.com",
        "password": "testpassword123",
        "full_name": "New Test User"
    }
    
    # Make the request
    response = client.post("/auth/register", json=user_data)
    
    # Assert the response
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["email"] == user_data["email"]
    assert data["full_name"] == user_data["full_name"]
    assert "id" in data
    assert "hashed_password" not in data
    
    # Verify the user was created in the database
    db_user = db_session.query(User).filter(User.email == user_data["email"]).first()
    assert db_user is not None
    assert db_user.email == user_data["email"]
    assert db_user.full_name == user_data["full_name"]
    assert verify_password(user_data["password"], db_user.hashed_password)

def test_register_existing_user(client, test_user):
    # Test data with existing email
    user_data = {
        "email": "test@example.com",  # This email is already registered by the test_user fixture
        "password": "testpassword123",
        "full_name": "Another Test User"
    }
    
    # Make the request
    response = client.post("/auth/register", json=user_data)
    
    # Should return 400 for existing user
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "already registered" in response.json()["detail"]

# Test user login
def test_login_success(client, test_user):
    # Test data
    login_data = {
        "username": "test@example.com",
        "password": "testpassword"
    }
    
    # Make the request
    response = client.post("/auth/login", data=login_data)
    
    # Assert the response
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert "user" in data
    assert data["user"]["email"] == login_data["username"]

def test_login_incorrect_password(client, test_user):
    # Test data with incorrect password
    login_data = {
        "username": "test@example.com",
        "password": "wrongpassword"
    }
    
    # Make the request
    response = client.post("/auth/login", data=login_data)
    
    # Should return 400 for incorrect password
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "Incorrect email or password" in response.json()["detail"]

def test_login_nonexistent_user(client):
    # Test data with non-existent email
    login_data = {
        "username": "nonexistent@example.com",
        "password": "somepassword"
    }
    
    # Make the request
    response = client.post("/auth/login", data=login_data)
    
    # Should return 400 for non-existent user
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "Incorrect email or password" in response.json()["detail"]

# Test token functionality
def test_use_access_token(authenticated_client):
    # Make a request to a protected endpoint
    response = authenticated_client.get("/users/me")
    
    # Should return 200 OK with user data
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "email" in data
    assert data["email"] == "test@example.com"

def test_use_invalid_token(client):
    # Set an invalid token
    client.headers.update({"Authorization": "Bearer invalidtoken123"})
    
    # Make a request to a protected endpoint
    response = client.get("/users/me")
    
    # Should return 401 Unauthorized
    assert response.status_code == status.HTTP_401_UNAUTHORIZED
    assert "Could not validate credentials" in response.json()["detail"]

# Test refresh token
def test_refresh_token(client, test_user):
    # First, login to get a refresh token
    login_data = {
        "username": "test@example.com",
        "password": "testpassword"
    }
    login_response = client.post("/auth/login", data=login_data)
    refresh_token = login_response.json().get("refresh_token")
    
    # Test refresh token
    response = client.post("/auth/refresh", json={"refresh_token": refresh_token})
    
    # Should return a new access token
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert "user" in data
    assert data["user"]["email"] == login_data["username"]

def test_refresh_invalid_token(client):
    # Test with invalid refresh token
    response = client.post("/auth/refresh", json={"refresh_token": "invalidrefreshtoken"})
    
    # Should return 400 Bad Request
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "Invalid refresh token" in response.json()["detail"]
