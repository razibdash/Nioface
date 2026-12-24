import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Account } from '@/types/account'

type AuthState = {
  account: Account | null
  /** False until the API has said who is signed in. */
  checked: boolean
}

const initialState: AuthState = { account: null, checked: false }

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn(state, action: PayloadAction<Account>) {
      state.account = action.payload
      state.checked = true
    },
    signedOut(state) {
      state.account = null
      state.checked = true
    },
  },
})

export const { signedIn, signedOut } = authSlice.actions
export default authSlice.reducer
