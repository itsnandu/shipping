import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { 
  Package, Clock, Box, ShieldCheck, CornerUpLeft, 
  AlertOctagon, IndianRupee, TrendingUp, BarChart3, Truck 
} from 'lucide-react'

function DashboardPage() {
  const [widgets, setWidgets] = useState(null)
  const [charts, setCharts] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [wRes, cRes] = await Promise.all([
          axios.get('/api/shipping/dashboard/widgets'),
          axios.get('/api/shipping/dashboard/charts')
        ])
        setWidgets(wRes.data)
        setCharts(cRes.data)
      } catch (err) {
        console.error('Error fetching dashboard metrics:', err)
      } finally {
        setLoading(false)
      }
    }
    loadDashboard()
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '80vh', alignItems: 'center', justifyContent: 'center' }}>
        <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-muted)' }}>Initialising Operations Control Dashboard...</h3>
      </div>
    )
  }

  const widgetData = [
    { label: 'Total Shipments', val: widgets?.total_shipments, icon: Package, color: 'var(--primary)' },
    { label: 'Pending Shipments', val: widgets?.pending_shipments, icon: Clock, color: 'var(--color-pending)' },
    { label: 'Packed Orders', val: widgets?.packed_orders, icon: Box, color: 'var(--color-packed)' },
    { label: 'In Transit', val: widgets?.in_transit_orders, icon: Truck, color: 'var(--color-intransit)' },
    { label: 'Delivered Orders', val: widgets?.delivered_orders, icon: ShieldCheck, color: 'var(--color-delivered)' },
    { label: 'Returned Orders', val: widgets?.returned_orders, icon: CornerUpLeft, color: 'var(--color-returned)' },
    { label: 'Delayed Shipments', val: widgets?.delayed_shipments, icon: AlertOctagon, color: 'var(--color-delayed)' },
    { label: 'Shipping Cost Summary', val: `₹${widgets?.shipping_cost_summary}`, icon: IndianRupee, color: 'var(--secondary)' }
  ]

  // Render simple beautiful SVG-based chart for Success Rate
  const totalValue = charts?.delivery_success_rate?.reduce((sum, item) => sum + item.value, 0) || 1

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Operations Control Dashboard</h1>
          <p className="page-title-desc">Real-time status overview of active shipping channels and courier operations.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/create-shipment" className="btn btn-primary">
            <PlusCircle size={16} /> Create Shipment
          </Link>
        </div>
      </div>

      {/* Widgets Grid */}
      <div className="dashboard-grid">
        {widgetData.map((w, i) => (
          <div key={i} className="glass-card widget-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="widget-label">{w.label}</span>
              <w.icon size={20} style={{ color: w.color }} />
            </div>
            <div className="widget-value">{w.val}</div>
          </div>
        ))}
      </div>

      {/* Charts section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        
        {/* Deliveries Per Day */}
        <div className="glass-card" style={{ height: '380px', display: 'flex', flexTheme: 'column', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={18} style={{ color: 'var(--primary)' }} /> Deliveries per Day (Last 7 Days)
          </h3>
          <div style={{ display: 'flex', flex: 1, alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 1rem 1rem' }}>
            {charts?.deliveries_per_day?.map((d, index) => {
              const maxDeliveries = Math.max(...charts.deliveries_per_day.map(item => item.deliveries), 5)
              const heightPct = (d.deliveries / maxDeliveries) * 100
              return (
                <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flex: 1 }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)' }}>{d.deliveries}</span>
                  <div style={{ 
                    width: '32px', 
                    height: `${heightPct}%`, 
                    minHeight: '6px',
                    background: 'linear-gradient(180deg, var(--primary), rgba(99, 102, 241, 0.2))',
                    borderRadius: '6px 6px 0 0',
                    boxShadow: 'var(--shadow-glow)'
                  }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{d.day}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Courier Performance */}
        <div className="glass-card" style={{ height: '380px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Truck size={18} style={{ color: 'var(--secondary)' }} /> Courier Success Performance
          </h3>
          <div className="chart-container" style={{ flex: 1, overflowY: 'auto' }}>
            {charts?.courier_performance?.map((c, i) => (
              <div key={i} className="chart-bar-group">
                <div className="chart-bar-label">
                  <span style={{ fontWeight: 600 }}>{c.name} ({c.shipments} shipments)</span>
                  <span>{c.success_rate}% Success | Avg Cost: ₹{c.avg_cost}</span>
                </div>
                <div className="chart-bar-bg">
                  <div className="chart-bar-fill" style={{ width: `${c.success_rate}%` }} />
                </div>
              </div>
            ))}
            {(!charts?.courier_performance || charts.courier_performance.length === 0) && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No courier partner data recorded.</p>
            )}
          </div>
        </div>

      </div>

      {/* Success Rate Share */}
      <div className="glass-card" style={{ padding: '2rem' }}>
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BarChart3 size={18} style={{ color: 'var(--color-ready)' }} /> Delivery Success Rate Share
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', alignItems: 'center' }}>
          
          {/* Legend and percentage list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {charts?.delivery_success_rate?.map((item, idx) => {
              const pct = ((item.value / totalValue) * 100).toFixed(1)
              let color = 'var(--primary)'
              if (item.status === 'Delivered') color = 'var(--color-delivered)'
              if (item.status === 'Delayed') color = 'var(--color-delayed)'
              if (item.status === 'Returned') color = 'var(--color-returned)'
              if (item.status.includes('Pending')) color = 'var(--color-pending)'

              return (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: color }} />
                    <span style={{ fontWeight: 500 }}>{item.status}</span>
                  </div>
                  <span style={{ fontWeight: 700, color: '#FFF' }}>{item.value} ({pct}%)</span>
                </div>
              )
            })}
          </div>

          {/* Full progress bar visualization representing status distribution */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Operational Efficiency Share:</span>
            <div style={{ 
              height: '24px', 
              width: '100%', 
              backgroundColor: 'rgba(255, 255, 255, 0.04)', 
              borderRadius: '50px', 
              overflow: 'hidden',
              display: 'flex'
            }}>
              {charts?.delivery_success_rate?.map((item, idx) => {
                const widthPct = (item.value / totalValue) * 100
                let color = 'var(--primary)'
                if (item.status === 'Delivered') color = 'var(--color-delivered)'
                if (item.status === 'Delayed') color = 'var(--color-delayed)'
                if (item.status === 'Returned') color = 'var(--color-returned)'
                if (item.status.includes('Pending')) color = 'var(--color-pending)'

                return (
                  <div key={idx} style={{ 
                    width: `${widthPct}%`, 
                    height: '100%', 
                    backgroundColor: color,
                    transition: 'width 0.5s ease'
                  }} title={`${item.status}: ${item.value}`} />
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

import { PlusCircle } from 'lucide-react'
export default DashboardPage
