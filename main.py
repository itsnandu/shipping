from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base, SessionLocal
from app.modules.shipping.router import router as shipping_router
from app.modules.auth.router import router as auth_router
from app.modules.auth.models import User
from app.modules.auth.service import get_password_hash

# Import all models so SQLAlchemy registers them before create_all
import app.modules.shipping.models  # noqa
import app.modules.auth.models       # noqa

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Shipping & Logistics Module API",
    description="End-to-end Shipping Module with Role-Based Access Control (RBAC)",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api")
app.include_router(shipping_router, prefix="/api")


def seed_database():
    db = SessionLocal()
    try:
        from app.modules.shipping.models.warehouse import Warehouse
        from app.modules.shipping.models.courier import CourierPartner, CourierRate
        from app.modules.shipping.models.shipment import Order, Shipment, TrackingLog

        # ── Seed default users ────────────────────────────────────────────────
        default_users = [
            {"username": "superadmin",       "email": "admin@shipping.local",    "password": "Admin@1234",    "role": "super_admin",       "warehouse_id": None},
            {"username": "shipping_manager", "email": "manager@shipping.local",  "password": "Manager@1234", "role": "shipping_manager",   "warehouse_id": None},
            {"username": "warehouse_staff",  "email": "warehouse@shipping.local","password": "Staff@1234",   "role": "warehouse_staff",    "warehouse_id": 1},
            {"username": "delivery_agent",   "email": "agent@shipping.local",    "password": "Agent@1234",   "role": "delivery_agent",     "warehouse_id": None},
        ]
        for u in default_users:
            if not db.query(User).filter(User.email == u["email"]).first():
                user = User(
                    username=u["username"],
                    email=u["email"],
                    password_hash=get_password_hash(u["password"]),
                    role=u["role"],
                    warehouse_id=u.get("warehouse_id"),
                    is_active=True,
                )
                db.add(user)
        db.commit()
        print("[OK] Default users seeded.")

        # ── Seed Warehouses ───────────────────────────────────────────────────
        if db.query(Warehouse).count() == 0:
            warehouses = [
                Warehouse(name="Mumbai Main Warehouse",   location="Bandra Kurla Complex, Mumbai",   contact_details="mumbai.wh@logistics.com"),
                Warehouse(name="Delhi NCR Fulfillment Hub", location="Okhla Phase III, New Delhi",   contact_details="delhi.wh@logistics.com"),
                Warehouse(name="Bangalore Central Hub",   location="Whitefield, Bangalore",          contact_details="blr.wh@logistics.com"),
            ]
            db.add_all(warehouses)
            db.commit()
            print("[OK] Warehouses seeded.")

        # ── Seed Courier Partners ─────────────────────────────────────────────
        if db.query(CourierPartner).count() == 0:
            delhivery = CourierPartner(name="Delhivery", contact_details="support@delhivery.com", service_areas="Pan India", delivery_time="2-4 Days")
            db.add(delhivery); db.commit()
            db.add_all([
                CourierRate(courier_id=delhivery.id, shipping_method="Standard", base_rate=12.0, weight_rate=2.0, distance_rate=0.05, express_multiplier=1.0),
                CourierRate(courier_id=delhivery.id, shipping_method="Express",  base_rate=25.0, weight_rate=3.5, distance_rate=0.08, express_multiplier=1.5),
            ])

            bluedart = CourierPartner(name="Blue Dart", contact_details="sales@bluedart.com", service_areas="Metros & Major Cities", delivery_time="1-2 Days")
            db.add(bluedart); db.commit()
            db.add_all([
                CourierRate(courier_id=bluedart.id, shipping_method="Standard", base_rate=20.0, weight_rate=3.0, distance_rate=0.07, express_multiplier=1.0),
                CourierRate(courier_id=bluedart.id, shipping_method="Express",  base_rate=40.0, weight_rate=5.0, distance_rate=0.10, express_multiplier=1.8),
                CourierRate(courier_id=bluedart.id, shipping_method="Next Day",  base_rate=65.0, weight_rate=7.0, distance_rate=0.15, express_multiplier=2.2),
            ])

            dtdc = CourierPartner(name="DTDC", contact_details="care@dtdc.com", service_areas="Pan India & Rural", delivery_time="3-5 Days")
            db.add(dtdc); db.commit()
            db.add_all([
                CourierRate(courier_id=dtdc.id, shipping_method="Standard", base_rate=10.0, weight_rate=1.8, distance_rate=0.04, express_multiplier=1.0),
                CourierRate(courier_id=dtdc.id, shipping_method="Express",  base_rate=22.0, weight_rate=3.0, distance_rate=0.06, express_multiplier=1.4),
            ])

            ecom = CourierPartner(name="Ecom Express", contact_details="help@ecomexpress.in", service_areas="Pan India Tier 2/3", delivery_time="3-6 Days")
            db.add(ecom); db.commit()
            db.add_all([
                CourierRate(courier_id=ecom.id, shipping_method="Standard", base_rate=9.5, weight_rate=1.5, distance_rate=0.03, express_multiplier=1.0),
                CourierRate(courier_id=ecom.id, shipping_method="Express",  base_rate=20.0, weight_rate=2.8, distance_rate=0.05, express_multiplier=1.3),
            ])
            db.commit()
            print("[OK] Courier partners & rates seeded.")

        # ── Seed Sample Orders ────────────────────────────────────────────────
        if db.query(Order).count() == 0:
            orders = [
                Order(customer_name="Amit Sharma",  customer_email="amit@gmail.com",  shipping_address="Dwarka, Delhi - 110075",         product_details="Laptop ThinkPad T14 x1",     status="Pending", total_amount=1200.0),
                Order(customer_name="Priya Nair",   customer_email="priya@yahoo.com", shipping_address="Koramangala, Bangalore - 560034", product_details="Wireless Mouse x2, Keyboard x1", status="Pending", total_amount=75.0),
                Order(customer_name="Rajesh Patel", customer_email="raj@rediff.com",  shipping_address="Dadar, Mumbai - 400028",          product_details="Mechanical Gaming Keyboard x1", status="Pending", total_amount=150.0),
                Order(customer_name="Sneha Sen",    customer_email="sneha@outlook.com",shipping_address="Salt Lake, Kolkata - 700091",    product_details="USB-C Hub x1, HDMI Cable x2",  status="Pending", total_amount=45.0),
                Order(customer_name="Vikram Rathore",customer_email="vikram@gmail.com",shipping_address="Civil Lines, Jaipur - 302006",   product_details="27-inch 4K Monitor Dell x1",   status="Pending", total_amount=350.0),
            ]
            db.add_all(orders); db.commit()
            print("[OK] Sample orders seeded.")

        # ── Seed Demo Shipments ───────────────────────────────────────────────
        if db.query(Shipment).count() == 0:
            wh = db.query(Warehouse).first()
            from datetime import datetime
            order_c = Order(customer_name="Nitin Gupta", customer_email="nitin@gmail.com", shipping_address="Sector 50, Noida", product_details="Bluetooth Headphones", status="Shipped", total_amount=80.0)
            db.add(order_c); db.commit()
            ship_c = Shipment(order_id=order_c.id, customer_name=order_c.customer_name, courier_partner="Delhivery", tracking_number="TRK1000928374", status="Delivered", package_weight=1.2, dimensions="20x15x10", shipping_method="Standard", warehouse_id=wh.id, shipping_cost=15.50)
            db.add(ship_c); db.commit()
            db.add_all([
                TrackingLog(shipment_id=ship_c.id, status="Pending",   location=wh.location,       notes="Shipment registered."),
                TrackingLog(shipment_id=ship_c.id, status="Delivered", location="Noida Delivery Center", notes="Signed by customer."),
            ])

            order_t = Order(customer_name="Karan Malhotra", customer_email="karan@gmail.com", shipping_address="Indiranagar, Bangalore", product_details="Smart Watch Pro", status="Shipped", total_amount=220.0)
            db.add(order_t); db.commit()
            ship_t = Shipment(order_id=order_t.id, customer_name=order_t.customer_name, courier_partner="Blue Dart", tracking_number="TRK5564738291", status="In Transit", package_weight=0.8, dimensions="15x15x8", shipping_method="Express", warehouse_id=wh.id, shipping_cost=35.00)
            db.add(ship_t); db.commit()
            db.add_all([
                TrackingLog(shipment_id=ship_t.id, status="Pending",    location=wh.location,               notes="Shipment registered."),
                TrackingLog(shipment_id=ship_t.id, status="In Transit", location="Mumbai Airport Cargo Hub", notes="Cargo departed on flight."),
            ])
            db.commit()
            print("[OK] Demo shipments seeded.")

    except Exception as e:
        print(f"[ERROR] Seeding error: {e}")
        db.rollback()
    finally:
        db.close()


seed_database()


@app.get("/")
def read_root():
    return {
        "message": "Shipping Module REST API v2.0 — RBAC Enabled",
        "docs": "/docs",
        "default_credentials": {
            "super_admin":      "admin@shipping.local / Admin@1234",
            "shipping_manager": "manager@shipping.local / Manager@1234",
            "warehouse_staff":  "warehouse@shipping.local / Staff@1234",
            "delivery_agent":   "agent@shipping.local / Agent@1234",
        }
    }
