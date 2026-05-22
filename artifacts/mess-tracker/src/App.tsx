import { useEffect, useRef } from "react";
import {
  Switch, Route, Router as WouterRouter,
  Redirect, useLocation,
} from "wouter";
import {
  QueryClient, QueryClientProvider, useQueryClient,
} from "@tanstack/react-query";
import {
  ClerkProvider, SignIn, SignUp, Show,
  useClerk, useUser, useAuth,
} from "@clerk/react";
import { initAuthFetch } from "@/lib/api-fetch";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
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

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const clerkPubKey =
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ||
  publishableKeyFromHost(
    window.location.hostname,
    import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
  );
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL || undefined;

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

// ─── Clerk appearance: email + password only, no social ──────────────────────
const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
    // Hide social OAuth providers — email+password only
    socialButtonsVariant: "iconButton" as const,
  },
  variables: {
    colorPrimary: "#16a34a",
    colorForeground: "#0f172a",
    colorMutedForeground: "#64748b",
    colorDanger: "#ef4444",
    colorBackground: "#ffffff",
    colorInput: "#f1f5f9",
    colorInputForeground: "#0f172a",
    colorNeutral: "#e2e8f0",
    fontFamily: "Inter, -apple-system, sans-serif",
    borderRadius: "0.875rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-3xl w-[440px] max-w-full overflow-hidden shadow-lg border border-slate-100",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-slate-900 font-semibold",
    headerSubtitle: "text-slate-500",
    socialButtonsBlockButtonText: "text-slate-700 font-medium",
    socialButtonsBlockButton: "border border-slate-200 hover:bg-slate-50 rounded-xl",
    formFieldLabel: "text-slate-700 font-medium",
    footerActionLink: "text-green-600 hover:text-green-700 font-medium",
    footerActionText: "text-slate-500",
    dividerText: "text-slate-400",
    identityPreviewEditButton: "text-green-600",
    formFieldSuccessText: "text-green-600",
    alertText: "text-slate-700",
    logoBox: "flex justify-center py-2",
    logoImage: "h-10 w-10",
    formButtonPrimary: "bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium",
    formFieldInput: "border border-slate-200 rounded-xl bg-slate-50 text-slate-900",
    footerAction: "bg-slate-50 border-t border-slate-100",
    dividerLine: "bg-slate-200",
    alert: "border border-red-100 bg-red-50 rounded-xl",
    otpCodeFieldInput: "border border-slate-200 rounded-xl",
    main: "p-6",
  },
};

// ─── Sign in page with role-based redirect after login ────────────────────────
function SignInPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-50 via-background to-background px-4 gap-6">
      <div className="text-center mb-2">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-3">
          <span className="text-2xl">🍽️</span>
        </div>
        <h1 className="text-2xl font-black text-foreground">Mess Manager</h1>
        <p className="text-muted-foreground text-sm mt-1">तुमच्या खात्यात लॉग इन करा</p>
      </div>
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={`${basePath}/sign-up`}
        appearance={clerkAppearance}
        fallbackRedirectUrl="/sign-in/callback"
      />
    </div>
  );
}

// ─── Sign up page ─────────────────────────────────────────────────────────────
function SignUpPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-50 via-background to-background px-4 gap-6">
      <div className="text-center mb-2">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-3">
          <span className="text-2xl">🍽️</span>
        </div>
        <h1 className="text-2xl font-black text-foreground">Mess Manager</h1>
        <p className="text-muted-foreground text-sm mt-1">नवीन खाते तयार करा</p>
      </div>
      <SignUp
        routing="path"
        path={`${basePath}/sign-up`}
        signInUrl={`${basePath}/sign-in`}
        appearance={clerkAppearance}
        fallbackRedirectUrl="/sign-in/callback"
      />
    </div>
  );
}

// ─── Role-based redirect after successful login ───────────────────────────────
function SignInCallback() {
  const { isSignedIn, isLoaded } = useUser();
  const { role, isLoading, isError } = useUserRole();
  const [, setLocation] = useLocation();

  // Redirect as soon as we have a role
  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    if (!isLoading && (role || isError)) {
      // If API failed, fall back to /dashboard (regular user)
      setLocation(role === "admin" ? "/admin" : "/dashboard", { replace: true });
    }
  }, [isLoaded, isSignedIn, isLoading, role, isError, setLocation]);

  // Hard timeout — never stay stuck longer than 10 seconds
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
        {isError && (
          <p className="text-xs text-muted-foreground/60">Dashboard वर जात आहे…</p>
        )}
      </div>
    </div>
  );
}

