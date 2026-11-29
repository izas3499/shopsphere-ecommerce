import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit'
import axiosInstance from '../../utils/axiosInstance'
import { deduplicateCategories, normalizeCategoryName } from '../../utils/categories'

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Unable to load categories'

export const fetchCategories = createAsyncThunk(
  'categories/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/categories')
      const categories = response.data?.data?.categories
      if (!Array.isArray(categories)) {
        return rejectWithValue('Invalid categories response')
      }
      return categories
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
  {
    condition: (_, { getState }) => {
      const { status } = getState().categories
      return status !== 'loading' && status !== 'succeeded'
    },
  },
)

const initialState = {
  items: [],
  status: 'idle',
  error: null,
}

const categoriesSlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    categoryCreated: (state, action) => {
      const created = action.payload
      const createdId = String(created._id)
      const createdName = normalizeCategoryName(created.name)
      state.items = state.items.filter((category) =>
        String(category._id) !== createdId && normalizeCategoryName(category.name) !== createdName)
      state.items.push(created)
      state.items.sort((left, right) => left.name.localeCompare(right.name))
      state.status = 'succeeded'
      state.error = null
    },
    categoryDeleted: (state, action) => {
      state.items = state.items.filter((category) => String(category._id) !== String(action.payload))
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.items = action.payload
        state.status = 'succeeded'
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        if (action.meta.condition) return
        state.status = 'failed'
        state.error = action.payload || action.error.message
      })
  },
})

const selectCategoryItems = (state) => state.categories.items

export const selectUniqueCategories = createSelector(
  [selectCategoryItems],
  deduplicateCategories,
)

export const { categoryCreated, categoryDeleted } = categoriesSlice.actions
export default categoriesSlice.reducer
