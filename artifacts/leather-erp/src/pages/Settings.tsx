import { useState } from "react";
import { useGetMe } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Settings2, User, Bell, Shield, Globe, Palette } from "lucide-react";

const SECTIONS = ["Profile", "Notifications", "Security", "Appearance", "Localization", "API"];

export default function Settings() {
  const { data: me } = useGetMe();
  const { logout } = useAuth();
  const [active, setActive] = useState("Profile");
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your account and platform preferences</p>
      </div>

      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Sidebar nav */}
        <div className="lg:w-48 flex-shrink-0">
          <nav className="bg-card border border-card-border rounded-xl overflow-hidden">
            {SECTIONS.map(s => {
              const icons: Record<string, React.ReactNode> = {
                Profile: <User size={15} />,
                Notifications: <Bell size={15} />,
                Security: <Shield size={15} />,
                Appearance: <Palette size={15} />,
                Localization: <Globe size={15} />,
                API: <Settings2 size={15} />,
              };
              return (
                <button
                  key={s}
                  onClick={() => setActive(s)}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left transition-colors border-b border-border last:border-0 ${active === s ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-muted"}`}
                  data-testid={`settings-nav-${s.toLowerCase()}`}
                >
                  {icons[s]}{s}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">
          {active === "Profile" && (
            <div className="bg-card border border-card-border rounded-xl p-6 space-y-6">
              <h2 className="font-semibold text-foreground">Profile Information</h2>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold">
                  {me?.name?.charAt(0) ?? "A"}
                </div>
                <div>
                  <p className="font-semibold text-foreground">{me?.name ?? "Admin User"}</p>
                  <p className="text-muted-foreground text-sm">{me?.email ?? "admin@leatherhub.com"}</p>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full mt-1 inline-block">{me?.role ?? "admin"}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Full Name</label>
                  <input type="text" defaultValue={me?.name ?? ""} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Email</label>
                  <input type="email" defaultValue={me?.email ?? ""} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Phone</label>
                  <input type="tel" placeholder="+254 700 000 000" className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Job Title</label>
                  <input type="text" placeholder="e.g. Operations Manager" className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <button className="px-5 py-2 bg-primary text-primary-foreground text-sm rounded-lg hover:bg-primary/90 transition-colors" data-testid="button-save-profile">Save Changes</button>
                <button onClick={logout} className="text-sm text-red-600 hover:underline" data-testid="button-logout-settings">Sign out</button>
              </div>
            </div>
          )}

          {active === "Notifications" && (
            <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
              <h2 className="font-semibold text-foreground">Notification Preferences</h2>
              {[
                { label: "Low stock alerts", desc: "Notify when inventory falls below threshold" },
                { label: "New order notifications", desc: "Email when new order is placed" },
                { label: "Invoice payment received", desc: "Notify when invoice is paid" },
                { label: "Lead stage changes", desc: "Alert when lead moves in pipeline" },
                { label: "Meeting reminders", desc: "30 minutes before scheduled meetings" },
                { label: "Daily sales summary", desc: "End-of-day sales report via email" },
              ].map(n => (
                <div key={n.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-foreground text-sm font-medium">{n.label}</p>
                    <p className="text-muted-foreground text-xs">{n.desc}</p>
                  </div>
                  <div className="w-9 h-5 rounded-full bg-primary relative cursor-pointer">
                    <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-white rounded-full shadow" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {active === "Security" && (
            <div className="bg-card border border-card-border rounded-xl p-6 space-y-6">
              <h2 className="font-semibold text-foreground">Security Settings</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Current Password</label>
                  <input type="password" className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="••••••••" />
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">New Password</label>
                  <input type="password" className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="••••••••" />
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Confirm New Password</label>
                  <input type="password" className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="••••••••" />
                </div>
                <button className="px-5 py-2 bg-primary text-primary-foreground text-sm rounded-lg hover:bg-primary/90 transition-colors">Update Password</button>
              </div>
              <div className="border-t border-border pt-4">
                <h3 className="font-medium text-foreground text-sm mb-3">Two-Factor Authentication</h3>
                <p className="text-muted-foreground text-xs mb-3">Add an extra layer of security to your account</p>
                <button className="px-4 py-2 border border-border text-foreground text-sm rounded-lg hover:bg-muted transition-colors">Enable 2FA</button>
              </div>
            </div>
          )}

          {active === "Appearance" && (
            <div className="bg-card border border-card-border rounded-xl p-6 space-y-6">
              <h2 className="font-semibold text-foreground">Appearance</h2>
              <div>
                <p className="text-sm font-medium text-foreground mb-3">Theme</p>
                <div className="flex gap-3">
                  {["Light", "Dark", "System"].map(t => (
                    <button key={t} className={`px-4 py-2 text-sm rounded-lg border transition-colors ${t === "Light" ? "border-primary bg-primary/10 text-primary" : "border-border text-foreground hover:bg-muted"}`} data-testid={`button-theme-${t.toLowerCase()}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground mb-3">Leather Palette</p>
                <div className="flex gap-3">
                  {[
                    { name: "Cognac", color: "bg-amber-700" },
                    { name: "Saddle", color: "bg-yellow-800" },
                    { name: "Burgundy", color: "bg-red-900" },
                    { name: "Black", color: "bg-gray-900" },
                  ].map(c => (
                    <button key={c.name} className="flex flex-col items-center gap-1.5" data-testid={`palette-${c.name.toLowerCase()}`}>
                      <div className={`w-10 h-10 rounded-full ${c.color} shadow-sm border-2 border-white`} />
                      <span className="text-xs text-muted-foreground">{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {(active === "Localization" || active === "API") && (
            <div className="bg-card border border-card-border rounded-xl p-6">
              <h2 className="font-semibold text-foreground mb-4">{active}</h2>
              <p className="text-muted-foreground text-sm">This section is coming soon. Configuration options will be available here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
