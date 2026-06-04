from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List, Any

# --- Order schemas ---
class OrderBase(BaseModel):
    customer_name: str
    customer_email: Optional[str] = None
    shipping_address: str
    product_details: str
    status: str
    total_amount: float

class OrderResponse(OrderBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- Tracking Log schemas ---
class TrackingLogBase(BaseModel):
    status: str
    location: str
    notes: Optional[str] = None

class TrackingLogCreate(TrackingLogBase):
    pass

class TrackingLogResponse(TrackingLogBase):
    id: int
    shipment_id: int
    timestamp: datetime

    class Config:
        from_attributes = True

# --- Packing Slip schemas ---
class PackingSlipChecklistItem(BaseModel):
    item: str
    packed: bool

class PackingSlipBase(BaseModel):
    order_id: int
    shipment_id: int
    checklist_json: Optional[List[Any]] = None
    status: str
    verified_weight: float

class PackingSlipCreate(BaseModel):
    order_id: int
    checklist_json: List[Any]
    verified_weight: float

class PackingSlipResponse(PackingSlipBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- Delivery Assignment schemas ---
class DeliveryAssignmentBase(BaseModel):
    delivery_partner: str
    driver_name: Optional[str] = None
    status: str

class DeliveryAssignmentCreate(BaseModel):
    delivery_partner: str
    driver_name: Optional[str] = None

class DeliveryAssignmentResponse(DeliveryAssignmentBase):
    id: int
    shipment_id: int
    assigned_at: datetime

    class Config:
        from_attributes = True

# --- Shipment schemas ---
class ShipmentBase(BaseModel):
    order_id: Optional[int] = None
    customer_name: str
    courier_partner: Optional[str] = None
    tracking_number: Optional[str] = None
    status: str
    expected_delivery_date: Optional[datetime] = None
    package_weight: float
    dimensions: Optional[str] = None
    shipping_method: str
    warehouse_id: Optional[int] = None
    shipping_cost: float

class ShipmentCreate(BaseModel):
    order_id: int
    warehouse_id: int
    package_weight: float
    dimensions: str
    courier_id: int
    shipping_method: str

class ShipmentUpdate(BaseModel):
    status: Optional[str] = None
    tracking_number: Optional[str] = None
    expected_delivery_date: Optional[datetime] = None
    shipping_cost: Optional[float] = None
    courier_partner: Optional[str] = None

class ShipmentResponse(ShipmentBase):
    id: int
    created_at: datetime
    updated_at: datetime
    order: Optional[OrderResponse] = None
    tracking_logs: List[TrackingLogResponse] = []
    packing_slip: Optional[PackingSlipResponse] = None
    delivery_assignment: Optional[DeliveryAssignmentResponse] = None

    class Config:
        from_attributes = True
