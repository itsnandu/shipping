import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

// Set axios Authorization header helper
const setAuthHeader = (token) => {
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
  } else {
    delete axios.defaults.headers.common['Authorization']
  }
}

// Rehydrate token on initial load
const initialToken = localStorage.getItem('shipping_auth_token')
let initialUser = null
if (initialToken) {
  setAuthHeader(initialToken)
  try {
    initialUser = JSON.parse(localStorage.getItem('shipping_auth_user'))
  } catch (e) {
    localStorage.removeItem('shipping_auth_token')
    localStorage.removeItem('shipping_auth_user')
  }
}

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password })
      const data = response.data
      
      // Save credentials in storage
      localStorage.setItem('shipping_auth_token', data.access_token)
      localStorage.setItem('shipping_auth_user', JSON.stringify({
        id: data.user_id,
        username: data.username,
        email: data.email,
        role: data.role,
        warehouse_id: data.warehouse_id
      }))
      
      setAuthHeader(data.access_token)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Authentication failed. Please check credentials.')
    }
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: initialUser,
    token: initialToken,
    loading: false,
    error: null
  },
  reducers: {
    logout: (state) => {
      state.user = null
      state.token = null
      state.error = null
      localStorage.removeItem('shipping_auth_token')
      localStorage.removeItem('shipping_auth_user')
      setAuthHeader(null)
    },
    clearError: (state) => {
      state.error = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false
        state.token = action.payload.access_token
        state.user = {
          id: action.payload.user_id,
          username: action.payload.username,
          email: action.payload.email,
          role: action.payload.role,
          warehouse_id: action.payload.warehouse_id
        }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  }
})

export const { logout, clearError } = authSlice.actions
export default authSlice.reducer
