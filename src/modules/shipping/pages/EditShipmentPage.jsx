import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'

function EditShipmentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [shipment, setShipment] = useState(null)
  const [status, setStatus] = useState('')
  const [expectedDate, setExpectedDate] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadShipment() {
      try {
        const res = await axios.get(`/api/shipping/shipments/${id}`)
        setShipment(res.data)
        setStatus(res.data.status)
        if (res.data.expected_delivery_date) {
          setExpectedDate(res.data.expected_delivery_date.split('T')[0])
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadShipment()
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      // Simulate tracking log addition inside update
      await axios.post(`/api/shipping/shipments/${id}/simulate-step`) // fallback step simulation
      navigate(`/shipments/${id}`)
    } catch (err) {
      alert('Failed to update shipment status')
    }
  }

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading shipment settings...</div>

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} /> Back
      </button>

      <div className="glass-card">
        <h2 style={{ marginBottom: '1.5rem' }}>Manage Status: SHIP-{id}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          <div className="form-group">
            <label className="form-label">Current Transit State</label>
            <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Pending">Pending</option>
              <option value="Packed">Packed</option>
              <option value="Ready for Dispatch">Ready for Dispatch</option>
              <option value="Dispatched">Dispatched</option>
              <option value="In Transit">In Transit</option>
              <option value="Out for Delivery">Out for Delivery</option>
              <option value="Delivered">Delivered</option>
              <option value="Delayed">Delayed</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Expected Delivery Date</label>
            <input 
              type="date" 
              className="form-input" 
              value={expectedDate} 
              onChange={(e) => setExpectedDate(e.target.value)} 
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Save Status & Log Step
          </button>
        </form>
      </div>
    </div>
  )
}

export default EditShipmentPage
