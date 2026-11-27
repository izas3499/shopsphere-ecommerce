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

export const fetchAdminProducts = createAsyncThunk(
  'products/fetchAdminProducts',
  async (_, { rejectWithValue }) => {
    try {
      const pageSize = 100
      const firstResponse = await axiosInstance.get('/products', {
        params: { page: 1, limit: pageSize },
      })
      const firstPage = firstResponse.data?.data
      if (!Array.isArray(firstPage?.products) || !firstPage.pagination) {
        return rejectWithValue('Invalid products response')
      }

      const pageCount = Math.max(1, Number(firstPage.pagination.pages) || 1)
      const remainingPages = await Promise.all(
        Array.from({ length: pageCount - 1 }, (_, index) =>
          axiosInstance.get('/products', {
            params: { page: index + 2, limit: pageSize },
          }),
        ),
      )
      const products = [...firstPage.products]
      for (const response of remainingPages) {
        const pageProducts = response.data?.data?.products
        if (!Array.isArray(pageProducts)) {
          return rejectWithValue('Invalid products response')
        }
        products.push(...pageProducts)
      }
      return { products, pagination: firstPage.pagination }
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

export const fetchProductReviews = createAsyncThunk(
  'products/fetchProductReviews',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/reviews/product/${encodeURIComponent(productId)}`,
      )
      const data = response.data?.data
      const reviews = data?.reviews || data
      if (!Array.isArray(reviews)) {
        return rejectWithValue('Invalid reviews response')
      }
      return reviews
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const submitProductReview = createAsyncThunk(
  'products/submitProductReview',
  async ({ productId, rating, comment }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `/reviews/product/${encodeURIComponent(productId)}`,
        { rating, comment },
      )
      const data = response.data?.data
      const review = data?.review || data
      if (!review || typeof review !== 'object') {
        return rejectWithValue('Invalid review response')
      }
      return review
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const deleteProductReview = createAsyncThunk(
  'products/deleteProductReview',
  async (reviewId, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/reviews/${encodeURIComponent(reviewId)}`)
      return reviewId
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const getProductFromResponse = (response) => {
  const product = response.data?.data?.product
  if (!product || typeof product !== 'object') {
    throw new Error('Invalid product response')
  }
  return product
}

export const createProduct = createAsyncThunk(
  'products/createProduct',
  async (productData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/products', productData)
      return getProductFromResponse(response)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(
        `/products/${encodeURIComponent(id)}`,
        productData,
      )
      return getProductFromResponse(response)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/products/${encodeURIComponent(id)}`)
      return id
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
  reviews: [],
  reviewsLoading: false,
  reviewsError: null,
  reviewSubmitting: false,
  reviewDeletingIds: [],
  reviewActionError: null,
  loading: false,
  detailsLoading: false,
  adminActionLoading: false,
  adminActionError: null,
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
      .addCase(fetchAdminProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.products
        state.pagination = action.payload.pagination
      })
      .addCase(fetchAdminProducts.rejected, (state, action) => {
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
      .addCase(fetchProductReviews.pending, (state) => {
        state.reviewsLoading = true
        state.reviewsError = null
        state.reviews = []
      })
      .addCase(fetchProductReviews.fulfilled, (state, action) => {
        state.reviewsLoading = false
        state.reviews = action.payload
      })
      .addCase(fetchProductReviews.rejected, (state, action) => {
        state.reviewsLoading = false
        state.reviewsError = action.payload
      })
      .addCase(submitProductReview.pending, (state) => {
        state.reviewSubmitting = true
        state.reviewActionError = null
      })
      .addCase(submitProductReview.fulfilled, (state, action) => {
        state.reviewSubmitting = false
        const existingIndex = state.reviews.findIndex(
          (review) => review._id === action.payload._id,
        )
        if (existingIndex === -1) {
          state.reviews.unshift(action.payload)
        } else {
          state.reviews[existingIndex] = action.payload
        }
      })
      .addCase(submitProductReview.rejected, (state, action) => {
        state.reviewSubmitting = false
        state.reviewActionError = action.payload
      })
      .addCase(deleteProductReview.pending, (state, action) => {
        state.reviewActionError = null
        state.reviewDeletingIds.push(action.meta.arg)
      })
      .addCase(deleteProductReview.fulfilled, (state, action) => {
        state.reviewDeletingIds = state.reviewDeletingIds.filter(
          (reviewId) => reviewId !== action.payload,
        )
        state.reviews = state.reviews.filter((review) => review._id !== action.payload)
      })
      .addCase(deleteProductReview.rejected, (state, action) => {
        state.reviewDeletingIds = state.reviewDeletingIds.filter(
          (reviewId) => reviewId !== action.meta.arg,
        )
        state.reviewActionError = action.payload
      })
      .addCase(createProduct.pending, (state) => {
        state.adminActionLoading = true
        state.adminActionError = null
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.adminActionLoading = false
        state.items = [action.payload, ...state.items]
        state.pagination.total += 1
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.adminActionLoading = false
        state.adminActionError = action.payload
      })
      .addCase(updateProduct.pending, (state) => {
        state.adminActionLoading = true
        state.adminActionError = null
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.adminActionLoading = false
        state.items = state.items.map((product) =>
          product._id === action.payload._id ? action.payload : product,
        )
        if (state.selectedProduct?._id === action.payload._id) {
          state.selectedProduct = action.payload
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.adminActionLoading = false
        state.adminActionError = action.payload
      })
      .addCase(deleteProduct.pending, (state) => {
        state.adminActionLoading = true
        state.adminActionError = null
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.adminActionLoading = false
        state.items = state.items.filter((product) => product._id !== action.payload)
        state.pagination.total = Math.max(0, state.pagination.total - 1)
        if (state.selectedProduct?._id === action.payload) {
          state.selectedProduct = null
        }
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.adminActionLoading = false
        state.adminActionError = action.payload
      })
  },
})

export default productsSlice.reducer
