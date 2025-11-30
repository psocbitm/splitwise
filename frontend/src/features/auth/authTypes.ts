// frontend/src/features/auth/authTypes.ts
// FIXED: Use _id to match backend MongoDB structure

export interface User {
  _id: string; // FIXED: Changed from 'id' to '_id' to match backend
  name: string;
  email: string;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  initialized: boolean; // has /me finished at least once?
}
