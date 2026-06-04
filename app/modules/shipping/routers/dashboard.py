from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from app.database import get_db
from app.modules.shipping.repositories.shipment import ShipmentRepository
from app.modules.shipping.repositories.courier import CourierRepository
from app.modules.shipping.constants import ShipmentStatus
from app.modules.shipping.models.shipment import Shipment
from app.modules.auth.permissions import get_current_user, require_permission
from app.modules.auth.models import User

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/widgets")
def get_dashboard_widgets(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("dashboard", "R"))
):
    shipments = ShipmentRepository.get_all(db)

    # Warehouse staff only sees shipments from their warehouse
    if current_user.role == "warehouse_staff" and current_user.warehouse_id:
        shipments = [s for s in shipments if s.warehouse_id == current_user.warehouse_id]

    total = len(shipments)
    pending = sum(1 for s in shipments if s.status == ShipmentStatus.PENDING)
    packed = sum(1 for s in shipments if s.status == ShipmentStatus.PACKED)
    in_transit = sum(1 for s in shipments if s.status in [
        ShipmentStatus.DISPATCHED, ShipmentStatus.IN_TRANSIT, ShipmentStatus.OUT_FOR_DELIVERY
    ])
    delivered = sum(1 for s in shipments if s.status == ShipmentStatus.DELIVERED)
    returned = sum(1 for s in shipments if s.status == ShipmentStatus.RETURNED)
    delayed = sum(1 for s in shipments if s.status == ShipmentStatus.DELAYED)
    total_cost = sum(s.shipping_cost for s in shipments)

    return {
        "total_shipments": total,
        "pending_shipments": pending,
        "packed_orders": packed,
        "in_transit_orders": in_transit,
        "delivered_orders": delivered,
        "returned_orders": returned,
        "delayed_shipments": delayed,
        "shipping_cost_summary": round(total_cost, 2)
    }


@router.get("/charts")
def get_dashboard_charts(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("dashboard", "R"))
):
    today = datetime.now().date()
    deliveries_chart = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        day_str = day.strftime("%b %d")
        count = db.query(func.count(Shipment.id)).filter(
            Shipment.status == ShipmentStatus.DELIVERED,
            func.date(Shipment.updated_at) == day
        ).scalar() or 0
        deliveries_chart.append({"day": day_str, "deliveries": count})

    couriers = CourierRepository.get_all_partners(db)
    courier_performance = []
    for c in couriers:
        total_courier = db.query(func.count(Shipment.id)).filter(
            Shipment.courier_partner == c.name).scalar() or 0
        delivered_courier = db.query(func.count(Shipment.id)).filter(
            Shipment.courier_partner == c.name,
            Shipment.status == ShipmentStatus.DELIVERED
        ).scalar() or 0
        success_rate = round((delivered_courier / total_courier * 100), 1) if total_courier > 0 else 100.0
        avg_cost = db.query(func.avg(Shipment.shipping_cost)).filter(
            Shipment.courier_partner == c.name).scalar() or 0.0
        courier_performance.append({
            "name": c.name,
            "success_rate": success_rate,
            "avg_cost": round(float(avg_cost), 2),
            "shipments": total_courier
        })

    delivered_total = db.query(func.count(Shipment.id)).filter(
        Shipment.status == ShipmentStatus.DELIVERED).scalar() or 0
    delayed_total = db.query(func.count(Shipment.id)).filter(
        Shipment.status == ShipmentStatus.DELAYED).scalar() or 0
    returned_total = db.query(func.count(Shipment.id)).filter(
        Shipment.status == ShipmentStatus.RETURNED).scalar() or 0
    other_total = db.query(func.count(Shipment.id)).filter(
        ~Shipment.status.in_([
            ShipmentStatus.DELIVERED, ShipmentStatus.DELAYED, ShipmentStatus.RETURNED
        ])
    ).scalar() or 0

    return {
        "deliveries_per_day": deliveries_chart,
        "courier_performance": courier_performance,
        "delivery_success_rate": [
            {"status": "Delivered",      "value": delivered_total},
            {"status": "Delayed",        "value": delayed_total},
            {"status": "Returned",       "value": returned_total},
            {"status": "Pending/Transit","value": other_total}
        ]
    }
