import React from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Sidebar from './modules/shipping/components/shared/Sidebar'
import LoginPage from './modules/shipping/pages/LoginPage'
import DashboardPage from './modules/shipping/pages/DashboardPage'
import ShipmentsListPage from './modules/shipping/pages/ShipmentsListPage'
import ShipmentDetailPage from './modules/shipping/pages/ShipmentDetailPage'
import CreateShipmentPage from './modules/shipping/pages/CreateShipmentPage'
import EditShipmentPage from './modules/shipping/pages/EditShipmentPage'
import BulkImportPage from './modules/shipping/pages/BulkImportPage'
import TrackingPage from './modules/shipping/pages/TrackingPage'
import WarehousesPage from './modules/shipping/pages/WarehousesPage'
import WarehouseDetailPage from './modules/shipping/pages/WarehouseDetailPage'
import CarriersPage from './modules/shipping/pages/CarriersPage'
import PickupsPage from './modules/shipping/pages/PickupsPage'
import ReportsPage from './modules/shipping/pages/ReportsPage'
import AuditLogPage from './modules/shipping/pages/AuditLogPage'
import ProtectedRoute from './modules/shipping/components/shared/ProtectedRoute'

function App() {
  const location = useLocation()
  const isLoginPage = location.pathname === '/login'

  if (isLoginPage) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    )
  }

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Routes>
          <Route path="/" element={
            <ProtectedRoute module="dashboard" action="R">
              <DashboardPage />
            </ProtectedRoute>
          } />
          
          <Route path="/shipments" element={
            <ProtectedRoute module="shipments_view" action="R">
              <ShipmentsListPage />
            </ProtectedRoute>
          } />
          
          <Route path="/shipments/:id" element={
            <ProtectedRoute module="shipments_view" action="R">
              <ShipmentDetailPage />
            </ProtectedRoute>
          } />
          
          <Route path="/shipments/:id/edit" element={
            <ProtectedRoute module="shipments_edit" action="U">
              <EditShipmentPage />
            </ProtectedRoute>
          } />
          
          <Route path="/create-shipment" element={
            <ProtectedRoute module="shipments_create" action="C">
              <CreateShipmentPage />
            </ProtectedRoute>
          } />
          
          <Route path="/bulk-import" element={
            <ProtectedRoute module="shipments_create" action="C">
              <BulkImportPage />
            </ProtectedRoute>
          } />
          
          <Route path="/tracking" element={
            <ProtectedRoute module="tracking" action="R">
              <TrackingPage />
            </ProtectedRoute>
          } />
          
          <Route path="/warehouses" element={
            <ProtectedRoute module="warehouses" action="R">
              <WarehousesPage />
            </ProtectedRoute>
          } />
          
          <Route path="/warehouses/:id" element={
            <ProtectedRoute module="warehouses" action="R">
              <WarehouseDetailPage />
            </ProtectedRoute>
          } />
          
          <Route path="/carriers" element={
            <ProtectedRoute module="carriers" action="R">
              <CarriersPage />
            </ProtectedRoute>
          } />
          
          <Route path="/pickups" element={
            <ProtectedRoute module="pickups" action="R">
              <PickupsPage />
            </ProtectedRoute>
          } />
          
          <Route path="/reports" element={
            <ProtectedRoute module="reports" action="R">
              <ReportsPage />
            </ProtectedRoute>
          } />
          
          <Route path="/audit-log" element={
            <ProtectedRoute module="audit_logs" action="R">
              <AuditLogPage />
            </ProtectedRoute>
          } />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  )
}

import { Navigate } from 'react-router-dom'
export default App
