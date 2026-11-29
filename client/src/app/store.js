import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import cartReducer from '../features/cart/cartSlice'
import categoriesReducer from '../features/categories/categoriesSlice'
import ordersReducer from '../features/orders/ordersSlice'
import productsReducer from '../features/products/productsSlice'
import wishlistReducer from '../features/wishlist/wishlistSlice'

const healthReducer = (state = { status: 'idle' }) => state

export const store = configureStore({
  reducer: {
    health: healthReducer,
    auth: authReducer,
    cart: cartReducer,
    categories: categoriesReducer,
    orders: ordersReducer,
    products: productsReducer,
    wishlist: wishlistReducer,
  },
})
