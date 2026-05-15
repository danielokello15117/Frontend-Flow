import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  BriefcaseBusiness,
  CheckCheck,
  Coins,
  Droplets,
  Factory,
  LayoutDashboard,
  LoaderCircle,
  Menu,
  MessagesSquare,
  NotebookText,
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
  ChevronRight,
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

type NavigationItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  adminOnly: boolean;
  allowedRoles?: string[];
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

const mockMessages: Message[] = [
  {
    id: 1,
    sender: "John Mukiibi",
    subject: "Production Schedule Update",
    preview: "The new production schedule for next week has been published...",
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    isRead: false,
    isStarred: true,
  },
  {
    id: 2,
    sender: "Sarah Nakato",
    subject: "Inventory Alert: Chlorine Levels",
    preview: "Chlorine supplies are running low. Please review current stock...",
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
    sender: "Ministry of Water",
    subject: "Regulatory Update",
    preview: "New water quality standards will take effect next month...",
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
      { label: "Inventory", href: "/inventory", icon: Droplets, adminOnly: false },
      { label: "Production", href: "/production", icon: Factory, adminOnly: false },
      { label: "Workforce", href: "/workforce", icon: UsersRound, adminOnly: false, allowedRoles: ["admin", "superuser", "hr"] },
      { label: "Compliance", href: "/compliance", icon: ShieldCheck, adminOnly: false, allowedRoles: ["admin", "superuser", "hr"] },
    ],
  },
  {
    label: "Commerce",
    items: [
      { label: "CRM", href: "/crm", icon: MessagesSquare, adminOnly: false },
      { label: "Orders", href: "/orders", icon: VibrateIcon, adminOnly: false },
      { label: "Sales", href: "/sales", icon: ShoppingCart, adminOnly: false },
      { label: "Sales Log", href: "/sales-log", icon: NotebookText, adminOnly: false },
      { label: "POS", href: "/pos", icon: Wallet2Icon, adminOnly: false },
      { label: "Finance", href: "/finance", icon: Coins, adminOnly: false },
    ],
  },
  {
    label: "Admin",
    items: [
      { label: "Members", href: "/members", icon: Users, adminOnly: false, allowedRoles: ["admin", "superuser"] },
    ],
  },
];

function formatNotificationTime(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Unknown";
  return new Intl.DateTimeFormat("en-UG", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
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
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date());
}

function formatModuleLabel(module: NotificationModule) {
  return module.charAt(0).toUpperCase() + module.slice(1);
}

function getModuleRoute(module: NotificationModule) {
  return `/${module}`;
}

