
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Flower2, ArrowRight } from "lucide-react";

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
  store_description: string;
  store_logo: string;
};

export default function Footer() {
  const [navigation, setNavigation] = useState<NavigationItem[]>([]);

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
        const [navResponse, settingResponse] = await Promise.all([
          fetch("/api/public/navigasi", {
            cache: "no-store",
          }),
          fetch("/api/public/pengaturan", {
            cache: "no-store",
          }),
        ]);

        const [navResult, settingResult] = await Promise.all([
          navResponse.json(),
          settingResponse.json(),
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
            store_tagline:
              data.store_tagline || "FLOWERS & MOMENTS",
            store_description:
              data.store_description ||
              "Menghadirkan rangkaian bunga untuk setiap momen berharga.",
            store_logo: data.store_logo || "",
          });
        }
      } catch (error) {
        console.error("FOOTER DATA ERROR:", error);
      }
    }

    void loadFooterData();
  }, []);

  return (
    <footer className="bg-gray-950 text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-3">

        {/* BRAND */}
        <div>
          <Link href="/" className="inline-flex items-center gap-3">

            {/* LOGO TOKO */}
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#DC2626]">
              {settings.store_logo ? (
                <img
                  src={settings.store_logo}
                  alt={`Logo ${settings.store_name}`}
                  className="h-full w-full object-contain bg-white p-1"
                />
              ) : (
                <Flower2 size={24} className="text-white" />
              )}
            </div>

            {/* NAMA DAN TAGLINE */}
            <div className="min-w-0">
              <h3 className="text-base font-bold">
                {settings.store_name}
              </h3>

              <p className="text-[9px] tracking-[0.2em] text-red-400">
                {settings.store_tagline}
              </p>
            </div>
          </Link>

          {/* DESKRIPSI DINAMIS */}
          <p className="mt-4 max-w-xs text-sm leading-6 text-gray-400">
            {settings.store_description}
          </p>
        </div>

        {/* NAVIGASI DINAMIS */}
        <div>
          <h3 className="text-sm font-bold">Navigasi</h3>

          <div className="mt-4 flex flex-col gap-3 text-sm text-gray-400">
            {navigation.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="transition hover:text-red-400"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* KONTAK */}
        <div>
          <h3 className="text-sm font-bold">Hubungi Kami</h3>

          <p className="mt-4 text-sm leading-6 text-gray-400">
            Pilih cabang untuk melihat produk dan menghubungi admin
            melalui WhatsApp.
          </p>

          <Link
            href="/#cabang"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-red-400 transition hover:gap-3 hover:text-white"
          >
            Cari Cabang
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* COPYRIGHT */}
      <div className="border-t border-white/10 px-6 py-5 text-center text-xs text-gray-500">
        © {currentYear ?? ""} {settings.store_name}. All Rights Reserved.
      </div>
    </footer>
  );
}
