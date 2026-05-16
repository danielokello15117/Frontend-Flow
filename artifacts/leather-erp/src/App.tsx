import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { setAuthTokenGetter } from "@workspace/api-client-react";

import Layout from "@/components/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import CRM from "@/pages/CRM";
import Customers from "@/pages/Customers";
import Orders from "@/pages/Orders";
import Invoices from "@/pages/Invoices";
import Products from "@/pages/Products";
import Inventory from "@/pages/Inventory";
import Suppliers from "@/pages/Suppliers";
import SupplyChain from "@/pages/SupplyChain";
import Learning from "@/pages/Learning";
import Meetings from "@/pages/Meetings";
import Accounting from "@/pages/Accounting";
import Automations from "@/pages/Automations";
import Tenants from "@/pages/Tenants";
import Website from "@/pages/Website";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/not-found";

setAuthTokenGetter(() => localStorage.getItem("lh_token"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  if (!token) return <Redirect to="/login" />;
  return <>{children}</>;
}

function AppRoutes() {
  const { token } = useAuth();
  const base = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");

  return (
    <WouterRouter base={base}>
      <Switch>
        <Route path="/login" component={Login} />
        <Route path="/">
          {token ? <Layout><Dashboard /></Layout> : <Redirect to="/login" />}
        </Route>
        <Route path="/crm">
          <ProtectedRoute><Layout><CRM /></Layout></ProtectedRoute>
        </Route>
        <Route path="/customers">
          <ProtectedRoute><Layout><Customers /></Layout></ProtectedRoute>
        </Route>
        <Route path="/sales">
          <ProtectedRoute><Layout><Orders /></Layout></ProtectedRoute>
        </Route>
        <Route path="/invoices">
          <ProtectedRoute><Layout><Invoices /></Layout></ProtectedRoute>
        </Route>
        <Route path="/products">
          <ProtectedRoute><Layout><Products /></Layout></ProtectedRoute>
        </Route>
        <Route path="/inventory">
          <ProtectedRoute><Layout><Inventory /></Layout></ProtectedRoute>
        </Route>
        <Route path="/suppliers">
          <ProtectedRoute><Layout><Suppliers /></Layout></ProtectedRoute>
        </Route>
        <Route path="/supply-chain">
          <ProtectedRoute><Layout><SupplyChain /></Layout></ProtectedRoute>
        </Route>
        <Route path="/learning">
          <ProtectedRoute><Layout><Learning /></Layout></ProtectedRoute>
        </Route>
        <Route path="/meetings">
          <ProtectedRoute><Layout><Meetings /></Layout></ProtectedRoute>
        </Route>
        <Route path="/accounting">
          <ProtectedRoute><Layout><Accounting /></Layout></ProtectedRoute>
        </Route>
        <Route path="/automations">
          <ProtectedRoute><Layout><Automations /></Layout></ProtectedRoute>
        </Route>
        <Route path="/tenants">
          <ProtectedRoute><Layout><Tenants /></Layout></ProtectedRoute>
        </Route>
        <Route path="/website">
          <ProtectedRoute><Layout><Website /></Layout></ProtectedRoute>
        </Route>
        <Route path="/settings">
          <ProtectedRoute><Layout><Settings /></Layout></ProtectedRoute>
        </Route>
        <Route component={NotFound} />
      </Switch>
    </WouterRouter>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <AppRoutes />
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
