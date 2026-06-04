import React, { useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { fetchNotifications, markAllNotificationsAsRead } from '../../store/notificationSlice'
import { logout } from '../../store/authSlice'
import { hasPermission } from '../../utils/permissions'
import { 
  LayoutDashboard, Package, PlusCircle, CheckSquare, 
  Truck, Search, Warehouse, CornerUpLeft, BarChart3, 
  UploadCloud, Bell, Activity, LogOut, User
} from 'lucide-react'

function Sidebar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  
  const notifications = useSelector(state => state.notifications.list)
  const user = useSelector(state => state.auth.user)

  useEffect(() => {
    if (user) {
      dispatch(fetchNotifications())
      const interval = setInterval(() => {
        dispatch(fetchNotifications())
      }, 15000)
      return () => clearInterval(interval)
    }
  }, [dispatch, user])

  const handleClearNotifications = () => {
    dispatch(markAllNotificationsAsRead())
  }

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  if (!user) return null

  // Helper checks
  const canCreateShipment = hasPermission(user.role, 'shipments_create', 'C')
  const canBulkImport = hasPermission(user.role, 'shipments_create', 'C') && (user.role === 'super_admin' || user.role === 'shipping_manager')
  const canAccessWarehouses = hasPermission(user.role, 'warehouses', 'R')
  const canAccessCouriers = hasPermission(user.role, 'carriers', 'R')
  const canAccessReports = hasPermission(user.role, 'reports', 'R')
  const canAccessAuditLog = hasPermission(user.role, 'audit_logs', 'R')

  // Colors for roles
  let roleBadgeColor = 'var(--primary)'
  if (user.role === 'shipping_manager') roleBadgeColor = 'var(--color-ready)'
  if (user.role === 'warehouse_staff') roleBadgeColor = 'var(--color-packed)'
  if (user.role === 'delivery_agent') roleBadgeColor = 'var(--color-intransit)'

  return (
    <div className="sidebar" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100vh', boxSizing: 'border-box' }}>
      <div>
        <div className="sidebar-brand">
          <span>📦 Shipping Control</span>
        </div>

        <div className="sidebar-nav">
          <NavLink to="/" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} end>
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>
          
          <NavLink to="/shipments" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Package size={18} />
            <span>Shipments</span>
          </NavLink>

          {canCreateShipment && (
            <NavLink to="/create-shipment" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <PlusCircle size={18} />
              <span>New Shipment</span>
            </NavLink>
          )}

          {canBulkImport && (
            <NavLink to="/bulk-import" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <UploadCloud size={18} />
              <span>Bulk Import</span>
            </NavLink>
          )}

          <NavLink to="/tracking" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Search size={18} />
            <span>Track Order</span>
          </NavLink>

          {canAccessWarehouses && (
            <NavLink to="/warehouses" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Warehouse size={18} />
              <span>Warehouses</span>
            </NavLink>
          )}

          {canAccessCouriers && (
            <NavLink to="/carriers" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Truck size={18} />
              <span>Couriers</span>
            </NavLink>
          )}

          <NavLink to="/pickups" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <CornerUpLeft size={18} />
            <span>Reverse Pickups</span>
          </NavLink>

          {canAccessReports && (
            <NavLink to="/reports" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <BarChart3 size={18} />
              <span>Reports & Analytics</span>
            </NavLink>
          )}

          {canAccessAuditLog && (
            <NavLink to="/audit-log" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Activity size={18} />
              <span>Audit Log</span>
            </NavLink>
          )}
        </div>

        {/* Notifications Alert widget */}
        {notifications.length > 0 && (
          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            borderRadius: '12px',
            background: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EF4444', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Bell size={12} /> ALERTS ({notifications.length})
              </span>
              <button 
                onClick={handleClearNotifications}
                style={{ background: 'none', border: 'none', color: '#FFF', fontSize: '0.7rem', cursor: 'pointer', opacity: 0.7 }}
              >
                Dismiss
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {notifications.slice(0, 2).map((n) => (
                <div key={n.id} style={{ fontSize: '0.75rem', color: '#E5E7EB', lineHeight: 1.2 }}>
                  {n.message}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* User profile details at sidebar footer */}
      <div style={{
        marginTop: '1.5rem',
        paddingTop: '1.25rem',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: roleBadgeColor
          }}>
            <User size={18} />
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <h4 style={{ fontSize: '0.85rem', color: '#FFF', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', fontWeight: 600 }}>
              {user.username}
            </h4>
            <span style={{
              fontSize: '0.65rem',
              fontWeight: 700,
              padding: '2px 6px',
              borderRadius: '4px',
              backgroundColor: 'rgba(255,255,255,0.03)',
              color: roleBadgeColor,
              border: `1px solid ${roleBadgeColor}33`,
              textTransform: 'uppercase',
              display: 'inline-block',
              marginTop: '2px'
            }}>
              {user.role.replace('_', ' ')}
            </span>
          </div>
        </div>

        <button 
          onClick={handleLogout}
          style={{
            background: 'none',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#EF4444',
            padding: '8px',
            borderRadius: '8px',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            width: '100%',
            transition: 'all 0.2s ease',
            boxSizing: 'border-box'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'none'
          }}
        >
          <LogOut size={14} /> Log Out
        </button>
      </div>

    </div>
  )
}

export default Sidebar
