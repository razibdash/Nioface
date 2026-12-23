import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { User } from '@/types/user'

type AuthState = {
  user: User | null
}

const initialState: AuthState = { user: null }

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    userLoggedIn(state, action: PayloadAction<User>) {
      state.user = action.payload
    },
    userLoggedOut(state) {
      state.user = null
    },
  },
})

export const { userLoggedIn, userLoggedOut } = authSlice.actions
export default authSlice.reducer
