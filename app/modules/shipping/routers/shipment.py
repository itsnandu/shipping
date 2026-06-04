from fastapi import APIRouter, Depends, UploadFile, File, Query, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.modules.shipping.repositories.shipment import ShipmentRepository
from app.modules.shipping.repositories.warehouse import WarehouseRepository
from app.modules.shipping.repositories.courier import CourierRepository
from app.modules.shipping.schemas.shipment import ShipmentCreate, ShipmentResponse, ShipmentUpdate
from app.modules.shipping.models.shipment import Shipment, TrackingLog, Order
from app.modules.shipping.services.cost_calculator import CostCalculatorService
from app.modules.shipping.services.tracking_service import TrackingService
from app.modules.shipping.notifications.service import NotificationService
from app.modules.shipping.exceptions import ShipmentNotFound, OrderNotFound, CourierNotFound, WarehouseNotFound
from app.modules.auth.permissions import get_current_user, require_permission, require_roles
from app.modules.auth.models import User
from datetime import datetime, timedelta
import random, csv, io

router = APIRouter(prefix="/shipments", tags=["Shipments"])


@router.get("", response_model=list[ShipmentResponse])
def list_shipments(
    status: str = Query(None),
    courier: str = Query(None),
    warehouse_id: int = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("shipments", "R"))
):
    shipments = ShipmentRepository.get_all(db, status=status, courier=courier)
    # Warehouse staff sees only their own warehouse
    if current_user.role == "warehouse_staff" and current_user.warehouse_id:
        shipments = [s for s in shipments if s.warehouse_id == current_user.warehouse_id]
    # Delivery agent sees all (they need to know their deliveries)
    if warehouse_id:
        shipments = [s for s in shipments if s.warehouse_id == warehouse_id]
    return shipments


@router.get("/{shipment_id}", response_model=ShipmentResponse)
def get_shipment(
    shipment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("shipments", "R"))
):
    shipment = ShipmentRepository.get_by_id(db, shipment_id)
    if not shipment:
        raise ShipmentNotFound(shipment_id)
    return shipment


@router.post("", response_model=ShipmentResponse)
def create_shipment(
    payload: ShipmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("shipments", "C"))
):
    order = ShipmentRepository.get_order_by_id(db, payload.order_id)
    if not order:
        raise OrderNotFound(payload.order_id)

    warehouse = WarehouseRepository.get_by_id(db, payload.warehouse_id)
    if not warehouse:
        raise WarehouseNotFound(payload.warehouse_id)

    # Warehouse staff can only create shipments for their own warehouse
    if current_user.role == "warehouse_staff" and current_user.warehouse_id:
        if current_user.warehouse_id != payload.warehouse_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Warehouse staff can only create shipments for their assigned warehouse."
            )

    courier = CourierRepository.get_partner_by_id(db, payload.courier_id)
    if not courier:
        raise CourierNotFound(payload.courier_id)

    tracking_no = f"TRK{random.randint(1000000000, 9999999999)}"
    cost = CostCalculatorService.calculate_cost(
        db, courier_id=courier.id, weight=payload.package_weight, method=payload.shipping_method
    )
    expected_delivery = datetime.now() + timedelta(days=random.randint(2, 5))
    shipment = Shipment(
        order_id=order.id,
        customer_name=order.customer_name,
        courier_partner=courier.name,
        tracking_number=tracking_no,
        status="Pending",
        expected_delivery_date=expected_delivery,
        package_weight=payload.package_weight,
        dimensions=payload.dimensions,
        shipping_method=payload.shipping_method,
        warehouse_id=warehouse.id,
        shipping_cost=cost
    )
    new_shipment = ShipmentRepository.create(db, shipment)
    ShipmentRepository.update_order_status(db, order.id, "In Process")

    log = TrackingLog(
        shipment_id=new_shipment.id,
        status="Pending",
        location=warehouse.location,
        notes=f"Shipment created at {warehouse.name} warehouse. Assigned to {courier.name}. Created by {current_user.username} ({current_user.role})."
    )
    ShipmentRepository.add_tracking_log(db, log)
    NotificationService.create_notification(
        db,
        event_type="Shipment Created",
        message=f"Shipment {new_shipment.id} created for Order {order.id}. Tracking: {tracking_no}. By: {current_user.username}."
    )
    return new_shipment


@router.post("/{shipment_id}/simulate-step")
def simulate_step(
    shipment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("shipments", "U"))
):
    shipment = ShipmentRepository.get_by_id(db, shipment_id)
    if not shipment:
        raise ShipmentNotFound(shipment_id)

    # Warehouse staff: own warehouse only
    if current_user.role == "warehouse_staff" and current_user.warehouse_id:
        if shipment.warehouse_id != current_user.warehouse_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only update shipments from your assigned warehouse."
            )

    old_status = shipment.status
    new_status = TrackingService.simulate_transit_step(db, shipment_id)
    if new_status and old_status != new_status:
        NotificationService.create_notification(
            db,
            event_type=new_status,
            message=f"Shipment {shipment.id} updated: {old_status} → {new_status} by {current_user.username}."
        )
    return {"shipment_id": shipment_id, "old_status": old_status, "new_status": new_status}


@router.post("/bulk-import")
async def bulk_import(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("shipments", "C"))
):
    # Only super_admin and shipping_manager may bulk import
    if current_user.role not in ("super_admin", "shipping_manager"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only Super Admin and Shipping Manager can perform bulk imports."
        )

    content = await file.read()
    decoded = content.decode("utf-8")
    csv_reader = csv.DictReader(io.StringIO(decoded))
    import_count = 0
    errors = []

    warehouses = WarehouseRepository.get_all(db)
    couriers = CourierRepository.get_all_partners(db)
    if not warehouses or not couriers:
        return {"status": "error", "message": "Warehouses and Courier Partners must be configured first."}

    for row in csv_reader:
        try:
            customer_name = row.get("Customer Name", f"Bulk Customer {import_count}")
            shipping_address = row.get("Shipping Address", "Default Address")
            product_details = row.get("Product Details", "Generic Product")
            order = Order(
                customer_name=customer_name,
                customer_email="bulk@import.local",
                shipping_address=shipping_address,
                product_details=product_details,
                status="In Process",
                total_amount=float(row.get("Order Value", 100.0))
            )
            db.add(order)
            db.commit()
            db.refresh(order)

            wh = random.choice(warehouses)
            cr = random.choice(couriers)
            weight = float(row.get("Weight (kg)", 1.5))
            dimensions = row.get("Dimensions", "10x10x10")
            method = row.get("Shipping Method", "Standard")
            tracking_no = f"TRK{random.randint(1000000000, 9999999999)}"
            cost = CostCalculatorService.calculate_cost(db, cr.id, weight, method)
            expected_delivery = datetime.now() + timedelta(days=random.randint(2, 5))
            shipment = Shipment(
                order_id=order.id,
                customer_name=customer_name,
                courier_partner=cr.name,
                tracking_number=tracking_no,
                status="Pending",
                expected_delivery_date=expected_delivery,
                package_weight=weight,
                dimensions=dimensions,
                shipping_method=method,
                warehouse_id=wh.id,
                shipping_cost=cost
            )
            db.add(shipment)
            db.commit()
            db.refresh(shipment)

            log = TrackingLog(
                shipment_id=shipment.id,
                status="Pending",
                location=wh.location,
                notes="Bulk imported shipment registered."
            )
            db.add(log)
            db.commit()
            import_count += 1
        except Exception as e:
            errors.append(f"Row error: {str(e)}")
            continue

    return {"status": "success", "imported": import_count, "errors": errors}
