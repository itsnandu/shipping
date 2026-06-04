from typing import Optional
from sqlalchemy.orm import Session
from app.modules.shipping.repositories.shipment import ShipmentRepository
from app.modules.shipping.models.shipment import TrackingLog
from app.modules.shipping.constants import ShipmentStatus

class TrackingService:
    @staticmethod
    def update_status(db: Session, shipment_id: int, status: str, location: str, notes: str = None) -> bool:
        shipment = ShipmentRepository.get_by_id(db, shipment_id)
        if not shipment:
            return False
        
        shipment.status = status
        ShipmentRepository.update(db, shipment)

        # Log tracking status
        log = TrackingLog(
            shipment_id=shipment.id,
            status=status,
            location=location,
            notes=notes or f"Package status updated to {status} at {location}."
        )
        ShipmentRepository.add_tracking_log(db, log)
        return True

    @staticmethod
    def simulate_transit_step(db: Session, shipment_id: int) -> Optional[str]:
        shipment = ShipmentRepository.get_by_id(db, shipment_id)
        if not shipment:
            return None
        
        current_status = shipment.status
        next_status = None
        location = "Transit Hub"
        notes = "Package in transit"

        if current_status == ShipmentStatus.PENDING:
            next_status = ShipmentStatus.PACKED
            location = "Warehouse"
            notes = "Items packed and verified."
        elif current_status == ShipmentStatus.PACKED:
            next_status = ShipmentStatus.READY_FOR_DISPATCH
            location = "Dispatch Bay"
            notes = "Package labeled and awaiting courier pickup."
        elif current_status == ShipmentStatus.READY_FOR_DISPATCH:
            next_status = ShipmentStatus.DISPATCHED
            location = "Carrier Sorting Facility"
            notes = f"Picked up by {shipment.courier_partner or 'courier'}."
        elif current_status == ShipmentStatus.DISPATCHED:
            next_status = ShipmentStatus.IN_TRANSIT
            location = "Regional Distribution Center"
            notes = "Package is sorting at hub."
        elif current_status == ShipmentStatus.IN_TRANSIT:
            next_status = ShipmentStatus.OUT_FOR_DELIVERY
            location = "Local Delivery Station"
            notes = "Package out for delivery with driver."
        elif current_status == ShipmentStatus.OUT_FOR_DELIVERY:
            next_status = ShipmentStatus.DELIVERED
            location = "Customer Doorstep"
            notes = "Delivered and signed."

        if next_status:
            TrackingService.update_status(db, shipment_id, next_status, location, notes)
            return next_status
        return current_status
