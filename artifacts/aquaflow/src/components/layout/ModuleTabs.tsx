import { motion } from "framer-motion";

type ModuleTab = {
  id: string;
  label: string;
  count?: number;
};

type ModuleTabsProps = {
  tabs: ModuleTab[];
  activeTab: string;
  onChange: (tabId: string) => void;
};

export function ModuleTabs({ tabs, activeTab, onChange }: ModuleTabsProps) {
  return (
    <div className="scrollbar-hidden shrink-0 overflow-x-auto">
      <div className="inline-flex min-w-full items-center gap-1 rounded-2xl border border-slate-200/70 bg-white/80 p-1.5 shadow-[0_4px_16px_rgba(15,40,70,0.06)] backdrop-blur-sm">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={[
                "relative whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200",
                isActive
                  ? "text-white"
                  : "text-slate-500 hover:bg-slate-100/80 hover:text-slate-800",
              ].join(" ")}
            >
              {isActive ? (
                <motion.span
                  layoutId="active-tab-bg"
                  className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#1b8db8] to-[#0d6888] shadow-[0_6px_18px_rgba(14,104,136,0.28)]"
                  transition={{ type: "spring", bounce: 0.18, duration: 0.45 }}
                />
              ) : null}
              <span className="relative flex items-center gap-2">
                {tab.label}
                {tab.count !== undefined ? (
                  <span className={[
                    "rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none",
                    isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500",
                  ].join(" ")}>
                    {tab.count}
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
