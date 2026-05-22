import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { SignIn, useUser } from "@clerk/react";
import { ShieldCheck, ArrowLeft, Lock } from "lucide-react";
import { useUserRole } from "@/hooks/use-user-role";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const adminAppearance = {
  cssLayerName: "clerk",
  variables: {
    colorPrimary: "#f97316",
    colorForeground: "#f1f5f9",
    colorMutedForeground: "#94a3b8",
    colorDanger: "#f87171",
    colorBackground: "#1e293b",
    colorInput: "#0f172a",
    colorInputForeground: "#f1f5f9",
    colorNeutral: "#475569",
    fontFamily: "Inter, -apple-system, sans-serif",
    borderRadius: "0.875rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "!bg-slate-900 rounded-3xl w-[420px] max-w-full overflow-hidden shadow-2xl border border-slate-700/60",
    card: "!shadow-none !border-0 !bg-slate-900 !rounded-none",
    header: "!bg-slate-900",
    footer: "!shadow-none !border-0 !bg-slate-800/60 border-t !border-slate-700",
    main: "!bg-slate-900 p-6",
    headerTitle: "!text-slate-100 font-semibold",
    headerSubtitle: "!text-slate-400",
    formFieldLabel: "!text-slate-300 font-medium",
    formFieldInput: "!border-slate-600 !rounded-xl !bg-slate-800 !text-slate-100 focus:!border-orange-500",
    formButtonPrimary: "!bg-orange-500 hover:!bg-orange-600 !text-white !rounded-xl font-semibold",
    footerActionLink: "!text-orange-400 hover:!text-orange-300 font-medium",
    footerActionText: "!text-slate-500",
    dividerText: "!text-slate-500",
    dividerLine: "!bg-slate-700",
    identityPreviewEditButton: "!text-orange-400",
    formFieldSuccessText: "!text-green-400",
    alertText: "!text-slate-200",
    logoBox: "flex justify-center py-2",
    logoImage: "h-10 w-10",
    socialButtonsBlockButton: "!border-slate-700 hover:!bg-slate-800 !rounded-xl",
    socialButtonsBlockButtonText: "!text-slate-300 font-medium",
    footerAction: "!bg-slate-800 !border-t !border-slate-700",
    alert: "!border-red-800/60 !bg-red-950/50 !rounded-xl",
    otpCodeFieldInput: "!border-slate-600 !rounded-xl !bg-slate-800 !text-slate-100",
    internal: "!bg-slate-900",
    navbar: "!bg-slate-900",
  },
};

export default function AdminLoginPage() {
  const { isSignedIn, isLoaded } = useUser();
  const { role, isLoading } = useUserRole();
  const [, setLocation] = useLocation();

  // If already signed in and admin → go to admin dashboard
  useEffect(() => {
    if (!isLoaded || !isSignedIn || isLoading || !role) return;
    if (role === "admin") {
      setLocation("/admin", { replace: true });
    }
  }, [isLoaded, isSignedIn, isLoading, role, setLocation]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 relative overflow-hidden">

      {/* Background grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(248,250,252,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(248,250,252,0.5) 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Orange glow top-right */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-orange-500/10 blur-3xl pointer-events-none" />
      {/* Subtle glow bottom-left */}
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-slate-700/30 blur-3xl pointer-events-none" />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4">
        <Link to="/sign-in">
          <button className="flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm transition-colors">
            <ArrowLeft className="h-4 w-4" />
            User Login
          </button>
        </Link>

        {/* Security badge */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 border border-slate-800 rounded-lg px-2.5 py-1">
          <Lock className="h-3 w-3" />
          Secure Admin Portal
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 gap-8 pb-12">

        {/* Admin branding */}
        <div className="text-center space-y-3">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center shadow-lg shadow-orange-500/10">
            <ShieldCheck className="h-8 w-8 text-orange-400" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-100 tracking-tight">Admin Portal</h1>
            <p className="text-slate-400 text-sm mt-1">Authorized personnel only</p>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse" />
            <span className="text-slate-500">Restricted access — Admin credentials required</span>
          </div>
        </div>

        {/* Clerk sign-in */}
        <SignIn
          routing="path"
          path={`${basePath}/admin-login`}
          appearance={adminAppearance}
          fallbackRedirectUrl="/admin-login/callback"
          signUpUrl={undefined}
        />

        {/* Footer note */}
        <p className="text-xs text-slate-600 text-center max-w-xs">
          Only users with admin email access can log in here. Regular users should use the{" "}
          <Link to="/sign-in">
            <span className="text-slate-400 hover:text-slate-200 underline cursor-pointer">standard login</span>
          </Link>.
        </p>
      </div>
    </div>
  );
}
