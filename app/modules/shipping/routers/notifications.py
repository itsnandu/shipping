from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.modules.shipping.notifications.service import NotificationService
from app.modules.shipping.schemas.notification import SystemNotificationResponse
from app.modules.auth.permissions import require_permission, require_roles
from app.modules.auth.models import User

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("", response_model=list[SystemNotificationResponse])
def get_notifications(
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("notifications", "R"))
):
    return NotificationService.get_unread(db)


@router.post("/read-all")
def mark_read(
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("notifications", "R"))
):
    NotificationService.mark_all_as_read(db)
    return {"status": "success"}
