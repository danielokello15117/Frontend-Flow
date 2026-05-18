import {
  ArrowRight,
  LoaderCircle,
  LockKeyhole,
  Scissors,
  ShieldCheck,
  Package,
  Layers,
} from "lucide-react";
import { motion } from "framer-motion";
import { useMemo, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthScreen } from "../components/auth/AuthScreen";
import { useAuth } from "../features/auth/AuthProvider";
import { ApiError } from "../lib/api/auth";
import iceCubesImg from "@assets/high-angle-ice-cubes-arrangement_(1)_1778588914991.jpg";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, status } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTo = useMemo(() => {
    const state = location.state as { from?: { pathname?: string } } | null;
    return state?.from?.pathname || "/";
  }, [location.state]);

  const flashMessage = useMemo(() => {
    const state = location.state as { message?: string } | null;
    return state?.message || "";
  }, [location.state]);

  if (status === "loading") {
    return (
      <AuthScreen
        title="Preparing sign-in"
        message="Checking your session before showing the login form."
      />
    );
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);
    void (async () => {
      try {
        await login(formData);
        navigate(redirectTo, { replace: true });
      } catch (error) {
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "Unable to complete login right now. Please try again.",
        );
      } finally {
        setIsSubmitting(false);
      }
    })();
  };

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[#f9f4ee]">
      {/* Left branding panel — photo background */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="relative hidden w-[46%] shrink-0 flex-col justify-between overflow-hidden lg:flex"
      >
        {/* Background photo — warm brown overlay turns it into a rich leather tone */}
        <img
          src={iceCubesImg}
          alt="Premium leather surface"
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />

        {/* Warm leather overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a0804]/92 via-[#3d1a08]/80 to-[#6b2d0d]/68" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/55" />

        {/* Content sits on top of the overlays */}
        <div className="relative z-10 flex h-full flex-col justify-between p-12">
          {/* Logo */}
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/12 shadow-[0_8px_24px_rgba(0,0,0,0.3)] backdrop-blur-sm">
                <Scissors className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-white/55">HideCraft</p>
                <p className="text-xl font-bold leading-none tracking-tight text-white">IBMS</p>
              </div>
            </div>
          </div>

          {/* Center content */}
          <div>
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/12 backdrop-blur-sm">
              <Layers className="h-6 w-6 text-amber-300" />
            </div>
            <h1 className="text-4xl font-bold leading-[1.15] tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]">
              Integrated Business<br />Management System
            </h1>
            <p className="mt-4 max-w-sm text-base leading-7 text-white/70">
              A unified platform for leather goods operations — inventory,
              production, compliance, workforce, and finance in one place.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-3">
              {[
                { icon: ShieldCheck, label: "Compliance Tracking", desc: "Tanning & safety monitoring" },
                { icon: Package, label: "Materials & Stock", desc: "Hides, hardware & supplies" },
                { icon: LockKeyhole, label: "Role-based Access", desc: "Secure multi-staff permissions" },
                { icon: ArrowRight, label: "Full Analytics", desc: "Dashboards & financial insights" },
              ].map(({ icon: Icon, label, desc }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/15 bg-white/8 p-4 backdrop-blur-[6px]"
                >
                  <Icon className="h-4 w-4 text-amber-300/90" />
                  <p className="mt-2.5 text-sm font-semibold text-white/90">{label}</p>
                  <p className="mt-0.5 text-xs leading-5 text-white/50">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div>
            <p className="text-xs text-white/35">© 2025 HideCraft IBMS. All rights reserved.</p>
          </div>
        </div>
      </motion.div>

      {/* Right login form */}
      <div className="relative flex flex-1 items-center justify-center bg-[#f9f4ee] p-6 sm:p-10">
        {/* Subtle background texture blobs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-32 -right-32 h-[500px] w-[500px] rounded-full bg-amber-100/60 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-[400px] w-[400px] rounded-full bg-orange-100/40 blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut", delay: 0.1 }}
          className="relative w-full max-w-[420px]"
        >
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#92400e] to-[#78350f]">
              <Scissors className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-amber-700/60">HideCraft</p>
              <p className="text-lg font-bold leading-none text-slate-900">IBMS</p>
            </div>
          </div>

          <p className="section-label">Staff Portal</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Welcome back
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Sign in with your staff credentials to access the workspace.
          </p>

          {flashMessage ? (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              {flashMessage}
            </div>
          ) : null}

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <label className="block space-y-1.5">
              <span className="text-[13px] font-semibold text-slate-700">Email address</span>
              <input
                autoComplete="email"
                type="email"
                placeholder="admin@ibms.local"
                value={formData.email}
                disabled={isSubmitting}
                onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-[0_2px_6px_rgba(69,26,3,0.06)] outline-none transition-all placeholder:text-slate-400 focus:border-amber-500 focus:ring-3 focus:ring-amber-200/60 disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[13px] font-semibold text-slate-700">Password</span>
              <input
                autoComplete="current-password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                disabled={isSubmitting}
                onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-[0_2px_6px_rgba(69,26,3,0.06)] outline-none transition-all placeholder:text-slate-400 focus:border-amber-500 focus:ring-3 focus:ring-amber-200/60 disabled:opacity-60"
              />
            </label>

            {errorMessage ? (
              <div className="alert-strip-error">
                {errorMessage}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative mt-2 inline-flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-br from-[#92400e] to-[#78350f] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(120,53,15,0.32)] transition-all duration-200 hover:shadow-[0_14px_36px_rgba(120,53,15,0.42)] hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65"
            >
              <span className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.10),transparent_50%)] opacity-0 transition duration-300 group-hover:opacity-100" />
              {isSubmitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Continue to dashboard
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs text-slate-400">Secure staff access</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {[
              { icon: ShieldCheck, text: "CSRF-protected login" },
              { icon: LockKeyhole, text: "Session-based auth" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2.5 rounded-xl border border-amber-100/80 bg-white/70 px-3.5 py-3 text-xs font-medium text-slate-600">
                <Icon className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                {text}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