// ─── Home redirect (role-aware) ───────────────────────────────────────────────
function HomeRedirect() {
  const { role, isLoading } = useUserRole();

  return (
    <>
      <Show when="signed-out"><LandingPage /></Show>
      <Show when="signed-in">
        {isLoading ? null : role === "admin" ? (
          <Redirect to="/admin" />
        ) : (
          <Redirect to="/dashboard" />
        )}
      </Show>
    </>
  );
}

// ─── Protected route (signed-in only) ────────────────────────────────────────
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <>
      <Show when="signed-in"><Component /></Show>
      <Show when="signed-out"><Redirect to="/sign-in" /></Show>
    </>
  );
}

// ─── Admin-only route (backend-validated, shows Access Denied for non-admins) ─
function AdminRoute() {
  return (
    <>
      <Show when="signed-in"><AdminPage /></Show>
      <Show when="signed-out"><Redirect to="/sign-in" /></Show>
    </>
  );
}

// ─── Cache invalidation on sign-out ──────────────────────────────────────────
function ClerkCacheInvalidator() {
  const { addListener } = useClerk();
  const { getToken } = useAuth();
  const qc = useQueryClient();
  const prevIdRef = useRef<string | null | undefined>(undefined);
  const authInitRef = useRef(false);

  // Set the token getter SYNCHRONOUSLY on first render so React Query requests
  // that fire immediately after mount already carry the bearer token.
  // (useEffect alone is too late — queries start before effects run.)
  if (!authInitRef.current) {
    authInitRef.current = true;
    initAuthFetch(() => getToken());
  }

  // Also re-wire whenever Clerk's getToken reference changes (sign-in/out).
  useEffect(() => {
    initAuthFetch(() => getToken());
  }, [getToken]);

  useEffect(() => {
    const unsub = addListener(({ user }) => {
      const id = user?.id ?? null;
      if (prevIdRef.current !== undefined && prevIdRef.current !== id) qc.clear();
      prevIdRef.current = id;
    });
    return unsub;
  }, [addListener, qc]);
  return null;
}

function NotificationController() {
  const { user } = useUser();
  useNotifications(user?.id);
  return null;
}

// ─── Routes ───────────────────────────────────────────────────────────────────
function AppRoutes() {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "लॉग इन करा",
            subtitle: "तुमच्या Mess Manager खात्यात प्रवेश करा",
          },
        },
        signUp: {
          start: {
            title: "खाते तयार करा",
            subtitle: "आजपासून जेवण ट्रॅक करायला सुरुवात करा",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkCacheInvalidator />
        <NotificationController />
        <Switch>
          <Route path="/"                component={HomeRedirect} />
          <Route path="/sign-in/callback"        component={SignInCallback} />
          <Route path="/sign-in/*?"              component={SignInPage} />
          <Route path="/sign-up/*?"              component={SignUpPage} />
          <Route path="/admin-login/callback"    component={AdminLoginCallback} />
          <Route path="/admin-login/*?"          component={AdminLoginPage} />
          <Route path="/dashboard"       component={() => <ProtectedRoute component={DashboardPage} />} />
          <Route path="/analytics"       component={() => <ProtectedRoute component={AnalyticsPage} />} />
          <Route path="/range"           component={() => <ProtectedRoute component={RangeTrackerPage} />} />
          <Route path="/history"         component={() => <ProtectedRoute component={HistoryPage} />} />
          <Route path="/settings"        component={() => <ProtectedRoute component={SettingsPage} />} />
          <Route path="/admin"           component={AdminRoute} />
          <Route component={NotFound} />
        </Switch>
        <Chatbot />
        <Toaster />
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="mess-tracker-theme">
      <WouterRouter base={basePath}>
        <AppRoutes />
      </WouterRouter>
    </ThemeProvider>
  );
}

export default App;
