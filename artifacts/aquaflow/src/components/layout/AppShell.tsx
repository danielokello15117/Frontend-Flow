import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  BriefcaseBusiness,
  CheckCheck,
  Coins,
  Scissors,
  Factory,
  LayoutDashboard,
  LoaderCircle,
  Menu,
  MessagesSquare,
  NotebookText,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  Users,
  UsersRound,
  VibrateIcon,
  Wallet2Icon,
  LogOut,
  UserCircle2,
  Mail,
  Star,
  X,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Sun,
  Moon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthProvider";
import { useNotifications } from "../../features/notifications/NotificationsProvider";
import {
  markAllNotificationsRead,
  markNotificationRead,
} from "../../lib/api/notifications";
import { resolveApiAssetUrl } from "../../lib/api/auth";
import type { NotificationModule } from "../../types/notifications";

// ─── Types ────────────────────────────────────────────────────────────────────

type NavChild = { label: string; href: string };

type NavigationItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  adminOnly: boolean;
  allowedRoles?: string[];
  children?: NavChild[];
};

type NavGroup = {
  label: string;
  items: NavigationItem[];
};

type Message = {
  id: number;
  sender: string;
  senderAvatar?: string;
  subject: string;
  preview: string;
  timestamp: string;
  isRead: boolean;
  isStarred?: boolean;
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const mockMessages: Message[] = [
  {
    id: 1,
    sender: "John Mukiibi",
    subject: "Production Schedule Update",
    preview: "The new leather production schedule for next week has been published...",
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    isRead: false,
    isStarred: true,
  },
  {
    id: 2,
    sender: "Sarah Nakato",
    subject: "Inventory Alert: Raw Hide Stock",
    preview: "Raw hide supplies are running low. Please review current stock...",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    isRead: false,
  },
  {
    id: 3,
    sender: "David Ochieng",
    subject: "Compliance Report Q4",
    preview: "The quarterly compliance report is ready for your review...",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    isRead: true,
  },
  {
    id: 4,
    sender: "Industry Standards Board",
    subject: "Tanning Standards Update",
    preview: "New leather tanning standards will take effect next month...",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    isRead: true,
  },
];

const navigationGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard, adminOnly: false },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Business", href: "/business", icon: BriefcaseBusiness, adminOnly: false },
      { label: "Inventory", href: "/inventory", icon: Package, adminOnly: false },
      { label: "Production", href: "/production", icon: Factory, adminOnly: false },
      {
        label: "Workforce", href: "/workforce", icon: UsersRound, adminOnly: false,
        allowedRoles: ["admin", "superuser", "hr"],
      },
      {
        label: "Compliance", href: "/compliance", icon: ShieldCheck, adminOnly: false,
        allowedRoles: ["admin", "superuser", "hr"],
      },
    ],
  },
  {
    label: "Commerce",
    items: [
      { label: "CRM", href: "/crm", icon: MessagesSquare, adminOnly: false },
      { label: "Orders", href: "/orders", icon: VibrateIcon, adminOnly: false },
      {
        label: "Sales", href: "/sales", icon: ShoppingCart, adminOnly: false,
        children: [
          { label: "Sales Overview", href: "/sales" },
          { label: "Sales Log", href: "/sales-log" },
          { label: "POS Terminal", href: "/pos" },
        ],
      },
      { label: "Finance", href: "/finance", icon: Coins, adminOnly: false },
    ],
  },
  {
    label: "Admin",
    items: [
      {
        label: "Members", href: "/members", icon: Users, adminOnly: false,
        allowedRoles: ["admin", "superuser"],
      },
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatNotificationTime(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Unknown";
  return new Intl.DateTimeFormat("en-UG", {
    day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  }).format(parsed);
}

function formatMessageTime(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Unknown";
  const now = new Date();
  const diffMs = now.getTime() - parsed.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  return `${diffDays}d ago`;
}

function formatWorkspaceDate() {
  return new Intl.DateTimeFormat("en-UG", {
    weekday: "short", day: "numeric", month: "short",
  }).format(new Date());
}

function formatModuleLabel(module: NotificationModule) {
  return module.charAt(0).toUpperCase() + module.slice(1);
}

function getModuleRoute(module: NotificationModule) {
  return `/${module}`;
}

function getNotificationRoute(module: NotificationModule, targetPath: string | null | undefined) {
  return targetPath || getModuleRoute(module);
}

// ─── NavTooltip ───────────────────────────────────────────────────────────────

function NavTooltip({ label, children }: { label: string; children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = () => {
    timerRef.current = setTimeout(() => setVisible(true), 300);
  };
  const hide = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setVisible(false);
  };

  return (
    <div className="relative" onMouseEnter={show} onMouseLeave={hide}>
      {children}
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -4 }}
            transition={{ duration: 0.12 }}
            className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white shadow-xl"
          >
            {label}
            <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-900" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── AppShell ─────────────────────────────────────────────────────────────────

export function AppShell() {
  const { logout, user } = useAuth();
  const { latest, unread, isLoading, refreshSummary } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  const notificationDropdownRef = useRef<HTMLDivElement | null>(null);
  const messagesDropdownRef = useRef<HTMLDivElement | null>(null);
  const profileDropdownRef = useRef<HTMLDivElement | null>(null);

  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isMessagesOpen, setIsMessagesOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [actionId, setActionId] = useState<number | string | "all" | null>(null);
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [messageActionId, setMessageActionId] = useState<number | string | "all" | null>(null);

  // Sidebar collapse — persisted
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() =>
    localStorage.getItem("sidebar-collapsed") === "true",
  );
  // Which nav group is expanded (accordion)
  const [expandedGroup, setExpandedGroup] = useState<string | null>("Operations");
  // Which nav item's sub-children are expanded
  const [expandedNavItem, setExpandedNavItem] = useState<string | null>(null);
  // Dark mode
  const [isDark, setIsDark] = useState(() => localStorage.getItem("dark-mode") === "true");

  const fullName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    user?.email ||
    "IBMS User";
  const profilePhotoUrl = resolveApiAssetUrl(user?.profile_photo ?? null);
  const isAdmin = user?.role.code === "admin";
  const currentRoleCode = user?.role.code ?? "";
  const initials = fullName
    .split(" ").filter(Boolean).slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "").join("");

  const unreadMessagesCount = messages.filter((m) => !m.isRead).length;
  const latestMessages = messages.slice(0, 3);

  const visibleGroups = navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          (!item.adminOnly || isAdmin) &&
          (!item.allowedRoles || item.allowedRoles.includes(currentRoleCode)),
      ),
    }))
    .filter((group) => group.items.length > 0);

  const allVisibleItems = visibleGroups.flatMap((g) => g.items);

  const currentSection =
    [...allVisibleItems]
      .sort((a, b) => b.href.length - a.href.length)
      .find((item) =>
        item.href === "/" ? location.pathname === "/" : location.pathname.startsWith(item.href),
      )?.label ?? "Workspace";

  // ─── Effects ────────────────────────────────────────────────────────────────

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("dark-mode", String(isDark));
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem("sidebar-collapsed", String(isSidebarCollapsed));
  }, [isSidebarCollapsed]);

  // Cmd/Ctrl+B to toggle sidebar
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "b") {
        e.preventDefault();
        setIsSidebarCollapsed((v) => !v);
      }
      if (e.key === "Escape") setIsMobileNavOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Body scroll lock for mobile drawer
  useEffect(() => {
    document.body.style.overflow = isMobileNavOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isMobileNavOpen]);

  // Close dropdowns on outside click
  useEffect(() => {
    if (!isNotificationOpen) return;
    const h = (e: MouseEvent) => {
      if (!notificationDropdownRef.current?.contains(e.target as Node)) setIsNotificationOpen(false);
    };
    window.addEventListener("mousedown", h);
    return () => window.removeEventListener("mousedown", h);
  }, [isNotificationOpen]);

  useEffect(() => {
    if (!isMessagesOpen) return;
    const h = (e: MouseEvent) => {
      if (!messagesDropdownRef.current?.contains(e.target as Node)) setIsMessagesOpen(false);
    };
    window.addEventListener("mousedown", h);
    return () => window.removeEventListener("mousedown", h);
  }, [isMessagesOpen]);

  useEffect(() => {
    if (!isProfileOpen) return;
    const h = (e: MouseEvent) => {
      if (!profileDropdownRef.current?.contains(e.target as Node)) setIsProfileOpen(false);
    };
    window.addEventListener("mousedown", h);
    return () => window.removeEventListener("mousedown", h);
  }, [isProfileOpen]);

  // Close everything on route change
  useEffect(() => {
    setIsNotificationOpen(false);
    setIsMessagesOpen(false);
    setIsProfileOpen(false);
    setIsMobileNavOpen(false);
  }, [location.pathname]);

  // ─── Handlers ───────────────────────────────────────────────────────────────

  const toggleGroup = (groupLabel: string) => {
    setExpandedGroup((prev) => (prev === groupLabel ? null : groupLabel));
  };

  const toggleNavItem = (itemLabel: string) => {
    setExpandedNavItem((prev) => (prev === itemLabel ? null : itemLabel));
  };

  const openNotificationModule = async (
    notificationId: number,
    module: NotificationModule,
    targetPath: string,
    isRead: boolean,
  ) => {
    setActionId(notificationId);
    try {
      if (!isRead) {
        await markNotificationRead(notificationId);
        await refreshSummary();
      }
    } catch { /* keep usable */ } finally {
      setActionId(null);
      setIsNotificationOpen(false);
      navigate(getNotificationRoute(module, targetPath));
    }
  };

  const handleQuickMarkRead = async (notificationId: number) => {
    setActionId(`read-${notificationId}`);
    try {
      await markNotificationRead(notificationId);
      await refreshSummary();
    } catch { /* silent */ } finally {
      setActionId(null);
    }
  };

  const handleMarkAllRead = async () => {
    setActionId("all");
    try {
      await markAllNotificationsRead();
      await refreshSummary();
    } catch { /* silent */ } finally {
      setActionId(null);
    }
  };

  const handleMarkMessageRead = (messageId: number) => {
    setMessageActionId(`read-${messageId}`);
    setTimeout(() => {
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, isRead: true } : m)));
      setMessageActionId(null);
    }, 300);
  };

  const handleMarkAllMessagesRead = () => {
    setMessageActionId("all");
    setTimeout(() => {
      setMessages((prev) => prev.map((m) => ({ ...m, isRead: true })));
      setMessageActionId(null);
    }, 300);
  };

  const handleToggleStar = (messageId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, isStarred: !m.isStarred } : m)));
  };

  const openMessage = (messageId: number) => {
    handleMarkMessageRead(messageId);
    setIsMessagesOpen(false);
    navigate(`/messages/${messageId}`);
  };

  const dropdownVariants = {
    hidden: { opacity: 0, y: -8, scale: 0.96 },
    visible: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -8, scale: 0.96 },
  };

  // ─── Sidebar nav item renderer ───────────────────────────────────────────────

  const renderSidebarItem = (item: NavigationItem, isCollapsed: boolean) => {
    const { label, href, icon: Icon, children } = item;
    const hasChildren = children && children.length > 0;
    const isItemExpanded = expandedNavItem === label;
    const isChildActive = children?.some((c) => location.pathname === c.href || location.pathname.startsWith(c.href + "/"));

    if (isCollapsed) {
      return (
        <NavTooltip key={label} label={label}>
          <NavLink
            to={hasChildren ? children![0].href : href}
            end={href === "/"}
            className={({ isActive }) =>
              [
                "flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 mx-auto",
                isActive || isChildActive
                  ? "bg-white/18 text-amber-300 shadow-[0_4px_14px_rgba(0,0,0,0.16)]"
                  : "text-white/62 hover:bg-white/10 hover:text-white/90",
              ].join(" ")
            }
          >
            <Icon className="h-4.5 w-4.5 shrink-0" />
          </NavLink>
        </NavTooltip>
      );
    }

    if (hasChildren) {
      return (
        <div key={label}>
          <button
            type="button"
            onClick={() => toggleNavItem(label)}
            className={[
              "group flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[0.875rem] font-medium transition-all duration-200",
              isItemExpanded || isChildActive
                ? "bg-white/15 text-white"
                : "text-white/62 hover:bg-white/10 hover:text-white/90",
            ].join(" ")}
          >
            <Icon className={["h-4 w-4 shrink-0", isChildActive ? "text-amber-300" : ""].join(" ")} />
            <span className="flex-1 truncate text-left">{label}</span>
            <ChevronDown
              className={[
                "h-3.5 w-3.5 shrink-0 transition-transform duration-200 text-white/40",
                isItemExpanded ? "rotate-180" : "",
              ].join(" ")}
            />
          </button>
          <AnimatePresence initial={false}>
            {isItemExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <div className="mt-0.5 space-y-0.5 pl-4 pb-1">
                  {children!.map((child) => {
                    const isActive = location.pathname === child.href || (child.href !== "/" && location.pathname.startsWith(child.href + "/"));
                    return (
                      <NavLink
                        key={child.href}
                        to={child.href}
                        className={[
                          "flex items-center gap-2 rounded-xl px-3 py-2 text-[0.8rem] font-medium transition-all duration-200",
                          isActive
                            ? "bg-white/14 text-amber-300"
                            : "text-white/55 hover:bg-white/8 hover:text-white/85",
                        ].join(" ")}
                      >
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
                        {child.label}
                      </NavLink>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    }

    return (
      <NavLink
        key={label}
        to={href}
        end={href === "/"}
        className={({ isActive }) =>
          [
            "group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[0.875rem] font-medium transition-all duration-200",
            isActive
              ? "bg-white/18 text-white shadow-[0_4px_14px_rgba(0,0,0,0.16)]"
              : "text-white/62 hover:bg-white/10 hover:text-white/90",
          ].join(" ")
        }
      >
        {({ isActive }) => (
          <>
            <Icon className={["h-4 w-4 shrink-0 transition-transform duration-200", isActive ? "text-amber-300" : ""].join(" ")} />
            <span className="flex-1 truncate">{label}</span>
            {isActive ? (
              <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
            ) : null}
          </>
        )}
      </NavLink>
    );
  };

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg)] text-slate-900 dark:text-[var(--text)]">

      {/* ─── Mobile Drawer Overlay ──────────────────────────────────────────── */}
      <AnimatePresence>
        {isMobileNavOpen && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px] lg:hidden"
            aria-hidden="true"
            onClick={() => setIsMobileNavOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ─── Mobile Drawer ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {isMobileNavOpen && (
          <motion.div
            key="drawer"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed left-0 top-0 z-50 flex h-screen w-[min(85vw,320px)] flex-col overflow-hidden bg-gradient-to-b from-[#1c0a02] via-[#3d1a08] to-[#6b2d0d] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation drawer"
          >
            {/* Drawer header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/12">
                  <Scissors className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.35em] text-white/50">HideCraft</p>
                  <p className="text-lg font-bold leading-none tracking-tight text-white">IBMS</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileNavOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/16 bg-white/10 text-white transition hover:bg-white/18"
                aria-label="Close navigation"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Search */}
            <div className="px-4 pt-4 pb-2">
              <label className="flex items-center gap-2.5 rounded-xl border border-white/14 bg-white/10 px-3.5 py-2.5 text-white/60">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <input
                  type="search"
                  placeholder="Search modules..."
                  className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/40"
                />
              </label>
            </div>

            {/* Nav groups */}
            <div className="scrollbar-hidden flex-1 overflow-y-auto px-3 py-2">
              {visibleGroups.map((group, gi) => {
                const isGroupExpanded = expandedGroup === group.label;
                return (
                  <div key={group.label} className={gi > 0 ? "mt-3" : ""}>
                    {/* Group header — clickable accordion */}
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.label)}
                      className="flex w-full items-center justify-between px-3 py-1.5 rounded-lg transition hover:bg-white/8"
                    >
                      <p className="text-[9.5px] font-bold uppercase tracking-[0.3em] text-white/38">
                        {group.label}
                      </p>
                      <ChevronDown
                        className={[
                          "h-3 w-3 text-white/30 transition-transform duration-200",
                          isGroupExpanded ? "rotate-180" : "",
                        ].join(" ")}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isGroupExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <div className="mt-0.5 space-y-0.5">
                            {group.items.map(({ label, href, icon: Icon, children }) => {
                              const hasChildren = children && children.length > 0;
                              if (hasChildren) {
                                return (
                                  <div key={label}>
                                    <button
                                      type="button"
                                      onClick={() => toggleNavItem(label)}
                                      className="group flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-white/62 transition hover:bg-white/10 hover:text-white/90"
                                    >
                                      <Icon className="h-4 w-4 shrink-0" />
                                      <span className="flex-1 text-left">{label}</span>
                                      <ChevronDown className={["h-3.5 w-3.5 text-white/30 transition-transform duration-200", expandedNavItem === label ? "rotate-180" : ""].join(" ")} />
                                    </button>
                                    <AnimatePresence initial={false}>
                                      {expandedNavItem === label && (
                                        <motion.div
                                          initial={{ height: 0, opacity: 0 }}
                                          animate={{ height: "auto", opacity: 1 }}
                                          exit={{ height: 0, opacity: 0 }}
                                          transition={{ duration: 0.18 }}
                                          className="overflow-hidden pl-4"
                                        >
                                          {children!.map((child) => (
                                            <NavLink
                                              key={child.href}
                                              to={child.href}
                                              onClick={() => setIsMobileNavOpen(false)}
                                              className={({ isActive }) =>
                                                ["flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition",
                                                  isActive ? "text-amber-300" : "text-white/55 hover:text-white/85"].join(" ")
                                              }
                                            >
                                              <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
                                              {child.label}
                                            </NavLink>
                                          ))}
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                );
                              }
                              return (
                                <NavLink
                                  key={label}
                                  to={href}
                                  end={href === "/"}
                                  onClick={() => setIsMobileNavOpen(false)}
                                  className={({ isActive }) =>
                                    ["flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                                      isActive
                                        ? "bg-white/18 text-white shadow-[0_4px_14px_rgba(0,0,0,0.16)]"
                                        : "text-white/62 hover:bg-white/10 hover:text-white/90",
                                    ].join(" ")
                                  }
                                >
                                  {({ isActive }) => (
                                    <>
                                      <Icon className={["h-4 w-4 shrink-0", isActive ? "text-amber-300" : ""].join(" ")} />
                                      <span>{label}</span>
                                    </>
                                  )}
                                </NavLink>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Profile strip */}
            <div className="border-t border-white/10 px-4 py-4">
              <button
                type="button"
                onClick={() => { setIsMobileNavOpen(false); navigate("/settings/profile"); }}
                className="flex w-full items-center gap-3 rounded-xl p-2 transition hover:bg-white/8"
              >
                {profilePhotoUrl ? (
                  <img src={profilePhotoUrl} alt={fullName} className="h-8 w-8 rounded-full object-cover ring-2 ring-white/20" />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/18 text-xs font-bold text-white ring-2 ring-white/20">
                    {initials || "IB"}
                  </div>
                )}
                <div className="min-w-0 flex-1 text-left">
                  <p className="truncate text-sm font-semibold text-white">{fullName}</p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-white/48">{user?.role.name ?? "Staff"}</p>
                </div>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Desktop Sidebar ────────────────────────────────────────────────── */}
      <motion.aside
        animate={{ width: isSidebarCollapsed ? 64 : 230 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="hidden shrink-0 flex-col overflow-hidden bg-gradient-to-b from-[#1c0a02] via-[#3d1a08] to-[#6b2d0d] text-white lg:flex"
      >
        {/* Logo + collapse toggle */}
        <div className={["flex items-center border-b border-white/10 py-4", isSidebarCollapsed ? "justify-center px-3" : "gap-3 px-4"].join(" ")}>
          {!isSidebarCollapsed && (
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/12 shadow-[0_8px_20px_rgba(0,0,0,0.2)]">
                <Scissors className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.35em] text-white/50">HideCraft</p>
                <p className="text-lg font-bold leading-none tracking-tight text-white">IBMS</p>
              </div>
            </div>
          )}
          <NavTooltip label={isSidebarCollapsed ? "Expand sidebar (⌘B)" : "Collapse sidebar (⌘B)"}>
            <button
              type="button"
              onClick={() => setIsSidebarCollapsed((v) => !v)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/16 bg-white/10 text-white/60 transition hover:bg-white/18 hover:text-white"
              aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isSidebarCollapsed
                ? <ChevronsRight className="h-3.5 w-3.5" />
                : <ChevronsLeft className="h-3.5 w-3.5" />
              }
            </button>
          </NavTooltip>
        </div>

        {/* Nav */}
        <div className={["scrollbar-hidden flex min-h-0 flex-1 flex-col overflow-y-auto py-3", isSidebarCollapsed ? "px-1.5 items-center gap-1" : "px-3"].join(" ")}>
          {visibleGroups.map((group, gi) => {
            const isGroupExpanded = expandedGroup === group.label;

            if (isSidebarCollapsed) {
              return (
                <div key={group.label} className={["flex flex-col items-center gap-0.5 w-full", gi > 0 ? "mt-2 pt-2 border-t border-white/10" : ""].join(" ")}>
                  {group.items.map((item) => renderSidebarItem(item, true))}
                </div>
              );
            }

            return (
              <div key={group.label} className={gi > 0 ? "mt-4" : ""}>
                {/* Group header — accordion */}
                <button
                  type="button"
                  onClick={() => toggleGroup(group.label)}
                  className="flex w-full items-center justify-between px-3 py-1 rounded-lg mb-1 transition hover:bg-white/8 group"
                >
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.3em] text-white/38 group-hover:text-white/55 transition-colors">
                    {group.label}
                  </p>
                  <ChevronDown
                    className={[
                      "h-3 w-3 text-white/25 transition-all duration-200 group-hover:text-white/45",
                      isGroupExpanded ? "rotate-180" : "",
                    ].join(" ")}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isGroupExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-0.5">
                        {group.items.map((item) => renderSidebarItem(item, false))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Profile strip */}
        <div className="border-t border-white/10">
          {isSidebarCollapsed ? (
            <NavTooltip label={fullName}>
              <button
                type="button"
                onClick={() => navigate("/settings/profile")}
                className="flex w-full items-center justify-center py-4 transition hover:bg-white/8"
              >
                {profilePhotoUrl ? (
                  <img src={profilePhotoUrl} alt={fullName} className="h-8 w-8 rounded-full object-cover ring-2 ring-white/20" />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/18 text-xs font-bold text-white ring-2 ring-white/20">
                    {initials || "IB"}
                  </div>
                )}
              </button>
            </NavTooltip>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/settings/profile")}
              className="flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-white/8"
            >
              {profilePhotoUrl ? (
                <img src={profilePhotoUrl} alt={fullName} className="h-8 w-8 rounded-full object-cover ring-2 ring-white/20" />
              ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/18 text-xs font-bold text-white ring-2 ring-white/20">
                  {initials || "IB"}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{fullName}</p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/48">{user?.role.name ?? "Staff"}</p>
              </div>
              <UserCircle2 className="h-4 w-4 shrink-0 text-white/40" />
            </button>
          )}
        </div>
      </motion.aside>

      {/* ─── Main content ───────────────────────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="z-20 shrink-0 border-b border-white/10 bg-gradient-to-r from-[#2a0f04]/95 via-[#4a1e0a]/92 to-[#6b2d0d]/90 px-4 py-3 shadow-[0_8px_24px_rgba(69,26,3,0.2)] backdrop-blur-md sm:px-5"
        >
          <div className="flex items-center gap-2.5 sm:gap-3">

            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={() => {
                setIsMobileNavOpen((v) => !v);
                setIsNotificationOpen(false);
                setIsMessagesOpen(false);
                setIsProfileOpen(false);
              }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/16 bg-white/10 text-white transition hover:bg-white/16 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            {/* Section title */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-base font-bold tracking-tight text-white sm:text-xl">
                  {currentSection}
                </h2>
                <span className="hidden items-center gap-1.5 rounded-lg border border-white/14 bg-white/8 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60 sm:inline-flex">
                  <CalendarDays className="h-3 w-3" />
                  {formatWorkspaceDate()}
                </span>
              </div>
            </div>

            {/* Search bar — desktop */}
            <label className="hidden min-w-0 max-w-xs flex-1 items-center gap-2.5 rounded-xl border border-white/14 bg-white/10 px-3.5 py-2.5 text-white/60 backdrop-blur-sm transition focus-within:border-white/24 focus-within:bg-white/14 xl:flex">
              <Search className="h-3.5 w-3.5 shrink-0" />
              <input
                type="search"
                placeholder="Search modules, alerts..."
                className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/48"
              />
            </label>

            {/* Icon actions */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">

              {/* Dark mode toggle */}
              <NavTooltip label={isDark ? "Light mode" : "Dark mode"}>
                <button
                  type="button"
                  onClick={() => setIsDark((v) => !v)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/14 bg-white/10 text-white transition hover:bg-white/18"
                  aria-label="Toggle dark mode"
                >
                  {isDark
                    ? <Sun className="h-4 w-4 text-amber-300" />
                    : <Moon className="h-4 w-4" />
                  }
                </button>
              </NavTooltip>

              {/* Messages */}
              <div ref={messagesDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    const next = !isMessagesOpen;
                    setIsMessagesOpen(next);
                    if (next) { setIsNotificationOpen(false); setIsProfileOpen(false); setIsMobileNavOpen(false); }
                  }}
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/14 bg-white/10 text-white transition hover:bg-white/18"
                  aria-label="Messages"
                >
                  <Mail className="h-4 w-4" />
                  {unreadMessagesCount > 0 ? (
                    <span className="absolute -right-1 -top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-amber-500 text-[9px] font-bold text-white shadow-[0_4px_10px_rgba(245,158,11,0.4)]">
                      {unreadMessagesCount > 9 ? "9+" : unreadMessagesCount}
                    </span>
                  ) : null}
                </button>

                <AnimatePresence>
                  {isMessagesOpen && (
                    <motion.div
                      variants={dropdownVariants}
                      initial="hidden" animate="visible" exit="exit"
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-[calc(100%+10px)] z-50 w-[min(92vw,24rem)] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.18)] backdrop-blur-xl"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
                        <p className="text-xs font-bold uppercase tracking-[0.28em] text-amber-700">Messages</p>
                        <button
                          type="button"
                          onClick={() => void handleMarkAllMessagesRead()}
                          disabled={messageActionId === "all" || unreadMessagesCount === 0}
                          title="Mark all read"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                        >
                          {messageActionId === "all" ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <CheckCheck className="h-3.5 w-3.5" />}
                        </button>
                      </div>

                      <div className="divide-y divide-slate-100">
                        {latestMessages.length === 0 ? (
                          <div className="px-4 py-8 text-center">
                            <p className="text-sm font-semibold text-slate-700">No messages</p>
                            <p className="mt-1 text-xs text-slate-400">Your messages will appear here.</p>
                          </div>
                        ) : (
                          latestMessages.map((message) => (
                            <button
                              key={message.id}
                              type="button"
                              onClick={() => openMessage(message.id)}
                              className={["w-full px-4 py-3 text-left transition", message.isRead ? "hover:bg-slate-50" : "bg-amber-50/60 hover:bg-amber-50"].join(" ")}
                            >
                              <div className="flex items-start gap-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-100 to-amber-200 text-sm font-bold text-amber-700">
                                  {message.sender.charAt(0)}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="truncate text-sm font-semibold text-slate-900">{message.sender}</p>
                                    <div className="flex shrink-0 items-center gap-1">
                                      <button type="button" onClick={(e) => handleToggleStar(message.id, e)} className="text-slate-300 transition hover:text-amber-400">
                                        <Star className={`h-3 w-3 ${message.isStarred ? "fill-amber-400 text-amber-400" : ""}`} />
                                      </button>
                                      {!message.isRead && (
                                        <button
                                          type="button"
                                          onClick={(e) => { e.stopPropagation(); handleMarkMessageRead(message.id); }}
                                          disabled={messageActionId === `read-${message.id}`}
                                          className="flex h-5 w-5 items-center justify-center rounded-full border border-amber-200 bg-amber-100 text-amber-700 transition hover:bg-amber-200 disabled:opacity-60"
                                        >
                                          {messageActionId === `read-${message.id}` ? <LoaderCircle className="h-2.5 w-2.5 animate-spin" /> : <Check className="h-2.5 w-2.5" />}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                  <p className="mt-0.5 truncate text-xs font-medium text-slate-700">{message.subject}</p>
                                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">{message.preview}</p>
                                  <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.15em] text-slate-300">
                                    {formatMessageTime(message.timestamp)}
                                  </p>
                                </div>
                              </div>
                            </button>
                          ))
                        )}
                      </div>

                      <div className="border-t border-slate-100 p-3">
                        <button
                          type="button"
                          onClick={() => { setIsMessagesOpen(false); navigate("/messages"); }}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                          View all messages <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Notifications */}
              <div ref={notificationDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    const next = !isNotificationOpen;
                    setIsNotificationOpen(next);
                    if (next) { setIsMessagesOpen(false); setIsProfileOpen(false); setIsMobileNavOpen(false); void refreshSummary(); }
                  }}
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/14 bg-white/10 text-white transition hover:bg-white/18"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unread > 0 ? (
                    <span className="absolute -right-1 -top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white shadow-[0_4px_10px_rgba(239,68,68,0.4)]">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  ) : null}
                </button>

                <AnimatePresence>
                  {isNotificationOpen && (
                    <motion.div
                      variants={dropdownVariants}
                      initial="hidden" animate="visible" exit="exit"
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-[calc(100%+10px)] z-50 w-[min(92vw,24rem)] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.18)] backdrop-blur-xl"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
                        <p className="text-xs font-bold uppercase tracking-[0.28em] text-amber-700">Notifications</p>
                        <button
                          type="button"
                          onClick={() => void handleMarkAllRead()}
                          disabled={actionId === "all" || unread === 0}
                          title="Mark all read"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                        >
                          {actionId === "all" ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <CheckCheck className="h-3.5 w-3.5" />}
                        </button>
                      </div>

                      <div className="max-h-80 overflow-y-auto">
                        {isLoading ? (
                          <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-400">
                            <LoaderCircle className="h-4 w-4 animate-spin" /> Loading...
                          </div>
                        ) : latest.length === 0 ? (
                          <div className="px-4 py-10 text-center">
                            <p className="text-sm font-semibold text-slate-700">No notifications yet</p>
                            <p className="mt-1 text-xs leading-5 text-slate-400">
                              Alerts from inventory, production, and finance will appear here.
                            </p>
                          </div>
                        ) : (
                          <div className="divide-y divide-slate-100">
                            {latest.slice(0, 5).map((notification) => (
                              <button
                                key={notification.id}
                                type="button"
                                onClick={() => void openNotificationModule(notification.id, notification.module, notification.target_path, notification.is_read)}
                                className={["w-full px-4 py-3.5 text-left transition", notification.is_read ? "hover:bg-slate-50" : "bg-amber-50/60 hover:bg-amber-50"].join(" ")}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <span className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.2em] text-slate-500">
                                        {formatModuleLabel(notification.module)}
                                      </span>
                                      {!notification.is_read && (
                                        <button
                                          type="button"
                                          onClick={(e) => { e.stopPropagation(); void handleQuickMarkRead(notification.id); }}
                                          disabled={actionId === `read-${notification.id}`}
                                          className="flex h-5 w-5 items-center justify-center rounded-full border border-amber-200 bg-amber-100 text-amber-700 transition hover:bg-amber-200 disabled:opacity-60"
                                        >
                                          {actionId === `read-${notification.id}` ? <LoaderCircle className="h-2.5 w-2.5 animate-spin" /> : <Check className="h-2.5 w-2.5" />}
                                        </button>
                                      )}
                                    </div>
                                    <p className="mt-2 text-sm font-semibold text-slate-900">{notification.title}</p>
                                    <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-500">{notification.message}</p>
                                    <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.15em] text-slate-300">
                                      {formatNotificationTime(notification.created_at)}
                                    </p>
                                  </div>
                                  {actionId === notification.id ? (
                                    <LoaderCircle className="mt-1 h-3.5 w-3.5 shrink-0 animate-spin text-slate-300" />
                                  ) : (
                                    <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-300" />
                                  )}
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="border-t border-slate-100 p-3">
                        <button
                          type="button"
                          onClick={() => { setIsNotificationOpen(false); navigate("/notifications"); }}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                          View all notifications <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile */}
              <div ref={profileDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen((v) => !v);
                    setIsMessagesOpen(false);
                    setIsNotificationOpen(false);
                    setIsMobileNavOpen(false);
                  }}
                  className="flex h-10 items-center gap-2 rounded-xl border border-white/14 bg-white/10 px-2 text-white transition hover:bg-white/18 sm:gap-2.5 sm:px-3"
                  aria-label="Profile menu"
                >
                  {profilePhotoUrl ? (
                    <img src={profilePhotoUrl} alt={fullName} className="h-7 w-7 rounded-full object-cover ring-1 ring-white/24" />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/18 text-[11px] font-bold text-white ring-1 ring-white/24">
                      {initials || "IB"}
                    </div>
                  )}
                  <div className="hidden text-left sm:block">
                    <p className="text-[13px] font-semibold leading-none text-white">{fullName}</p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-[0.2em] text-white/48">{user?.role.name ?? "Staff"}</p>
                  </div>
                </button>

                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div
                      variants={dropdownVariants}
                      initial="hidden" animate="visible" exit="exit"
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-[calc(100%+10px)] z-50 w-52 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.18)] backdrop-blur-xl"
                    >
                      <div className="border-b border-slate-100 px-4 py-3.5">
                        <p className="truncate text-sm font-semibold text-slate-900">{fullName}</p>
                        <p className="truncate text-xs text-slate-400">{user?.email}</p>
                      </div>
                      <div className="p-1.5">
                        <button
                          type="button"
                          onClick={() => { setIsProfileOpen(false); navigate("/settings/profile"); }}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          <UserCircle2 className="h-4 w-4 text-slate-400" />
                          Profile Settings
                        </button>
                        <button
                          type="button"
                          onClick={() => { setIsProfileOpen(false); void logout(); }}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.header>

        {/* Page content */}
        <main className="scrollbar-hidden min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
