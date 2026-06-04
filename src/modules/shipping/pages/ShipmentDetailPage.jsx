import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import { 
  ArrowLeft, Calendar, FileText, Printer, ShieldAlert, CheckCircle2,
  Truck, ClipboardList, MapPin, User, Scale, Layers
} from 'lucide-react'

function ShipmentDetailPage() {
  const { id } = useParams()
  const [shipment, setShipment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Document modals / views
  const [activeDoc, setActiveDoc] = useState(null) // 'label', 'invoice', 'challan', 'manifest'
  const [docData, setDocData] = useState(null)

  // Delivery Assignment states
  const [driverName, setDriverName] = useState('')
  const [deliveryPartner, setDeliveryPartner] = useState('')
  
  // Packing slip checklist states
  const [packingSlip, setPackingSlip] = useState(null)
  const [checklist, setChecklist] = useState([])

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await axios.get(`/api/shipping/shipments/${id}`)
      setShipment(res.data)
      
      // Load packing slip
      try {
        const psRes = await axios.get(`/api/shipping/fulfillment/packing-slip/${id}`)
        setPackingSlip(psRes.data)
        setChecklist(psRes.data.checklist_json || [])
      } catch (err) {
        // Packing slip doesn't exist yet
        setPackingSlip(null)
        setChecklist([])
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load shipment details')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

  const handleCreatePackingSlip = async () => {
    // Generate checklist from order details string
    const items = shipment.order?.product_details.split(',').map(s => ({
      item: s.trim(),
      packed: false
    })) || []

    try {
      const payload = {
        order_id: shipment.order_id,
        checklist_json: items,
        verified_weight: shipment.package_weight
      }
      const res = await axios.post('/api/shipping/fulfillment/packing-slip', payload)
      setPackingSlip(res.data)
      setChecklist(res.data.checklist_json || [])
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to create packing slip')
    }
  }

  const handleToggleChecklist = async (index) => {
    const updated = checklist.map((c, i) => i === index ? { ...c, packed: !c.packed } : c)
    setChecklist(updated)
    
    // Save updated list
    const allChecked = updated.every(item => item.packed)
    const nextStatus = allChecked ? 'Ready for Dispatch' : 'Pending'
    
    try {
      await axios.put(`/api/shipping/fulfillment/packing-slip/${packingSlip.id}/update-status?status=${nextStatus}`, {
        checklist_json: updated
      })
      // Update local packing status
      setPackingSlip(prev => ({ ...prev, status: nextStatus, checklist_json: updated }))
      if (allChecked) {
        // Refresh shipment data
        const res = await axios.get(`/api/shipping/shipments/${id}`)
        setShipment(res.data)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleAssignDelivery = async (e) => {
    e.preventDefault()
    if (!driverName || !deliveryPartner) return
    try {
      await axios.post(`/api/shipping/delivery/assign/${id}`, {
        delivery_partner: deliveryPartner,
        driver_name: driverName
      })
      alert('Delivery assignment created successfully!')
      loadData()
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to assign delivery')
    }
  }

  const loadDocument = async (type) => {
    try {
      setActiveDoc(type)
      const res = await axios.get(`/api/shipping/documents/${id}/${type}`)
      setDocData(res.data)
    } catch (err) {
      alert('Failed to generate document metadata.')
    }
  }

  const triggerPrint = () => {
    const printContent = document.getElementById("printable-doc-area").innerHTML;
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = printContent;
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload(); // Reload to restore React state bindings
  }

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Retrieving shipment credentials...</div>
  }

  if (error) {
    return (
      <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', borderColor: 'var(--color-delayed)' }}>
        <ShieldAlert size={48} style={{ color: 'var(--color-delayed)', marginBottom: '1rem' }} />
        <h3>Shipment Error</h3>
        <p style={{ margin: '0.5rem 0' }}>{error}</p>
        <Link to="/shipments" className="btn btn-secondary" style={{ marginTop: '1rem' }}>Back to Shipments</Link>
      </div>
    )
  }

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/shipments" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 600 }}>
          <ArrowLeft size={16} /> Back to Shipments Directory
        </Link>
      </div>

      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <h1>SHIP-{shipment.id.toString().padStart(5, '0')}</h1>
            <span className={`status-badge status-pending`}>{shipment.status}</span>
          </div>
          <p className="page-title-desc">Tracking Code: {shipment.tracking_number || 'Pending Assignment'}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={() => loadDocument('label')} className="btn btn-secondary"><Printer size={14} /> Shipping Label</button>
          <button onClick={() => loadDocument('invoice')} className="btn btn-secondary"><FileText size={14} /> Invoice</button>
          <button onClick={() => loadDocument('challan')} className="btn btn-secondary"><FileText size={14} /> Challan</button>
        </div>
      </div>

      {/* Main Grid detail columns */}
      <div className="detail-grid" style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '1.5rem' }}>
        
        {/* Left Side details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Shipment info panel */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>Shipment Metadata</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div className="detail-section">
                <div className="detail-row">
                  <span className="detail-label"><User size={14} style={{ marginRight: '6px' }} /> Customer</span>
                  <span className="detail-value">{shipment.customer_name}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label"><Truck size={14} style={{ marginRight: '6px' }} /> Courier partner</span>
                  <span className="detail-value">{shipment.courier_partner || 'TBD'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label"><Calendar size={14} style={{ marginRight: '6px' }} /> Expected Delivery</span>
                  <span className="detail-value">
                    {shipment.expected_delivery_date 
                      ? new Date(shipment.expected_delivery_date).toLocaleDateString()
                      : 'N/A'
                    }
                  </span>
                </div>
              </div>

              <div className="detail-section">
                <div className="detail-row">
                  <span className="detail-label"><Scale size={14} style={{ marginRight: '6px' }} /> Package Weight</span>
                  <span className="detail-value">{shipment.package_weight} kg</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label"><Layers size={14} style={{ marginRight: '6px' }} /> Dimensions</span>
                  <span className="detail-value">{shipment.dimensions || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label"><MapPin size={14} style={{ marginRight: '6px' }} /> Shipping Cost</span>
                  <span className="detail-value" style={{ color: 'var(--color-packed)' }}>₹{shipment.shipping_cost?.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Shipping Destination Address:</h4>
              <p style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                {shipment.order?.shipping_address}
              </p>
            </div>
          </div>

          {/* Packing slip / checklist panel */}
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3>Fulfillment & Packing Checklist</h3>
              {!packingSlip && (
                <button onClick={handleCreatePackingSlip} className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}>
                  Generate Packing Slip
                </button>
              )}
            </div>
            {packingSlip ? (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '0.85rem' }}>
                  <span>Slip Code: <strong>SLIP-{packingSlip.id}</strong></span>
                  <span>Verification status: <strong style={{ color: packingSlip.status === 'Ready for Dispatch' ? 'var(--color-packed)' : 'var(--color-pending)' }}>{packingSlip.status}</strong></span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {checklist.map((item, idx) => (
                    <label key={idx} style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '10px', 
                      background: 'rgba(255,255,255,0.02)', 
                      padding: '0.75rem 1rem', 
                      borderRadius: '8px',
                      cursor: 'pointer',
                      border: '1px solid var(--border-color)'
                    }}>
                      <input 
                        type="checkbox" 
                        checked={item.packed} 
                        onChange={() => handleToggleChecklist(idx)}
                        style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
                      />
                      <span style={{ textDecoration: item.packed ? 'line-through' : 'none', color: item.packed ? 'var(--text-muted)' : '#FFF' }}>
                        {item.item}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                <ClipboardList size={36} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
                <p style={{ fontSize: '0.9rem' }}>No active packing slips generated for this shipment.</p>
              </div>
            )}
          </div>

          {/* Tracking Logs timeline */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '1rem' }}>Shipment Transit History</h3>
            <div className="timeline">
              {shipment.tracking_logs?.map((log, index) => (
                <div key={log.id} className={`timeline-item ${index === 0 ? 'active' : ''}`}>
                  <div className="timeline-dot" />
                  <div className="timeline-title">{log.status} - {log.location}</div>
                  <div className="timeline-meta">{new Date(log.timestamp).toLocaleString()}</div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>{log.notes}</p>
                </div>
              ))}
              {(!shipment.tracking_logs || shipment.tracking_logs.length === 0) && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', padding: '1rem 0' }}>No transit milestones updated.</p>
              )}
            </div>
          </div>

        </div>

        {/* Right Side modules */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Active Delivery assignment card */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '1rem' }}>Last Mile Delivery Assignment</h3>
            {shipment.delivery_assignment ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="detail-row">
                  <span className="detail-label">Logistics Partner:</span>
                  <span className="detail-value">{shipment.delivery_assignment.delivery_partner}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Driver Name:</span>
                  <span className="detail-value">{shipment.delivery_assignment.driver_name || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Assignment Status:</span>
                  <span className="detail-value"><strong style={{ color: 'var(--color-ready)' }}>{shipment.delivery_assignment.status}</strong></span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Assigned At:</span>
                  <span className="detail-value">{new Date(shipment.delivery_assignment.assigned_at).toLocaleString()}</span>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAssignDelivery} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Delivery Service / Partner</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Local Hub Agent, Blue Dart Fast" 
                    className="form-input"
                    value={deliveryPartner}
                    onChange={(e) => setDeliveryPartner(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Driver / Courier Agent Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Ramesh Kumar" 
                    className="form-input"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Assign & Dispatch
                </button>
              </form>
            )}
          </div>

          {/* Document Preview Area */}
          {activeDoc && docData && (
            <div className="glass-card" style={{ borderColor: 'var(--primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h4 style={{ textTransform: 'capitalize' }}>{activeDoc} Preview</h4>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={triggerPrint} className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>
                    <Printer size={12} /> Print
                  </button>
                  <button onClick={() => setActiveDoc(null)} style={{ background: 'none', border: 'none', color: '#FFF', cursor: 'pointer', fontSize: '0.8rem' }}>
                    Close
                  </button>
                </div>
              </div>
              
              {/* Printable Document Box Container */}
              <div 
                id="printable-doc-area" 
                style={{ 
                  background: '#FFF', 
                  color: '#000', 
                  padding: '1.5rem', 
                  borderRadius: '6px', 
                  fontFamily: 'monospace', 
                  fontSize: '0.75rem',
                  lineHeight: '1.3',
                  border: '1px solid #CCC',
                  overflowX: 'auto'
                }}
              >
                {activeDoc === 'label' && (
                  <div style={{ padding: '10px', border: '2px solid #000' }}>
                    <div style={{ textAlign: 'center', borderBottom: '2px solid #000', paddingBottom: '5px', marginBottom: '10px' }}>
                      <h2 style={{ margin: 0, fontSize: '1.25rem', fontFamily: 'sans-serif' }}>{docData.courier}</h2>
                      <small>{docData.shipping_method.toUpperCase()} SHIPPING LABEL</small>
                    </div>
                    <div>
                      <p><strong>TO:</strong> {docData.customer_name}</p>
                      <p><strong>ADDR:</strong> {docData.shipping_address}</p>
                      <hr style={{ border: '0.5px solid #000', margin: '5px 0' }} />
                      <p><strong>WEIGHT:</strong> {docData.weight} kg</p>
                      <p><strong>DIMS:</strong> {docData.dimensions}</p>
                      <hr style={{ border: '0.5px solid #000', margin: '5px 0' }} />
                      <p><strong>TRACKING ID:</strong> {docData.tracking_number}</p>
                    </div>
                    {/* Simulated barcode representation */}
                    <div style={{ marginTop: '15px', textAlign: 'center', background: '#000', color: '#FFF', padding: '12px 6px', fontWeight: 'bold', letterSpacing: '4px' }}>
                      ||||| | ||||| || ||| {docData.barcode}
                    </div>
                  </div>
                )}

                {activeDoc === 'invoice' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #000', paddingBottom: '10px', marginBottom: '10px' }}>
                      <div>
                        <h2 style={{ margin: 0 }}>LOGISTICS PVT LTD</h2>
                        <small>Tax Invoice</small>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p><strong>Invoice No:</strong> {docData.invoice_number}</p>
                        <p><strong>Date:</strong> {docData.date}</p>
                      </div>
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      <p><strong>BILL TO:</strong></p>
                      <p>{docData.customer_name}</p>
                      <p>{docData.address}</p>
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', margin: '15px 0' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid #000' }}>
                          <th style={{ textAlign: 'left' }}>Item Details</th>
                          <th style={{ textAlign: 'right' }}>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>{docData.items}</td>
                          <td style={{ textAlign: 'right' }}>₹{docData.subtotal}</td>
                        </tr>
                        <tr>
                          <td>Shipping & Handling Charges</td>
                          <td style={{ textAlign: 'right' }}>₹{docData.shipping_cost}</td>
                        </tr>
                        <tr style={{ borderTop: '1px solid #CCC' }}>
                          <td>CGST/SGST (18%)</td>
                          <td style={{ textAlign: 'right' }}>₹{docData.tax}</td>
                        </tr>
                        <tr style={{ borderTop: '2px solid #000', fontWeight: 'bold' }}>
                          <td>GRAND TOTAL</td>
                          <td style={{ textAlign: 'right' }}>₹{docData.total}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {activeDoc === 'challan' && (
                  <div>
                    <div style={{ textAlign: 'center', borderBottom: '1px solid #000', paddingBottom: '8px', marginBottom: '15px' }}>
                      <h2 style={{ margin: 0 }}>DELIVERY CHALLAN / RECEIPT</h2>
                      <p>Challan No: {docData.challan_number} | Date: {docData.date}</p>
                    </div>
                    <p><strong>Courier partner:</strong> {docData.courier}</p>
                    <p><strong>Tracking No:</strong> {docData.tracking_number}</p>
                    <hr style={{ border: '0.5px solid #000' }} />
                    <p><strong>Recipient details:</strong></p>
                    <p>Name: {docData.customer_name}</p>
                    <p>Address: {docData.shipping_address}</p>
                    <hr style={{ border: '0.5px solid #000' }} />
                    <p><strong>Material Items:</strong> {docData.items}</p>
                    <p><strong>Declared Weight:</strong> {docData.weight} kg</p>
                    <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'space-between' }}>
                      <div>___________________<br/>Sender Signature</div>
                      <div>___________________<br/>Receiver Signature</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

export default ShipmentDetailPage
