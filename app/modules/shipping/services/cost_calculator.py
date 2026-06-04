from sqlalchemy.orm import Session
from app.modules.shipping.repositories.courier import CourierRepository
import random

class CostCalculatorService:
    @staticmethod
    def calculate_cost(db: Session, courier_id: int, weight: float, method: str) -> float:
        rate = CourierRepository.get_rate_by_courier_and_method(db, courier_id, method)
        if not rate:
            # Default rate fallback if not configured
            return float(round(15.0 + weight * 2.5, 2))
        
        # Simulate a distance (e.g. between 50 and 800 km) for rating purposes
        simulated_distance = random.randint(50, 600)
        
        cost = rate.base_rate + (weight * rate.weight_rate) + (simulated_distance * rate.distance_rate)
        if method == "Express":
            cost *= rate.express_multiplier
        elif method == "Next Day":
            cost *= (rate.express_multiplier * 1.5)
            
        return float(round(cost, 2))
