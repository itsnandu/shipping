import React from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

function WarehouseDetailPage() {
  const { id } = useParams()
  return (
    <div>
      <Link to="/warehouses" className="btn btn-secondary" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} /> Back to Warehouses
      </Link>
      <div className="glass-card">
        <h2>Warehouse WH-{id} details</h2>
        <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Inventory stock detail logs under construction.</p>
      </div>
    </div>
  )
}

export default WarehouseDetailPage
