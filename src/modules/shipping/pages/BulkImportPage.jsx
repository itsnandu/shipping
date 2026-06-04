import React, { useState } from 'react'
import axios from 'axios'
import { UploadCloud, CheckCircle2, AlertOctagon, Download } from 'lucide-react'

function BulkImportPage() {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      setResult(null)
      setErrorMsg('')
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file) {
      setErrorMsg('Please select a CSV file first.')
      return
    }

    setUploading(true)
    setErrorMsg('')
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await axios.post('/api/shipping/shipments/bulk-import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      setResult(res.data)
      setFile(null)
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to process bulk import')
    } finally {
      setUploading(false)
    }
  }

  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Customer Name,Shipping Address,Product Details,Order Value,Weight (kg),Dimensions,Shipping Method\n"
      + "John Doe,123 Main St Bangalore,Mechanical Mouse,45.0,0.8,10x10x5,Standard\n"
      + "Jane Smith,456 High St Mumbai,27-inch Curved Monitor,299.0,5.5,50x40x15,Express";
    
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", "shipping_import_template.csv")
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1>Bulk Shipment Import</h1>
          <p className="page-title-desc">Upload multiple orders and shipments at once using a CSV batch file.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem' }}>
        
        {/* Upload box */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3>Batch CSV Upload</h3>
          
          <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            <div style={{ 
              border: '2px dashed var(--border-color)', 
              borderRadius: '12px', 
              padding: '2.5rem 1.5rem', 
              textAlign: 'center',
              backgroundColor: 'rgba(255,255,255,0.01)',
              cursor: 'pointer',
              position: 'relative'
            }}>
              <input 
                type="file" 
                accept=".csv"
                onChange={handleFileChange}
                style={{ 
                  position: 'absolute', 
                  top: 0, left: 0, right: 0, bottom: 0, 
                  opacity: 0, cursor: 'pointer' 
                }}
              />
              <UploadCloud size={48} style={{ color: 'var(--primary)', opacity: 0.8, marginBottom: '1rem' }} />
              <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                {file ? file.name : 'Click or Drag CSV file here to upload'}
              </p>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Maximum size 10MB (.csv format only)
              </span>
            </div>

            {errorMsg && (
              <p style={{ color: 'var(--color-delayed)', fontSize: '0.85rem', fontWeight: 500 }}>{errorMsg}</p>
            )}

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%' }}
              disabled={uploading}
            >
              {uploading ? 'Processing CSV Batch...' : 'Process Batch Records'}
            </button>

          </form>

          {/* Import results summary */}
          {result && (
            <div style={{ 
              background: 'rgba(16, 185, 129, 0.05)', 
              border: '1px solid rgba(16, 185, 129, 0.2)', 
              padding: '1.25rem', 
              borderRadius: '8px',
              marginTop: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-packed)', marginBottom: '0.5rem' }}>
                <CheckCircle2 size={18} />
                <h4 style={{ margin: 0 }}>Import Completed Successfully</h4>
              </div>
              <p style={{ fontSize: '0.875rem' }}>
                Total shipments generated: <strong>{result.imported}</strong>
              </p>
              {result.errors?.length > 0 && (
                <div style={{ marginTop: '0.75rem' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-delayed)' }}>Skipped rows:</span>
                  <ul style={{ fontSize: '0.75rem', color: 'var(--text-muted)', paddingLeft: '1.25rem', marginTop: '4px' }}>
                    {result.errors.slice(0, 5).map((e, idx) => (
                      <li key={idx}>{e}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Template instructions */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3>Template Schema</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Follow this schema to avoid skipped rows. Warehouses and Couriers are allocated automatically.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '4px' }}>
              <strong>Customer Name</strong>
              <span style={{ color: 'var(--text-muted)' }}>Text (Name)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '4px' }}>
              <strong>Shipping Address</strong>
              <span style={{ color: 'var(--text-muted)' }}>Text (Full Address)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '4px' }}>
              <strong>Product Details</strong>
              <span style={{ color: 'var(--text-muted)' }}>Text ("Item x1")</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '4px' }}>
              <strong>Order Value</strong>
              <span style={{ color: 'var(--text-muted)' }}>Float / Number</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '4px' }}>
              <strong>Weight (kg)</strong>
              <span style={{ color: 'var(--text-muted)' }}>Float / Decimal</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '4px' }}>
              <strong>Dimensions</strong>
              <span style={{ color: 'var(--text-muted)' }}>Text ("10x10x10")</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '4px' }}>
              <strong>Shipping Method</strong>
              <span style={{ color: 'var(--text-muted)' }}>"Standard" / "Express"</span>
            </div>
          </div>

          <button onClick={downloadTemplate} className="btn btn-secondary" style={{ marginTop: '0.5rem', width: '100%' }}>
            <Download size={14} /> Download CSV Template
          </button>
        </div>

      </div>
    </div>
  )
}

export default BulkImportPage
