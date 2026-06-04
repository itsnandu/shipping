import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchReturns, createReturnRequest, schedulePickup, updateReturnStatus } from '../store/pickupSlice'
import { fetchCouriers } from '../store/courierSlice'
import { CornerUpLeft, PlusCircle, Calendar, Truck, ArrowRight, ShieldCheck } from 'lucide-react'

function PickupsPage() {
  const dispatch = useDispatch()
  const returns = useSelector(state => state.pickups.list)
  const loading = useSelector(state => state.pickups.loading)
  const couriers = useSelector(state => state.couriers.list)

  // Toggle return request form
  const [showAddForm, setShowAddForm] = useState(false)
  const [shipmentId, setShipmentId] = useState('')
  const [reason, setReason] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // Schedule pickup states
  const [selectedReturn, setSelectedReturn] = useState(null)
  const [showScheduleForm, setShowScheduleForm] = useState(false)
  const [courierId, setCourierId] = useState('')
  const [pickupDate, setPickupDate] = useState('')

  useEffect(() => {
    dispatch(fetchReturns())
    dispatch(fetchCouriers())
  }, [dispatch])

  const handleCreateReturn = (e) => {
    e.preventDefault()
    setErrorMsg('')
    if (!shipmentId || !reason) return

    dispatch(createReturnRequest({
      shipment_id: parseInt(shipmentId),
      reason
    })).then((res) => {
      if (res.error) {
        setErrorMsg(res.error.message || 'Returns only allowed on fully Delivered shipments.')
      } else {
        setShipmentId('')
        setReason('')
        setShowAddForm(false)
        dispatch(fetchReturns())
      }
    })
  }

  const handleOpenSchedule = (ret) => {
    setSelectedReturn(ret)
    setShowScheduleForm(true)
  }

  const handleSaveSchedule = (e) => {
    e.preventDefault()
    if (!selectedReturn || !courierId || !pickupDate) return

    dispatch(schedulePickup({
      returnId: selectedReturn.id,
      scheduleData: {
        courier_id: parseInt(courierId),
        pickup_date: new Date(pickupDate).toISOString()
      }
    })).then(() => {
      setShowScheduleForm(false)
      dispatch(fetchReturns())
    })
  }

  const handleProgressStatus = (retId, currentStatus) => {
    let nextStatus = 'Return Requested'
    if (currentStatus === 'Return Requested') nextStatus = 'Pickup Scheduled'
    else if (currentStatus === 'Pickup Scheduled') nextStatus = 'Picked Up'
    else if (currentStatus === 'Picked Up') nextStatus = 'Returned to Warehouse'
    else if (currentStatus === 'Returned to Warehouse') nextStatus = 'Refund Initiated'
    else if (currentStatus === 'Refund Initiated') nextStatus = 'Completed'

    dispatch(updateReturnStatus({ returnId: retId, status: nextStatus })).then(() => {
      dispatch(fetchReturns())
    })
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Reverse Logistics & Pickups</h1>
          <p className="page-title-desc">Monitor return requests, schedule driver pickups, and verify customer refund cycles.</p>
        </div>
        <button onClick={() => setShowAddForm(!showAddForm)} className="btn btn-primary">
          <PlusCircle size={16} /> File Return Request
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: (showAddForm || showScheduleForm) ? '3fr 2fr' : '1fr', gap: '1.5rem' }}>
        
        {/* Returns list */}
        <div className="table-container">
          {loading ? (
            <p style={{ padding: '2rem', textAlign: 'center' }}>Loading reverse logs...</p>
          ) : returns.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
              <CornerUpLeft size={40} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
              <p>No reverse shipment requests recorded.</p>
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Return ID</th>
                  <th>Shipment ID</th>
                  <th>Reason</th>
                  <th>Courier partner</th>
                  <th>Pickup date</th>
                  <th>Status</th>
                  <th>Refunded</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {returns.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.return_id}</td>
                    <td>SHIP-{r.shipment_id}</td>
                    <td>{r.reason}</td>
                    <td>{r.courier_name || 'Unassigned'}</td>
                    <td>
                      {r.pickup_date 
                        ? new Date(r.pickup_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                        : 'Not Scheduled'
                      }
                    </td>
                    <td>
                      <span className={`status-badge status-returned`}>{r.status}</span>
                    </td>
                    <td>
                      {r.refund_initiated ? (
                        <span style={{ color: 'var(--color-packed)', fontWeight: 600 }}>Yes</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>Pending</span>
                      )}
                    </td>
                    <td style={{ display: 'flex', gap: '8px' }}>
                      {r.status === 'Return Requested' && (
                        <button onClick={() => handleOpenSchedule(r)} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                          <Calendar size={12} /> Schedule
                        </button>
                      )}
                      {r.status !== 'Completed' && (
                        <button 
                          onClick={() => handleProgressStatus(r.id, r.status)} 
                          className="btn btn-primary" 
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                        >
                          <ArrowRight size={12} /> Progress
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* File Return form */}
        {showAddForm && (
          <div className="glass-card" style={{ height: 'fit-content' }}>
            <h3 style={{ marginBottom: '1.25rem' }}>File Return Request</h3>
            
            {errorMsg && (
              <p style={{ color: 'var(--color-delayed)', fontSize: '0.85rem', marginBottom: '1rem' }}>{errorMsg}</p>
            )}

            <form onSubmit={handleCreateReturn} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Shipment ID</label>
                <input 
                  type="number" 
                  placeholder="e.g. 1" 
                  className="form-input" 
                  value={shipmentId} 
                  onChange={(e) => setShipmentId(e.target.value)} 
                  required 
                />
                <small style={{ color: 'var(--text-muted)' }}>Must be a fully Delivered shipment</small>
              </div>
              <div className="form-group">
                <label className="form-label">Reason for Return</label>
                <textarea 
                  placeholder="Defective product, wrong size..." 
                  className="form-textarea" 
                  rows="3"
                  value={reason} 
                  onChange={(e) => setReason(e.target.value)} 
                  required 
                />
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Submit</button>
                <button type="button" onClick={() => setShowAddForm(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Schedule Pickup form */}
        {showScheduleForm && selectedReturn && (
          <div className="glass-card" style={{ height: 'fit-content', borderColor: 'var(--primary)' }}>
            <h3 style={{ marginBottom: '0.25rem' }}>Schedule Pickup</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>Request: {selectedReturn.return_id}</p>
            
            <form onSubmit={handleSaveSchedule} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Courier Logistics Partner</label>
                <select 
                  className="form-select" 
                  value={courierId} 
                  onChange={(e) => setCourierId(e.target.value)}
                  required
                >
                  <option value="">-- Choose Courier Partner --</option>
                  {couriers.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Pickup Date & Time</label>
                <input 
                  type="datetime-local" 
                  className="form-input" 
                  value={pickupDate} 
                  onChange={(e) => setPickupDate(e.target.value)} 
                  required 
                />
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Confirm Schedule</button>
                <button type="button" onClick={() => setShowScheduleForm(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  )
}

export default PickupsPage
