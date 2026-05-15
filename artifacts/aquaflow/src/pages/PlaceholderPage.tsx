import { motion } from "framer-motion";
import { Construction, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

type PlaceholderPageProps = {
  title: string;
  description: string;
};

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: "easeOut" }}
      className="flex min-h-[420px] flex-col items-center justify-center gap-6 rounded-2xl border border-slate-200/80 bg-white/80 p-12 text-center shadow-[0_8px_32px_rgba(15,40,70,0.06)]"
    >
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50 to-orange-50 shadow-[0_8px_24px_rgba(245,158,11,0.12)]">
        <Construction className="h-9 w-9 text-amber-500" />
      </div>

      <div className="max-w-md">
        <p className="section-label">Coming Soon</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Tables", desc: "Listing views will follow the same spacing, filter, and header rhythm as the dashboard." },
          { label: "Forms", desc: "Create and edit screens will reuse a shared form surface and validation tone." },
          { label: "Status", desc: "This route is ready for the next implementation pass once data hooks are added." },
        ].map(({ label, desc }) => (
          <div key={label} className="rounded-xl border border-slate-100 bg-white p-4 text-left shadow-[0_2px_8px_rgba(15,30,50,0.06)]">
            <h2 className="text-sm font-semibold text-slate-900">{label}</h2>
            <p className="mt-1.5 text-xs leading-5 text-slate-500">{desc}</p>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => navigate("/")}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-[0_2px_8px_rgba(15,30,50,0.06)] transition-all duration-200 hover:border-slate-300 hover:shadow-[0_4px_14px_rgba(15,30,50,0.10)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </button>
    </motion.div>
  );
}
