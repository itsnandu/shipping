import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { loginUser, clearError } from '../store/authSlice'
import { LogIn, Key, Mail, ShieldAlert, Users } from 'lucide-react'

function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const { token, loading, error } = useSelector(state => state.auth)

  useEffect(() => {
    // Clear any previous errors on mount
    dispatch(clearError())
    
    // Redirect if already logged in
    if (token) {
      navigate('/')
    }
  }, [token, navigate, dispatch])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email || !password) return
    dispatch(loginUser({ email, password }))
  }

  // Helper presets for evaluation simplicity
  const handleQuickLogin = (roleEmail, rolePass) => {
    setEmail(roleEmail)
    setPassword(rolePass)
    dispatch(loginUser({ email: roleEmail, password: rolePass }))
  }

  const presets = [
    { name: 'Super Admin', email: 'admin@shipping.local', pass: 'Admin@1234', color: 'var(--primary)' },
    { name: 'Shipping Manager', email: 'manager@shipping.local', pass: 'Manager@1234', color: 'var(--color-ready)' },
    { name: 'Warehouse Staff', email: 'warehouse@shipping.local', pass: 'Staff@1234', color: 'var(--color-packed)' },
    { name: 'Delivery Agent', email: 'agent@shipping.local', pass: 'Agent@1234', color: 'var(--color-intransit)' }
  ]

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      width: '100vw',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at top right, rgba(99, 102, 241, 0.12), transparent 40%), radial-gradient(circle at bottom left, rgba(6, 182, 212, 0.08), transparent 30%), #0A0F1D',
      padding: '1.5rem',
      boxSizing: 'border-box'
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', maxWidth: '460px' }}>
        
        {/* Brand header */}
        <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '2.5rem' }}>📦</span>
          <h2 style={{ fontFamily: 'var(--font-heading)', color: '#FFF', fontSize: '1.75rem', marginTop: '0.5rem' }}>Shipping Operations Control</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '4px' }}>Sign in to access logistics and dispatch dashboards.</p>
        </div>

        {/* Login Card */}
        <div className="glass-card" style={{ padding: '2.25rem', backdropFilter: 'blur(20px)' }}>
          {error && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '0.875rem 1rem',
              borderRadius: '8px',
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              color: 'var(--color-delayed)',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginBottom: '1.25rem'
            }}>
              <ShieldAlert size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="email" 
                  placeholder="name@company.com" 
                  className="form-input" 
                  style={{ paddingLeft: '2.5rem', width: '100%' }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Key size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  className="form-input" 
                  style={{ paddingLeft: '2.5rem', width: '100%' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem', display: 'flex', justifyContent: 'center', gap: '8px' }}
              disabled={loading}
            >
              <LogIn size={18} />
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>
        </div>

        {/* Evaluation Quick Preset Login buttons */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '1rem' }}>
            <Users size={14} /> SIMULATOR PRESET ACCOUNTS
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {presets.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleQuickLogin(p.email, p.pass)}
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border-color)',
                  color: '#FFF',
                  padding: '8px',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = p.color
                  e.currentTarget.style.background = 'rgba(255,255,255,0.04)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-color)'
                  e.currentTarget.style.background = 'rgba(255,255,255,0.02)'
                }}
              >
                <span style={{ color: p.color }}>{p.name}</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{p.email}</span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}

export default LoginPage
