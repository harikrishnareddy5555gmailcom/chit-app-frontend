import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Modal, Input, message } from "antd";
import FloatingCard from "../../components/FloatingCard";
import { loginUser } from "../../api/authApi";
import api from "../../api/axios";

function Login() {
  const navigate = useNavigate();

  // Login States
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Forgot Password States
  const [isForgotModalVisible, setIsForgotModalVisible] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ NEW: Safe JWT decoder (handles base64url padding) [web:66]
  const decodeJwtPayload = (token) => {
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error("JWT decode error:", error);
      return {};
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await loginUser(form);
      const token = res?.data?.token;

      if (!token) throw new Error("No token received");

      // ✅ FIXED: Safe JWT decode + userId extraction
      const payload = decodeJwtPayload(token);
      
      // Keep ALL original working code
      localStorage.setItem("token", token);
      
      const role = payload?.role;
      if (!role) throw new Error("Role missing in JWT");
      localStorage.setItem("role", role);

      // ✅ NEW: Extract userId from JWT (works for ALL users)
      const userId = payload?.userId || payload?.id || payload?.sub;
      if (userId) {
        localStorage.setItem("userId", String(userId));
        console.log("✅ Login success - userId saved:", userId);
      }

      // Original navigation logic - UNCHANGED
      if (role === "ROLE_ADMIN") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/member/dashboard", { replace: true });
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!forgotEmail) {
      return message.warning("Please enter your email address");
    }
    setForgotLoading(true);
    try {
      await api.post(`/api/auth/forgot-password?email=${forgotEmail}`);
      message.success("Success! Please check your email for the reset link.");
      setIsForgotModalVisible(false);
      setForgotEmail("");
    } catch (err) {
      message.error("Failed to send reset link. Please verify your email.");
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-slate-950 text-slate-50">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-blue-500/30 blur-3xl" />
        <div className="absolute bottom-[-6rem] right-[-4rem] h-80 w-80 rounded-full bg-emerald-500/25 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(148,163,184,0.12),_transparent_55%)]" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-8 px-4">
        <div className="text-center text-slate-200">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">
            Chit Fund System
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Manage your contributions with confidence.
          </p>
        </div>

        <FloatingCard>
          <div className="text-center mb-6">
            <h1 className="text-2xl font-semibold text-slate-50 tracking-tight">
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-slate-300/80">
              Sign in to continue to your dashboard.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-100 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-medium uppercase tracking-wide text-slate-200/80">
                Email address
              </label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="name@example.com"
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-500/40 bg-slate-900/60 px-4 py-2.5 text-sm text-slate-50 placeholder-slate-500 shadow-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-medium uppercase tracking-wide text-slate-200/80">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••••••"
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-500/40 bg-slate-900/60 px-4 py-2.5 pr-11 text-sm text-slate-50 placeholder-slate-500 shadow-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-lg text-slate-500 hover:text-slate-300 transition"
                >
                  {showPassword ? "🔒" : "👁"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_14px_45px_rgba(56,189,248,0.5)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 transition"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-6 space-y-3 text-center text-sm">
            <button
              onClick={() => setIsForgotModalVisible(true)}
              className="font-medium text-sky-400 hover:text-sky-300 transition"
            >
              Forgot password?
            </button>

            <p className="text-slate-300 text-[13px]">
              Don't have an account?{" "}
              <Link to="/register" className="font-medium text-sky-400 hover:text-sky-300">
                Create one
              </Link>
            </p>
          </div>

          <div className="mt-7 border-t border-white/5 pt-3 text-center text-[11px] text-slate-500">
            © {new Date().getFullYear()} Chit Fund System. All rights reserved.
          </div>
        </FloatingCard>
      </div>

      {/* FORGOT PASSWORD MODAL */}
      <Modal
        title={<span className="text-slate-800">Reset Password</span>}
        open={isForgotModalVisible}
        onOk={handleForgotPassword}
        onCancel={() => setIsForgotModalVisible(false)}
        confirmLoading={forgotLoading}
        okText="Send Reset Link"
        okButtonProps={{ className: "bg-sky-500 hover:bg-sky-400 border-none" }}
      >
        <div className="py-2">
          <p className="text-slate-600 mb-4 text-sm">
            Please enter your email address. We will send you a secure link to reset your password.
          </p>
          <Input
            placeholder="Enter your email"
            type="email"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            className="rounded-lg py-2"
          />
        </div>
      </Modal>
    </div>
  );
}

export default Login;
