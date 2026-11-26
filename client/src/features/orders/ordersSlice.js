import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axiosInstance from '../../utils/axiosInstance'

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Something went wrong'

const getOrderFromResponse = (response) => {
  const data = response.data?.data
  const order = data?.order || data

  if (!order || typeof order !== 'object') {
    throw new Error('Invalid order response')
  }
  return order
}

export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async (orderPayload, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/orders', orderPayload)
      return getOrderFromResponse(response)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchMyOrders = createAsyncThunk(
  'orders/fetchMyOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/orders/my')
      const orders = response.data?.data?.orders
      if (!Array.isArray(orders)) {
        return rejectWithValue('Invalid orders response')
      }
      return orders
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchOrderById = createAsyncThunk(
  'orders/fetchOrderById',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/orders/${encodeURIComponent(orderId)}`)
      return getOrderFromResponse(response)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const initialState = {
  myOrders: [],
  currentOrder: null,
  loading: false,
  placingOrder: false,
  error: null,
}

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.placingOrder = true
        state.error = null
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.placingOrder = false
        state.currentOrder = action.payload
        state.myOrders = [action.payload, ...state.myOrders]
        state.error = null
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.placingOrder = false
        state.error = action.payload
      })
      .addCase(fetchMyOrders.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false
        state.myOrders = action.payload
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true
        state.currentOrder = null
        state.error = null
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false
        state.currentOrder = action.payload
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export default ordersSlice.reducer
