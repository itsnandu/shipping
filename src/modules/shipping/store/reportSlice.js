import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

export const fetchReportData = createAsyncThunk(
  'reports/fetchReportData',
  async () => {
    const response = await axios.get('/api/shipping/dashboard/charts')
    return response.data
  }
)

const reportSlice = createSlice({
  name: 'reports',
  initialState: {
    charts: null,
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchReportData.pending, (state) => { state.loading = true })
      .addCase(fetchReportData.fulfilled, (state, action) => {
        state.loading = false
        state.charts = action.payload
      })
      .addCase(fetchReportData.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
  }
})

export default reportSlice.reducer
