class ShipmentStatus:
    PENDING = "Pending"
    PACKED = "Packed"
    READY_FOR_DISPATCH = "Ready for Dispatch"
    DISPATCHED = "Dispatched"
    IN_TRANSIT = "In Transit"
    OUT_FOR_DELIVERY = "Out for Delivery"
    DELIVERED = "Delivered"
    DELAYED = "Delayed"
    RETURN_REQUESTED = "Return Requested"
    RETURNED = "Returned"

class ShippingMethod:
    STANDARD = "Standard"
    EXPRESS = "Express"
    NEXT_DAY = "Next Day"

class ReturnStatus:
    REQUESTED = "Return Requested"
    PICKUP_SCHEDULED = "Pickup Scheduled"
    PICKED_UP = "Picked Up"
    RETURNED_TO_WAREHOUSE = "Returned to Warehouse"
    REFUND_INITIATED = "Refund Initiated"
    COMPLETED = "Completed"

class PackingStatus:
    PENDING = "Pending"
    PACKED = "Packed"
    READY = "Ready for Dispatch"
