import { QueryClientProvider } from "@/providers/queryClientProvider";
import { Toaster } from "@/components/ui/sonner";
import AuthProvider from "@/features/auth/providers/authProvider";
import { RouterProvider } from "react-router-dom";
import { router } from "@/routes/app-routing";
import { NuqsAdapter } from "nuqs/adapters/react";
import LayoutProvider from "@/providers/layoutProvider";
import { BookingProvider } from "@/features/bookings/providers/BookingProvider";
import { Suspense } from "react";
import { Skeleton } from "./components/ui/skeleton";

const App = () => {
  return (
    <QueryClientProvider>
      <NuqsAdapter>
        <AuthProvider>
          <BookingProvider>
            <LayoutProvider>
              <Suspense fallback={<Skeleton />}>
                <RouterProvider router={router} />
              </Suspense>
              <Toaster />
            </LayoutProvider>
          </BookingProvider>
        </AuthProvider>
      </NuqsAdapter>
    </QueryClientProvider>
  );
};

export default App;
