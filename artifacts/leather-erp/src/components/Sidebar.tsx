import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useGetMe } from "@workspace/api-client-react";
import {
  LayoutDashboard, Users, ShoppingCart, FileText, Package, BookOpen,
  Calendar, Layers, Calculator, Zap, Building2, Globe, Settings,
  LogOut, Menu, X, ChevronDown, ChevronRight, Briefcase, Truck, MapPin
} from "lucide-react";

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  children?: { label: string; path: string }[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", path: "/", icon: <LayoutDashboard size={18} /> },
  {
    label: "CRM", path: "/crm", icon: <Users size={18} />,
    children: [
      { label: "Leads & Pipeline", path: "/crm" },
      { label: "Customers", path: "/crm/customers" },
    ]
  },
  {
    label: "Sales", path: "/sales", icon: <ShoppingCart size={18} />,
    children: [
      { label: "Orders", path: "/sales" },
      { label: "New Order", path: "/sales/orders/new" },
    ]
  },
  {
    label: "Invoices", path: "/invoices", icon: <FileText size={18} />,
    children: [
      { label: "All Invoices", path: "/invoices" },
      { label: "New Invoice", path: "/invoices/new" },
    ]
  },
  {
    label: "Inventory", path: "/inventory", icon: <Package size={18} />,
    children: [
      { label: "Stock Levels", path: "/inventory" },
      { label: "Add Stock", path: "/inventory/new" },
    ]
  },
  {
    label: "Products", path: "/products", icon: <Layers size={18} />,
    children: [
      { label: "Product Catalog", path: "/products" },
      { label: "Add Product", path: "/products/new" },
    ]
  },
  {
    label: "Suppliers", path: "/suppliers", icon: <Truck size={18} />,
    children: [
      { label: "Marketplace", path: "/suppliers" },
      { label: "Find Nearby", path: "/suppliers/nearby" },
    ]
  },
  { label: "Supply Chain", path: "/supply-chain", icon: <Briefcase size={18} /> },
  { label: "Learning", path: "/learning", icon: <BookOpen size={18} /> },
  { label: "Meetings", path: "/meetings", icon: <Calendar size={18} /> },
  { label: "Accounting", path: "/accounting", icon: <Calculator size={18} /> },
  { label: "Automations", path: "/automations", icon: <Zap size={18} /> },
  { label: "Tenants", path: "/tenants", icon: <Building2 size={18} /> },
  { label: "Website", path: "/website", icon: <Globe size={18} /> },
  { label: "Settings", path: "/settings", icon: <Settings size={18} /> },
];

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const [location] = useLocation();
  const { logout } = useAuth();
  const { data: me } = useGetMe();
  const [expandedItems, setExpandedItems] = useState<string[]>(["/crm", "/sales"]);

  const toggleExpand = (path: string) => {
    setExpandedItems(prev =>
      prev.includes(path) ? prev.filter(p => p !== path) : [...prev, path]
    );
  };

  const isActive = (path: string) => {
    if (path === "/") return location === "/";
    return location.startsWith(path);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-sidebar-primary flex items-center justify-center">
            <span className="text-sidebar-primary-foreground font-bold text-sm">LH</span>
          </div>
          <div>
            <p className="text-sidebar-foreground font-semibold text-sm leading-tight">LeatherHub</p>
            <p className="text-sidebar-foreground/50 text-xs">Industry Platform</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="md:hidden text-sidebar-foreground/60 hover:text-sidebar-foreground p-1"
          data-testid="button-close-sidebar"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {navItems.map(item => (
          <div key={item.path}>
            {item.children ? (
              <div>
                <button
                  onClick={() => toggleExpand(item.path)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-md text-sm transition-colors mb-0.5
                    ${isActive(item.path)
                      ? "bg-sidebar-accent text-sidebar-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s/g, '-')}`}
                >
                  <span className="flex items-center gap-3">
                    <span className={isActive(item.path) ? "text-sidebar-primary" : ""}>{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  {expandedItems.includes(item.path) ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
                {expandedItems.includes(item.path) && (
                  <div className="ml-8 mb-1">
                    {item.children.map(child => (
                      <Link key={child.path} href={child.path}>
                        <a
                          onClick={onClose}
                          className={`block px-3 py-1.5 rounded-md text-xs transition-colors mb-0.5
                            ${location === child.path
                              ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                              : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                            }`}
                          data-testid={`nav-child-${child.label.toLowerCase().replace(/\s/g, '-')}`}
                        >
                          {child.label}
                        </a>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link href={item.path}>
                <a
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors mb-0.5
                    ${isActive(item.path) && (item.path === "/" ? location === "/" : true)
                      ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s/g, '-')}`}
                >
                  <span className={isActive(item.path) && item.path !== "/" ? "text-sidebar-primary" : ""}>{item.icon}</span>
                  <span>{item.label}</span>
                </a>
              </Link>
            )}
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-8 h-8 rounded-full bg-sidebar-primary/30 flex items-center justify-center text-sidebar-primary font-semibold text-sm flex-shrink-0">
            {me?.name?.charAt(0) ?? "A"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sidebar-foreground text-xs font-medium truncate">{me?.name ?? "Admin"}</p>
            <p className="text-sidebar-foreground/50 text-xs truncate">{me?.role ?? "admin"}</p>
          </div>
          <button
            onClick={logout}
            className="text-sidebar-foreground/50 hover:text-sidebar-foreground p-1 transition-colors"
            title="Logout"
            data-testid="button-logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-sidebar border-r border-sidebar-border h-screen sticky top-0 flex-shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-sidebar border-r border-sidebar-border flex flex-col md:hidden transition-transform duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}

export function MobileHeader({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <header className="md:hidden flex items-center justify-between px-4 py-3 bg-sidebar border-b border-sidebar-border sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-md bg-sidebar-primary flex items-center justify-center">
          <span className="text-sidebar-primary-foreground font-bold text-xs">LH</span>
        </div>
        <span className="text-sidebar-foreground font-semibold text-sm">LeatherHub</span>
      </div>
      <button
        onClick={onMenuClick}
        className="text-sidebar-foreground p-2 rounded-md hover:bg-sidebar-accent transition-colors"
        data-testid="button-mobile-menu"
      >
        <Menu size={20} />
      </button>
    </header>
  );
}
