import { Droplets } from "lucide-react";
import { motion } from "framer-motion";

type AuthScreenProps = {
  title: string;
  message: string;
};

export function AuthScreen({ title, message }: AuthScreenProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="w-full max-w-sm rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-[0_8px_32px_rgba(15,40,70,0.08)]"
      >
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-sky-700 shadow-[0_8px_20px_rgba(14,165,233,0.28)]">
          <Droplets className="h-6 w-6 animate-pulse text-white" />
        </div>
        <p className="section-label">Authentication</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">{message}</p>
        <div className="mt-6 flex justify-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-sky-400"
              style={{ animationDelay: `${i * 0.15}s`, animation: "pulse 1.5s ease-in-out infinite" }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
