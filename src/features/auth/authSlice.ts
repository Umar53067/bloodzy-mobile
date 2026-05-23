import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { DonorRecord } from "../../types/database";

interface AuthUser {
  id: string;
  email: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  profile: DonorRecord | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  profile: null,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    setAuthSuccess: (
      state,
      action: PayloadAction<{ user: AuthUser; profile: DonorRecord | null }>
    ) => {
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.profile = action.payload.profile;
      state.isLoading = false;
      state.error = null;
    },
    setProfileSuccess: (state, action: PayloadAction<DonorRecord>) => {
      state.profile = action.payload;
    },
    setAuthFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    setSignOutSuccess: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.profile = null;
      state.isLoading = false;
      state.error = null;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setAuthStart,
  setAuthSuccess,
  setProfileSuccess,
  setAuthFailure,
  setSignOutSuccess,
  clearAuthError,
} = authSlice.actions;

export default authSlice.reducer;
export type { AuthState, AuthUser };
