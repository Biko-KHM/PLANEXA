import React, { useEffect } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import AuthExperience from "@/components/custom/AuthExperience";
import { useAuth } from "@/context/auth-context";

function LoginPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialMode =
    searchParams.get("mode") === "signup" || location.state?.mode === "signup"
      ? "signup"
      : "login";

  const redirectTo = location.state?.from || "/";

  useEffect(() => {
    if (user) {
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate, redirectTo]);

  return (
    <div className="min-h-screen w-full bg-muted/35 dark:bg-zinc-950 p-2.5 sm:p-6 lg:p-8 flex items-center justify-center">
      <div className="w-full max-w-6xl rounded-2xl sm:rounded-[28px] lg:rounded-[36px] border border-border/80 bg-background shadow-[0_28px_70px_-24px_rgba(15,23,42,0.18)] dark:shadow-[0_28px_70px_-24px_rgba(0,0,0,0.75)] overflow-hidden">
        <AuthExperience
          variant="page"
          initialMode={initialMode}
          onSuccess={() => navigate(redirectTo, { replace: true })}
        />
      </div>
    </div>
  );
}

export default LoginPage;
