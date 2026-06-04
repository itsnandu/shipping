from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.modules.shipping.repositories.shipment import ShipmentRepository
from app.modules.shipping.models.shipment import PackingSlip, Order, Shipment
from app.modules.shipping.schemas.shipment import PackingSlipCreate, PackingSlipResponse, OrderResponse
from app.modules.shipping.exceptions import OrderNotFound
from app.modules.shipping.constants import PackingStatus
from app.modules.auth.permissions import require_permission
from app.modules.auth.models import User

router = APIRouter(prefix="/fulfillment", tags=["Fulfillment"])


@router.get("/pending-orders", response_model=list[OrderResponse])
def get_pending_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("fulfillment", "R"))
):
    return ShipmentRepository.get_pending_orders(db)


@router.get("/packing-slip/{shipment_id}", response_model=PackingSlipResponse)
def get_packing_slip(
    shipment_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("fulfillment", "R"))
):
    slip = ShipmentRepository.get_packing_slip_by_shipment(db, shipment_id)
    if not slip:
        raise HTTPException(status_code=404, detail="Packing slip not found for this shipment")
    return slip


@router.post("/packing-slip", response_model=PackingSlipResponse)
def create_packing_slip(
    payload: PackingSlipCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("fulfillment", "C"))
):
    order = ShipmentRepository.get_order_by_id(db, payload.order_id)
    if not order:
        raise OrderNotFound(payload.order_id)

    shipment = db.query(Shipment).filter(Shipment.order_id == order.id).first()
    if not shipment:
        raise HTTPException(status_code=400, detail="No shipment found for this order.")

    # Warehouse staff: own warehouse only
    if current_user.role == "warehouse_staff" and current_user.warehouse_id:
        if shipment.warehouse_id != current_user.warehouse_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only manage packing slips for your assigned warehouse."
            )

    existing = ShipmentRepository.get_packing_slip_by_shipment(db, shipment.id)
    if existing:
        return existing

    slip = PackingSlip(
        order_id=order.id,
        shipment_id=shipment.id,
        checklist_json=payload.checklist_json,
        status=PackingStatus.PENDING,
        verified_weight=payload.verified_weight
    )
    return ShipmentRepository.create_packing_slip(db, slip)


@router.put("/packing-slip/{slip_id}/update-status")
def update_packing_slip_status(
    slip_id: int,
    status: str,
    verified_weight: float = None,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("fulfillment", "U"))
):
    slip = db.query(PackingSlip).filter(PackingSlip.id == slip_id).first()
    if not slip:
        raise HTTPException(status_code=404, detail="Packing slip not found")
    slip.status = status
    if verified_weight is not None:
        slip.verified_weight = verified_weight
    db.commit()
    db.refresh(slip)

    if status == PackingStatus.READY:
        shipment = db.query(Shipment).filter(Shipment.id == slip.shipment_id).first()
        if shipment:
            shipment.status = "Ready for Dispatch"
            if verified_weight is not None:
                shipment.package_weight = verified_weight
            db.commit()
    return slip
