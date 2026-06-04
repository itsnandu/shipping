import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarExpanded: true,
    theme: 'dark',
    toastMessage: null,
    toastType: 'info' // info, success, error, warning
  },
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarExpanded = !state.sidebarExpanded
    },
    setTheme: (state, action) => {
      state.theme = action.payload
    },
    showToast: (state, action) => {
      state.toastMessage = action.payload.message
      state.toastType = action.payload.type || 'info'
    },
    clearToast: (state) => {
      state.toastMessage = null
    }
  }
})

export const { toggleSidebar, setTheme, showToast, clearToast } = uiSlice.actions
export default uiSlice.reducer
