"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  Store,
  User as UserIcon,
  X,
} from "lucide-react";
import { Logo, LogoMark } from "./logo";
import { useAuth } from "@/lib/session";
import { api } from "@/lib/api";
import { avatarUrl, cn, timeAgo } from "@/lib/utils";
import type { Notification } from "@/lib/types";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/browse", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

function dashboardHref(role?: string) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

export function Navbar() {
  const { user, isLoading, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/browse?q=${encodeURIComponent(search.trim())}`);
    setMobileOpen(false);
  };

  const loadNotifications = async () => {
    try {
      const data = await api<{ items: Notification[]; unread: number }>("/api/users/notifications");
      setNotifications(data.items);
      setUnread(data.unread);
    } catch {
      /* silently ignore */
    }
  };

  useEffect(() => {
    if (user) loadNotifications();
  }, [user]);

  // Poll notifications every 45s while signed in.
  useEffect(() => {
    if (!user) return;
    const t = setInterval(loadNotifications, 45_000);
    return () => clearInterval(t);
  }, [user]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBellOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
    setBellOpen(false);
  }, [pathname]);

  const markAllRead = async () => {
    try {
      await api("/api/users/notifications/read-all", { method: "POST" });
      setUnread(0);
      setNotifications((n) => n.map((x) => ({ ...x, isRead: true })));
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/85 backdrop-blur-md">
      <div className="container-x flex h-16 items-center gap-3 sm:gap-4">
        <Logo size={34} className="shrink-0" />

        {/* Desktop nav */}
        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-semibold transition",
                pathname === l.href
                  ? "bg-brand-50 text-brand-800"
                  : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Search */}
        <form onSubmit={submitSearch} className="ml-auto hidden max-w-md flex-1 md:flex">
          <div className="relative w-full">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for phones, sofas, bikes…"
              aria-label="Search listings"
              className="input h-10 pl-9"
            />
          </div>
        </form>

        {/* Auth area */}
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {isLoading ? (
            <div className="skeleton h-9 w-28 rounded-xl" />
          ) : user ? (
            <>
              {/* Notifications */}
              <div className="relative" ref={bellRef}>
                <button
                  onClick={() => setBellOpen((v) => !v)}
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-ink-100 bg-white text-ink-600 transition hover:bg-ink-50"
                  aria-label="Notifications"
                >
                  <Bell size={18} />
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
                      <button onClick={markAllRead} className="text-xs font-semibold text-brand-700 hover:underline">
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-8 text-center text-sm text-ink-400">You are all caught up 🎉</p>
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

              {/* Avatar dropdown */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-xl border border-ink-100 bg-white py-1.5 pl-1.5 pr-2.5 transition hover:bg-ink-50"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={user.image || avatarUrl(user.name, user.email)}
                    alt={user.name}
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                  <span className="hidden max-w-28 truncate text-sm font-semibold text-ink-800 sm:block">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown size={14} className="text-ink-400" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-12 w-60 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-xl">
                    <div className="border-b border-ink-100 bg-ink-50/60 px-4 py-3">
                      <p className="truncate text-sm font-bold text-ink-900">{user.name}</p>
                      <p className="truncate text-xs text-ink-500">{user.email}</p>
                      <span className="chip mt-1.5 bg-brand-100 text-brand-800">
                        {user.role === "admin" ? "Administrator" : user.role === "seller" ? "Seller" : "Buyer"}
                        {user.role === "seller" && user.sellerStatus === "pending" ? " · pending" : ""}
                      </span>
                    </div>
                    <div className="p-1.5">
                      <LinkItem href={dashboardHref(user.role)} icon={<LayoutDashboard size={16} />}>
                        Dashboard
                      </LinkItem>
                      {user.role === "seller" && (
                        <LinkItem href="/dashboard/seller/listings" icon={<Store size={16} />}>
                          My Listings
                        </LinkItem>
                      )}
                      <LinkItem
                        href={
                          user.role === "admin"
                            ? "/dashboard/admin/orders"
                            : user.role === "seller"
                              ? "/dashboard/seller/purchases"
                              : "/dashboard/user/orders"
                        }
                        icon={<Package size={16} />}
                      >
                        {user.role === "admin" ? "All Orders" : "My Orders"}
                      </LinkItem>
                      <LinkItem
                        href={
                          user.role === "admin"
                            ? "/dashboard/admin/profile"
                            : user.role === "seller"
                              ? "/dashboard/seller/profile"
                              : "/dashboard/user/profile"
                        }
                        icon={<Settings size={16} />}
                      >
                        Profile Settings
                      </LinkItem>
                      <button
                        onClick={signOut}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                      >
                        <LogOut size={16} /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="btn-ghost h-10">
                Login
              </Link>
              <Link href="/register" className="btn-primary hidden h-10 sm:inline-flex">
                Register
              </Link>
            </div>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-ink-100 bg-white text-ink-700 lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile panel */}
      {mobileOpen && (
        <div className="border-t border-ink-100 bg-white px-4 pb-5 pt-4 lg:hidden">
          <form onSubmit={submitSearch} className="mb-3">
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search listings…"
                className="input pl-9"
              />
            </div>
          </form>
          <nav className="grid gap-1" aria-label="Mobile">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-semibold transition",
                  pathname === l.href ? "bg-brand-50 text-brand-800" : "text-ink-700 hover:bg-ink-50"
                )}
              >
                {l.label}
              </Link>
            ))}
            {!user && !isLoading && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link href="/login" className="btn-ghost">
                  Login
                </Link>
                <Link href="/register" className="btn-primary">
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

function LinkItem({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-ink-700 transition hover:bg-ink-50 hover:text-ink-950"
    >
      {icon}
      {children}
    </Link>
  );
}

export { LogoMark, UserIcon };
