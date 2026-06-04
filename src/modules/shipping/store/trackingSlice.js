import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

export const trackShipment = createAsyncThunk(
  'tracking/trackShipment',
  async (trackingNumber, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/shipping/shipments`)
      // Search client side for simulation simplicity
      const matched = response.data.find(
        s => s.tracking_number === trackingNumber || 
             s.order_id?.toString() === trackingNumber ||
             s.customer_name?.toLowerCase().includes(trackingNumber.toLowerCase())
      )
      if (!matched) throw new Error('No matching shipment found')
      
      // Fetch details
      const detailResponse = await axios.get(`/api/shipping/shipments/${matched.id}`)
      return detailResponse.data
    } catch (err) {
      return rejectWithValue(err.message || 'Tracking failed')
    }
  }
)

const trackingSlice = createSlice({
  name: 'tracking',
  initialState: {
    result: null,
    loading: false,
    error: null
  },
  reducers: {
    clearTrackingResult: (state) => {
      state.result = null
      state.error = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(trackShipment.pending, (state) => {
        state.loading = true
        state.error = null
        state.result = null
      })
      .addCase(trackShipment.fulfilled, (state, action) => {
        state.loading = false
        state.result = action.payload
      })
      .addCase(trackShipment.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || action.error.message
      })
  }
})

export const { clearTrackingResult } = trackingSlice.actions
export default trackingSlice.reducer
