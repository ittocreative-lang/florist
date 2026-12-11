
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  Tags,
  Package,
  Layers,
  Settings,
  LogOut,
  Menu,
  X,
  Flower2,
  ChevronDown,
  ChevronRight,
  Image,
  Navigation,
  Share2,
  Search,
  PanelsTopLeft,
  UserRound,
} from "lucide-react";

const mainMenus = [
  {
    title: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
];

const masterMenus = [
  {
    title: "Master Cabang",
    href: "/admin/cabang",
    icon: Store,
  },
  {
    title: "Master Kategori",
    href: "/admin/kategori",
    icon: Tags,
  },
  {
    title: "Master Produk",
    href: "/admin/produk",
    icon: Package,
  },
];

const settingMenus = [
  {
    title: "Profil Toko",
    href: "/admin/pengaturan",
    icon: UserRound,
  },
  {
    title: "Hero Banner",
    href: "/admin/pengaturan/hero",
    icon: Image,
  },
  {
    title: "Menu Navigasi",
    href: "/admin/pengaturan/menu",
    icon: Navigation,
  },
  {
    title: "Sosial Media",
    href: "/admin/pengaturan/sosial-media",
    icon: Share2,
  },
  {
    title: "SEO Website",
    href: "/admin/pengaturan/seo",
    icon: Search,
  },
  {
    title: "Footer Website",
    href: "/admin/pengaturan/footer",
    icon: PanelsTopLeft,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [settingOpen, setSettingOpen] = useState(
    pathname.startsWith("/admin/pengaturan")
  );

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const settingActive = pathname.startsWith("/admin/pengaturan");

  async function handleLogout() {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      await fetch("/api/auth/logout", {
        method: "POST",
      });

      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
    }
  }

  function closeMobile() {
    setMobileOpen(false);
  }

  function renderMenu(
    item: {
      title: string;
      href: string;
      icon: React.ElementType;
    }
  ) {
    const Icon = item.icon;
    const active = isActive(item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={closeMobile}
        className={`
          flex items-center gap-3 rounded-xl px-4 py-3
          text-sm font-medium transition-all duration-200
          ${
            active
              ? "bg-rose-600 text-white shadow-lg shadow-rose-950/20"
              : "text-gray-400 hover:bg-white/10 hover:text-white"
          }
        `}
      >
        <Icon size={19} />
        <span>{item.title}</span>
      </Link>
    );
  }

  return (
    <>
      {/* HAMBURGER MOBILE */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Buka menu"
        className="fixed left-4 top-4 z-[60] flex h-11 w-11 items-center justify-center rounded-xl bg-[#242329] text-white shadow-lg transition hover:bg-rose-600 md:hidden"
      >
        <Menu size={22} />
      </button>

      {/* OVERLAY MOBILE */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={closeMobile}
          className="fixed inset-0 z-[70] bg-black/50 md:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-[80]
          flex h-dvh w-[260px] flex-col
          bg-[#242329] text-white
          transition-transform duration-300 ease-in-out
          md:translate-x-0
          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        {/* LOGO */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-6">
          <Link
            href="/admin/dashboard"
            onClick={closeMobile}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600">
              <Flower2 size={23} />
            </div>

            <div>
              <h2 className="text-sm font-bold tracking-wide">
                FLORIST ADMIN
              </h2>
              <p className="text-[10px] text-gray-400">
                Management System
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={closeMobile}
            aria-label="Tutup menu"
            className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6">

          {/* DASHBOARD */}
          <div>
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
              Overview
            </p>

            <div className="space-y-2">
              {mainMenus.map(renderMenu)}
            </div>
          </div>

          {/* MASTER DATA */}
          <div>
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
              Master Data
            </p>

            <div className="space-y-2">
              {masterMenus.map(renderMenu)}
            </div>
          </div>

          {/* PENGATURAN WEBSITE */}
          <div>
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
              Website
            </p>

            <button
              type="button"
              onClick={() => setSettingOpen(!settingOpen)}
              className={`
                flex w-full items-center justify-between rounded-xl px-4 py-3
                text-sm font-medium transition-all duration-200
                ${
                  settingActive
                    ? "bg-rose-600 text-white shadow-lg shadow-rose-950/20"
                    : "text-gray-400 hover:bg-white/10 hover:text-white"
                }
              `}
            >
              <span className="flex items-center gap-3">
                <Settings size={19} />
                Pengaturan Website
              </span>

              {settingOpen ? (
                <ChevronDown size={17} />
              ) : (
                <ChevronRight size={17} />
              )}
            </button>

            {settingOpen && (
              <div className="ml-4 mt-2 space-y-1 border-l border-white/10 pl-3">
                {settingMenus.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobile}
                      className={`
                        flex items-center gap-3 rounded-lg px-3 py-2.5
                        text-[13px] font-medium transition-all
                        ${
                          active
                            ? "bg-white/10 text-rose-400"
                            : "text-gray-400 hover:bg-white/10 hover:text-white"
                        }
                      `}
                    >
                      <Icon size={16} />
                      <span>{item.title}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* LOGOUT */}
        <div className="shrink-0 border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
          >
            <LogOut size={19} />
            {loggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      </aside>
    </>
  );
}
