import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { apiFetch } from '../../lib/apiFetch.js'

const SESSION_KEY = 'lb-auth-session'

function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return { user: null, token: null }
    const parsed = JSON.parse(raw)
    if (!parsed?.token || !parsed?.user) return { user: null, token: null }
    return { user: parsed.user, token: parsed.token }
  } catch {
    return { user: null, token: null }
  }
}

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    const { data, error } = await apiFetch('/api/v1/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    if (error || !data?.token || !data?.user) {
      return rejectWithValue('Email o contraseña incorrectos')
    }

    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ user: data.user, token: data.token }))
    } catch {
      // ignore storage errors
    }

    return { user: data.user, token: data.token }
  }
)

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { getState }) => {
    const token = getState().auth.token
    if (token) {
      await apiFetch('/api/v1/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
    }
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // ignore storage errors
    }
  }
)

const saved = loadSession()

const initialState = {
  user: saved.user,
  token: saved.token,
  loading: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null
      state.token = null
      state.error = null
      try {
        sessionStorage.removeItem(SESSION_KEY)
      } catch {
        // ignore storage errors
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.user
        state.token = action.payload.token
        state.error = null
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'No se pudo iniciar sesión'
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
        state.token = null
        state.error = null
      })
  },
})

export const { logout } = authSlice.actions
export default authSlice.reducer
