// src/features/auth/authSlice.ts
import { createSlice, isAnyOf, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthState, User } from "./authTypes";
import { fetchMe, loginUser, logoutUser, registerUser } from "./authThunk";

const initialState: AuthState = {
  user: null,
  loading: false,
  error: null,
  initialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Used by interceptor to force local logout without hitting API again
    logoutCompleted(state) {
      state.user = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Specific success handlers
    builder
      .addCase(fetchMe.fulfilled, (state, action: PayloadAction<User>) => {
        state.user = action.payload;
        state.initialized = true;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.initialized = true;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.user = action.payload;
      })
      .addCase(registerUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.user = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      });

    // Generic pending handler for all auth thunks
    builder.addMatcher(
      isAnyOf(
        fetchMe.pending,
        loginUser.pending,
        registerUser.pending,
        logoutUser.pending,
      ),
      (state) => {
        state.loading = true;
        state.error = null;
      },
    );

    // Generic rejected handler
    builder.addMatcher(
      isAnyOf(
        fetchMe.rejected,
        loginUser.rejected,
        registerUser.rejected,
        logoutUser.rejected,
      ),
      (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? "Request failed";
      },
    );

    // Generic fulfilled handler to clear loading/error
    builder.addMatcher(
      isAnyOf(
        fetchMe.fulfilled,
        loginUser.fulfilled,
        registerUser.fulfilled,
        logoutUser.fulfilled,
      ),
      (state) => {
        state.loading = false;
        state.error = null;
      },
    );
  },
});

export const { logoutCompleted } = authSlice.actions;
export default authSlice.reducer;
