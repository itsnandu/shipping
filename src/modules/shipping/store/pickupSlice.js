import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

export const fetchReturns = createAsyncThunk(
  'pickups/fetchReturns',
  async () => {
    const response = await axios.get('/api/shipping/returns')
    return response.data
  }
)

export const createReturnRequest = createAsyncThunk(
  'pickups/createReturnRequest',
  async (returnData) => {
    const response = await axios.post('/api/shipping/returns', returnData)
    return response.data
  }
)

export const schedulePickup = createAsyncThunk(
  'pickups/schedulePickup',
  async ({ returnId, scheduleData }) => {
    const response = await axios.post(`/api/shipping/returns/${returnId}/schedule`, scheduleData)
    return response.data
  }
)

export const updateReturnStatus = createAsyncThunk(
  'pickups/updateReturnStatus',
  async ({ returnId, status }) => {
    const response = await axios.put(`/api/shipping/returns/${returnId}/status?status=${status}`)
    return response.data
  }
)

const pickupSlice = createSlice({
  name: 'pickups',
  initialState: {
    list: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchReturns.pending, (state) => { state.loading = true })
      .addCase(fetchReturns.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchReturns.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      .addCase(createReturnRequest.fulfilled, (state, action) => {
        state.list.push(action.payload)
      })
      .addCase(schedulePickup.fulfilled, (state, action) => {
        const idx = state.list.findIndex(r => r.id === action.payload.id)
        if (idx !== -1) {
          state.list[idx] = action.payload
        }
      })
      .addCase(updateReturnStatus.fulfilled, (state, action) => {
        const idx = state.list.findIndex(r => r.id === action.payload.id)
        if (idx !== -1) {
          state.list[idx] = action.payload
        }
      })
  }
})

export default pickupSlice.reducer
