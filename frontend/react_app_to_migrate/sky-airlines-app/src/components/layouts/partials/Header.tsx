import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, User, LogOut, Calendar } from "lucide-react";
import NavLinksList from "@/components/nav-link-list";
import { NavLinkItem, useActiveSection } from "@/hooks/use-active-section";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import skyAirLogo from "@/assets/sky-airlines-logo.png";
import { useAuthContext } from "@/features/auth/contexts/authContext";
import Logo from "@/components/Logo";

const navLinks: NavLinkItem[] = [
  { name: "Home", href: "#" },
  { name: "Flights", href: "/flights-offers-search" },
  { name: "How it Works", href: "#how-it-works" },
  { name: "Destinations", href: "#destinations" },
  { name: "Testimonials", href: "#testimonials" },
  { name: "Contact", href: "#contact" },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const { isConnected, user, logout } = useAuthContext();

  const activeSection = useActiveSection(navLinks);

  const navbarRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const navbar = navbarRef.current;
    const trigger = triggerRef.current;

    if (!navbar || !trigger) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isBelowNavbar = !entry.isIntersecting;

        navbar.classList.toggle("shadow-sm", isBelowNavbar);
        navbar.classList.toggle("backdrop-blur-md", isBelowNavbar);
      },
      {
        root: null,
        rootMargin: `-78px 0px 0px 0px`,
        threshold: 0, // dès qu'il sort 1px, ça déclenche
      }
    );

    observer.observe(trigger);

    return () => {
      observer.disconnect();
    };
  }, []);

  const handleNavigation = (href: string) => {
    const section = href.replace("#", "");

    const scrollToSection = () => {
      if (section === "") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const el = document.getElementById(section);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
    };

    if (location.pathname === "/") {
      scrollToSection();
    } else {
      navigate("/");
      setTimeout(scrollToSection, 100);
    }

    setMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  const getUserInitials = () => {
    if (!user?.email) return "U";
    return user.email.charAt(0).toUpperCase();
  };

  return (
    <>
      <nav
        ref={navbarRef}
        className="nav-bar bg-white border-none sticky top-0 z-50 w-full shadow-none backdrop-blur-0
    transition-all duration-200 ease-in-out   "
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-transparent rounded-xl flex items-center justify-center ">
                <Logo />
              </div>
              <span className="text-xl font-bold bg-linear-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                Sky Airlines
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              <NavLinksList
                navLinks={navLinks}
                activeSection={activeSection}
                onNavigate={handleNavigation}
                className="flex gap-1"
                linkClassName="px-4 py-2 rounded-lg text-sm font-medium  "
                activeLinkClassName="bg-blue-100 text-blue-600"
              />
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-3">
              {isConnected && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/user/bookings")}
                  className="gap-2 text-gray-700 hover:text-blue-600 hover:bg-blue-50"
                >
                  <Calendar className="w-4 h-4" />
                  Mes Réservations
                </Button>
              )}

              {isConnected ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors">
                      <Avatar className="w-8 h-8 bg-linear-to-br from-blue-600 to-blue-700">
                        <AvatarFallback className="bg-transparent text-white text-sm font-semibold">
                          {getUserInitials()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium text-gray-700 max-w-32 truncate">
                        {user?.email}
                      </span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Mon Compte</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => navigate("/user/bookings")}
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      Mes Réservations
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/profile")}>
                      <User className="w-4 h-4 mr-2" />
                      Profil
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="text-destructive  focus:text-destructive focus:bg-destructive/50"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Déconnexion
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/auth/signup")}
                    className="text-gray-700"
                  >
                    S'inscrire
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => navigate("/auth/login")}
                    className="bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md hover:shadow-lg transition-all"
                  >
                    Connexion
                  </Button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {""}
              <Menu className="w-6 h-6 text-gray-700" />
            </button>
          </div>
        </div>
      </nav>

      {/* Sentinel element for navbar shadow/blur activation */}
      <div
        ref={triggerRef}
        aria-hidden="true"
        className="h-1px w-full bg-transparent"
      />

      {/* Mobile Menu Overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Mobile Menu Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-80 max-w-full bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out lg:hidden ${menuOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-linear-to-br from-primary to-blue-700 rounded-xl flex items-center justify-center">
                <img
                  src={skyAirLogo}
                  alt="Sky Airlines"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-lg font-bold text-gray-900">
                Sky Airlines
              </span>
            </div>
            <button
              onClick={() => setMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {""}
              <X className="w-6 h-6 text-gray-700" />
            </button>
          </div>

          {/* User Section */}
          {isConnected && (
            <div className="p-6 border-b border-gray-200 bg-linear-to-br from-blue-50 to-white">
              <div className="flex items-center gap-3">
                <Avatar className="w-12 h-12 bg-linear-to-br from-blue-600 to-blue-700">
                  <AvatarFallback className="bg-transparent text-white font-semibold">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user?.email}
                  </p>
                  <p className="text-xs text-gray-500">Compte actif</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <div className="flex-1 overflow-y-auto py-6 px-4">
            <div className="space-y-1">
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  onClick={() => handleNavigation(link.href)}
                  className={`w-full px-4 py-3 rounded-lg text-left text-base font-medium transition-all ${activeSection === link.href
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-700 hover:bg-gray-100"
                    }`}
                >
                  {link.name}
                </button>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <button
                onClick={() => {
                  navigate("/user/bookings");
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <Calendar className="w-5 h-5" />
                <span className="font-medium">Mes Réservations</span>
              </button>

              {isConnected && (
                <button
                  onClick={() => {
                    navigate("/profile");
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors mt-1"
                >
                  <User className="w-5 h-5" />
                  <span className="font-medium">Mon Profil</span>
                </button>
              )}
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            {isConnected ? (
              <Button
                onClick={handleLogout}
                variant="outline"
                className="w-full gap-2 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="w-4 h-4" />
                Déconnexion
              </Button>
            ) : (
              <div className="space-y-3">
                <Button
                  onClick={() => {
                    navigate("/auth/login");
                    setMenuOpen(false);
                  }}
                  className="w-full bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                >
                  Connexion
                </Button>
                <Button
                  onClick={() => {
                    navigate("/auth/signup");
                    setMenuOpen(false);
                  }}
                  variant="outline"
                  className="w-full"
                >
                  S'inscrire
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
