'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Menu, X, User, LogOut, Calendar } from 'lucide-react';
import { NavLinksList } from '@/components/nav-link-list';
import { useActiveSection, type NavLinkItem } from '@/hooks/use-active-section';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Logo } from '@/components/layout/logo';
import { ModeToggle } from '@/components/mode-toggle';
import { useAuthContext } from '@/providers/auth-provider';
import { APP_NAME } from '@/constants/app';
import { ROUTES } from '@/constants/routes';

const navLinks: NavLinkItem[] = [
  { name: 'Accueil', href: '#' },
  { name: 'Vols', href: ROUTES.flights },
  { name: 'Comment ça marche', href: '#how-it-works' },
  { name: 'Destinations', href: '#destinations' },
  { name: 'Avis', href: '#testimonials' },
  { name: 'Contact', href: '#contact' },
];

export function Header() {
  const router = useRouter();
  const pathname = usePathname();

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
        navbar.classList.toggle('shadow-sm', isBelowNavbar);
        navbar.classList.toggle('backdrop-blur-md', isBelowNavbar);
      },
      { root: null, rootMargin: '-78px 0px 0px 0px', threshold: 0 },
    );

    observer.observe(trigger);
    return () => observer.disconnect();
  }, []);

  const handleNavigation = (href: string) => {
    const section = href.replace('#', '');

    const scrollToSection = () => {
      if (section === '') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
      }
    };

    if (pathname === '/') {
      scrollToSection();
    } else {
      router.push(ROUTES.home);
      setTimeout(scrollToSection, 100);
    }

    setMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    router.push(ROUTES.home);
    setMenuOpen(false);
  };

  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : 'U';

  return (
    <>
      <nav
        ref={navbarRef}
        className="nav-bar sticky top-0 z-50 w-full border-none bg-background shadow-none backdrop-blur-0 transition-all duration-200 ease-in-out"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            <Link href={ROUTES.home} className="group flex items-center gap-3">
              <div className="flex h-30 w-30 items-center justify-center rounded-xl bg-transparent">
                <Logo />
              </div>
              <span className="text-xl font-bold text-primary">{APP_NAME}</span>
            </Link>

            <div className="hidden items-center gap-1 lg:flex">
              <NavLinksList
                navLinks={navLinks}
                activeSection={activeSection}
                onNavigate={handleNavigation}
                className="flex gap-1"
                linkClassName="px-4 py-2 rounded-lg text-sm font-medium text-foreground hover:text-primary"
                activeLinkClassName="bg-primary/10 text-primary"
              />
            </div>

            <div className="hidden items-center gap-3 lg:flex">
              {isConnected && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push(ROUTES.bookings)}
                  className="gap-2 text-foreground hover:bg-primary/10 hover:text-primary"
                >
                  <Calendar className="h-4 w-4" />
                  Mes réservations
                </Button>
              )}

              {isConnected ? (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <button className="flex items-center gap-2 rounded-lg px-3 py-2 transition-colors hover:bg-accent" />
                    }
                  >
                    <Avatar className="h-8 w-8 bg-primary">
                      <AvatarFallback className="bg-transparent text-sm font-semibold text-primary-foreground">
                        {userInitial}
                      </AvatarFallback>
                    </Avatar>
                    <span className="max-w-32 truncate text-sm font-medium text-foreground">
                      {user?.email}
                    </span>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => router.push(ROUTES.bookings)}>
                      <Calendar className="mr-2 h-4 w-4" />
                      Mes réservations
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push(ROUTES.profile)}>
                      <User className="mr-2 h-4 w-4" />
                      Profil
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="text-destructive focus:bg-destructive/50 focus:text-destructive"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Déconnexion
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => router.push(ROUTES.signup)}>
                    S&apos;inscrire
                  </Button>
                  <Button size="sm" onClick={() => router.push(ROUTES.login)}>
                    Connexion
                  </Button>
                </div>
              )}
              <ModeToggle />
            </div>

            <button
              onClick={() => setMenuOpen(true)}
              className="rounded-lg p-2 transition-colors hover:bg-accent lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-6 w-6 text-foreground" />
            </button>
          </div>
        </div>
      </nav>

      <div ref={triggerRef} aria-hidden="true" className="h-px w-full bg-transparent" />

      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div
        className={`fixed top-0 right-0 z-50 h-full w-80 max-w-full transform bg-background shadow-2xl transition-transform duration-300 ease-in-out lg:hidden ${
          menuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-border p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
                <Logo />
              </div>
              <span className="text-lg font-bold text-foreground">{APP_NAME}</span>
            </div>
            <button
              onClick={() => setMenuOpen(false)}
              className="rounded-lg p-2 transition-colors hover:bg-accent"
              aria-label="Fermer le menu"
            >
              <X className="h-6 w-6 text-foreground" />
            </button>
          </div>

          {isConnected && (
            <div className="border-b border-border bg-primary/5 p-6">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12 bg-primary">
                  <AvatarFallback className="bg-transparent font-semibold text-primary-foreground">
                    {userInitial}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{user?.email}</p>
                  <p className="text-xs text-muted-foreground">Compte actif</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="space-y-1">
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  onClick={() => handleNavigation(link.href)}
                  className={`w-full rounded-lg px-4 py-3 text-left text-base font-medium transition-all ${
                    activeSection === link.href
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground hover:bg-accent'
                  }`}
                >
                  {link.name}
                </button>
              ))}
            </div>

            <div className="mt-6 border-t border-border pt-6">
              <button
                onClick={() => {
                  router.push(ROUTES.bookings);
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-foreground transition-colors hover:bg-accent"
              >
                <Calendar className="h-5 w-5" />
                <span className="font-medium">Mes réservations</span>
              </button>

              {isConnected && (
                <button
                  onClick={() => {
                    router.push(ROUTES.profile);
                    setMenuOpen(false);
                  }}
                  className="mt-1 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-foreground transition-colors hover:bg-accent"
                >
                  <User className="h-5 w-5" />
                  <span className="font-medium">Mon profil</span>
                </button>
              )}
            </div>
          </div>

          <div className="border-t border-border bg-muted p-6">
            {isConnected ? (
              <Button
                onClick={handleLogout}
                variant="outline"
                className="w-full gap-2 border-destructive/30 text-destructive hover:bg-destructive/10"
              >
                <LogOut className="h-4 w-4" />
                Déconnexion
              </Button>
            ) : (
              <div className="space-y-3">
                <Button
                  onClick={() => {
                    router.push(ROUTES.login);
                    setMenuOpen(false);
                  }}
                  className="w-full"
                >
                  Connexion
                </Button>
                <Button
                  onClick={() => {
                    router.push(ROUTES.signup);
                    setMenuOpen(false);
                  }}
                  variant="outline"
                  className="w-full"
                >
                  S&apos;inscrire
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
