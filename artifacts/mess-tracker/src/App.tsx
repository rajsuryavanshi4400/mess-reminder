import { useEffect, useRef, useState } from "react";
import {
  Switch, Route, Router as WouterRouter,
  Redirect, useLocation,
} from "wouter";
import {
  QueryClient, QueryClientProvider, useQueryClient,
} from "@tanstack/react-query";
import { supabase } from "@/lib/supabase-client";
import { AuthProvider, useAuth } from "@/contexts/auth-context";
import { ThemeProvider } from "@/components/theme-provider";
import Chatbot from "@/components/chatbot";
import { Toaster } from "@/components/ui/toaster";
import { useNotifications } from "@/hooks/use-notifications";
import { useUserRole } from "@/hooks/use-user-role";
import LandingPage from "@/pages/landing";
import DashboardPage from "@/pages/dashboard";
import HistoryPage from "@/pages/history";
import SettingsPage from "@/pages/settings";
import AnalyticsPage from "@/pages/analytics";
import RangeTrackerPage from "@/pages/range-tracker";
import AdminPage from "@/pages/admin";
import AdminLoginPage from "@/pages/admin-login";
import AdminLoginCallback from "@/pages/admin-login-callback";
import NotFound from "@/pages/not-found";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

// ─── Sign In Page ─────────────────────────────────────────────────────────────
function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setLocation("/sign-in/callback");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-50 via-background to-background px-4 gap-6">
      <div className="text-center mb-2">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-3">
          <span className="text-2xl">🍽️</span>
        </div>
        <h1 className="text-2xl font-black text-foreground">Mess Manager</h1>
        <p className="text-muted-foreground text-sm mt-1">तुमच्या खात्यात लॉग इन करा</p>
      </div>

      <div className="bg-white rounded-3xl w-[440px] max-w-full overflow-hidden shadow-lg border border-slate-100 p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-xl px-3 py-2">{error}</p>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "लॉग इन होत आहे…" : "लॉग इन करा"}
          </Button>
        </form>
        <p className="text-center text-sm text-muted-foreground mt-4">
          खाते नाही?{" "}
          <a href={`${basePath}/sign-up`} className="text-green-600 hover:text-green-700 font-medium">
            नोंदणी करा
          </a>
        </p>
      </div>
    </div>
  );
}

// ─── Sign Up Page ─────────────────────────────────────────────────────────────
function SignUpPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setDone(true);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-50 via-background to-background px-4 gap-6">
        <div className="bg-white rounded-3xl w-[440px] max-w-full shadow-lg border border-slate-100 p-8 text-center space-y-3">
          <div className="text-4xl">✉️</div>
          <h2 className="text-lg font-bold">Confirm your email</h2>
          <p className="text-muted-foreground text-sm">
            We sent a confirmation link to <strong>{email}</strong>. Please check your inbox and click the link to activate your account.
          </p>
          <a href={`${basePath}/sign-in`} className="text-green-600 hover:text-green-700 font-medium text-sm">
            Back to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-50 via-background to-background px-4 gap-6">
      <div className="text-center mb-2">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-3">
          <span className="text-2xl">🍽️</span>
        </div>
        <h1 className="text-2xl font-black text-foreground">Mess Manager</h1>
        <p className="text-muted-foreground text-sm mt-1">नवीन खाते तयार करा</p>
      </div>

      <div className="bg-white rounded-3xl w-[440px] max-w-full overflow-hidden shadow-lg border border-slate-100 p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 6 characters"
              required
              minLength={6}
            />
          </div>
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-xl px-3 py-2">{error}</p>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "खाते तयार होत आहे…" : "खाते तयार करा"}
          </Button>
        </form>
        <p className="text-center text-sm text-muted-foreground mt-4">
          आधीच खाते आहे?{" "}
          <a href={`${basePath}/sign-in`} className="text-green-600 hover:text-green-700 font-medium">
            लॉग इन करा
          </a>
        </p>
      </div>
    </div>
  );
}

// ─── Role-based redirect after successful login ───────────────────────────────
function SignInCallback() {
  const { isSignedIn, isLoaded } = useAuth();
  const { role, isLoading, isError } = useUserRole();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    if (!isLoading && (role || isError)) {
      setLocation(role === "admin" ? "/admin" : "/dashboard", { replace: true });
    }
  }, [isLoaded, isSignedIn, isLoading, role, isError, setLocation]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLocation("/dashboard", { replace: true });
    }, 10_000);
    return () => clearTimeout(timer);
  }, [setLocation]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center animate-pulse">
          <span className="text-xl">🍽️</span>
        </div>
        <p className="text-sm text-muted-foreground">लॉग इन होत आहे…</p>
      </div>
    </div>
  );
}

// ─── Home redirect (role-aware) ───────────────────────────────────────────────
function HomeRedirect() {
  const { isSignedIn, isLoaded } = useAuth();
  const { role, isLoading } = useUserRole();

  if (!isLoaded) return null;

  if (!isSignedIn) return <LandingPage />;

  if (isLoading) return null;

  return <Redirect to={role === "admin" ? "/admin" : "/dashboard"} />;
}

// ─── Protected route ──────────────────────────────────────────────────────────
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isSignedIn, isLoaded } = useAuth();
  if (!isLoaded) return null;
  return isSignedIn ? <Component /> : <Redirect to="/sign-in" />;
}

// ─── Admin-only route ─────────────────────────────────────────────────────────
function AdminRoute() {
  const { isSignedIn, isLoaded } = useAuth();
  if (!isLoaded) return null;
  return isSignedIn ? <AdminPage /> : <Redirect to="/sign-in" />;
}

// ─── Cache invalidation on sign-out ──────────────────────────────────────────
function AuthCacheInvalidator() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const prevIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const id = user?.id ?? null;
    if (prevIdRef.current !== undefined && prevIdRef.current !== id) {
      qc.clear();
    }
    prevIdRef.current = id;
  }, [user?.id, qc]);

  return null;
}

function NotificationController() {
  const { user } = useAuth();
  useNotifications(user?.id);
  return null;
}

// ─── Routes ───────────────────────────────────────────────────────────────────
function AppRoutes() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthCacheInvalidator />
      <NotificationController />
      <Switch>
        <Route path="/"                     component={HomeRedirect} />
        <Route path="/sign-in/callback"     component={SignInCallback} />
        <Route path="/sign-in/*?"           component={SignInPage} />
        <Route path="/sign-up/*?"           component={SignUpPage} />
        <Route path="/admin-login/callback" component={AdminLoginCallback} />
        <Route path="/admin-login/*?"       component={AdminLoginPage} />
        <Route path="/dashboard"            component={() => <ProtectedRoute component={DashboardPage} />} />
        <Route path="/analytics"            component={() => <ProtectedRoute component={AnalyticsPage} />} />
        <Route path="/range"                component={() => <ProtectedRoute component={RangeTrackerPage} />} />
        <Route path="/history"              component={() => <ProtectedRoute component={HistoryPage} />} />
        <Route path="/settings"             component={() => <ProtectedRoute component={SettingsPage} />} />
        <Route path="/admin"                component={AdminRoute} />
        <Route component={NotFound} />
      </Switch>
      <Chatbot />
      <Toaster />
    </QueryClientProvider>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="mess-tracker-theme">
      <AuthProvider>
        <WouterRouter base={basePath}>
          <AppRoutes />
        </WouterRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
