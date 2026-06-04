import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

export const fetchCouriers = createAsyncThunk(
  'couriers/fetchCouriers',
  async () => {
    const response = await axios.get('/api/shipping/couriers')
    return response.data
  }
)

export const createCourier = createAsyncThunk(
  'couriers/createCourier',
  async (courierData) => {
    const response = await axios.post('/api/shipping/couriers', courierData)
    return response.data
  }
)

export const addCourierRate = createAsyncThunk(
  'couriers/addCourierRate',
  async ({ courierId, rateData }) => {
    const response = await axios.post(`/api/shipping/couriers/${courierId}/rates`, rateData)
    return response.data
  }
)

const courierSlice = createSlice({
  name: 'couriers',
  initialState: {
    list: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCouriers.pending, (state) => { state.loading = true })
      .addCase(fetchCouriers.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchCouriers.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      .addCase(createCourier.fulfilled, (state, action) => {
        state.list.push(action.payload)
      })
      .addCase(addCourierRate.fulfilled, (state, action) => {
        const courier = state.list.find(c => c.id === action.payload.courier_id)
        if (courier) {
          const rateIdx = courier.rates.findIndex(r => r.id === action.payload.id)
          if (rateIdx !== -1) {
            courier.rates[rateIdx] = action.payload
          } else {
            courier.rates.push(action.payload)
          }
        }
      })
  }
})

export default courierSlice.reducer
