import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { logoutUser } from '../auth/authSlice'
import axiosInstance from '../../utils/axiosInstance'

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Something went wrong'

const getCartFromResponse = (response) => {
  const data = response.data?.data
  const cart = data?.cart || data

  if (!cart || !Array.isArray(cart.items)) {
    throw new Error('Invalid cart response')
  }
  return cart
}

export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/cart')
      return getCartFromResponse(response)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity = 1 }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/cart/items', { productId, quantity })
      return getCartFromResponse(response)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ productId, quantity }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(`/cart/items/${encodeURIComponent(productId)}`, { quantity })
      return getCartFromResponse(response)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const removeCartItem = createAsyncThunk(
  'cart/removeCartItem',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.delete(`/cart/items/${encodeURIComponent(productId)}`)
      return getCartFromResponse(response)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.delete('/cart')
      return getCartFromResponse(response)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const initialState = {
  items: [],
  totalItems: 0,
  subtotal: 0,
  loading: false,
  updating: false,
  error: null,
}

const applyCart = (state, cart) => {
  state.items = cart.items
  state.totalItems = cart.totalItems
  state.subtotal = cart.subtotal
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    resetCartState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false
        applyCart(state, action.payload)
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(addToCart.pending, (state) => {
        state.updating = true
        state.error = null
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.updating = false
        applyCart(state, action.payload)
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.updating = false
        state.error = action.payload
      })
      .addCase(updateCartItem.pending, (state) => {
        state.updating = true
        state.error = null
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.updating = false
        applyCart(state, action.payload)
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.updating = false
        state.error = action.payload
      })
      .addCase(removeCartItem.pending, (state) => {
        state.updating = true
        state.error = null
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.updating = false
        applyCart(state, action.payload)
      })
      .addCase(removeCartItem.rejected, (state, action) => {
        state.updating = false
        state.error = action.payload
      })
      .addCase(clearCart.pending, (state) => {
        state.updating = true
        state.error = null
      })
      .addCase(clearCart.fulfilled, (state, action) => {
        state.updating = false
        applyCart(state, action.payload)
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.updating = false
        state.error = action.payload
      })
      .addCase(logoutUser.fulfilled, () => initialState)
  },
})

export const { resetCartState } = cartSlice.actions
export default cartSlice.reducer
