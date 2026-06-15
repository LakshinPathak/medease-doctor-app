"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { AppLogo } from "@/components/layout/app-logo";
import { NotificationBell } from "@/components/layout/notification-bell";
import {
  LayoutDashboard, Settings, LogOut, Plus, Pencil,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

const PATIENT_NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/settings", label: "Settings", icon: Settings, exact: true },
];

const DOCTOR_NAV: NavItem[] = [
  { href: "/doctor", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/doctor/create", label: "New Slot", icon: Plus, exact: true },
  { href: "/doctor/update", label: "Update Slot", icon: Pencil, exact: true },
  { href: "/settings", label: "Settings", icon: Settings, exact: true },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/settings", label: "Settings", icon: Settings, exact: true },
];

export function Sidebar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const role = (session?.user as { role?: string })?.role;
  const username = (session?.user as { username?: string })?.username || session?.user?.name || "";

  const navItems =
    role === "doctor" ? DOCTOR_NAV : role === "admin" ? ADMIN_NAV : PATIENT_NAV;

  return (
    <aside className="flex flex-col h-full bg-card border-r border-border">
      {/* Brand */}
      <div className="flex h-[60px] items-center gap-3 px-4 border-b border-border flex-shrink-0">
        <Link href="/" className="flex items-center">
          <AppLogo />
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <div className="space-y-0.5">
          {navItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4 flex-shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* User section */}
      <div className="border-t border-border p-3 flex-shrink-0 space-y-1">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/20 text-primary text-xs font-bold flex-shrink-0 ring-1 ring-primary/30">
            {username[0]?.toUpperCase() || "U"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground leading-none truncate">{username}</p>
            <p className="text-[11px] text-muted-foreground capitalize mt-0.5">{role || "user"}</p>
          </div>
          <NotificationBell />
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-white/5 hover:text-foreground transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
