// Frontend mirror of table.csv permission matrix
export const ROLE_PERMISSIONS = {
  super_admin: {
    dashboard: ['C', 'R', 'U', 'D'],
    shipments_create: ['C'],
    shipments_view: ['R'],
    shipments_edit: ['U'],
    shipments_cancel: ['D'],
    shipments_status_update: ['U'],
    customers: ['C', 'R', 'U', 'D'],
    carriers: ['C', 'R', 'U', 'D'],
    warehouses: ['C', 'R', 'U', 'D'],
    routes: ['C', 'R', 'U', 'D'],
    pickups: ['C', 'R', 'U', 'D'],
    tracking: ['C', 'R', 'U', 'D'],
    delivery_update: ['U'],
    delivery_pod: ['U'],
    reports: ['C', 'R', 'U', 'D'],
    ledger: ['C', 'R', 'U', 'D'],
    payments: ['C', 'R', 'U', 'D'],
    audit_logs: ['R'],
    user_management: ['C', 'R', 'U', 'D'],
    system_config: ['C', 'R', 'U', 'D']
  },
  shipping_manager: {
    dashboard: ['R'],
    shipments_create: ['C'],
    shipments_view: ['R'],
    shipments_edit: ['U'],
    shipments_cancel: ['U'], // Cancel action mapped to Status update (U) in CSV
    shipments_status_update: ['U'],
    customers: ['C', 'R', 'U'],
    carriers: ['C', 'R', 'U'],
    warehouses: ['C', 'R', 'U'],
    routes: ['C', 'R', 'U', 'D'],
    pickups: ['C', 'R', 'U', 'D'],
    tracking: ['R', 'U'],
    delivery_update: ['U'],
    delivery_pod: ['U'],
    reports: ['C', 'R'],
    ledger: ['R'],
    payments: ['R'],
    audit_logs: [],
    user_management: [],
    system_config: []
  },
  warehouse_staff: {
    dashboard: ['R'],
    shipments_create: ['C'],
    shipments_view: ['R'],
    shipments_edit: ['U'], // Restricted to own WH inside components
    shipments_cancel: ['U'], // Restricted to own WH inside components
    shipments_status_update: ['U'],
    customers: ['R'],
    carriers: ['R'],
    warehouses: ['R'],
    routes: ['R'],
    pickups: ['C', 'R', 'U', 'D'],
    tracking: ['R'],
    delivery_update: ['U'],
    delivery_pod: ['U'],
    reports: ['R'],
    ledger: [],
    payments: [],
    audit_logs: [],
    user_management: [],
    system_config: []
  },
  delivery_agent: {
    dashboard: ['R'],
    shipments_create: [],
    shipments_view: ['R'],
    shipments_edit: [],
    shipments_cancel: [],
    shipments_status_update: ['U'],
    customers: [],
    carriers: [],
    warehouses: [],
    routes: ['R'],
    pickups: ['R'],
    tracking: ['U'],
    delivery_update: ['U'],
    delivery_pod: ['U'],
    reports: [],
    ledger: [],
    payments: [],
    audit_logs: [],
    user_management: [],
    system_config: []
  }
}

/**
 * Checks if a specific role can perform an action on a module
 * @param {string} role - User role (super_admin, shipping_manager, etc)
 * @param {string} moduleKey - Key matching table.csv row keys
 * @param {string} action - 'C' (Create), 'R' (Read), 'U' (Update), 'D' (Delete)
 */
export const hasPermission = (role, moduleKey, action) => {
  if (!role || !moduleKey || !action) return false
  const roleRules = ROLE_PERMISSIONS[role]
  if (!roleRules) return false
  const allowedActions = roleRules[moduleKey] || []
  return allowedActions.includes(action)
}
