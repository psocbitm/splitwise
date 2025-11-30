// src/components/ProtectedRoute.tsx
import { Navigate, Outlet, useLocation } from "react-router";
import { useAppSelector } from "../app/hooks";
import { Spinner } from "./Spinner";

export const ProtectedRoute = () => {
  const { user, initialized, loading } = useAppSelector((s) => s.auth);
  const location = useLocation();

  if (!initialized || loading) {
    return <Spinner />;
  }

  if (!user) {
    return (
      <Navigate
        to="/auth"
        replace
        state={{ from: location.pathname || "/dashboard" }}
      />
    );
  }

  return <Outlet />;
};
