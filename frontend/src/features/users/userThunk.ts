// src/features/users/userThunk.ts
import { createAsyncThunk } from "@reduxjs/toolkit";
import { api, getErrorMessage } from "../../lib/apiClient";

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
}

export const searchUsers = createAsyncThunk<
  User[],
  { query: string; limit?: number },
  { rejectValue: string }
>("users/search", async ({ query, limit = 10 }, { rejectWithValue }) => {
  try {
    const res = await api.get("/users/search", {
      params: { q: query, limit },
    });
    return res.data.data.users as User[];
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});
