import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { trackShipment, clearTrackingResult } from '../store/trackingSlice'
import { Search, MapPin, Calendar, Clock, ArrowRight, ShieldAlert } from 'lucide-react'

function TrackingPage() {
  const dispatch = useDispatch()
  const [query, setQuery] = useState('')

  const result = useSelector(state => state.tracking.result)
  const loading = useSelector(state => state.tracking.loading)
  const error = useSelector(state => state.tracking.error)

  const handleSearch = (e) => {
    e.preventDefault()
    if (!query.trim()) return
    dispatch(trackShipment(query.trim()))
  }

  const handleClear = () => {
    setQuery('')
    dispatch(clearTrackingResult())
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1>Global Shipment Tracking</h1>
          <p className="page-title-desc">Search by Tracking Number, Customer Name, or Customer Order ID.</p>
        </div>
      </div>

      {/* Search Input bar */}
      <form onSubmit={handleSearch} className="glass-card" style={{ display: 'flex', gap: '10px', marginBottom: '2rem', padding: '1rem' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.25rem 0.75rem' }}>
          <Search size={18} style={{ color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="e.g. TRK1000928374 or ORD-1" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ 
              background: 'none', border: 'none', color: '#FFF', width: '100%', 
              outline: 'none', fontSize: '1rem', padding: '0.5rem 0'
            }}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Searching...' : 'Track'}
        </button>
        {result && (
          <button type="button" onClick={handleClear} className="btn btn-secondary">
            Clear
          </button>
        )}
      </form>

      {/* Results timeline display */}
      {error && (
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '12px', borderColor: 'var(--color-delayed)', backgroundColor: 'rgba(239, 68, 68, 0.05)', padding: '1.5rem' }}>
          <ShieldAlert size={28} style={{ color: 'var(--color-delayed)' }} />
          <div>
            <h4 style={{ color: '#FFF', margin: 0 }}>No Record Found</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px' }}>
              We could not find any active shipment for "{query}". Verify and try again.
            </p>
          </div>
        </div>
      )}

      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Main Status header */}
          <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>SHIPMENT STATUS</span>
              <h2 style={{ color: '#FFF', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                {result.status}
              </h2>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Estimated Delivery</span>
              <p style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--secondary)', marginTop: '4px' }}>
                {result.expected_delivery_date 
                  ? new Date(result.expected_delivery_date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
                  : 'TBD'
                }
              </p>
            </div>
          </div>

          {/* Quick detail items */}
          <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Courier Carrier</span>
              <p style={{ fontWeight: 600, marginTop: '2px' }}>{result.courier_partner || 'TBD'}</p>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tracking ID</span>
              <p style={{ fontWeight: 600, marginTop: '2px', fontFamily: 'monospace' }}>{result.tracking_number}</p>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Customer Name</span>
              <p style={{ fontWeight: 600, marginTop: '2px' }}>{result.customer_name}</p>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Order ID</span>
              <p style={{ fontWeight: 600, marginTop: '2px' }}>ORD-{result.order_id}</p>
            </div>
          </div>

          {/* Graphical timeline */}
          <div className="glass-card">
            <h3>Transit Milestones</h3>
            
            <div className="timeline" style={{ marginTop: '1.5rem' }}>
              {result.tracking_logs?.map((log, index) => (
                <div key={log.id} className={`timeline-item ${index === 0 ? 'active' : ''}`}>
                  <div className="timeline-dot" />
                  <div className="timeline-title" style={{ color: index === 0 ? 'var(--primary)' : '#FFF' }}>
                    {log.status}
                  </div>
                  <div className="timeline-meta">
                    <MapPin size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} />
                    {log.location} | {new Date(log.timestamp).toLocaleString()}
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {log.notes}
                  </p>
                </div>
              ))}
              {(!result.tracking_logs || result.tracking_logs.length === 0) && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No milestones logged yet.</p>
              )}
            </div>

          </div>

        </div>
      )}
    </div>
  )
}

export default TrackingPage
