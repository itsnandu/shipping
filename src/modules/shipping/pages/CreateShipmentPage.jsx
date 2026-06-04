import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchPendingOrders, createShipment } from '../store/shipmentSlice'
import { fetchCouriers } from '../store/courierSlice'
import { fetchWarehouses } from '../store/warehouseSlice'
import axios from 'axios'
import { AlertCircle, ArrowLeft, CheckCircle2, Calculator } from 'lucide-react'

function CreateShipmentPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const pendingOrders = useSelector(state => state.shipments.pendingOrders)
  const couriers = useSelector(state => state.couriers.list)
  const warehouses = useSelector(state => state.warehouses.list)

  // Form states
  const [orderId, setOrderId] = useState('')
  const [warehouseId, setWarehouseId] = useState('')
  const [courierId, setCourierId] = useState('')
  const [shippingMethod, setShippingMethod] = useState('Standard')
  const [weight, setWeight] = useState(1.0)
  
  // Dimensions
  const [length, setLength] = useState(10)
  const [width, setWidth] = useState(10)
  const [height, setHeight] = useState(10)

  // Rate calculator preview state
  const [ratePreview, setRatePreview] = useState(null)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    dispatch(fetchPendingOrders())
    dispatch(fetchCouriers())
    dispatch(fetchWarehouses())
  }, [dispatch])

  // Recalculate rate preview when dimensions, weight, method, or courier changes
  useEffect(() => {
    if (!courierId || !weight || !shippingMethod) {
      setRatePreview(null)
      return
    }

    async function computeRate() {
      setPreviewLoading(true)
      try {
        // Query the rates sheet from courier slices
        const courierObj = couriers.find(c => c.id === parseInt(courierId))
        const rateSheet = courierObj?.rates?.find(r => r.shipping_method === shippingMethod)
        
        if (rateSheet) {
          // base_rate + (weight * weight_rate) + (mock distance of 200 * distance_rate)
          const simulatedDistance = 200
          let cost = rateSheet.base_rate + (weight * rateSheet.weight_rate) + (simulatedDistance * rateSheet.distance_rate)
          if (shippingMethod === 'Express') cost *= rateSheet.express_multiplier
          if (shippingMethod === 'Next Day') cost *= (rateSheet.express_multiplier * 1.5)
          setRatePreview(cost.toFixed(2))
        } else {
          // Generic formula fallback
          setRatePreview((15.0 + weight * 2.5).toFixed(2))
        }
      } catch (err) {
        console.error(err)
      } finally {
        setPreviewLoading(false)
      }
    }

    computeRate()
  }, [courierId, shippingMethod, weight, couriers])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    if (!orderId || !warehouseId || !courierId) {
      setErrorMsg('Please select an Order, Warehouse, and Courier partner.')
      return
    }

    setSubmitting(true)
    try {
      const dimensionsString = `${length}x${width}x${height}`
      const payload = {
        order_id: parseInt(orderId),
        warehouse_id: parseInt(warehouseId),
        package_weight: parseFloat(weight),
        dimensions: dimensionsString,
        courier_id: parseInt(courierId),
        shipping_method: shippingMethod
      }
      
      const resultAction = await dispatch(createShipment(payload))
      if (createShipment.fulfilled.match(resultAction)) {
        navigate('/shipments')
      } else {
        setErrorMsg(resultAction.error?.message || 'Failed to create shipment record')
      }
    } catch (err) {
      setErrorMsg('An unexpected error occurred.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/shipments')} style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', cursor: 'pointer', fontWeight: 600 }}>
          <ArrowLeft size={16} /> Back to Shipments
        </button>
      </div>

      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1>Create New Shipment</h1>
          <p className="page-title-desc">Map customer orders, warehouse stock, and select freight courier pricing.</p>
        </div>
      </div>

      {errorMsg && (
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '10px', borderColor: 'var(--color-delayed)', backgroundColor: 'rgba(239, 68, 68, 0.05)', marginBottom: '1.5rem', padding: '1rem' }}>
          <AlertCircle size={20} style={{ color: 'var(--color-delayed)' }} />
          <span style={{ color: 'var(--color-delayed)', fontSize: '0.9rem', fontWeight: 500 }}>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Order details block */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label">Select Customer Order</label>
            <select 
              className="form-select" 
              value={orderId} 
              onChange={(e) => setOrderId(e.target.value)}
              required
            >
              <option value="">-- Choose Pending Order --</option>
              {pendingOrders.map(o => (
                <option key={o.id} value={o.id}>ORD-{o.id} - {o.customer_name} ({o.product_details.slice(0, 30)})</option>
              ))}
            </select>
            {pendingOrders.length === 0 && (
              <small style={{ color: 'var(--color-pending)' }}>No pending orders found. Check the audit logs or dashboard.</small>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Dispatch Warehouse Location</label>
            <select 
              className="form-select" 
              value={warehouseId} 
              onChange={(e) => setWarehouseId(e.target.value)}
              required
            >
              <option value="">-- Choose Origin Warehouse --</option>
              {warehouses.map(w => (
                <option key={w.id} value={w.id}>{w.name} ({w.location.split(',')[0]})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Courier Partner and shipping tier */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label">Courier Logistics Partner</label>
            <select 
              className="form-select" 
              value={courierId} 
              onChange={(e) => setCourierId(e.target.value)}
              required
            >
              <option value="">-- Select Courier Partner --</option>
              {couriers.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.delivery_time})</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Freight Shipping Method</label>
            <select 
              className="form-select" 
              value={shippingMethod} 
              onChange={(e) => setShippingMethod(e.target.value)}
            >
              <option value="Standard">Standard (Regular Economy)</option>
              <option value="Express">Express (Priority Cargo)</option>
              <option value="Next Day">Next Day Delivery</option>
            </select>
          </div>
        </div>

        {/* Weight & Dimension parameters */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label">Actual Package Weight (kg)</label>
            <input 
              type="number" 
              step="0.01" 
              className="form-input" 
              value={weight} 
              onChange={(e) => setWeight(Math.max(0.1, parseFloat(e.target.value) || 0.1))}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Volumetric Dimensions (L x W x H cm)</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input 
                type="number" 
                placeholder="L" 
                className="form-input" 
                style={{ flex: 1, textAlign: 'center' }} 
                value={length} 
                onChange={(e) => setLength(Math.max(1, parseInt(e.target.value) || 1))}
              />
              <input 
                type="number" 
                placeholder="W" 
                className="form-input" 
                style={{ flex: 1, textAlign: 'center' }} 
                value={width} 
                onChange={(e) => setWidth(Math.max(1, parseInt(e.target.value) || 1))}
              />
              <input 
                type="number" 
                placeholder="H" 
                className="form-input" 
                style={{ flex: 1, textAlign: 'center' }} 
                value={height} 
                onChange={(e) => setHeight(Math.max(1, parseInt(e.target.value) || 1))}
              />
            </div>
          </div>
        </div>

        {/* Rate Preview summary box */}
        {ratePreview && (
          <div style={{ 
            background: 'var(--primary-glow)', 
            border: '1px solid rgba(99, 102, 241, 0.2)', 
            padding: '1.25rem', 
            borderRadius: '8px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Calculator size={20} style={{ color: 'var(--primary)' }} />
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Estimated Shipping Cost</span>
                <h4 style={{ fontSize: '1.25rem', color: '#FFF' }}>₹{ratePreview}</h4>
              </div>
            </div>
            <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '4px', color: 'var(--text-muted)' }}>
              Live Rate Calculation
            </span>
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ flex: 1 }}
            disabled={submitting}
          >
            {submitting ? 'Creating Shipment...' : 'Generate shipment record & tracking'}
          </button>
          <button 
            type="button" 
            onClick={() => navigate('/shipments')} 
            className="btn btn-secondary"
          >
            Cancel
          </button>
        </div>

      </form>
    </div>
  )
}

export default CreateShipmentPage
