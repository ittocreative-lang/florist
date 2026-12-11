
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import CartModal from "@/components/storefront/CartModal";
import {
  Flower2,
  Menu,
  X,
  ChevronRight,
  Search,
  ShoppingBag,
} from "lucide-react";

type NavigationItem = {
  id: string;
  label: string;
  href: string;
  isActive: boolean;
  sortOrder: number;
};

type StoreSettings = {
  store_name: string;
  store_tagline: string;
  store_logo: string;
  store_whatsapp?: string;
};

type CartItem = {
  quantity?: number;
  qty?: number;
};


const defaultSettings: StoreSettings = {
  store_name: "FLORIST",
  store_tagline: "FLOWERS & MOMENTS",
  store_logo: "",
  store_whatsapp: "",
};

const CART_STORAGE_KEY = "florist_cart";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const [settings, setSettings] =
    useState<StoreSettings>(defaultSettings);

const [navigation, setNavigation] =
  useState<NavigationItem[]>([]);

  // AMBIL PENGATURAN TOKO DAN NAVIGASI
  useEffect(() => {
    let cancelled = false;

    async function loadSettings() {
      try {
        const response = await fetch(
          `/api/public/pengaturan?t=${Date.now()}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Gagal mengambil pengaturan toko.");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(
            result.message || "Pengaturan toko gagal dimuat."
          );
        }

        if (!cancelled) {
          setSettings({
            ...defaultSettings,
            ...(result.data || {}),
          });
        }
      } catch (error) {
        console.error("NAVBAR SETTINGS ERROR:", error);
      }
    }

    async function loadNavigation() {
      try {
        const response = await fetch(
          `/api/public/navigasi?t=${Date.now()}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Gagal mengambil navigasi website.");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(
            result.message || "Navigasi gagal dimuat."
          );
        }

        if (cancelled) return;

        if (Array.isArray(result.data?.navigation_menu)) {
  const activeMenus: NavigationItem[] =
    result.data.navigation_menu
      .filter(
        (item: NavigationItem) => item.isActive === true
      )
      .sort(
        (a: NavigationItem, b: NavigationItem) =>
          a.sortOrder - b.sortOrder
      );

  setNavigation(activeMenus);
}
      } catch (error) {
        console.error("NAVBAR NAVIGATION ERROR:", error);
      }
    }

    void loadSettings();
    void loadNavigation();

    return () => {
      cancelled = true;
    };
  }, []);

  // MEMBACA JUMLAH BARANG DI KERANJANG
  useEffect(() => {
    function updateCartCount() {
      try {
        const stored = localStorage.getItem(CART_STORAGE_KEY);
        const items: CartItem[] = stored ? JSON.parse(stored) : [];

        const total = Array.isArray(items)
          ? items.reduce((sum, item) => {
              const quantity = Number(
                item.quantity ?? item.qty ?? 0
              );

              return (
                sum +
                (Number.isFinite(quantity) ? quantity : 0)
              );
            }, 0)
          : 0;

        setCartCount(total);
      } catch {
        setCartCount(0);
      }
    }

    updateCartCount();

    window.addEventListener("storage", updateCartCount);
    window.addEventListener("cart-updated", updateCartCount);

    return () => {
      window.removeEventListener("storage", updateCartCount);
      window.removeEventListener("cart-updated", updateCartCount);
    };
  }, []);

  function closeMenu() {
    setMobileOpen(false);
  }

  function isActive(href: string) {
    if (href === "/#beranda") {
      return pathname === "/";
    }

    if (href.startsWith("/#")) {
      return pathname === "/";
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const keyword = searchValue.trim();

    if (!keyword) return;

    setSearchOpen(false);
    setMobileOpen(false);

    router.push(
      `/katalog?search=${encodeURIComponent(keyword)}`
    );
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#FEE2E2] bg-white/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-5 lg:h-[86px] lg:px-8">

          {/* BAGIAN KIRI: TOGGLE DAN LOGO */}
          <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">

            {/* TOGGLE MOBILE */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 shrink-0 items-center justify-center text-[#49343b] transition hover:text-[#DC2626] lg:hidden"
            >
              {mobileOpen ? (
                <X size={21} />
              ) : (
                <Menu size={21} />
              )}
            </button>

            {/* LOGO DAN IDENTITAS TOKO */}
            <Link
              href="/"
              onClick={closeMenu}
              className="group flex min-w-0 items-center gap-2 sm:gap-3"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#FEE2E2] bg-[#FEF2F2] text-[#DC2626] sm:h-11 sm:w-11 lg:h-12 lg:w-12">
                {settings.store_logo ? (
                  <img
                    src={settings.store_logo}
                    alt={`Logo ${settings.store_name}`}
                    className="h-full w-full object-contain p-1"
                  />
                ) : (
                  <Flower2 size={25} strokeWidth={1.5} />
                )}
              </div>

              <div className="min-w-0 leading-none">
                <h1 className="truncate font-serif text-[16px] font-semibold tracking-[0.06em] text-[#443238] sm:text-[21px] sm:tracking-[0.08em] lg:text-2xl">
                  {settings.store_name || "FLORIST"}
                </h1>

                <p className="mt-2 truncate text-[7px] font-medium tracking-[0.16em] text-[#DC2626] sm:text-[8px] sm:tracking-[0.22em] lg:text-[9px]">
                  {settings.store_tagline || "FLOWERS & MOMENTS"}
                </p>
              </div>
            </Link>
          </div>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden items-center gap-0 lg:flex">
  {navigation.map((item) => {
    const active = isActive(item.href);

    return (
      <Link
        key={item.id}
        href={item.href}
        className={`relative whitespace-nowrap px-3 py-8 text-[16px] font-medium transition-colors duration-200 ${
          active
            ? "font-semibold text-[#DC2626] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-[#DC2626]"
            : "text-[#65545a] hover:text-[#DC2626] hover:after:absolute hover:after:bottom-0 hover:after:left-0 hover:after:h-[2px] hover:after:w-full hover:after:bg-[#DC2626]"
        }`}
      >
        {item.label}
      </Link>
    );
  })}
</nav>

          {/* SEARCH DAN KERANJANG DESKTOP */}
          <div className="hidden shrink-0 items-center gap-4 lg:flex">
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Cari produk"
              className={`flex h-10 w-10 items-center justify-center transition ${
                searchOpen
                  ? "text-[#DC2626]"
                  : "text-[#65545a] hover:text-[#DC2626]"
              }`}
            >
              {searchOpen ? <X size={19} /> : <Search size={19} />}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Buka keranjang, ${cartCount} barang`}
              className="relative flex h-10 w-10 items-center justify-center text-[#65545a] transition hover:text-[#DC2626]"
            >
              <ShoppingBag size={20} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[9px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>
          </div>

          {/* MOBILE ACTIONS */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Cari produk"
              className="relative flex h-9 w-9 items-center justify-center text-[#49343b] transition hover:text-[#DC2626] sm:h-10 sm:w-10"
            >
              {searchOpen ? <X size={19} /> : <Search size={19} />}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Buka keranjang, ${cartCount} barang`}
              className="relative flex h-9 w-9 items-center justify-center text-[#49343b] transition hover:text-[#DC2626] sm:h-10 sm:w-10"
            >
              <ShoppingBag size={19} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[9px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* SEARCH PANEL */}
        <div
          className={`overflow-hidden transition-all duration-300 ${
            searchOpen
              ? "max-h-28 border-t border-[#FEE2E2] opacity-100"
              : "max-h-0 border-transparent opacity-0"
          }`}
        >
          <div className="mx-auto max-w-7xl px-5 py-4 lg:px-8">
            <form
              onSubmit={handleSearch}
              className="flex items-center gap-3"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3 border-b border-[#FECACA] bg-white px-2 py-3 transition focus-within:border-[#DC2626]">
                <Search
                  size={18}
                  className="shrink-0 text-[#DC2626]"
                />

                <input
                  type="search"
                  value={searchValue}
                  onChange={(event) =>
                    setSearchValue(event.target.value)
                  }
                  placeholder="Cari bunga atau produk..."
                  className="w-full bg-transparent text-sm text-[#49343b] outline-none placeholder:text-[#b8a6aa]"
                />
              </div>

              <button
                type="submit"
                className="shrink-0 border-b-2 border-[#DC2626] px-2 py-3 text-xs font-semibold text-[#DC2626] transition hover:text-[#B91C1C]"
              >
                Cari
              </button>
            </form>
          </div>
        </div>

        {/* MOBILE MENU */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out lg:hidden ${
            mobileOpen
              ? "max-h-[600px] border-t border-[#FEE2E2] opacity-100"
              : "max-h-0 border-transparent opacity-0"
          }`}
        >
          <div className="bg-white px-5 pb-6 pt-4">
            <p className="mb-3 px-3 text-[9px] font-semibold tracking-[0.25em] text-[#DC2626]">
              MENU NAVIGASI
            </p>

            <nav className="flex flex-col">
              {navigation.map((item) => {
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={closeMenu}
                    className={`flex items-center justify-between border-b border-[#FEE2E2] border-l-[3px] px-3 py-3.5 text-sm transition ${
  active
    ? "border-l-[#DC2626] bg-[#FEF2F2] font-semibold text-[#DC2626]"
    : "border-l-transparent text-[#65545a] hover:border-l-[#FCA5A5] hover:bg-red-50 hover:text-[#DC2626]"
}`}
                  >
                    {item.label}

                    <ChevronRight
                      size={16}
                      className={
                        active
                          ? "text-[#DC2626]"
                          : "text-[#9CA3AF]"
                      }
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-5 flex items-center justify-center gap-2">
              <Flower2 size={13} className="text-[#DC2626]" />

              <p className="text-[9px] tracking-[0.2em] text-[#a78b90]">
                {settings.store_tagline ||
                  "FLOWERS FOR YOUR SPECIAL MOMENTS"}
              </p>

              <Flower2 size={13} className="text-[#DC2626]" />
            </div>
          </div>
        </div>
      </header>

      {/* MODAL KERANJANG */}
      <CartModal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        whatsappNumber={settings.store_whatsapp ?? ""}
      />
    </>
  );
}
