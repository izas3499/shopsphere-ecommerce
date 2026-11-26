import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axiosInstance from '../../utils/axiosInstance'

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Something went wrong'

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/auth/register', userData)
      return response.data.data.user
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/auth/login', credentials)
      return response.data.data.user
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await axiosInstance.post('/auth/logout')
      return null
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/auth/me')
      return response.data.data.user
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: true,
  authActionLoading: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.authActionLoading = true
        state.error = null
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.authActionLoading = false
        state.user = action.payload
        state.isAuthenticated = true
        state.error = null
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.authActionLoading = false
        state.error = action.payload
      })
      .addCase(loginUser.pending, (state) => {
        state.authActionLoading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.authActionLoading = false
        state.user = action.payload
        state.isAuthenticated = true
        state.error = null
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.authActionLoading = false
        state.error = action.payload
      })
      .addCase(logoutUser.pending, (state) => {
        state.authActionLoading = true
        state.error = null
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.authActionLoading = false
        state.user = null
        state.isAuthenticated = false
        state.error = null
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.authActionLoading = false
        state.error = action.payload
      })
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload
        state.isAuthenticated = true
        state.error = null
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false
        state.user = null
        state.isAuthenticated = false
        state.error = null
      })
  },
})

export const { clearAuthError } = authSlice.actions
export default authSlice.reducer
