"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "@/components/layout/notification-bell";
import { AppLogo } from "@/components/layout/app-logo";

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();

  const userRole = (session?.user as { role?: string })?.role;
  const dashboardHref =
    userRole === "admin" ? "/admin" : userRole === "doctor" ? "/doctor" : "/dashboard";

  const isAuthPage = ["/login", "/register", "/doctor-register", "/admin-register"].includes(pathname);
  const isLanding = pathname === "/";

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${isLanding ? "nav-glass-dark" : "nav-glass border-border"}`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="group transition-transform hover:scale-[1.02]">
          <AppLogo />
        </Link>

        {/* Right section */}
        <div className="flex items-center gap-3">
          {session ? (
            <>
              {/* Notification Bell */}
              <NotificationBell />

              {/* Dashboard link */}
              <Link href={dashboardHref}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`rounded-xl text-sm font-medium ${isLanding ? "text-white/60 hover:text-white hover:bg-white/8" : "text-muted-foreground hover:text-foreground"}`}
                >
                  Dashboard
                </Button>
              </Link>

              {/* User avatar + Sign Out */}
              <div className={`flex items-center gap-2.5 pl-2 border-l ${isLanding ? "border-white/10" : "border-border"}`}>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                  {session.user?.name?.[0]?.toUpperCase() || "U"}
                </div>
                <div className="hidden sm:block">
                  <p className={`text-sm font-medium leading-none ${isLanding ? "text-white" : "text-foreground"}`}>{session.user?.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{userRole}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className={`rounded-xl text-xs font-medium ${isLanding ? "text-white/60 hover:text-white hover:bg-white/8" : "text-muted-foreground hover:text-foreground"}`}
                >
                  Sign Out
                </Button>
              </div>
            </>
          ) : (
            !isAuthPage && (
              <>
                <Link href="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`rounded-xl text-sm font-medium ${isLanding ? "text-white/65 hover:text-white hover:bg-white/8" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="btn-premium rounded-xl text-sm font-semibold shadow-sm shadow-primary/15">
                    Get Started
                  </Button>
                </Link>
              </>
            )
          )}
        </div>
      </div>
    </header>
  );
}
