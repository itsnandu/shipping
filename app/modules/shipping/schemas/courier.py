from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

# --- Courier Rates ---
class CourierRateBase(BaseModel):
    shipping_method: str  # Standard, Express, Next Day
    base_rate: float
    weight_rate: float
    distance_rate: float
    express_multiplier: float

class CourierRateCreate(CourierRateBase):
    pass

class CourierRateResponse(CourierRateBase):
    id: int
    courier_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- Courier Partner ---
class CourierPartnerBase(BaseModel):
    name: str
    contact_details: Optional[str] = None
    service_areas: Optional[str] = None
    delivery_time: Optional[str] = None

class CourierPartnerCreate(CourierPartnerBase):
    rates: Optional[List[CourierRateCreate]] = None

class CourierPartnerUpdate(BaseModel):
    name: Optional[str] = None
    contact_details: Optional[str] = None
    service_areas: Optional[str] = None
    delivery_time: Optional[str] = None

class CourierPartnerResponse(CourierPartnerBase):
    id: int
    created_at: datetime
    rates: List[CourierRateResponse] = []

    class Config:
        from_attributes = True