function getNotificationRoute(
  module: NotificationModule,
  targetPath: string | null | undefined,
) {
  return targetPath || getModuleRoute(module);
}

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
  const [isMobileNavigationOpen, setIsMobileNavigationOpen] = useState(false);
  const [actionId, setActionId] = useState<number | string | "all" | null>(null);
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [messageActionId, setMessageActionId] = useState<number | string | "all" | null>(null);

  const fullName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    user?.email ||
    "IBMS User";
  const profilePhotoUrl = resolveApiAssetUrl(user?.profile_photo ?? null);
  const isAdmin = user?.role.code === "admin";
  const currentRoleCode = user?.role.code ?? "";
  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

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
        item.href === "/"
          ? location.pathname === "/"
          : location.pathname.startsWith(item.href),
      )?.label ?? "Workspace";

  useEffect(() => {
    if (!isNotificationOpen) return;
    const handler = (e: MouseEvent) => {
      if (!notificationDropdownRef.current?.contains(e.target as Node)) setIsNotificationOpen(false);
    };
    window.addEventListener("mousedown", handler);
    return () => window.removeEventListener("mousedown", handler);
  }, [isNotificationOpen]);

  useEffect(() => {
    if (!isMessagesOpen) return;
    const handler = (e: MouseEvent) => {
      if (!messagesDropdownRef.current?.contains(e.target as Node)) setIsMessagesOpen(false);
    };
    window.addEventListener("mousedown", handler);
    return () => window.removeEventListener("mousedown", handler);
  }, [isMessagesOpen]);

  useEffect(() => {
    if (!isProfileOpen) return;
    const handler = (e: MouseEvent) => {
      if (!profileDropdownRef.current?.contains(e.target as Node)) setIsProfileOpen(false);
    };
    window.addEventListener("mousedown", handler);
    return () => window.removeEventListener("mousedown", handler);
  }, [isProfileOpen]);

  useEffect(() => {
    setIsNotificationOpen(false);
    setIsMessagesOpen(false);
    setIsProfileOpen(false);
    setIsMobileNavigationOpen(false);
  }, [location.pathname]);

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
    } catch {
      // Keep dropdown usable even if action fails
    } finally {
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
    } catch {
      // silent
    } finally {
      setActionId(null);
    }
  };

  const handleMarkAllRead = async () => {
    setActionId("all");
    try {
      await markAllNotificationsRead();
      await refreshSummary();
    } catch {
      // silent
    } finally {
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
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, isStarred: !m.isStarred } : m)),
    );
  };

  const openMessage = (messageId: number) => {
    handleMarkMessageRead(messageId);
    setIsMessagesOpen(false);
    navigate(`/messages/${messageId}`);
  };

  const closeAll = () => {
    setIsNotificationOpen(false);
    setIsMessagesOpen(false);
    setIsProfileOpen(false);
    setIsMobileNavigationOpen(false);
  };

  const dropdownVariants = {
    hidden: { opacity: 0, y: -8, scale: 0.96 },
    visible: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -8, scale: 0.96 },
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg)] text-slate-900">
      {/* ─── Sidebar ──────────────────────────────────────────────────── */}
      <aside className="hidden w-[230px] shrink-0 flex-col overflow-hidden bg-gradient-to-b from-[#092e40] via-[#0e5472] to-[#1580a0] text-white lg:flex">
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/12 shadow-[0_8px_20px_rgba(0,0,0,0.2)]">
            <Droplets className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.35em] text-white/50">AquaFlow</p>
            <p className="text-xl font-bold leading-none tracking-tight text-white">IBMS</p>
          </div>
        </div>

        {/* Divider */}
        <div className="mx-4 h-px bg-white/10" />

        {/* Nav */}
        <div className="scrollbar-hidden flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-4">
          {visibleGroups.map((group, gi) => (
            <div key={group.label} className={gi > 0 ? "mt-5" : ""}>
              <p className="mb-1.5 px-3 text-[9.5px] font-bold uppercase tracking-[0.3em] text-white/38">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map(({ label, href, icon: Icon }) => (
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
                        <Icon className={["h-4 w-4 shrink-0 transition-transform duration-200", isActive ? "text-sky-300" : ""].join(" ")} />
                        <span>{label}</span>
                        {isActive ? (
                          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-sky-300" />
                        ) : (
                          <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-0 transition-opacity duration-150 group-hover:opacity-40" />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom profile strip */}
        <div className="mx-4 h-px bg-white/10" />
        <button
          type="button"
          onClick={() => navigate("/settings/profile")}
          className="flex items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-white/8"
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
      </aside>

      {/* ─── Main content ─────────────────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="z-20 shrink-0 border-b border-white/10 bg-gradient-to-r from-[#0d4d64]/95 via-[#126882]/92 to-[#1b7fa0]/90 px-4 py-3 shadow-[0_8px_24px_rgba(9,53,69,0.2)] backdrop-blur-md sm:px-5"
        >
          <div className="flex items-center gap-3">
            {/* Mobile menu */}
            <button
              type="button"
              onClick={() => {
                setIsMobileNavigationOpen((v) => !v);
                setIsNotificationOpen(false);
                setIsMessagesOpen(false);
                setIsProfileOpen(false);
              }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/16 bg-white/10 text-white transition hover:bg-white/16 lg:hidden"
              aria-label={isMobileNavigationOpen ? "Close navigation" : "Open navigation"}
            >
              {isMobileNavigationOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>

            {/* Section title */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5">
                <h2 className="truncate text-lg font-bold tracking-tight text-white sm:text-xl">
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
            <div className="flex shrink-0 items-center gap-2">

              {/* Messages */}
              <div ref={messagesDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    const next = !isMessagesOpen;
                    setIsMessagesOpen(next);
                    if (next) { setIsNotificationOpen(false); setIsProfileOpen(false); setIsMobileNavigationOpen(false); }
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
                      initial="hidden"
                      animate="visible"
                      exit="exit"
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
                              className={[
                                "w-full px-4 py-3 text-left transition",
                                message.isRead ? "hover:bg-slate-50" : "bg-amber-50/60 hover:bg-amber-50",
                              ].join(" ")}
                            >
                              <div className="flex items-start gap-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-100 to-amber-200 text-sm font-bold text-amber-700">
                                  {message.sender.charAt(0)}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="text-sm font-semibold text-slate-900 truncate">{message.sender}</p>
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        onClick={(e) => handleToggleStar(message.id, e)}
                                        className="text-slate-300 transition hover:text-amber-400"
                                      >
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
                                  <p className="mt-0.5 text-xs font-medium text-slate-700 truncate">{message.subject}</p>
                                  <p className="mt-0.5 text-xs text-slate-400 line-clamp-1">{message.preview}</p>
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
                    if (next) { setIsMessagesOpen(false); setIsProfileOpen(false); setIsMobileNavigationOpen(false); void refreshSummary(); }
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
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="absolute right-0 top-[calc(100%+10px)] z-50 w-[min(92vw,24rem)] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.18)] backdrop-blur-xl"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
                        <p className="text-xs font-bold uppercase tracking-[0.28em] text-sky-700">Notifications</p>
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
                                onClick={() =>
                                  void openNotificationModule(
                                    notification.id,
                                    notification.module,
                                    notification.target_path,
                                    notification.is_read,
                                  )
                                }
                                className={[
                                  "w-full px-4 py-3.5 text-left transition",
                                  notification.is_read ? "hover:bg-slate-50" : "bg-sky-50/60 hover:bg-sky-50",
                                ].join(" ")}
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
                                          className="flex h-5 w-5 items-center justify-center rounded-full border border-sky-200 bg-sky-100 text-sky-700 transition hover:bg-sky-200 disabled:opacity-60"
                                        >
                                          {actionId === `read-${notification.id}` ? <LoaderCircle className="h-2.5 w-2.5 animate-spin" /> : <Check className="h-2.5 w-2.5" />}
                                        </button>
                                      )}
                                    </div>
                                    <p className="mt-2 text-sm font-semibold text-slate-900">{notification.title}</p>
                                    <p className="mt-0.5 text-xs leading-5 text-slate-500 line-clamp-2">{notification.message}</p>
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
                    setIsMobileNavigationOpen(false);
                  }}
                  className="flex h-10 items-center gap-2.5 rounded-xl border border-white/14 bg-white/10 px-2.5 text-white transition hover:bg-white/18 sm:px-3"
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
                    <p className="text-[13px] font-semibold text-white leading-none">{fullName}</p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-[0.2em] text-white/48">{user?.role.name ?? "Staff"}</p>
                  </div>
                </button>

                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div
                      variants={dropdownVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="absolute right-0 top-[calc(100%+10px)] z-50 w-52 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.18)] backdrop-blur-xl"
                    >
                      <div className="border-b border-slate-100 px-4 py-3.5">
                        <p className="text-sm font-semibold text-slate-900 truncate">{fullName}</p>
                        <p className="text-xs text-slate-400 truncate">{user?.email}</p>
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

        {/* Mobile Navigation */}
        <AnimatePresence initial={false}>
          {isMobileNavigationOpen && (
            <motion.div
              id="mobile-navigation"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="z-10 shrink-0 overflow-hidden border-b border-slate-200/70 bg-white/95 px-4 py-4 shadow-[0_12px_30px_rgba(15,23,42,0.10)] backdrop-blur-xl lg:hidden"
            >
              <div className="space-y-4">
                {/* Search on mobile */}
                <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-400">
                  <Search className="h-3.5 w-3.5 shrink-0" />
                  <input
                    type="search"
                    placeholder="Search modules..."
                    className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </label>

                {visibleGroups.map((group) => (
                  <div key={group.label}>
                    <p className="mb-1.5 px-1 text-[9.5px] font-bold uppercase tracking-[0.3em] text-slate-400">
                      {group.label}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {group.items.map(({ label, href, icon: Icon }) => (
                        <NavLink
                          key={label}
                          to={href}
                          end={href === "/"}
                          onClick={() => setIsMobileNavigationOpen(false)}
                          className={({ isActive }) =>
                            [
                              "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition",
                              isActive
                                ? "border-sky-200 bg-sky-50 text-sky-800"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                            ].join(" ")
                          }
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          {label}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Page content */}
        <main className="min-h-0 flex-1 overflow-y-auto">
          <div
            className="h-full p-4 sm:p-5 lg:p-6"
            onClick={
              isNotificationOpen || isMessagesOpen || isProfileOpen
                ? closeAll
                : undefined
            }
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
