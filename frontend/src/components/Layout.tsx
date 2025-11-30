// src/components/Layout.tsx (Updated with Profile link)
import { Link, useLocation } from "react-router";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { logoutUser } from "../features/auth/authThunk";
import { useState } from "react";

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-50">
      <header className="border-b border-slate-800">
        <div className="max-w-6xl mx-auto flex items-center justify-between py-3 px-4">
          <Link to="/" className="font-semibold text-lg">
            Splitwise Pro
          </Link>

          {user ? (
            <nav className="flex items-center gap-6">
              <Link
                to="/dashboard"
                className={`text-sm ${
                  isActive("/dashboard")
                    ? "text-sky-400"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Dashboard
              </Link>
              <Link
                to="/groups"
                className={`text-sm ${
                  isActive("/groups") ||
                  location.pathname.startsWith("/groups/")
                    ? "text-sky-400"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Groups
              </Link>

              <div className="relative ml-2 pl-3 border-l border-slate-700">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 hover:bg-slate-800 rounded px-3 py-1.5 transition"
                >
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-medium">
                    {user.name[0].toUpperCase()}
                  </div>
                  <span className="text-sm text-slate-300">{user.name}</span>
                  <svg
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      showUserMenu ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {showUserMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowUserMenu(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-lg shadow-lg z-20 py-1">
                      <Link
                        to="/profile"
                        onClick={() => setShowUserMenu(false)}
                        className="block px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
                      >
                        Profile Settings
                      </Link>
                      <div className="border-t border-slate-800 my-1" />
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          dispatch(logoutUser());
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-slate-800"
                      >
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </nav>
          ) : (
            <Link
              to="/auth"
              className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-sm"
            >
              Login
            </Link>
          )}
        </div>
      </header>
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        {children}
      </main>
      <footer className="border-t border-slate-800 py-4 px-4">
        <div className="max-w-6xl mx-auto text-center text-xs text-slate-500">
          <p>Splitwise Pro - Share expenses, stay friends</p>
        </div>
      </footer>
    </div>
  );
};
