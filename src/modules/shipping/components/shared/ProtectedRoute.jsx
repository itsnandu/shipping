import React from 'react'
import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { hasPermission } from '../../utils/permissions'

function ProtectedRoute({ children, module, action = 'R' }) {
  const token = useSelector(state => state.auth.token)
  const user = useSelector(state => state.auth.user)

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  // If a specific module/action authorization is required
  if (module && !hasPermission(user.role, module, action)) {
    return (
      <div className="glass-card" style={{ padding: '3rem', maxWidth: '600px', margin: '4rem auto', textAlign: 'center', borderColor: 'var(--color-delayed)' }}>
        <h2 style={{ color: 'var(--color-delayed)' }}>⚠️ Access Forbidden</h2>
        <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>
          Your account role ({user.role.replace('_', ' ').toUpperCase()}) does not possess authorizations to view this page content.
        </p>
      </div>
    )
  }

  return children
}

export default ProtectedRoute
