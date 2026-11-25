import { configureStore } from '@reduxjs/toolkit'

const healthReducer = (state = { status: 'idle' }) => state

export const store = configureStore({
  reducer: {
    health: healthReducer,
  },
})
