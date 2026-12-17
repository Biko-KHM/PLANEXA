import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import RootLayout from "./components/custom/RootLayout.jsx";
import { Toaster } from "./components/ui/sonner.jsx";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider } from "./context/AuthContext.jsx";

const CreateTrip = lazy(() => import("./create-trip/index.jsx"));
const Viewtrip = lazy(() => import("./view-trip/[tripId]/index.jsx"));
const MyTrips = lazy(() => import("./my-trips/index.jsx"));
const Dashboard = lazy(() => import("./dashboard/index.jsx"));
const LoginPage = lazy(() => import("./login/index.jsx"));
const Explore = lazy(() => import("./explore/index.jsx"));

const routeFallback = (
  <div className="min-h-[65vh] w-full flex items-center justify-center">
    <div className="h-9 w-9 rounded-full border-2 border-[#1B9EB2]/25 border-t-[#1B9EB2] animate-spin" />
  </div>
);

const withRouteSuspense = (element) => (
  <Suspense fallback={routeFallback}>{element}</Suspense>
);

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: "/",
        element: <App />,
      },
      {
        path: "/dashboard",
        element: withRouteSuspense(<Dashboard />),
      },
      {
        path: "/create-trip",
        element: withRouteSuspense(<CreateTrip />),
      },
      {
        path: "/view-trip/:tripId",
        element: withRouteSuspense(<Viewtrip />),
      },
      {
        path: "/my-trips",
        element: withRouteSuspense(<MyTrips />),
      },
      {
        path: "/login",
        element: withRouteSuspense(<LoginPage />),
      },
      {
        path: "/explore",
        element: withRouteSuspense(<Explore />),
      },
    ],
  },
]);

// Use a placeholder when no real OAuth client ID is configured (dev mode)
const googleClientId =
  import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID &&
    import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID !== "''"
    ? import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID
    : "placeholder-client-id.apps.googleusercontent.com";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthProvider>
        <Toaster />
        <RouterProvider router={router} />
      </AuthProvider>
    </GoogleOAuthProvider>
  </React.StrictMode>
);
