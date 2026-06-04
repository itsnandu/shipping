from fastapi import APIRouter
from app.modules.shipping.routers import (
    dashboard, shipment, fulfillment, courier, delivery, returns, documents, notifications, warehouse
)

router = APIRouter(prefix="/shipping")

router.include_router(dashboard.router)
router.include_router(shipment.router)
router.include_router(fulfillment.router)
router.include_router(courier.router)
router.include_router(delivery.router)
router.include_router(returns.router)
router.include_router(documents.router)
router.include_router(notifications.router)
router.include_router(warehouse.router)
