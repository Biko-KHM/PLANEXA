import React, { Suspense, lazy } from "react";
import "./App.css";
import Hero from "./components/custom/Hero";
import { useAuth } from "./context/auth-context";

const Dashboard = lazy(() => import("./dashboard/index.jsx"));

function App() {
  const { user } = useAuth();

  if (user) {
    return (
      <Suspense
        fallback={
          <div className="min-h-[65vh] w-full flex items-center justify-center">
            <div className="h-9 w-9 rounded-full border-2 border-[#1B9EB2]/25 border-t-[#1B9EB2] animate-spin" />
          </div>
        }
      >
        <Dashboard />
      </Suspense>
    );
  }

  return <Hero />;
}

export default App;
