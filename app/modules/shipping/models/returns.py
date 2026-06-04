from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class ReturnRequest(Base):
    __tablename__ = "return_requests"

    id = Column(Integer, primary_key=True, index=True)
    return_id = Column(String(50), unique=True, index=True, nullable=False) # e.g. RET-10023
    shipment_id = Column(Integer, ForeignKey("shipments.id", ondelete="CASCADE"), nullable=False)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    reason = Column(String(255), nullable=False)
    status = Column(String(50), default="Return Requested")
    courier_id = Column(Integer, ForeignKey("courier_partners.id", ondelete="SET NULL"), nullable=True)
    pickup_date = Column(DateTime(timezone=True), nullable=True)
    refund_initiated = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    shipment = relationship("Shipment", back_populates="returns")
    courier = relationship("CourierPartner")
