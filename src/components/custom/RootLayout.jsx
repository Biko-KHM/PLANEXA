import React, { Suspense, lazy } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import AuthDialog from "./AuthDialog";
import { useAuth } from "@/context/auth-context";

const Sidebar = lazy(() => import("./Sidebar"));

function RootLayout() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      {!user && <Header />}
      <AuthDialog />
      <div className="flex flex-1 min-w-0">
        {user && (
          <Suspense fallback={null}>
            <Sidebar />
          </Suspense>
        )}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default RootLayout;
