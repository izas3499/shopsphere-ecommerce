import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import cartReducer from '../features/cart/cartSlice'
import ordersReducer from '../features/orders/ordersSlice'
import productsReducer from '../features/products/productsSlice'

const healthReducer = (state = { status: 'idle' }) => state

export const store = configureStore({
  reducer: {
    health: healthReducer,
    auth: authReducer,
    cart: cartReducer,
    orders: ordersReducer,
    products: productsReducer,
  },
})
