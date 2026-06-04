from sqlalchemy.orm import Session
from app.modules.shipping.models.warehouse import Warehouse

class WarehouseRepository:
    @staticmethod
    def get_all(db: Session):
        return db.query(Warehouse).all()

    @staticmethod
    def get_by_id(db: Session, warehouse_id: int):
        return db.query(Warehouse).filter(Warehouse.id == warehouse_id).first()

    @staticmethod
    def create(db: Session, warehouse: Warehouse):
        db.add(warehouse)
        db.commit()
        db.refresh(warehouse)
        return warehouse
