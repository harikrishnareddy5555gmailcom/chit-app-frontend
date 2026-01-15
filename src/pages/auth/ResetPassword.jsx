import React, { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { message } from "antd";
import api from "../../api/axios";

// 1. Define the function
const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return message.error("Passwords do not match!");
    }

    setLoading(true);
    try {
      await api.post("/api/auth/reset-password", {
        token: token,
        newPassword: password,
      });
      message.success("Password reset successful! Please login.");
      navigate("/login");
    } catch (err) {
      message.error("Link expired or invalid.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-50">
      <div className="w-full max-w-md p-8 bg-slate-900 rounded-2xl border border-slate-800 shadow-xl">
        <h1 className="text-2xl font-bold mb-6 text-center">Set New Password</h1>
        <form onSubmit={handleReset} className="space-y-4">
          <input
            type="password"
            placeholder="New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 focus:outline-none focus:border-sky-500"
            required
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 focus:outline-none focus:border-sky-500"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-sky-600 hover:bg-sky-500 rounded-xl font-semibold transition disabled:opacity-50"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

// 2. Explicit Default Export
export default ResetPassword;