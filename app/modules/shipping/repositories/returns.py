from sqlalchemy.orm import Session
from app.modules.shipping.models.returns import ReturnRequest

class ReturnRepository:
    @staticmethod
    def get_all(db: Session):
        return db.query(ReturnRequest).all()

    @staticmethod
    def get_by_id(db: Session, return_id: int):
        return db.query(ReturnRequest).filter(ReturnRequest.id == return_id).first()

    @staticmethod
    def get_by_return_code(db: Session, return_code: str):
        return db.query(ReturnRequest).filter(ReturnRequest.return_id == return_code).first()

    @staticmethod
    def create(db: Session, ret: ReturnRequest):
        db.add(ret)
        db.commit()
        db.refresh(ret)
        return ret

    @staticmethod
    def update(db: Session, ret: ReturnRequest):
        db.commit()
        db.refresh(ret)
        return ret
