import { motion } from "framer-motion";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] p-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-[0_8px_32px_rgba(15,40,70,0.08)]"
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-200/80 bg-rose-50">
          <AlertCircle className="h-7 w-7 text-rose-500" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">404</h1>
        <p className="mt-1 text-lg font-semibold text-slate-700">Page Not Found</p>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          Did you forget to add the page to the router?
        </p>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="mt-7 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-[0_2px_8px_rgba(15,30,50,0.06)] transition hover:border-slate-300 hover:shadow-md"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </button>
      </motion.div>
    </div>
  );
}
