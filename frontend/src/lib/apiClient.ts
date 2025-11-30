// src/lib/apiClient.ts
import axios from "axios";
import type { AxiosError } from "axios";
import type { Store } from "@reduxjs/toolkit";
import { API_BASE_URL } from "./env";
import { logoutCompleted } from "../features/auth/authSlice";

export interface ApiErrorBody {
  status?: string;
  message?: string;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// Helper to extract a friendly message from any Axios error
export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | undefined;
    return data?.message || error.message || "Something went wrong";
  }
  return "Something went wrong";
};

// Attach interceptors once, with access to Redux store
export const attachInterceptors = (store: Store) => {
  api.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiErrorBody>) => {
      const status = error.response?.status;

      // If backend returns 401, clear auth state and let the request reject
      if (status === 401) {
        store.dispatch(logoutCompleted());
      }

      return Promise.reject(error);
    },
  );
};
