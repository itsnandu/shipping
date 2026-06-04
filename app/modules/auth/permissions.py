from typing import Set, Dict
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database import get_db
from app.modules.auth.service import decode_token
from app.modules.auth.models import User

# ── Permission matrix ──────────────────────────────────────────────────────────
# Keys map to: module → set of allowed CRUD actions per role
# C=Create  R=Read  U=Update  D=Delete
ROLE_PERMISSIONS: Dict[str, Dict[str, Set[str]]] = {
    "super_admin": {
        "dashboard":      {"C","R","U","D"},
        "shipments":      {"C","R","U","D"},
        "customers":      {"C","R","U","D"},
        "carriers":       {"C","R","U","D"},
        "warehouses":     {"C","R","U","D"},
        "routes":         {"C","R","U","D"},
        "pickups":        {"C","R","U","D"},
        "tracking":       {"C","R","U","D"},
        "delivery":       {"U"},
        "reports":        {"C","R","U","D"},
        "invoices":       {"C","R","U","D"},
        "payments":       {"C","R","U","D"},
        "audit_logs":     {"R"},
        "user_management":{"C","R","U","D"},
        "system_config":  {"C","R","U","D"},
        "documents":      {"C","R","U","D"},
        "notifications":  {"C","R","U","D"},
        "fulfillment":    {"C","R","U","D"},
    },
    "shipping_manager": {
        "dashboard":      {"R"},
        "shipments":      {"C","R","U"},
        "customers":      {"C","R","U"},
        "carriers":       {"C","R","U"},
        "warehouses":     {"C","R","U"},
        "routes":         {"C","R","U","D"},
        "pickups":        {"C","R","U","D"},
        "tracking":       {"R","U"},
        "delivery":       {"U"},
        "reports":        {"C","R"},
        "invoices":       {"R"},
        "payments":       {"R"},
        "audit_logs":     set(),
        "user_management":set(),
        "system_config":  set(),
        "documents":      {"C","R","U"},
        "notifications":  {"R"},
        "fulfillment":    {"C","R","U"},
    },
    "warehouse_staff": {
        "dashboard":      {"R"},
        "shipments":      {"C","R","U"},   # U restricted to own WH – enforced in endpoint
        "customers":      {"R"},
        "carriers":       {"R"},
        "warehouses":     {"R"},
        "routes":         {"R"},
        "pickups":        {"C","R","U","D"},
        "tracking":       {"R"},
        "delivery":       {"U"},
        "reports":        {"R"},
        "invoices":       set(),
        "payments":       set(),
        "audit_logs":     set(),
        "user_management":set(),
        "system_config":  set(),
        "documents":      {"R"},
        "notifications":  {"R"},
        "fulfillment":    {"C","R","U"},
    },
    "delivery_agent": {
        "dashboard":      {"R"},
        "shipments":      {"R","U"},       # view + status update only
        "customers":      set(),
        "carriers":       set(),
        "warehouses":     set(),
        "routes":         {"R"},
        "pickups":        {"R"},
        "tracking":       {"U"},
        "delivery":       {"U"},
        "reports":        set(),
        "invoices":       set(),
        "payments":       set(),
        "audit_logs":     set(),
        "user_management":set(),
        "system_config":  set(),
        "documents":      set(),
        "notifications":  set(),
        "fulfillment":    set(),
    },
}

VALID_ROLES = {"super_admin", "shipping_manager", "warehouse_staff", "delivery_agent"}

# ── Bearer scheme ──────────────────────────────────────────────────────────────
bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db)
) -> User:
    """Decode JWT and return the authenticated User object."""
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please provide a Bearer token.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    payload = decode_token(credentials.credentials)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user_id: int = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token payload invalid.")

    user = db.query(User).filter(User.id == int(user_id), User.is_active == True).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or deactivated.")
    return user


def require_roles(*allowed_roles: str):
    """Factory: FastAPI dependency that allows only the specified roles."""
    def _check(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required roles: {list(allowed_roles)}. Your role: {current_user.role}",
            )
        return current_user
    return _check


def require_permission(module: str, action: str):
    """
    Factory: checks ROLE_PERMISSIONS[user.role][module] contains `action`.
    action: 'C' | 'R' | 'U' | 'D'
    """
    def _check(current_user: User = Depends(get_current_user)) -> User:
        role_perms = ROLE_PERMISSIONS.get(current_user.role, {})
        module_perms = role_perms.get(module, set())
        if action not in module_perms:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Your role '{current_user.role}' does not have '{action}' permission on '{module}'.",
            )
        return current_user
    return _check


def require_own_warehouse_or_roles(*bypass_roles: str):
    """
    For Warehouse Staff: allows the action only if the shipment belongs to their warehouse.
    Bypass roles (super_admin, shipping_manager) skip the warehouse check.
    Returns a dependency that injects the current user (caller must do the warehouse check manually).
    """
    def _check(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in bypass_roles and current_user.role == "warehouse_staff":
            # The actual warehouse check happens in the endpoint using current_user.warehouse_id
            pass
        elif current_user.role not in bypass_roles and current_user.role not in ["warehouse_staff"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied.",
            )
        return current_user
    return _check
