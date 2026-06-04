import random

class DHLClient:
    def __init__(self, api_key: str = "dhl_mock_key"):
        self.api_key = api_key

    def create_shipment(self, order_id: int, weight: float, dimensions: str):
        tracking_no = f"DHL{random.randint(100000000, 999999999)}"
        return {
            "success": True,
            "tracking_number": tracking_no,
            "carrier": "DHL",
            "estimated_days": 2
        }

    def fetch_tracking_status(self, tracking_number: str):
        return {
            "tracking_number": tracking_number,
            "status": "Dispatched",
            "location": "DHL Frankfurt Hub",
            "notes": "Departed from facility"
        }
