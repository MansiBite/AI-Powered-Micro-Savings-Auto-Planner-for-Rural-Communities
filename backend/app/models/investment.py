from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Enum, Boolean, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import enum

from app.db.base_class import Base

class InvestmentType(str, enum.Enum):
    FIXED_DEPOSIT = "fixed_deposit"
    MUTUAL_FUND = "mutual_fund"
    CRYPTO = "crypto"
    STOCKS = "stocks"
    BONDS = "bonds"

class InvestmentStatus(str, enum.Enum):
    ACTIVE = "active"
    MATURED = "matured"
    CANCELLED = "cancelled"
    WITHDRAWN = "withdrawn"

class Investment(Base):
    __tablename__ = "investments"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # Investment details
    name = Column(String(100), nullable=False)
    investment_type = Column(Enum(InvestmentType), nullable=False)
    amount = Column(Float, nullable=False)
    current_value = Column(Float, nullable=False)
    start_date = Column(DateTime(timezone=True), server_default=func.now())
    end_date = Column(DateTime(timezone=True), nullable=True)
    interest_rate = Column(Float, nullable=True)  # Annual interest rate in percentage
    status = Column(Enum(InvestmentStatus), default=InvestmentStatus.ACTIVE)
    
    # Additional investment metadata (can vary by investment type)
    investment_metadata = Column('metadata', JSON, nullable=True)  # For storing additional data like fund ID, etc.
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="investments")
    
    def __repr__(self):
        return f"<Investment {self.id} - {self.investment_type} - {self.amount}>"
