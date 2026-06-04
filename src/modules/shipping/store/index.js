import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
import shipmentReducer from './shipmentSlice'
import courierReducer from './courierSlice'
import warehouseReducer from './warehouseSlice'
import trackingReducer from './trackingSlice'
import pickupReducer from './pickupSlice'
import reportReducer from './reportSlice'
import notificationReducer from './notificationSlice'
import uiReducer from './uiSlice'

const store = configureStore({
  reducer: {
    auth: authReducer,
    shipments: shipmentReducer,
    couriers: courierReducer,
    warehouses: warehouseReducer,
    tracking: trackingReducer,
    pickups: pickupReducer,
    reports: reportReducer,
    notifications: notificationReducer,
    ui: uiReducer
  }
})

export default store
