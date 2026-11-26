import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import productsReducer from '../features/products/productsSlice'

const healthReducer = (state = { status: 'idle' }) => state

export const store = configureStore({
  reducer: {
    health: healthReducer,
    auth: authReducer,
    products: productsReducer,
  },
})
