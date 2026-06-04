from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.modules.shipping.repositories.courier import CourierRepository
from app.modules.shipping.schemas.courier import (
    CourierPartnerCreate, CourierPartnerResponse, CourierPartnerUpdate,
    CourierRateCreate, CourierRateResponse
)
from app.modules.shipping.models.courier import CourierPartner, CourierRate
from app.modules.shipping.exceptions import CourierNotFound
from app.modules.auth.permissions import require_permission
from app.modules.auth.models import User

router = APIRouter(prefix="/couriers", tags=["Courier Management"])


@router.get("", response_model=list[CourierPartnerResponse])
def get_couriers(
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("carriers", "R"))
):
    return CourierRepository.get_all_partners(db)


@router.get("/{courier_id}", response_model=CourierPartnerResponse)
def get_courier(
    courier_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("carriers", "R"))
):
    courier = CourierRepository.get_partner_by_id(db, courier_id)
    if not courier:
        raise CourierNotFound(courier_id)
    return courier


@router.post("", response_model=CourierPartnerResponse)
def create_courier(
    payload: CourierPartnerCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("carriers", "C"))
):
    partner = CourierPartner(
        name=payload.name,
        contact_details=payload.contact_details,
        service_areas=payload.service_areas,
        delivery_time=payload.delivery_time
    )
    new_partner = CourierRepository.create_partner(db, partner)
    if payload.rates:
        for rate_in in payload.rates:
            rate = CourierRate(
                courier_id=new_partner.id,
                shipping_method=rate_in.shipping_method,
                base_rate=rate_in.base_rate,
                weight_rate=rate_in.weight_rate,
                distance_rate=rate_in.distance_rate,
                express_multiplier=rate_in.express_multiplier
            )
            CourierRepository.create_rate(db, rate)
    db.refresh(new_partner)
    return new_partner


@router.post("/{courier_id}/rates", response_model=CourierRateResponse)
def add_courier_rate(
    courier_id: int,
    payload: CourierRateCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("carriers", "U"))
):
    courier = CourierRepository.get_partner_by_id(db, courier_id)
    if not courier:
        raise CourierNotFound(courier_id)
    existing = CourierRepository.get_rate_by_courier_and_method(db, courier_id, payload.shipping_method)
    if existing:
        existing.base_rate = payload.base_rate
        existing.weight_rate = payload.weight_rate
        existing.distance_rate = payload.distance_rate
        existing.express_multiplier = payload.express_multiplier
        db.commit()
        db.refresh(existing)
        return existing
    rate = CourierRate(
        courier_id=courier_id,
        shipping_method=payload.shipping_method,
        base_rate=payload.base_rate,
        weight_rate=payload.weight_rate,
        distance_rate=payload.distance_rate,
        express_multiplier=payload.express_multiplier
    )
    return CourierRepository.create_rate(db, rate)


@router.get("/rates/all", response_model=list[CourierRateResponse])
def get_all_rates(
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("carriers", "R"))
):
    return CourierRepository.get_all_rates(db)
