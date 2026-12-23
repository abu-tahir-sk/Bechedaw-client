"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  CreditCard,
  FileCheck,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Receipt,
  Settings,
  ShoppingBag,
  Star,
  Store,
  Tag,
  Users,
  Wallet,
  X,
  ChevronRight,
  FolderTree,
  BadgeCheck,
  BarChart3,
  Lock,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { useAuth } from "@/lib/session";
import { avatarUrl, cn, timeAgo } from "@/lib/utils";
import { api } from "@/lib/api";
import type { Notification, Role } from "@/lib/types";

type NavItem = { href: string; label: string; icon: React.ComponentType<{ size?: number }> };

const USER_NAV: NavItem[] = [
  { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/user/orders", label: "My Orders", icon: Package },
  { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
  { href: "/dashboard/user/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/user/messages", label: "Messages", icon: MessageSquare },
  { href: "/dashboard/user/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
  { href: "/dashboard/user/profile", label: "Profile", icon: Settings },
];

const SELLER_NAV: NavItem[] = [
  { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/seller/listings", label: "My Listings", icon: Tag },
  { href: "/dashboard/seller/orders", label: "Sales Orders", icon: Receipt },
  { href: "/dashboard/seller/purchases", label: "Purchases", icon: ShoppingBag },
  { href: "/dashboard/seller/payments", label: "Payouts", icon: CreditCard },
  { href: "/dashboard/seller/messages", label: "Messages", icon: MessageSquare },
  { href: "/dashboard/seller/reviews", label: "Reviews", icon: Star },
  { href: "/dashboard/seller/application", label: "Application", icon: FileCheck },
  { href: "/dashboard/seller/profile", label: "Profile", icon: Settings },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/admin/users", label: "Users", icon: Users },
  { href: "/dashboard/admin/sellers", label: "Seller Applications", icon: BadgeCheck },
  { href: "/dashboard/admin/listings", label: "Listings", icon: Tag },
  { href: "/dashboard/admin/orders", label: "Orders", icon: Receipt },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: Wallet },
  { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/dashboard/admin/reviews", label: "Reviews", icon: MessageSquare },
  { href: "/dashboard/admin/profile", label: "Profile", icon: Settings },
];

const NAVS: Record<Role, NavItem[]> = {
  user: USER_NAV,
  seller: SELLER_NAV,
  admin: ADMIN_NAV,
};

const TITLES: Record<Role, { title: string; subtitle: string }> = {
  user: { title: "Buyer Dashboard", subtitle: "Track orders, wishlist and reviews" },
  seller: { title: "Seller Dashboard", subtitle: "Manage listings, sales and payouts" },
  admin: { title: "Admin Dashboard", subtitle: "Moderate the whole marketplace" },
};

/** Resolves the roles allowed for a given pathname (null = public route). */
export function rolesForPath(pathname: string): Role[] | null {
  if (pathname.startsWith("/dashboard/admin")) return ["admin"];
  if (pathname.startsWith("/dashboard/seller")) return ["seller"];
  if (pathname.startsWith("/dashboard/user")) {
    // Sellers also buy on the platform, so they may open the buyer area
    // (their own orders, payments and reviews) — never the admin area.
    return ["user", "seller"];
  }
  return null;
}

/** The role whose navigation should be highlighted for this route. */
export function roleForPath(pathname: string): Role | null {
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  if (pathname.startsWith("/dashboard/seller")) return "seller";
  if (pathname.startsWith("/dashboard/user")) return "user";
  return null;
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, signOut } = useAuth();

  const requiredRole = roleForPath(pathname);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [bellOpen, setBellOpen] = useState(false);

  const nav = requiredRole ? NAVS[requiredRole] : [];
  const meta = requiredRole ? TITLES[requiredRole] : TITLES.user;
  const active = useMemo(
    () => nav.find((n) => n.href === pathname) ?? nav.find((n) => n.href !== pathname && pathname.startsWith(n.href)),
    [nav, pathname]
  );

  /* --------------------------- role guard --------------------------- */
  const allowedRoles = requiredRole ? rolesForPath(pathname) : null;

  useEffect(() => {
    if (isLoading || !allowedRoles) return;
    if (!user) {
      router.replace(`/login?callback=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.role && !allowedRoles.includes(user.role)) {
      router.replace("/unauthorized");
      return;
    }
    // Pending/rejected sellers get the application status page instead of the
    // seller dashboard until an admin approves them.
    if (
      user.role === "seller" &&
      user.sellerStatus !== "approved" &&
      pathname.startsWith("/dashboard/seller") &&
      !pathname.startsWith("/dashboard/seller/application")
    ) {
      router.replace("/dashboard/seller/application");
    }
  }, [user, isLoading, allowedRoles, pathname, router]);

  /* ------------------------ notifications -------------------------- */
  useEffect(() => {
    if (!user) return;
    let alive = true;
    const load = async () => {
      try {
        const data = await api<{ items: Notification[]; unread: number }>("/api/users/notifications");
        if (!alive) return;
        setNotifications(data.items);
        setUnread(data.unread);
      } catch {
        /* ignore */
      }
    };
    load();
    const t = setInterval(load, 60_000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [user]);

  const markAllRead = async () => {
    try {
      await api("/api/users/notifications/read-all", { method: "POST" });
      setUnread(0);
      setNotifications((n) => n.map((x) => ({ ...x, isRead: true })));
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    setSidebarOpen(false);
    setBellOpen(false);
  }, [pathname]);

  /* --------------------------- guard UI ---------------------------- */
  if (!requiredRole) return <>{children}</>;

  const pendingSellerBlocked =
    user?.role === "seller" &&
    user.sellerStatus !== "approved" &&
    pathname.startsWith("/dashboard/seller") &&
    !pathname.startsWith("/dashboard/seller/application");

  if (
    isLoading ||
    !user ||
    !allowedRoles ||
    (user.role && !allowedRoles.includes(user.role)) ||
    pendingSellerBlocked
  ) {
    return (
      <div className="flex min-h-screen bg-paper">
        <div className="hidden w-64 border-r border-ink-100 bg-white p-5 lg:block">
          <div className="skeleton mb-6 h-9 w-36 rounded-lg" />
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="skeleton mb-2.5 h-9 w-full rounded-lg" />
          ))}
        </div>
        <div className="flex-1 p-6">
          <div className="skeleton mb-6 h-14 w-full rounded-2xl" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-28 rounded-2xl" />
            ))}
          </div>
          <div className="skeleton mt-6 h-72 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-paper">
      {/* ----------------------------- Sidebar ---------------------------- */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-ink-100 bg-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-ink-100 px-5">
          <Logo size={32} />
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-ink-500 hover:bg-ink-50 lg:hidden"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="border-b border-ink-100 px-5 py-4">
          <span
            className={cn(
              "chip",
              requiredRole === "admin"
                ? "bg-violet-100 text-violet-800"
                : requiredRole === "seller"
                  ? "bg-brand-100 text-brand-800"
                  : "bg-sky-100 text-sky-800"
            )}
          >
            {meta.title}
          </span>
          <p className="mt-2 truncate text-sm font-bold text-ink-900">{user.name}</p>
          <p className="truncate text-xs text-ink-400">{user.email}</p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard">
          {nav.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                  isActive
                    ? "bg-brand-700 text-white shadow-[0_10px_20px_-14px_rgba(14,113,89,1)]"
                    : "text-ink-600 hover:bg-ink-50 hover:text-ink-950"
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <item.icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-ink-100 p-3">
          <Link
            href="/"
            className="mb-1 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink-600 transition hover:bg-ink-50"
          >
            <ChevronRight size={17} /> View marketplace
          </Link>
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
          >
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          aria-label="Close sidebar overlay"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-ink-950/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* ------------------------------ Main ------------------------------ */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ink-100 bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-ink-100 text-ink-700 lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>

          <div className="min-w-0">
            <h1 className="truncate font-display text-base font-extrabold text-ink-950 sm:text-lg">
              {active?.label ?? meta.title}
            </h1>
            <p className="hidden truncate text-xs text-ink-400 sm:block">
              {active && active.label !== meta.title ? meta.subtitle : meta.subtitle}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2.5">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setBellOpen((v) => !v)}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-ink-100 bg-white text-ink-600 transition hover:bg-ink-50"
                aria-label="Notifications"
              >
                <Bell size={17} />
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ember-500 px-1 text-[10px] font-bold text-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </button>
              {bellOpen && (
                <div className="absolute right-0 top-12 w-80 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
                    <p className="text-sm font-bold text-ink-900">Notifications</p>
                    <button
                      onClick={markAllRead}
                      className="text-xs font-semibold text-brand-700 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-8 text-center text-sm text-ink-400">Nothing yet 🎉</p>
                    ) : (
                      notifications.slice(0, 12).map((n) => {
                        const target =
                          user.role === "admin" && n.link?.startsWith("/dashboard/user/orders")
                            ? "/dashboard/admin/orders"
                            : user.role === "admin" && n.link?.startsWith("/dashboard/user")
                              ? "/dashboard/admin"
                              : n.link || "#";
                        return (
                        <Link
                          key={n._id}
                          href={target}
                          onClick={() => setBellOpen(false)}
                          className={cn(
                            "block border-b border-ink-50 px-4 py-3 transition hover:bg-ink-50",
                            !n.isRead && "bg-brand-50/60"
                          )}
                        >
                          <p className="text-sm font-semibold text-ink-900">{n.title}</p>
                          <p className="mt-0.5 line-clamp-2 text-xs text-ink-500">{n.message}</p>
                          <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-ink-400">
                            {timeAgo(n.createdAt)}
                          </p>
                        </Link>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/"
              className="hidden h-10 items-center rounded-xl border border-ink-100 bg-white px-4 text-sm font-semibold text-ink-700 transition hover:bg-ink-50 sm:flex"
            >
              Marketplace
            </Link>

            <img
              src={user.image || avatarUrl(user.name, user.email)}
              alt={user.name}
              className="h-10 w-10 rounded-xl border border-ink-100 object-cover"
            />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7">{children}</main>
      </div>
    </div>
  );
}
