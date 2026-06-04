import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

export const fetchWarehouses = createAsyncThunk(
  'warehouses/fetchWarehouses',
  async () => {
    const response = await axios.get('/api/shipping/warehouses')
    return response.data
  }
)

export const createWarehouse = createAsyncThunk(
  'warehouses/createWarehouse',
  async (warehouseData) => {
    const response = await axios.post('/api/shipping/warehouses', warehouseData)
    return response.data
  }
)

const warehouseSlice = createSlice({
  name: 'warehouses',
  initialState: {
    list: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWarehouses.pending, (state) => { state.loading = true })
      .addCase(fetchWarehouses.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchWarehouses.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      .addCase(createWarehouse.fulfilled, (state, action) => {
        state.list.push(action.payload)
      })
  }
})

export default warehouseSlice.reducer
