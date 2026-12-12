
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Flower2,
  MapPin,
  Phone,
  ArrowRight,
  Loader2,
  Store,
} from "lucide-react";

type NavigationItem = {
  id: string;
  label: string;
  href: string;
  isActive: boolean;
  sortOrder: number;
};

type Branch = {
  id: number;
  name: string;
  slug: string;
  address: string | null;
  phone: string | null;
  whatsapp: string;
};

type StoreSettings = {
  store_name: string;
  store_tagline: string;
  store_description: string;
  store_logo: string;
};

export default function Footer() {
  const [navigation, setNavigation] = useState<NavigationItem[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchLoading, setBranchLoading] = useState(true);

  const [settings, setSettings] = useState<StoreSettings>({
    store_name: "FLORIST",
    store_tagline: "FLOWERS & MOMENTS",
    store_description:
      "Menghadirkan rangkaian bunga untuk setiap momen berharga.",
    store_logo: "",
  });

  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());

    async function loadFooterData() {
      try {
        const [navResponse, settingResponse, branchResponse] =
          await Promise.all([
            fetch("/api/public/navigasi", { cache: "no-store" }),
            fetch("/api/public/pengaturan", { cache: "no-store" }),
            fetch("/api/public/cabang", { cache: "no-store" }),
          ]);

        const [navResult, settingResult, branchResult] =
          await Promise.all([
            navResponse.json(),
            settingResponse.json(),
            branchResponse.json(),
          ]);

        // NAVIGASI
        if (
          navResult.success &&
          Array.isArray(navResult.data?.navigation_menu)
        ) {
          const activeMenus = navResult.data.navigation_menu
            .filter((item: NavigationItem) => item.isActive === true)
            .sort(
              (a: NavigationItem, b: NavigationItem) =>
                a.sortOrder - b.sortOrder
            );

          setNavigation(activeMenus);
        }

        // PENGATURAN TOKO
        if (settingResult.success && settingResult.data) {
          const data = settingResult.data;

          setSettings({
            store_name: data.store_name || "FLORIST",
            store_tagline: data.store_tagline || "FLOWERS & MOMENTS",
            store_description:
              data.store_description ||
              "Menghadirkan rangkaian bunga untuk setiap momen berharga.",
            store_logo: data.store_logo || "",
          });
        }

        // DATA CABANG
        if (branchResult.success && Array.isArray(branchResult.data)) {
          setBranches(branchResult.data);
        }
      } catch (error) {
        console.error("FOOTER DATA ERROR:", error);
      } finally {
        setBranchLoading(false);
      }
    }

    void loadFooterData();
  }, []);

  return (
    <footer className="bg-[#304A66] text-white">

      <div className="mx-auto max-w-6xl px-6 pb-8 pt-14 md:pt-16">

        {/* FOOTER CONTENT */}
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">

          {/* BRAND */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
                {settings.store_logo ? (
                  <img
                    src={settings.store_logo}
                    alt={`Logo ${settings.store_name}`}
                    className="h-full w-full object-contain p-1"
                  />
                ) : (
                  <Flower2 size={26} className="text-[#DC626D]" />
                )}
              </div>

              <div>
                <h3 className="text-lg font-bold">
                  {settings.store_name}
                </h3>
                <p className="mt-0.5 text-[9px] tracking-[0.2em] text-red-200">
                  {settings.store_tagline}
                </p>
              </div>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">
              {settings.store_description}
            </p>
          </div>

          {/* NAVIGASI */}
          <div>
            <h3 className="text-sm font-bold">
              Navigasi
            </h3>

            <div className="mt-6 flex flex-col gap-4">
              {navigation.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="w-fit text-sm text-white/65 transition hover:text-red-200"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* DAFTAR CABANG */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold">
              Cabang Kami
            </h3>

            {branchLoading ? (
              <div className="mt-6 flex items-center gap-2 text-sm text-white/60">
                <Loader2 size={16} className="animate-spin" />
                Memuat daftar cabang...
              </div>
            ) : branches.length === 0 ? (
              <p className="mt-6 text-sm text-white/60">
                Belum ada cabang tersedia.
              </p>
            ) : (
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {branches.map((branch) => (
                  <div key={branch.id} className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Store
                        size={17}
                        className="shrink-0 text-red-200"
                      />
                      <h4 className="text-sm font-semibold">
                        {branch.name}
                      </h4>
                    </div>

                    <div className="mt-3 space-y-2">
                      <p className="flex items-start gap-2 text-xs leading-5 text-white/60">
                        <MapPin
                          size={14}
                          className="mt-0.5 shrink-0 text-red-200"
                        />
                        <span>
                          {branch.address || "Alamat belum tersedia"}
                        </span>
                      </p>

                      {branch.phone && (
                        <p className="flex items-center gap-2 text-xs text-white/60">
                          <Phone
                            size={13}
                            className="shrink-0 text-red-200"
                          />
                          {branch.phone}
                        </p>
                      )}
                    </div>

                    <Link
                      href={`/katalog?cabang=${encodeURIComponent(branch.slug)}`}
                      className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-red-200 transition hover:text-white"
                    >
                      Lihat Katalog
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* COPYRIGHT */}
        <div className="mt-14 border-t border-white/15 pt-6">
          <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
            <p className="text-xs text-white/50">
              © {currentYear ?? ""} {settings.store_name}. All Rights Reserved.
            </p>

            <Link
              href="/"
              className="text-xs text-white/50 transition hover:text-white"
            >
              {settings.store_name}
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
