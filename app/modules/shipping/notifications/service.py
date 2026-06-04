from sqlalchemy.orm import Session
from app.modules.shipping.models.notification import SystemNotification

class NotificationService:
    @staticmethod
    def create_notification(db: Session, event_type: str, message: str) -> SystemNotification:
        notification = SystemNotification(
            event_type=event_type,
            message=message
        )
        db.add(notification)
        db.commit()
        db.refresh(notification)
        return notification

    @staticmethod
    def get_unread(db: Session):
        return db.query(SystemNotification).filter(SystemNotification.is_read == False).order_by(SystemNotification.created_at.desc()).all()

    @staticmethod
    def mark_all_as_read(db: Session):
        db.query(SystemNotification).filter(SystemNotification.is_read == False).update({SystemNotification.is_read: True})
        db.commit()
        return True
