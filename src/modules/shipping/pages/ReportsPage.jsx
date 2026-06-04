import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { FileBarChart2, Printer, CheckCircle, TrendingUp, IndianRupee } from 'lucide-react'

function ReportsPage() {
  const [charts, setCharts] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadReports() {
      try {
        const res = await axios.get('/api/shipping/dashboard/charts')
        setCharts(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadReports()
  }, [])

  const printReport = () => {
    window.print()
  }

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }}>Generating operational reports...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Operational Reports & Analytics</h1>
          <p className="page-title-desc">In-depth summary report of shipping metrics, courier billing, and service fulfillment.</p>
        </div>
        <button onClick={printReport} className="btn btn-primary">
          <Printer size={16} /> Print Report
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
        
        {/* Cost Analysis overview */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '1.25rem' }}>Courier Partner Cost Allocation</h3>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Carrier Name</th>
                  <th>Success Rate Share</th>
                  <th>Average Shipping Charge</th>
                  <th>Assigned Shipments</th>
                </tr>
              </thead>
              <tbody>
                {charts?.courier_performance?.map((c, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td style={{ color: 'var(--color-packed)', fontWeight: 600 }}>{c.success_rate}%</td>
                    <td>₹{c.avg_cost?.toFixed(2)}</td>
                    <td>{c.shipments}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Operational Efficiency metrics summary */}
        <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          <div style={{ background: 'rgba(255,255,255,0.01)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <h4 style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Target Success Rate</h4>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--color-packed)', marginTop: '0.5rem', fontFamily: 'var(--font-heading)' }}>98.5%</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Contract SLA compliance threshold</p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.01)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <h4 style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Fulfillment SLA Delay</h4>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--color-delayed)', marginTop: '0.5rem', fontFamily: 'var(--font-heading)' }}>1.2%</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Percentage of delayed orders</p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.01)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <h4 style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Average Transit Time</h4>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--secondary)', marginTop: '0.5rem', fontFamily: 'var(--font-heading)' }}>2.4 Days</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Order packaging to customer doorstep</p>
          </div>
        </div>

      </div>
    </div>
  )
}

export default ReportsPage
