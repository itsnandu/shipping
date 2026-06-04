from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.modules.shipping.repositories.returns import ReturnRepository
from app.modules.shipping.repositories.shipment import ShipmentRepository
from app.modules.shipping.models.returns import ReturnRequest
from app.modules.shipping.schemas.returns import ReturnRequestCreate, ReturnRequestSchedule, ReturnRequestResponse
from app.modules.shipping.services.tracking_service import TrackingService
from app.modules.auth.permissions import require_permission, require_roles
from app.modules.auth.models import User
import random

router = APIRouter(prefix="/returns", tags=["Returns & Reverse Logistics"])


@router.get("", response_model=list[ReturnRequestResponse])
def list_returns(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("pickups", "R"))
):
    returns = ReturnRepository.get_all(db)
    response_data = []
    for r in returns:
        res = ReturnRequestResponse.model_validate(r)
        if r.courier:
            res.courier_name = r.courier.name
        response_data.append(res)
    return response_data


@router.post("", response_model=ReturnRequestResponse)
def create_return(
    payload: ReturnRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("pickups", "C"))
):
    shipment = ShipmentRepository.get_by_id(db, payload.shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")
    if shipment.status != "Delivered":
        raise HTTPException(status_code=400, detail="Returns can only be requested for fully delivered shipments.")

    existing = db.query(ReturnRequest).filter(ReturnRequest.shipment_id == payload.shipment_id).first()
    if existing:
        res = ReturnRequestResponse.model_validate(existing)
        if existing.courier:
            res.courier_name = existing.courier.name
        return res

    return_code = f"RET-{random.randint(10000, 99999)}"
    ret = ReturnRequest(
        return_id=return_code,
        shipment_id=payload.shipment_id,
        order_id=shipment.order_id,
        reason=payload.reason,
        status="Return Requested",
        refund_initiated=False
    )
    new_return = ReturnRepository.create(db, ret)
    TrackingService.update_status(
        db, payload.shipment_id,
        status="Return Requested",
        location="Customer Location",
        notes=f"Return logged by {current_user.username}. ID: {return_code}. Reason: {payload.reason}"
    )
    return ReturnRequestResponse.model_validate(new_return)


@router.post("/{return_id}/schedule", response_model=ReturnRequestResponse)
def schedule_pickup(
    return_id: int,
    payload: ReturnRequestSchedule,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("pickups", "U"))
):
    ret = ReturnRepository.get_by_id(db, return_id)
    if not ret:
        raise HTTPException(status_code=404, detail="Return request not found")
    ret.courier_id = payload.courier_id
    ret.pickup_date = payload.pickup_date
    ret.status = "Pickup Scheduled"
    ReturnRepository.update(db, ret)
    TrackingService.update_status(
        db, ret.shipment_id,
        status="Return Requested",
        location="Scheduled",
        notes=f"Pickup scheduled for {payload.pickup_date.strftime('%Y-%m-%d %H:%M')} by {current_user.username}."
    )
    res = ReturnRequestResponse.model_validate(ret)
    if ret.courier:
        res.courier_name = ret.courier.name
    return res


@router.put("/{return_id}/status", response_model=ReturnRequestResponse)
def update_return_status(
    return_id: int,
    status: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("pickups", "U"))
):
    ret = ReturnRepository.get_by_id(db, return_id)
    if not ret:
        raise HTTPException(status_code=404, detail="Return request not found")
    ret.status = status
    if status == "Refund Initiated":
        ret.refund_initiated = True
    ReturnRepository.update(db, ret)
    shipment_status = "Returned" if status == "Returned to Warehouse" else "Return Requested"
    TrackingService.update_status(
        db, ret.shipment_id,
        status=shipment_status,
        location="Warehouse" if status == "Returned to Warehouse" else "In Transit",
        notes=f"Return status updated to '{status}' by {current_user.username}."
    )
    res = ReturnRequestResponse.model_validate(ret)
    if ret.courier:
        res.courier_name = ret.courier.name
    return res
