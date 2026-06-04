from sqlalchemy.orm import Session
from app.modules.shipping.repositories.shipment import ShipmentRepository
import random

class DocumentGeneratorService:
    @staticmethod
    def generate_shipping_label(db: Session, shipment_id: int):
        shipment = ShipmentRepository.get_by_id(db, shipment_id)
        if not shipment:
            return None
        
        # Mock barcode string (Standard 128 format mock)
        barcode_value = f"SHIP-{shipment.id:06d}-{random.randint(100, 999)}"
        qr_value = f"https://tracking.shippingmodule.local/track/{shipment.tracking_number}"
        
        return {
            "shipment_id": shipment.id,
            "tracking_number": shipment.tracking_number,
            "courier": shipment.courier_partner,
            "shipping_method": shipment.shipping_method,
            "customer_name": shipment.customer_name,
            "shipping_address": shipment.order.shipping_address if shipment.order else "N/A",
            "weight": shipment.package_weight,
            "dimensions": shipment.dimensions,
            "barcode": barcode_value,
            "qr_code": qr_value
        }

    @staticmethod
    def generate_invoice(db: Session, shipment_id: int):
        shipment = ShipmentRepository.get_by_id(db, shipment_id)
        if not shipment:
            return None
        
        subtotal = shipment.order.total_amount if shipment.order else 100.0
        tax = round(subtotal * 0.18, 2)
        total = round(subtotal + tax + shipment.shipping_cost, 2)

        return {
            "invoice_number": f"INV-{shipment.id:06d}",
            "date": shipment.created_at.strftime("%Y-%m-%d") if shipment.created_at else "N/A",
            "shipment_id": shipment.id,
            "customer_name": shipment.customer_name,
            "address": shipment.order.shipping_address if shipment.order else "N/A",
            "items": shipment.order.product_details if shipment.order else "Product items",
            "subtotal": subtotal,
            "shipping_cost": shipment.shipping_cost,
            "tax": tax,
            "total": total
        }
