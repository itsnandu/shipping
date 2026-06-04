from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class ReturnRequestBase(BaseModel):
    return_id: str
    shipment_id: int
    order_id: int
    reason: str
    status: str
    courier_id: Optional[int] = None
    pickup_date: Optional[datetime] = None
    refund_initiated: bool

class ReturnRequestCreate(BaseModel):
    shipment_id: int
    reason: str

class ReturnRequestSchedule(BaseModel):
    courier_id: int
    pickup_date: datetime

class ReturnRequestResponse(ReturnRequestBase):
    id: int
    created_at: datetime
    courier_name: Optional[str] = None

    class Config:
        from_attributes = True
