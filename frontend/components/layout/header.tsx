'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Menu, X, LogOut } from 'lucide-react';
import { NavLinksList, isActiveLink } from '@/components/nav-link-list';
import { useActiveSection, type NavLinkItem } from '@/hooks/use-active-section';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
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
import { ACCOUNT_LINKS } from '@/components/account-links';
import { ModeToggle } from '@/components/mode-toggle';
import { useAuthContext } from '@/providers/auth-provider';
import { APP_NAME } from '@/constants/app';
import { ROUTES } from '@/constants/routes';

const navLinks: NavLinkItem[] = [
  { name: 'Accueil', href: '#' },
  { name: 'Vols', href: ROUTES.flights },
  { name: 'Comment ça marche', href: '#how-it-works' },
  { name: 'Destinations', href: '#destinations' },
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
    if (!href.startsWith('#')) {
      router.push(href);
      setMenuOpen(false);
      return;
    }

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

  // The search band of the flights page starts at the very top: the header wears its colour.
  const onBrand = pathname === ROUTES.flights;

  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : 'U';

  return (
    <>
      <nav
        ref={navbarRef}
        className={cn(
          'nav-bar sticky top-0 z-50 w-full border-none shadow-none backdrop-blur-0 transition-all duration-200 ease-in-out',
          onBrand
            ? 'bg-[#0b1b3a] text-white [&_a]:text-white [&_a.text-primary]:bg-white/20 [&_a>div.rounded-full]:bg-white [&_a>span]:text-white [&_a:hover]:bg-white/10 [&_button:not(.bg-white):hover]:bg-white/10 [&_button:not(.bg-white):hover]:text-white [&_button[aria-expanded=true]]:bg-white/10 [&_span.text-foreground]:text-white [&_svg.text-foreground]:text-white'
            : 'bg-background',
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            <Link href={ROUTES.home} className="group flex items-center gap-3">
              <div className="h-20 w-20">
                <Logo />
              </div>
              <span className="text-xl font-bold text-primary">{APP_NAME}</span>
            </Link>

            <div className="hidden items-center gap-1 whitespace-nowrap xl:flex">
              <NavLinksList
                navLinks={navLinks}
                activeSection={activeSection}
                onNavigate={handleNavigation}
                className="flex gap-1"
                linkClassName="relative px-4 py-2 rounded-lg text-sm font-medium text-foreground hover:text-primary"
                activeLinkClassName="bg-primary/10 text-primary"
              />
            </div>

            <div className="hidden items-center gap-3 whitespace-nowrap xl:flex">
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
                  <Button
                    size="sm"
                    className={cn(onBrand && 'bg-white text-[#0b1b3a] hover:bg-slate-100')}
                    onClick={() => router.push(ROUTES.login)}
                  >
                    Connexion
                  </Button>
                </div>
              )}
              <ModeToggle />
            </div>

            <button
              onClick={() => setMenuOpen(true)}
              className="rounded-lg p-2 transition-colors hover:bg-accent xl:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-6 w-6 text-foreground" />
            </button>
          </div>
        </div>
      </nav>

      <div
        ref={triggerRef}
        aria-hidden="true"
        className={cn('h-px w-full', onBrand && 'bg-[#0b1b3a]')}
      />

      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 xl:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div
        className={`fixed top-0 right-0 z-50 h-full w-80 max-w-full transform bg-background shadow-2xl transition-transform duration-300 ease-in-out xl:hidden ${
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
                    isActiveLink(link.href, pathname, activeSection)
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground hover:bg-accent'
                  }`}
                >
                  {link.name}
                </button>
              ))}
            </div>
            {isConnected && (
              <div className="mt-4 space-y-1 border-t border-border pt-4">
                {ACCOUNT_LINKS.map(({ label, href, icon: Icon }) => (
                  <button
                    key={href}
                    onClick={() => handleNavigation(href)}
                    className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-base font-medium transition-all ${
                      pathname.startsWith(href)
                        ? 'bg-primary/10 text-primary'
                        : 'text-foreground hover:bg-accent'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            )}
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
