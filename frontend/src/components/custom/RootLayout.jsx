import React, { Suspense, lazy } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import AuthDialog from "./AuthDialog";
import { useAuth } from "@/context/auth-context";

const Sidebar = lazy(() => import("./Sidebar"));

function RootLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const isLoginRoute = location.pathname === "/login";
  const isWorkspaceShell = Boolean(user) && !isLoginRoute;

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isWorkspaceShell ? "bg-[#0E3F4E]" : "bg-background"
      }`}
    >
      {!user && !isLoginRoute && <Header />}
      <AuthDialog />
      <div className="flex flex-col md:flex-row flex-1 min-w-0">
        {user && !isLoginRoute && (
          <Suspense fallback={null}>
            <Sidebar />
          </Suspense>
        )}
        <main
          className={`flex-1 min-w-0 ${
            isWorkspaceShell
              ? "bg-[#F3F8F9] dark:bg-zinc-950 rounded-t-[24px] md:rounded-t-none md:rounded-l-[28px] overflow-x-clip shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.25)] md:shadow-[-10px_0_30px_-14px_rgba(0,0,0,0.28)]"
              : ""
          }`}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default RootLayout;
