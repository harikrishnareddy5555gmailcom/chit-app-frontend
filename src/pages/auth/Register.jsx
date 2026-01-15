// src/pages/auth/Register.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import FloatingCard from "../../components/FloatingCard";
import { registerUser } from "../../api/authApi";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    role: "MEMBER",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await registerUser(form);
      navigate("/");
    } catch (err) {
      setError("Registration failed. Email may already exist.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="
        min-h-screen
        relative
        flex
        items-center
        justify-center
        overflow-hidden
        bg-slate-950
        text-slate-50
      "
    >
      {/* background glow reused from login */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-blue-500/30 blur-3xl" />
        <div className="absolute bottom-[-6rem] right-[-4rem] h-80 w-80 rounded-full bg-emerald-500/25 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(148,163,184,0.12),_transparent_55%)]" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 px-4">
        {/* Brand heading */}
        <div className="text-center">
          <p className="text-xs font-semibold tracking-[0.35em] text-slate-400 uppercase">
            Chit Fund System
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Join and manage your contributions with confidence.
          </p>
        </div>

        <FloatingCard>
          {/* Title */}
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-slate-300/80">
              Sign up to start using your dashboard.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-100 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wide text-slate-200/80">
                Full name
              </label>
              <input
                type="text"
                name="fullName"
                placeholder="Hari Krishna"
                required
                onChange={handleChange}
                className="
                  w-full
                  rounded-xl
                  border border-slate-500/40
                  bg-slate-900/60
                  px-4
                  py-2.5
                  text-sm
                  text-slate-50
                  placeholder-slate-500
                  shadow-sm
                  focus:border-sky-400
                  focus:outline-none
                  focus:ring-2
                  focus:ring-sky-500/40
                  transition
                "
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wide text-slate-200/80">
                Email address
              </label>
              <input
                type="email"
                name="email"
                placeholder="hari@gmail.com"
                required
                onChange={handleChange}
                className="
                  w-full
                  rounded-xl
                  border border-slate-500/40
                  bg-slate-900/60
                  px-4
                  py-2.5
                  text-sm
                  text-slate-50
                  placeholder-slate-500
                  shadow-sm
                  focus:border-sky-400
                  focus:outline-none
                  focus:ring-2
                  focus:ring-sky-500/40
                  transition
                "
              />
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wide text-slate-200/80">
                Phone number
              </label>
              <input
                type="text"
                name="phone"
                placeholder="9999999999"
                required
                onChange={handleChange}
                className="
                  w-full
                  rounded-xl
                  border border-slate-500/40
                  bg-slate-900/60
                  px-4
                  py-2.5
                  text-sm
                  text-slate-50
                  placeholder-slate-500
                  shadow-sm
                  focus:border-sky-400
                  focus:outline-none
                  focus:ring-2
                  focus:ring-sky-500/40
                  transition
                "
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wide text-slate-200/80">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••••••"
                  required
                  onChange={handleChange}
                  className="
                    w-full
                    rounded-xl
                    border border-slate-500/40
                    bg-slate-900/60
                    px-4
                    py-2.5
                    pr-11
                    text-sm
                    text-slate-50
                    placeholder-slate-500
                    shadow-sm
                    focus:border-sky-400
                    focus:outline-none
                    focus:ring-2
                    focus:ring-sky-500/40
                    transition
                  "
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="
                    absolute inset-y-0 right-0
                    flex items-center pr-3
                    text-lg
                    text-slate-500
                    hover:text-slate-300
                    transition
                  "
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="
                w-full
                mt-2
                inline-flex
                items-center
                justify-center
                rounded-xl
                bg-gradient-to-r
                from-sky-500
                via-blue-500
                to-indigo-500
                px-4
                py-2.5
                text-sm
                font-semibold
                text-white
                shadow-[0_14px_45px_rgba(56,189,248,0.5)]
                hover:from-sky-400
                hover:via-blue-500
                hover:to-indigo-500
                focus:outline-none
                focus:ring-2
                focus:ring-sky-400
                focus:ring-offset-2
                focus:ring-offset-slate-950
                disabled:cursor-not-allowed
                disabled:opacity-60
                transition
              "
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          {/* Links */}
          <div className="mt-6 text-center text-sm">
            <p className="text-slate-300 text-[13px]">
              Already have an account?{" "}
              <Link
                to="/"
                className="font-medium text-sky-400 hover:text-sky-300"
              >
                Sign in
              </Link>
            </p>
          </div>

          {/* Footer */}
          <div className="mt-7 border-t border-white/5 pt-3 text-center text-[11px] text-slate-500">
            © {new Date().getFullYear()} Chit Fund System. All rights reserved.
          </div>
        </FloatingCard>
      </div>
    </div>
  );
}

export default Register;
