import random

class DelhiveryClient:
    def __init__(self, api_key: str = "delhivery_mock_key"):
        self.api_key = api_key

    def create_shipment(self, order_id: int, weight: float, dimensions: str):
        # Simulate Delhivery shipment creation
        tracking_no = f"DELH{random.randint(100000000, 999999999)}"
        return {
            "success": True,
            "tracking_number": tracking_no,
            "carrier": "Delhivery",
            "estimated_days": 3
        }

    def fetch_tracking_status(self, tracking_number: str):
        return {
            "tracking_number": tracking_number,
            "status": "In Transit",
            "location": "Delhi sorting hub",
            "notes": "Arrived at regional sort facility"
        }
