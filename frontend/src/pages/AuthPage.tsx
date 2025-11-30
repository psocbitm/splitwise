// src/pages/AuthPage.tsx
import { useState } from "react";
import {
  useLocation,
  useNavigate,
  Navigate,
  type Location,
} from "react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { loginUser, registerUser } from "../features/auth/authThunk";

// location state used by ProtectedRoute to redirect back after login
interface AuthLocationState {
  from?: string;
}

// Zod schemas
const loginSchema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
});

const registerSchema = loginSchema.extend({
  name: z.string().min(2, "At least 2 characters"),
});

// TS types inferred from schemas
type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export const AuthPage = () => {
  const [mode, setMode] = useState<"login" | "register">("login");

  const dispatch = useAppDispatch();
  const { user, loading, error } = useAppSelector((state) => state.auth);

  const location = useLocation() as Location<AuthLocationState>;
  const navigate = useNavigate();

  // Login form
  const {
    register: loginRegister,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors, isDirty: loginIsDirty },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  // Register form
  const {
    register: registerRegister,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: registerErrors, isDirty: registerIsDirty },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const handleLogin = async (data: LoginForm) => {
    const action = await dispatch(loginUser(data));
    if (loginUser.fulfilled.match(action)) {
      const from = location.state?.from ?? "/dashboard";
      navigate(from, { replace: true });
    }
  };

  const handleRegister = async (data: RegisterForm) => {
    const action = await dispatch(registerUser(data));
    if (registerUser.fulfilled.match(action)) {
      navigate("/dashboard", { replace: true });
    }
  };

  // Already authenticated -> go to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const isLogin = mode === "login";

  return (
    <div className="max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
      <h1 className="text-xl font-semibold mb-1">
        {isLogin ? "Welcome back" : "Create your account"}
      </h1>
      <p className="text-xs text-slate-400 mb-4">
        Auth is backed by an httpOnly JWT cookie from your Express backend; the
        frontend never stores the token directly.
      </p>

      {isLogin ? (
        <form
          onSubmit={handleLoginSubmit(handleLogin)}
          className="space-y-4"
          noValidate
        >
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              {...loginRegister("email")}
            />
            {loginErrors.email && (
              <p className="mt-1 text-xs text-red-400">
                {loginErrors.email.message as string}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              {...loginRegister("password")}
            />
            {loginErrors.password && (
              <p className="mt-1 text-xs text-red-400">
                {loginErrors.password.message as string}
              </p>
            )}
          </div>

          {error && (
            <div className="text-xs text-red-400 bg-red-950/40 border border-red-900 rounded px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !loginIsDirty}
            className="w-full py-2 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-sm font-medium"
          >
            {loading ? "Please wait…" : "Login"}
          </button>
        </form>
      ) : (
        <form
          onSubmit={handleRegisterSubmit(handleRegister)}
          className="space-y-4"
          noValidate
        >
          <div>
            <label className="block text-sm mb-1">Name</label>
            <input
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              {...registerRegister("name")}
            />
            {registerErrors.name && (
              <p className="mt-1 text-xs text-red-400">
                {registerErrors.name.message as string}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              {...registerRegister("email")}
            />
            {registerErrors.email && (
              <p className="mt-1 text-xs text-red-400">
                {registerErrors.email.message as string}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              {...registerRegister("password")}
            />
            {registerErrors.password && (
              <p className="mt-1 text-xs text-red-400">
                {registerErrors.password.message as string}
              </p>
            )}
          </div>

          {error && (
            <div className="text-xs text-red-400 bg-red-950/40 border border-red-900 rounded px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !registerIsDirty}
            className="w-full py-2 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-sm font-medium"
          >
            {loading ? "Please wait…" : "Register"}
          </button>
        </form>
      )}

      <button
        className="mt-4 text-xs text-sky-400 hover:text-sky-300"
        onClick={() =>
          setMode((prev) => (prev === "login" ? "register" : "login"))
        }
      >
        {isLogin
          ? "New here? Create an account"
          : "Already have an account? Login instead"}
      </button>
    </div>
  );
};
