import { useState } from "react";
import { useLocation } from "wouter";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import leatherImg from "@assets/pexels-edgar-martinez-2154660358-33425499_1778953566786.jpg";

export default function Login() {
  const [email, setEmail] = useState("admin@leatherhub.com");
  const [password, setPassword] = useState("demo123");
  const [error, setError] = useState("");
  const { setToken } = useAuth();
  const [, setLocation] = useLocation();
  const loginMutation = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    loginMutation.mutate(
      { data: { email, password } },
      {
        onSuccess: (data) => {
          setToken(data.token);
          setLocation("/");
        },
        onError: () => {
          setError("Invalid email or password. Try admin@leatherhub.com / demo123");
        },
      }
    );
  };

  return (
    <div className="min-h-screen flex">
      {/* Left: Image panel */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative overflow-hidden">
        <img
          src={leatherImg}
          alt="Premium leather"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
        <div className="absolute bottom-12 left-12">
          <p className="text-white/60 text-sm uppercase tracking-widest mb-2">The Leather Industry Platform</p>
          <h1 className="text-white text-4xl font-bold leading-tight max-w-sm">
            Built for every part of the leather supply chain
          </h1>
        </div>
      </div>

      {/* Right: Form panel */}
      <div
        className="flex-1 flex items-center justify-center px-8 py-12 relative lg:bg-card"
        style={{
          backgroundImage: `url(${leatherImg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Mobile overlay */}
        <div className="absolute inset-0 bg-black/60 lg:hidden" />

        <div className="w-full max-w-sm relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-base">LH</span>
            </div>
            <div>
              <p className="font-bold text-lg text-white lg:text-foreground leading-tight">LeatherHub</p>
              <p className="text-white/60 lg:text-muted-foreground text-xs">Industry ERP Platform</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-white lg:text-foreground mb-1.5" htmlFor="email">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-white/10 lg:bg-background text-white lg:text-foreground placeholder-white/40 lg:placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm backdrop-blur-sm"
                placeholder="you@company.com"
                required
                data-testid="input-email"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-white lg:text-foreground" htmlFor="password">
                  Password
                </label>
                <button type="button" className="text-xs text-primary hover:underline">
                  Forgot password?
                </button>
              </div>
              <input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-white/10 lg:bg-background text-white lg:text-foreground placeholder-white/40 lg:placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm backdrop-blur-sm"
                placeholder="••••••••"
                required
                data-testid="input-password"
              />
            </div>

            {error && (
              <p className="text-red-400 text-xs" data-testid="text-login-error">{error}</p>
            )}

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2.5 px-4 rounded-lg transition-colors text-sm disabled:opacity-60"
              data-testid="button-submit-login"
            >
              {loginMutation.isPending ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-white/40 lg:text-muted-foreground">
            LeatherHub ERP &copy; {new Date().getFullYear()} &middot; Leather Industry Solutions
          </p>
        </div>
      </div>
    </div>
  );
}
