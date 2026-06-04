from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class CourierPartner(Base):
    __tablename__ = "courier_partners"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    contact_details = Column(String(100), nullable=True)
    service_areas = Column(String(255), nullable=True)  # Comma separated regions
    delivery_time = Column(String(50), nullable=True)     # e.g. "2-3 Days"
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    rates = relationship("CourierRate", back_populates="courier", cascade="all, delete-orphan")

class CourierRate(Base):
    __tablename__ = "courier_rates"

    id = Column(Integer, primary_key=True, index=True)
    courier_id = Column(Integer, ForeignKey("courier_partners.id", ondelete="CASCADE"), nullable=False)
    shipping_method = Column(String(50), nullable=False)  # Standard, Express, Next Day
    base_rate = Column(Float, default=0.0)
    weight_rate = Column(Float, default=0.0)    # per kg charge
    distance_rate = Column(Float, default=0.0)  # per km charge
    express_multiplier = Column(Float, default=1.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    courier = relationship("CourierPartner", back_populates="rates")
