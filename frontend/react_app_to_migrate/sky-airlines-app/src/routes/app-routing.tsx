import { JSX, lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import FlightLoader from "@/features/flights/components/loader/FlightLoader";

const Layout = lazy(() => import("@/components/layouts/layout"));
const NotFound = lazy(() => import("@/components/layouts/not-found"));

const FlightSearchForm = lazy(
  () => import("@/features/flights/components/FlightSearchForm")
);

const Login = lazy(() => import("@/features/auth/pages/login"));
const Register = lazy(() => import("@/features/auth/pages/register"));
const Home = lazy(() => import("@/pages/home"));
const FlightsResultsPage = lazy(
  () => import("@/features/flights/pages/FlightResultsPage")
);
const FlightDetailsPage = lazy(
  () => import("@/features/flights/pages/FlightDetailsPage")
);
const ProfilePage = lazy(() => import("@/features/auth/pages/profile"));
const BookingPage = lazy(() => import("@/features/bookings/pages/Booking"));
const UserBookingsPage = lazy(
  () => import("@/features/bookings/pages/BookingsPage")
);
const BookingPassengersPage = lazy(
  () => import("@/features/bookings/pages/Booking")
);
const PaymentPage = lazy(() => import("@/features/bookings/pages/Payment"));
const ConfirmationPage = lazy(
  () => import("@/features/bookings/pages/Confirmation")
);

// --- Global Suspense wrapper ---
const withSuspense = (element: JSX.Element) => (
  <Suspense fallback={<FlightLoader />}>{element}</Suspense>
);

// Router
export const router = createBrowserRouter([
  // --- Auth & user routes ---
  {
    element: withSuspense(<Layout />),
    children: [
      { path: "/auth/login", element: withSuspense(<Login />) },
      { path: "/auth/signup", element: withSuspense(<Register />) },
      { path: "/user/bookings", element: withSuspense(<UserBookingsPage />) },
    ],
  },

  // --- Main app routes ---
  {
    element: withSuspense(<Layout />),
    children: [
      { path: "/", element: withSuspense(<Home />) },
      { path: "/profile", element: withSuspense(<ProfilePage />) },
      {
        path: "/flights-offers-search",
        element: withSuspense(<FlightSearchForm />),
      },
      { path: "/flights", element: withSuspense(<BookingPassengersPage />) },

      {
        path: "/flights-offers-search/params",
        element: withSuspense(<FlightsResultsPage />),
      },

      // Flight details
      {
        path: "/flights/details/:id",
        element: withSuspense(<FlightDetailsPage />),
      },
      {
        path: "/flight/:id",
        element: <Navigate to="/flights/details/:id" replace />,
      },

      // Booking workflow
      { path: "/bookings", element: withSuspense(<BookingPage />) },
      {
        path: "/booking/passengers",
        element: withSuspense(<BookingPassengersPage />),
      },
      { path: "/booking/payment", element: withSuspense(<PaymentPage />) },
      {
        path: "/booking/confirmation",
        element: withSuspense(<ConfirmationPage />),
      },
    ],
  },

  // --- 404 ---
  {
    path: "*",
    element: withSuspense(<NotFound shouldRedirect />),
  },
]);
