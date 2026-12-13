import Header from "@/components/layouts/partials/Header";
import { Outlet } from "react-router";
import { useAuthContext } from "@/features/auth/contexts/authContext";
import FlightLoader from "@/features/flights/components/loader/FlightLoader";
import { Footer } from "./partials/Footer";

const Layout = () => {
  const { isLoadingProfile } = useAuthContext();

  return (
    <div className="min-h-screen w-full  flex flex-col bg-white">
      <Header />
      {isLoadingProfile && <FlightLoader />}
      <main className="flex-1  md:p-1 w-full">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
