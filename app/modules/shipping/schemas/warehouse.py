from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class WarehouseBase(BaseModel):
    name: str
    location: str
    contact_details: Optional[str] = None

class WarehouseCreate(WarehouseBase):
    pass

class WarehouseUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    contact_details: Optional[str] = None

class WarehouseResponse(WarehouseBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
