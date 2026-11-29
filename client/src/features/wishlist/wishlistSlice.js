import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axiosInstance from '../../utils/axiosInstance'

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Something went wrong'

const getWishlistFromResponse = (response) => {
  const wishlist = response.data?.data?.wishlist
  if (!Array.isArray(wishlist)) {
    throw new Error('Invalid wishlist response')
  }
  return wishlist
}

export const fetchWishlist = createAsyncThunk(
  'wishlist/fetchWishlist',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/users/wishlist')
      return getWishlistFromResponse(response)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const toggleWishlistItem = createAsyncThunk(
  'wishlist/toggleWishlistItem',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(`/users/wishlist/${encodeURIComponent(productId)}`)
      return {
        productId,
        items: getWishlistFromResponse(response),
      }
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const initialState = {
  items: [],
  loading: false,
  fetchRequestId: null,
  togglingIds: [],
  toggleRequests: [],
  error: null,
}

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    clearWishlist() {
      return initialState
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state, action) => {
        state.loading = true
        state.fetchRequestId = action.meta.requestId
        state.error = null
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        if (state.fetchRequestId !== action.meta.requestId) return
        state.loading = false
        state.fetchRequestId = null
        state.items = action.payload
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        if (state.fetchRequestId !== action.meta.requestId) return
        state.loading = false
        state.fetchRequestId = null
        state.error = action.payload
      })
      .addCase(toggleWishlistItem.pending, (state, action) => {
        state.error = null
        state.toggleRequests.push({
          productId: action.meta.arg,
          requestId: action.meta.requestId,
        })
        if (!state.togglingIds.includes(action.meta.arg)) {
          state.togglingIds.push(action.meta.arg)
        }
      })
      .addCase(toggleWishlistItem.fulfilled, (state, action) => {
        const requestIsCurrent = state.toggleRequests.some(
          (request) => request.requestId === action.meta.requestId,
        )
        if (!requestIsCurrent) return
        state.toggleRequests = state.toggleRequests.filter(
          (request) => request.requestId !== action.meta.requestId,
        )
        if (!state.toggleRequests.some((request) => request.productId === action.payload.productId)) {
          state.togglingIds = state.togglingIds.filter((id) => id !== action.payload.productId)
        }
        state.items = action.payload.items
      })
      .addCase(toggleWishlistItem.rejected, (state, action) => {
        const requestIsCurrent = state.toggleRequests.some(
          (request) => request.requestId === action.meta.requestId,
        )
        if (!requestIsCurrent) return
        state.toggleRequests = state.toggleRequests.filter(
          (request) => request.requestId !== action.meta.requestId,
        )
        if (!state.toggleRequests.some((request) => request.productId === action.meta.arg)) {
          state.togglingIds = state.togglingIds.filter((id) => id !== action.meta.arg)
        }
        state.error = action.payload
      })
  },
})

export const { clearWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer
