from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class LoginRequest(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    username: str
    email: str
    role: str
    warehouse_id: Optional[int] = None

class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    role: str  # super_admin | shipping_manager | warehouse_staff | delivery_agent
    warehouse_id: Optional[int] = None

class UserUpdate(BaseModel):
    role: Optional[str] = None
    is_active: Optional[bool] = None
    warehouse_id: Optional[int] = None

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: str
    warehouse_id: Optional[int] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
