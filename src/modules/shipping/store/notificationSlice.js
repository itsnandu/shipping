import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async () => {
    const response = await axios.get('/api/shipping/notifications')
    return response.data
  }
)

export const markAllNotificationsAsRead = createAsyncThunk(
  'notifications/markAllNotificationsAsRead',
  async () => {
    await axios.post('/api/shipping/notifications/read-all')
    return true
  }
)

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    list: [],
    loading: false,
    error: null
  },
  reducers: {
    addLocalNotification: (state, action) => {
      state.list.unshift(action.payload)
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.list = action.payload
      })
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.list = []
      })
  }
})

export const { addLocalNotification } = notificationSlice.actions
export default notificationSlice.reducer
