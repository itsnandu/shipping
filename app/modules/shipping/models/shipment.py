from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String(100), nullable=False)
    customer_email = Column(String(100), nullable=True)
    shipping_address = Column(String(255), nullable=False)
    product_details = Column(String(255), nullable=False)  # e.g., "Laptop x1, Mouse x2"
    status = Column(String(50), default="Pending")         # Pending, Packed, Shipped
    total_amount = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    shipment = relationship("Shipment", back_populates="order", uselist=False)

class Shipment(Base):
    __tablename__ = "shipments"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="SET NULL"), nullable=True)
    customer_name = Column(String(100), nullable=False)
    courier_partner = Column(String(100), nullable=True)
    tracking_number = Column(String(100), unique=True, index=True, nullable=True)
    status = Column(String(50), default="Pending")
    expected_delivery_date = Column(DateTime(timezone=True), nullable=True)
    package_weight = Column(Float, default=0.0)
    dimensions = Column(String(50), nullable=True)          # "L x W x H"
    shipping_method = Column(String(50), default="Standard")
    warehouse_id = Column(Integer, ForeignKey("warehouses.id", ondelete="SET NULL"), nullable=True)
    shipping_cost = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    order = relationship("Order", back_populates="shipment")
    warehouse = relationship("Warehouse")
    packing_slip = relationship("PackingSlip", back_populates="shipment", uselist=False, cascade="all, delete-orphan")
    tracking_logs = relationship("TrackingLog", back_populates="shipment", cascade="all, delete-orphan")
    delivery_assignment = relationship("DeliveryAssignment", back_populates="shipment", uselist=False, cascade="all, delete-orphan")
    returns = relationship("ReturnRequest", back_populates="shipment", cascade="all, delete-orphan")

class PackingSlip(Base):
    __tablename__ = "packing_slips"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    shipment_id = Column(Integer, ForeignKey("shipments.id", ondelete="CASCADE"), nullable=False)
    checklist_json = Column(JSON, nullable=True)          # e.g., [{"item": "Laptop", "packed": true}]
    status = Column(String(50), default="Pending")         # Pending, Packed, Ready for Dispatch
    verified_weight = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    shipment = relationship("Shipment", back_populates="packing_slip")

class TrackingLog(Base):
    __tablename__ = "tracking_logs"

    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id", ondelete="CASCADE"), nullable=False)
    status = Column(String(50), nullable=False)
    location = Column(String(100), nullable=False)
    notes = Column(String(255), nullable=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

    shipment = relationship("Shipment", back_populates="tracking_logs")

class DeliveryAssignment(Base):
    __tablename__ = "delivery_assignments"

    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id", ondelete="CASCADE"), nullable=False)
    delivery_partner = Column(String(100), nullable=False) # e.g. Courier Partner or Local Delivery Team
    driver_name = Column(String(100), nullable=True)
    status = Column(String(50), default="Assigned")         # Assigned, Out for Delivery, Delivered, Failed
    assigned_at = Column(DateTime(timezone=True), server_default=func.now())

    shipment = relationship("Shipment", back_populates="delivery_assignment")
