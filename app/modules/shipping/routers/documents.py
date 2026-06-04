from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.modules.shipping.services.document_generator import DocumentGeneratorService
from app.modules.shipping.repositories.shipment import ShipmentRepository
from app.modules.auth.permissions import require_permission
from app.modules.auth.models import User

router = APIRouter(prefix="/documents", tags=["Documents"])


@router.get("/{shipment_id}/label")
def get_label_document(
    shipment_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("documents", "R"))
):
    label = DocumentGeneratorService.generate_shipping_label(db, shipment_id)
    if not label:
        raise HTTPException(status_code=404, detail="Shipment label not found")
    return label


@router.get("/{shipment_id}/invoice")
def get_invoice_document(
    shipment_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("invoices", "R"))
):
    invoice = DocumentGeneratorService.generate_invoice(db, shipment_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return invoice


@router.get("/{shipment_id}/challan")
def get_challan_document(
    shipment_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("documents", "R"))
):
    shipment = ShipmentRepository.get_by_id(db, shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")
    return {
        "challan_number": f"CHL-{shipment.id:06d}",
        "date": shipment.created_at.strftime("%Y-%m-%d") if shipment.created_at else "N/A",
        "shipment_id": shipment.id,
        "courier": shipment.courier_partner,
        "tracking_number": shipment.tracking_number,
        "customer_name": shipment.customer_name,
        "shipping_address": shipment.order.shipping_address if shipment.order else "N/A",
        "weight": shipment.package_weight,
        "items": shipment.order.product_details if shipment.order else "N/A"
    }


@router.get("/{shipment_id}/manifest")
def get_manifest_document(
    shipment_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("documents", "R"))
):
    shipment = ShipmentRepository.get_by_id(db, shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")
    return {
        "manifest_number": f"MNF-{shipment.id:06d}",
        "date": shipment.created_at.strftime("%Y-%m-%d") if shipment.created_at else "N/A",
        "courier": shipment.courier_partner,
        "records": [{
            "shipment_id": shipment.id,
            "tracking_number": shipment.tracking_number,
            "customer_name": shipment.customer_name,
            "address": shipment.order.shipping_address if shipment.order else "N/A",
            "weight": shipment.package_weight
        }]
    }
