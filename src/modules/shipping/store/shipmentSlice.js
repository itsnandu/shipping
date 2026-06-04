import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

export const fetchShipments = createAsyncThunk(
  'shipments/fetchShipments',
  async (filters = {}) => {
    let url = '/api/shipping/shipments'
    const params = new URLSearchParams()
    if (filters.status) params.append('status', filters.status)
    if (filters.courier) params.append('courier', filters.courier)
    if (filters.warehouse_id) params.append('warehouse_id', filters.warehouse_id)
    if (params.toString()) url += `?${params.toString()}`
    
    const response = await axios.get(url)
    return response.data
  }
)

export const fetchPendingOrders = createAsyncThunk(
  'shipments/fetchPendingOrders',
  async () => {
    const response = await axios.get('/api/shipping/fulfillment/pending-orders')
    return response.data
  }
)

export const fetchShipmentById = createAsyncThunk(
  'shipments/fetchShipmentById',
  async (id) => {
    const response = await axios.get(`/api/shipping/shipments/${id}`)
    return response.data
  }
)

export const createShipment = createAsyncThunk(
  'shipments/createShipment',
  async (shipmentData) => {
    const response = await axios.post('/api/shipping/shipments', shipmentData)
    return response.data
  }
)

export const simulateStep = createAsyncThunk(
  'shipments/simulateStep',
  async (id) => {
    const response = await axios.post(`/api/shipping/shipments/${id}/simulate-step`)
    return response.data
  }
)

const shipmentSlice = createSlice({
  name: 'shipments',
  initialState: {
    list: [],
    pendingOrders: [],
    current: null,
    loading: false,
    error: null
  },
  reducers: {
    clearCurrentShipment: (state) => {
      state.current = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchShipments.pending, (state) => { state.loading = true })
      .addCase(fetchShipments.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchShipments.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      .addCase(fetchPendingOrders.fulfilled, (state, action) => {
        state.pendingOrders = action.payload
      })
      .addCase(fetchShipmentById.fulfilled, (state, action) => {
        state.current = action.payload
      })
      .addCase(createShipment.fulfilled, (state, action) => {
        state.list.unshift(action.payload)
        state.pendingOrders = state.pendingOrders.filter(o => o.id !== action.payload.order_id)
      })
      .addCase(simulateStep.fulfilled, (state, action) => {
        if (state.current && state.current.id === action.payload.shipment_id) {
          state.current.status = action.payload.new_status
        }
        const idx = state.list.findIndex(s => s.id === action.payload.shipment_id)
        if (idx !== -1) {
          state.list[idx].status = action.payload.new_status
        }
      })
  }
})

export const { clearCurrentShipment } = shipmentSlice.actions
export default shipmentSlice.reducer
