import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchWarehouses, createWarehouse } from '../store/warehouseSlice'
import { Warehouse, MapPin, Contact, PlusCircle } from 'lucide-react'

function WarehousesPage() {
  const dispatch = useDispatch()
  const warehouses = useSelector(state => state.warehouses.list)
  const loading = useSelector(state => state.warehouses.loading)

  // Form states for new warehouse
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [contact, setContact] = useState('')
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    dispatch(fetchWarehouses())
  }, [dispatch])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name || !location) return
    
    dispatch(createWarehouse({
      name,
      location,
      contact_details: contact || null
    }))

    setName('')
    setLocation('')
    setContact('')
    setShowForm(false)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Origin Warehouses</h1>
          <p className="page-title-desc">Control distribution points, warehouse details, and inventory dispatch nodes.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          <PlusCircle size={16} /> Add Warehouse
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: showForm ? '1.5fr 1fr' : '1fr', gap: '1.5rem' }}>
        
        {/* Warehouses list */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', alignContent: 'start' }}>
          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Loading warehouse register...</p>
          ) : warehouses.length === 0 ? (
            <div className="glass-card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem' }}>
              <Warehouse size={40} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
              <p style={{ color: 'var(--text-muted)' }}>No warehouses registered.</p>
            </div>
          ) : (
            warehouses.map((w) => (
              <div key={w.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justify: 'space-between', minHeight: '160px' }}>
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FFF' }}>
                    <Warehouse size={18} style={{ color: 'var(--primary)' }} /> {w.name}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '0.75rem' }}>
                    <MapPin size={14} /> {w.location}
                  </p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                    <Contact size={14} /> {w.contact_details || 'No contact specified'}
                  </p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                  <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)', padding: '3px 8px', borderRadius: '4px' }}>
                    ID: WH-{w.id.toString().padStart(3, '0')}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>Active</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add Form sidebar panel */}
        {showForm && (
          <div className="glass-card" style={{ height: 'fit-content' }}>
            <h3 style={{ marginBottom: '1.25rem' }}>Register Warehouse</h3>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Warehouse Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Mumbai BKC Sorting Hub" 
                  className="form-input" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Physical Address</label>
                <input 
                  type="text" 
                  placeholder="Street, City, Pin" 
                  className="form-input" 
                  value={location} 
                  onChange={(e) => setLocation(e.target.value)} 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Details</label>
                <input 
                  type="email" 
                  placeholder="e.g. contact@warehouse.com" 
                  className="form-input" 
                  value={contact} 
                  onChange={(e) => setContact(e.target.value)} 
                />
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  )
}

export default WarehousesPage
