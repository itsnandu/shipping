from pydantic import BaseModel
from datetime import datetime

class SystemNotificationResponse(BaseModel):
    id: int
    event_type: str
    message: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True
class SystemNotificationMarkRead(BaseModel):
    pass
