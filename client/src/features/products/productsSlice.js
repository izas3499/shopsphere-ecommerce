import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axiosInstance from '../../utils/axiosInstance'

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Something went wrong'

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (queryParams = {}, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/products', { params: queryParams })
      return response.data.data
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/categories')
      return response.data.data.categories
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchProductByIdOrSlug = createAsyncThunk(
  'products/fetchProductByIdOrSlug',
  async (idOrSlug, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/products/${encodeURIComponent(idOrSlug)}`)
      const data = response.data.data
      const product = data?.product || data

      if (!product || typeof product !== 'object') {
        return rejectWithValue('Product not found')
      }

      return product
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const initialState = {
  items: [],
  pagination: { total: 0, page: 1, pages: 1, limit: 12 },
  categories: [],
  selectedProduct: null,
  loading: false,
  detailsLoading: false,
  error: null,
}

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.products
        state.pagination = action.payload.pagination
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchCategories.pending, (state) => {
        state.error = null
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.error = action.payload
      })
      .addCase(fetchProductByIdOrSlug.pending, (state) => {
        state.detailsLoading = true
        state.selectedProduct = null
        state.error = null
      })
      .addCase(fetchProductByIdOrSlug.fulfilled, (state, action) => {
        state.detailsLoading = false
        state.selectedProduct = action.payload
      })
      .addCase(fetchProductByIdOrSlug.rejected, (state, action) => {
        state.detailsLoading = false
        state.error = action.payload
      })
  },
})

export default productsSlice.reducer
