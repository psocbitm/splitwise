// src/pages/UserProfilePage.tsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppSelector } from "../app/hooks";
import { api, getErrorMessage } from "../lib/apiClient";

const profileSchema = z.object({
  name: z.string().min(2, "At least 2 characters").max(50),
  avatar: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(6, "At least 6 characters"),
    newPassword: z.string().min(6, "At least 6 characters"),
    confirmPassword: z.string().min(6, "At least 6 characters"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

export const UserProfilePage = () => {
  const { user } = useAppSelector((s) => s.auth);
  const [activeTab, setActiveTab] = useState<"profile" | "password">("profile");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      avatar: "",
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  const onProfileSubmit = async (data: ProfileFormData) => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await api.patch("/users/me", data);
      setSuccess("Profile updated successfully");

      // Reload to get updated user data
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const onPasswordSubmit = async (data: PasswordFormData) => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await api.patch("/users/me/password", {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      setSuccess("Password changed successfully");
      resetPassword();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-2">Account Settings</h1>
        <p className="text-slate-400 text-sm">
          Manage your profile and account preferences
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-800">
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab("profile")}
            className={`pb-3 border-b-2 transition ${
              activeTab === "profile"
                ? "border-sky-500 text-sky-400"
                : "border-transparent text-slate-400 hover:text-slate-300"
            }`}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveTab("password")}
            className={`pb-3 border-b-2 transition ${
              activeTab === "password"
                ? "border-sky-500 text-sky-400"
                : "border-transparent text-slate-400 hover:text-slate-300"
            }`}
          >
            Password
          </button>
        </div>
      </div>

      {/* User Info Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-2xl font-medium">
            {user?.name[0].toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-lg">{user?.name}</div>
            <div className="text-sm text-slate-400">{user?.email}</div>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "profile" && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h2 className="font-semibold mb-4">Update Profile</h2>

          <form
            onSubmit={handleProfileSubmit(onProfileSubmit)}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm mb-1">Name</label>
              <input
                className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
                {...registerProfile("name")}
              />
              {profileErrors.name && (
                <p className="mt-1 text-xs text-red-400">
                  {profileErrors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm mb-1">Email</label>
              <input
                type="email"
                value={user?.email}
                disabled
                className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm opacity-50 cursor-not-allowed"
              />
              <p className="mt-1 text-xs text-slate-500">
                Email cannot be changed
              </p>
            </div>

            <div>
              <label className="block text-sm mb-1">
                Avatar URL (optional)
              </label>
              <input
                type="url"
                className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
                placeholder="https://example.com/avatar.jpg"
                {...registerProfile("avatar")}
              />
              {profileErrors.avatar && (
                <p className="mt-1 text-xs text-red-400">
                  {profileErrors.avatar.message}
                </p>
              )}
            </div>

            {error && (
              <div className="text-sm text-red-400 bg-red-950/40 border border-red-900 rounded px-3 py-2">
                {error}
              </div>
            )}

            {success && (
              <div className="text-sm text-green-400 bg-green-950/40 border border-green-900 rounded px-3 py-2">
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-sm font-medium"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      )}

      {activeTab === "password" && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h2 className="font-semibold mb-4">Change Password</h2>

          <form
            onSubmit={handlePasswordSubmit(onPasswordSubmit)}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm mb-1">Current Password</label>
              <input
                type="password"
                className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
                {...registerPassword("currentPassword")}
              />
              {passwordErrors.currentPassword && (
                <p className="mt-1 text-xs text-red-400">
                  {passwordErrors.currentPassword.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm mb-1">New Password</label>
              <input
                type="password"
                className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
                {...registerPassword("newPassword")}
              />
              {passwordErrors.newPassword && (
                <p className="mt-1 text-xs text-red-400">
                  {passwordErrors.newPassword.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm mb-1">Confirm New Password</label>
              <input
                type="password"
                className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
                {...registerPassword("confirmPassword")}
              />
              {passwordErrors.confirmPassword && (
                <p className="mt-1 text-xs text-red-400">
                  {passwordErrors.confirmPassword.message}
                </p>
              )}
            </div>

            {error && (
              <div className="text-sm text-red-400 bg-red-950/40 border border-red-900 rounded px-3 py-2">
                {error}
              </div>
            )}

            {success && (
              <div className="text-sm text-green-400 bg-green-950/40 border border-green-900 rounded px-3 py-2">
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-sm font-medium"
            >
              {loading ? "Changing..." : "Change Password"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
