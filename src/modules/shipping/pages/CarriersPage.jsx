import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCouriers, createCourier, addCourierRate } from '../store/courierSlice'
import { Truck, PlusCircle, Settings2, ShieldCheck, Mail } from 'lucide-react'

function CarriersPage() {
  const dispatch = useDispatch()
  const couriers = useSelector(state => state.couriers.list)
  const loading = useSelector(state => state.couriers.loading)

  // New partner state
  const [showAddPartner, setShowAddPartner] = useState(false)
  const [partnerName, setPartnerName] = useState('')
  const [partnerContact, setPartnerContact] = useState('')
  const [serviceAreas, setServiceAreas] = useState('')
  const [deliveryTime, setDeliveryTime] = useState('')

  // Selected partner to edit rates
  const [selectedPartner, setSelectedPartner] = useState(null)
  const [showRateModal, setShowRateModal] = useState(false)
  
  // Rate form states
  const [shippingMethod, setShippingMethod] = useState('Standard')
  const [baseRate, setBaseRate] = useState(10)
  const [weightRate, setWeightRate] = useState(2)
  const [distanceRate, setDistanceRate] = useState(0.05)
  const [expressMultiplier, setExpressMultiplier] = useState(1.5)

  useEffect(() => {
    dispatch(fetchCouriers())
  }, [dispatch])

  const handleCreatePartner = (e) => {
    e.preventDefault()
    if (!partnerName) return
    
    dispatch(createCourier({
      name: partnerName,
      contact_details: partnerContact || null,
      service_areas: serviceAreas || null,
      delivery_time: deliveryTime || null
    }))

    setPartnerName('')
    setPartnerContact('')
    setServiceAreas('')
    setDeliveryTime('')
    setShowAddPartner(false)
  }

  const handleOpenRates = (partner) => {
    setSelectedPartner(partner)
    setShowRateModal(true)
  }

  const handleSaveRates = (e) => {
    e.preventDefault()
    if (!selectedPartner) return

    dispatch(addCourierRate({
      courierId: selectedPartner.id,
      rateData: {
        shipping_method: shippingMethod,
        base_rate: parseFloat(baseRate),
        weight_rate: parseFloat(weightRate),
        distance_rate: parseFloat(distanceRate),
        express_multiplier: parseFloat(expressMultiplier)
      }
    })).then(() => {
      // Reload couriers
      dispatch(fetchCouriers())
      setShowRateModal(false)
    })
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Courier & Logistics Partners</h1>
          <p className="page-title-desc">Configure cargo carriers, delivery zones, service level agreements, and rates.</p>
        </div>
        <button onClick={() => setShowAddPartner(!showAddPartner)} className="btn btn-primary">
          <PlusCircle size={16} /> Add Partner
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: (showAddPartner || showRateModal) ? '3fr 2fr' : '1fr', gap: '1.5rem' }}>
        
        {/* Partners list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Loading carrier directory...</p>
          ) : couriers.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
              <Truck size={40} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
              <p style={{ color: 'var(--text-muted)' }}>No courier partners configured.</p>
            </div>
          ) : (
            couriers.map((c) => (
              <div key={c.id} className="glass-card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1.25rem' }}>
                  <div>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FFF' }}>
                      <Truck size={18} style={{ color: 'var(--secondary)' }} /> {c.name}
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Mail size={12} /> {c.contact_details || 'No contact details'}
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.8rem' }}>
                      <span>Zones: <strong>{c.service_areas || 'Pan India'}</strong></span>
                      <span>SLA: <strong>{c.delivery_time || '2-4 Days'}</strong></span>
                    </div>
                  </div>
                  <button onClick={() => handleOpenRates(c)} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                    <Settings2 size={12} /> Edit Rates
                  </button>
                </div>

                {/* Rates cards list */}
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                  <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                    Contract Pricing Matrix
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    {c.rates?.map((r) => (
                      <div key={r.id} style={{ background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '0.85rem', marginBottom: '6px', color: 'var(--primary)' }}>
                          <span>{r.shipping_method}</span>
                          <span style={{ color: 'var(--color-packed)' }}>Base: ₹{r.base_rate}</span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span>Weight rate: ₹{r.weight_rate}/kg</span>
                          <span>Distance rate: ₹{r.distance_rate}/km</span>
                          {r.shipping_method !== 'Standard' && <span>Multiplier: {r.express_multiplier}x</span>}
                        </div>
                      </div>
                    ))}
                    {(!c.rates || c.rates.length === 0) && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No rates sheet registered for this partner.</p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Create Partner Form panel */}
        {showAddPartner && (
          <div className="glass-card" style={{ height: 'fit-content' }}>
            <h3 style={{ marginBottom: '1.25rem' }}>Add Courier Partner</h3>
            <form onSubmit={handleCreatePartner} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Partner Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. FedEx Cargo Division" 
                  className="form-input" 
                  value={partnerName} 
                  onChange={(e) => setPartnerName(e.target.value)} 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Details</label>
                <input 
                  type="text" 
                  placeholder="Email or Phone" 
                  className="form-input" 
                  value={partnerContact} 
                  onChange={(e) => setPartnerContact(e.target.value)} 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Delivery Timeframe (SLA)</label>
                <input 
                  type="text" 
                  placeholder="e.g. 1-2 Days, 3-5 Days" 
                  className="form-input" 
                  value={deliveryTime} 
                  onChange={(e) => setDeliveryTime(e.target.value)} 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Serviceable Areas</label>
                <input 
                  type="text" 
                  placeholder="e.g. Metros, North India, Global" 
                  className="form-input" 
                  value={serviceAreas} 
                  onChange={(e) => setServiceAreas(e.target.value)} 
                />
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Partner</button>
                <button type="button" onClick={() => setShowAddPartner(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Edit Rates Card panel */}
        {showRateModal && selectedPartner && (
          <div className="glass-card" style={{ height: 'fit-content', borderColor: 'var(--primary)' }}>
            <h3 style={{ marginBottom: '0.25rem' }}>Configure Pricing</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>Partner: <strong>{selectedPartner.name}</strong></p>
            
            <form onSubmit={handleSaveRates} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Shipping Tier</label>
                <select className="form-select" value={shippingMethod} onChange={(e) => setShippingMethod(e.target.value)}>
                  <option value="Standard">Standard</option>
                  <option value="Express">Express</option>
                  <option value="Next Day">Next Day</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Base Rate (₹)</label>
                <input 
                  type="number" 
                  step="0.1" 
                  className="form-input" 
                  value={baseRate} 
                  onChange={(e) => setBaseRate(e.target.value)} 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Weight-based Charge (₹ per kg)</label>
                <input 
                  type="number" 
                  step="0.1" 
                  className="form-input" 
                  value={weightRate} 
                  onChange={(e) => setWeightRate(e.target.value)} 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Distance-based Charge (₹ per km)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  className="form-input" 
                  value={distanceRate} 
                  onChange={(e) => setDistanceRate(e.target.value)} 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Express Multiplier (x)</label>
                <input 
                  type="number" 
                  step="0.1" 
                  className="form-input" 
                  value={expressMultiplier} 
                  onChange={(e) => setExpressMultiplier(e.target.value)} 
                  required 
                />
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Apply Rates</button>
                <button type="button" onClick={() => setShowRateModal(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  )
}

export default CarriersPage
