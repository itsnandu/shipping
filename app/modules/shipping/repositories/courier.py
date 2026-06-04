from sqlalchemy.orm import Session
from app.modules.shipping.models.courier import CourierPartner, CourierRate

class CourierRepository:
    @staticmethod
    def get_all_partners(db: Session):
        return db.query(CourierPartner).all()

    @staticmethod
    def get_partner_by_id(db: Session, courier_id: int):
        return db.query(CourierPartner).filter(CourierPartner.id == courier_id).first()

    @staticmethod
    def create_partner(db: Session, partner: CourierPartner):
        db.add(partner)
        db.commit()
        db.refresh(partner)
        return partner

    @staticmethod
    def get_rate_by_courier_and_method(db: Session, courier_id: int, shipping_method: str):
        return db.query(CourierRate).filter(
            CourierRate.courier_id == courier_id,
            CourierRate.shipping_method == shipping_method
        ).first()

    @staticmethod
    def create_rate(db: Session, rate: CourierRate):
        db.add(rate)
        db.commit()
        db.refresh(rate)
        return rate
    
    @staticmethod
    def get_all_rates(db: Session):
        return db.query(CourierRate).all()
