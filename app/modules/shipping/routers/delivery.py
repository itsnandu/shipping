from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.modules.shipping.repositories.shipment import ShipmentRepository
from app.modules.shipping.models.shipment import DeliveryAssignment, Shipment
from app.modules.shipping.schemas.shipment import DeliveryAssignmentCreate, DeliveryAssignmentResponse
from app.modules.shipping.services.tracking_service import TrackingService
from app.modules.auth.permissions import require_permission, get_current_user
from app.modules.auth.models import User

router = APIRouter(prefix="/delivery", tags=["Delivery Management"])


@router.get("/assignments", response_model=list[DeliveryAssignmentResponse])
def get_assignments(
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("delivery", "U"))
):
    return ShipmentRepository.get_all_assignments(db)


@router.post("/assign/{shipment_id}", response_model=DeliveryAssignmentResponse)
def assign_delivery(
    shipment_id: int,
    payload: DeliveryAssignmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("delivery", "U"))
):
    shipment = ShipmentRepository.get_by_id(db, shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    existing = ShipmentRepository.get_assignment_by_shipment(db, shipment_id)
    if existing:
        existing.delivery_partner = payload.delivery_partner
        existing.driver_name = payload.driver_name
        existing.status = "Assigned"
        db.commit()
        db.refresh(existing)
        return existing

    assignment = DeliveryAssignment(
        shipment_id=shipment_id,
        delivery_partner=payload.delivery_partner,
        driver_name=payload.driver_name,
        status="Assigned"
    )
    new_assignment = ShipmentRepository.create_delivery_assignment(db, assignment)
    TrackingService.update_status(
        db, shipment_id,
        status="Out for Delivery",
        location="Local Sorting Facility",
        notes=f"Assigned to {payload.driver_name} via {payload.delivery_partner} by {current_user.username}."
    )
    return new_assignment


@router.put("/assignment/{assignment_id}/status")
def update_assignment_status(
    assignment_id: int,
    status: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("delivery", "U"))
):
    assignment = db.query(DeliveryAssignment).filter(DeliveryAssignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Delivery assignment not found")

    assignment.status = status
    db.commit()

    shipment_status_map = {
        "Out for Delivery": "Out for Delivery",
        "Delivered": "Delivered",
        "Failed": "Delayed"
    }
    shipment_status = shipment_status_map.get(status, "In Transit")
    TrackingService.update_status(
        db, assignment.shipment_id,
        status=shipment_status,
        location="On Route" if status != "Delivered" else "Customer Address",
        notes=f"Delivery status: {status} — updated by {current_user.username} ({current_user.role})."
    )
    return assignment
