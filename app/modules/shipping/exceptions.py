from fastapi import HTTPException, status

class ShippingException(HTTPException):
    def __init__(self, detail: str, status_code: int = status.HTTP_400_BAD_REQUEST):
        super().__init__(status_code=status_code, detail=detail)

class ShipmentNotFound(ShippingException):
    def __init__(self, shipment_id: int):
        super().__init__(
            detail=f"Shipment with ID {shipment_id} not found",
            status_code=status.HTTP_404_NOT_FOUND
        )

class OrderNotFound(ShippingException):
    def __init__(self, order_id: int):
        super().__init__(
            detail=f"Order with ID {order_id} not found",
            status_code=status.HTTP_404_NOT_FOUND
        )

class CourierNotFound(ShippingException):
    def __init__(self, courier_id: int):
        super().__init__(
            detail=f"Courier with ID {courier_id} not found",
            status_code=status.HTTP_404_NOT_FOUND
        )

class WarehouseNotFound(ShippingException):
    def __init__(self, warehouse_id: int):
        super().__init__(
            detail=f"Warehouse with ID {warehouse_id} not found",
            status_code=status.HTTP_404_NOT_FOUND
        )
