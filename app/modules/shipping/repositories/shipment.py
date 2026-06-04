from sqlalchemy.orm import Session
from app.modules.shipping.models.shipment import Shipment, Order, PackingSlip, TrackingLog, DeliveryAssignment
from app.modules.shipping.constants import ShipmentStatus

class ShipmentRepository:
    # --- Orders ---
    @staticmethod
    def get_pending_orders(db: Session):
        return db.query(Order).filter(Order.status == "Pending").all()

    @staticmethod
    def get_order_by_id(db: Session, order_id: int):
        return db.query(Order).filter(Order.id == order_id).first()

    @staticmethod
    def update_order_status(db: Session, order_id: int, status: str):
        order = db.query(Order).filter(Order.id == order_id).first()
        if order:
            order.status = status
            db.commit()
            db.refresh(order)
        return order

    # --- Shipments ---
    @staticmethod
    def get_all(db: Session, status: str = None, courier: str = None):
        query = db.query(Shipment)
        if status:
            query = query.filter(Shipment.status == status)
        if courier:
            query = query.filter(Shipment.courier_partner == courier)
        return query.all()

    @staticmethod
    def get_by_id(db: Session, shipment_id: int):
        return db.query(Shipment).filter(Shipment.id == shipment_id).first()

    @staticmethod
    def get_by_tracking_number(db: Session, tracking_number: str):
        return db.query(Shipment).filter(Shipment.tracking_number == tracking_number).first()

    @staticmethod
    def get_by_order_id(db: Session, order_id: int):
        return db.query(Shipment).filter(Shipment.order_id == order_id).first()

    @staticmethod
    def create(db: Session, shipment: Shipment):
        db.add(shipment)
        db.commit()
        db.refresh(shipment)
        return shipment

    @staticmethod
    def update(db: Session, shipment: Shipment):
        db.commit()
        db.refresh(shipment)
        return shipment

    # --- Packing Slips ---
    @staticmethod
    def get_packing_slip_by_shipment(db: Session, shipment_id: int):
        return db.query(PackingSlip).filter(PackingSlip.shipment_id == shipment_id).first()

    @staticmethod
    def create_packing_slip(db: Session, slip: PackingSlip):
        db.add(slip)
        db.commit()
        db.refresh(slip)
        return slip

    @staticmethod
    def update_packing_slip(db: Session, slip: PackingSlip):
        db.commit()
        db.refresh(slip)
        return slip

    # --- Tracking Logs ---
    @staticmethod
    def add_tracking_log(db: Session, log: TrackingLog):
        db.add(log)
        db.commit()
        db.refresh(log)
        return log

    # --- Delivery Assignment ---
    @staticmethod
    def get_assignment_by_shipment(db: Session, shipment_id: int):
        return db.query(DeliveryAssignment).filter(DeliveryAssignment.shipment_id == shipment_id).first()

    @staticmethod
    def create_delivery_assignment(db: Session, assignment: DeliveryAssignment):
        db.add(assignment)
        db.commit()
        db.refresh(assignment)
        return assignment
    
    @staticmethod
    def get_all_assignments(db: Session):
        return db.query(DeliveryAssignment).all()
