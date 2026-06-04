import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Activity, Trash2, CheckSquare } from 'lucide-react'

function AuditLogPage() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchLogs = async () => {
    try {
      setLoading(true)
      // Query notifications as audit records
      const res = await axios.get('/api/shipping/notifications')
      setLogs(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  const handleClearAll = async () => {
    try {
      await axios.post('/api/shipping/notifications/read-all')
      setLogs([])
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Operations Audit Log</h1>
          <p className="page-title-desc">Chronological register of system status changes, shipments, and reverse logistics actions.</p>
        </div>
        {logs.length > 0 && (
          <button onClick={handleClearAll} className="btn btn-danger">
            <Trash2 size={16} /> Archive Logs
          </button>
        )}
      </div>

      <div className="glass-card">
        <h3 style={{ marginBottom: '1.25rem' }}>System Events log</h3>
        
        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading events log...</p>
        ) : logs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <Activity size={36} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
            <p>No active unread system events registered.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {logs.map((log) => (
              <div key={log.id} style={{ 
                background: 'rgba(255,255,255,0.02)', 
                border: '1px solid var(--border-color)', 
                padding: '1rem', 
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <span className="status-badge status-ready" style={{ fontSize: '0.65rem' }}>{log.event_type}</span>
                  <p style={{ marginTop: '0.5rem', fontWeight: 500 }}>{log.message}</p>
                </div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {new Date(log.created_at).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default AuditLogPage
