import random

class FedExClient:
    def __init__(self, api_key: str = "fedex_mock_key"):
        self.api_key = api_key

    def create_shipment(self, order_id: int, weight: float, dimensions: str):
        tracking_no = f"FDX{random.randint(1000000000, 9999999999)}"
        return {
            "success": True,
            "tracking_number": tracking_no,
            "carrier": "FedEx",
            "estimated_days": 1
        }

    def fetch_tracking_status(self, tracking_number: str):
        return {
            "tracking_number": tracking_number,
            "status": "In Transit",
            "location": "FedEx Memphis Hub",
            "notes": "Customs clearance completed"
        }
