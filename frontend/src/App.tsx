// src/App.tsx (Updated with all routes)
import { useEffect } from "react";
import { Routes, Route } from "react-router";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { LandingPage } from "./pages/LandingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { AuthPage } from "./pages/AuthPage";
import { GroupsPage } from "./components/groups/GroupsPage";
import { GroupDetailPage } from "./pages/GroupDetailPage";
import { UserProfilePage } from "./pages/UserProfilePage";
import { useAppDispatch } from "./app/hooks";
import { fetchMe } from "./features/auth/authThunk";
import { attachInterceptors } from "./lib/apiClient";
import { store } from "./app/store";

// Attach API interceptors once
attachInterceptors(store);

export const App = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/groups" element={<GroupsPage />} />
          <Route path="/groups/:id" element={<GroupDetailPage />} />
          <Route path="/profile" element={<UserProfilePage />} />
        </Route>
      </Routes>
    </Layout>
  );
};
