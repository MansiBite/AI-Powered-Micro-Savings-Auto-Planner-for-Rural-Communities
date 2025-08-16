from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.db.base_class import Base

class CryptoHolding(Base):
    __tablename__ = "crypto_holdings"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # Crypto details
    coin_id = Column(String(50), nullable=False)  # CoinGecko ID
    symbol = Column(String(10), nullable=False)   # e.g., BTC, ETH
    name = Column(String(50), nullable=False)     # e.g., Bitcoin, Ethereum
    
    # Holding details
    amount = Column(Float, nullable=False)        # Amount of crypto held
    average_buy_price = Column(Float, nullable=False)  # Average buy price in USD
    current_price = Column(Float, nullable=True)  # Current price in USD (cached)
    
    # Timestamps
    last_updated = Column(DateTime(timezone=True), onupdate=func.now())
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="crypto_holdings")
    
    def __repr__(self):
        return f"<CryptoHolding {self.coin_id} - {self.amount} {self.symbol}>"

class CryptoTrade(Base):
    __tablename__ = "crypto_trades"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # Trade details
    trade_type = Column(String(10), nullable=False)  # 'buy' or 'sell'
    coin_id = Column(String(50), nullable=False)     # CoinGecko ID
    symbol = Column(String(10), nullable=False)      # e.g., BTC, ETH
    
    # Amount and price
    amount = Column(Float, nullable=False)           # Amount of crypto
    price_per_unit = Column(Float, nullable=False)   # Price per unit in USD
    total_amount = Column(Float, nullable=False)     # Total amount in USD
    
    # Status
    status = Column(String(20), default="completed")  # pending, completed, failed, cancelled
    
    # Timestamps
    trade_date = Column(DateTime(timezone=True), server_default=func.now())
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user = relationship("User")
    
    def __repr__(self):
        return f"<CryptoTrade {self.trade_type} - {self.amount} {self.symbol} @ {self.price_per_unit}>"
