import random

class BlueDartClient:
    def __init__(self, api_key: str = "bluedart_mock_key"):
        self.api_key = api_key

    def create_shipment(self, order_id: int, weight: float, dimensions: str):
        tracking_no = f"BD{random.randint(10000000, 99999999)}"
        return {
            "success": True,
            "tracking_number": tracking_no,
            "carrier": "Blue Dart",
            "estimated_days": 2
        }

    def fetch_tracking_status(self, tracking_number: str):
        return {
            "tracking_number": tracking_number,
            "status": "Out for Delivery",
            "location": "Mumbai Local Office",
            "notes": "Handed over to delivery agent"
        }
