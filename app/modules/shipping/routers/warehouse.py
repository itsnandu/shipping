from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.modules.shipping.repositories.warehouse import WarehouseRepository
from app.modules.shipping.schemas.warehouse import WarehouseCreate, WarehouseResponse
from app.modules.shipping.models.warehouse import Warehouse
from app.modules.auth.permissions import require_permission
from app.modules.auth.models import User

router = APIRouter(prefix="/warehouses", tags=["Warehouse Management"])


@router.get("", response_model=list[WarehouseResponse])
def get_warehouses(
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("warehouses", "R"))
):
    return WarehouseRepository.get_all(db)


@router.post("", response_model=WarehouseResponse)
def create_warehouse(
    payload: WarehouseCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("warehouses", "C"))
):
    wh = Warehouse(
        name=payload.name,
        location=payload.location,
        contact_details=payload.contact_details
    )
    return WarehouseRepository.create(db, wh)
