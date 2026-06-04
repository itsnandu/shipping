import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchShipments, simulateStep } from '../store/shipmentSlice'
import { fetchCouriers } from '../store/courierSlice'
import { fetchWarehouses } from '../store/warehouseSlice'
import { Eye, Play, SlidersHorizontal, PlusCircle, Search } from 'lucide-react'
import { hasPermission } from '../utils/permissions'

function ShipmentsListPage() {
  const dispatch = useDispatch()
  const shipments = useSelector(state => state.shipments.list)
  const loading = useSelector(state => state.shipments.loading)
  const couriers = useSelector(state => state.couriers.list)
  const warehouses = useSelector(state => state.warehouses.list)
  const user = useSelector(state => state.auth.user)

  const [statusFilter, setStatusFilter] = useState('')
  const [courierFilter, setCourierFilter] = useState('')
  const [warehouseFilter, setWarehouseFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    dispatch(fetchShipments({
      status: statusFilter || undefined,
      courier: courierFilter || undefined,
      warehouse_id: warehouseFilter || undefined
    }))
  }, [dispatch, statusFilter, courierFilter, warehouseFilter])

  useEffect(() => {
    dispatch(fetchCouriers())
    dispatch(fetchWarehouses())
  }, [dispatch])

  const handleSimulate = (id, event) => {
    event.preventDefault()
    dispatch(simulateStep(id))
  }

  // Client-side search matching Tracking number, customer, order ID
  const filteredShipments = shipments.filter(s => {
    const q = searchQuery.toLowerCase()
    return (
      s.tracking_number?.toLowerCase().includes(q) ||
      s.customer_name?.toLowerCase().includes(q) ||
      s.order_id?.toString().includes(q) ||
      s.courier_partner?.toLowerCase().includes(q)
    )
  })

  const canCreate = user && hasPermission(user.role, 'shipments_create', 'C')

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Active Shipments</h1>
          <p className="page-title-desc">Monitor, simulate, and filter all outbound and inbound shipments.</p>
        </div>
        {canCreate && (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/create-shipment" className="btn btn-primary">
              <PlusCircle size={16} /> Create Shipment
            </Link>
          </div>
        )}
      </div>

      {/* Filters block */}
      <div className="glass-card" style={{ marginBottom: '2.5rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'center' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '220px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search by Tracking ID, Customer, Order ID..." 
              className="form-input" 
              style={{ width: '100%', paddingLeft: '2.5rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <SlidersHorizontal size={16} style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Filters:</span>
          </div>

          <select 
            className="form-select" 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Packed">Packed</option>
            <option value="Ready for Dispatch">Ready for Dispatch</option>
            <option value="Dispatched">Dispatched</option>
            <option value="In Transit">In Transit</option>
            <option value="Out for Delivery">Out for Delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Delayed">Delayed</option>
            <option value="Return Requested">Return Requested</option>
            <option value="Returned">Returned</option>
          </select>

          <select 
            className="form-select" 
            value={courierFilter} 
            onChange={(e) => setCourierFilter(e.target.value)}
          >
            <option value="">All Couriers</option>
            {couriers.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>

          <select 
            className="form-select" 
            value={warehouseFilter} 
            onChange={(e) => setWarehouseFilter(e.target.value)}
          >
            <option value="">All Warehouses</option>
            {warehouses.map(w => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>

        </div>
      </div>

      {/* Shipments Table */}
      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading shipment directory...
        </div>
      ) : filteredShipments.length === 0 ? (
        <div className="glass-card" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <h3>No matching shipments found.</h3>
          <p style={{ marginTop: '0.5rem' }}>Create a shipment or adjust the search/filter options.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Shipment ID</th>
                <th>Order ID</th>
                <th>Customer Name</th>
                <th>Courier Partner</th>
                <th>Tracking Number</th>
                <th>Status</th>
                <th>Expected Delivery</th>
                <th>Cost</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredShipments.map((s) => {
                let statusClass = 'status-pending'
                const st = s.status?.toLowerCase()
                if (st.includes('pending')) statusClass = 'status-pending'
                else if (st.includes('packed')) statusClass = 'status-packed'
                else if (st.includes('ready')) statusClass = 'status-ready'
                else if (st.includes('dispatch')) statusClass = 'status-dispatched'
                else if (st.includes('transit')) statusClass = 'status-intransit'
                else if (st.includes('delivered')) statusClass = 'status-delivered'
                else if (st.includes('delayed')) statusClass = 'status-delayed'
                else if (st.includes('return')) statusClass = 'status-returned'

                return (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>SHIP-{s.id.toString().padStart(5, '0')}</td>
                    <td>ORD-{s.order_id || 'N/A'}</td>
                    <td>{s.customer_name}</td>
                    <td>{s.courier_partner || 'Unassigned'}</td>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--secondary)' }}>
                      {s.tracking_number || 'TBD'}
                    </td>
                    <td>
                      <span className={`status-badge ${statusClass}`}>{s.status}</span>
                    </td>
                    <td>
                      {s.expected_delivery_date 
                        ? new Date(s.expected_delivery_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                        : 'N/A'
                      }
                    </td>
                    <td style={{ fontWeight: 600 }}>₹{s.shipping_cost?.toFixed(2)}</td>
                    <td style={{ display: 'flex', gap: '8px' }}>
                      <Link to={`/shipments/${s.id}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                        <Eye size={14} /> Detail
                      </Link>
                      {s.status !== 'Delivered' && s.status !== 'Returned' && user && (
                        (() => {
                          const canSimulate = hasPermission(user.role, 'shipments_status_update', 'U')
                          const isOwnWh = user.role !== 'warehouse_staff' || !user.warehouse_id || s.warehouse_id === user.warehouse_id
                          
                          if (canSimulate && isOwnWh) {
                            return (
                              <button 
                                onClick={(e) => handleSimulate(s.id, e)} 
                                className="btn btn-primary" 
                                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                                title="Simulate Next Transit Step"
                              >
                                <Play size={12} /> Step
                              </button>
                            )
                          }
                          return null
                        })()
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default ShipmentsListPage
