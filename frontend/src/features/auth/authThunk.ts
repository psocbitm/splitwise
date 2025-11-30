// frontend/src/features/auth/authThunk.ts
// FIXED: Cleaner response handling, no .user needed

import { createAsyncThunk } from "@reduxjs/toolkit";
import { api, getErrorMessage } from "../../lib/apiClient";
import type { User } from "./authTypes";

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

// Backend response structure
interface AuthResponse {
  status: string;
  data: {
    user: User;
  };
}

export const fetchMe = createAsyncThunk<User, void, { rejectValue: string }>(
  "auth/fetchMe",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get<AuthResponse>("/auth/me");
      // FIXED: Direct access - no need for .user since we're returning data.user
      return res.data.data.user;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const loginUser = createAsyncThunk<
  User,
  LoginPayload,
  { rejectValue: string }
>("auth/loginUser", async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post<AuthResponse>("/auth/login", payload);
    return res.data.data.user;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const registerUser = createAsyncThunk<
  User,
  RegisterPayload,
  { rejectValue: string }
>("auth/registerUser", async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post<AuthResponse>("/auth/register", payload);
    return res.data.data.user;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  "auth/logoutUser",
  async (_, { rejectWithValue }) => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);
