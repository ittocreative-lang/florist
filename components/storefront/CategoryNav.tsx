
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

type Category = {
  id: number;
  name: string;
  slug: string;
};

function CategoryIndexContent() {
  const [categories, setCategories] = useState<Category[]>([]);
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("kategori");

  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await fetch("/api/public/kategori", {
          cache: "no-store",
        });

        const result = await response.json();

        if (response.ok && result.success) {
          setCategories(result.data || []);
        }
      } catch (error) {
        console.error("Gagal memuat kategori:", error);
      }
    }

    loadCategories();
  }, []);

  return (
    <section className="relative z-30 -mt-7 px-5 pb-2">
      <div className="mx-auto max-w-7xl">
        <div className="rounded-full border border-red-100 bg-white p-2 shadow-[0_5px_18px_rgba(220,38,38,0.08)]">
          <div
            className="flex items-center gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{
              WebkitOverflowScrolling: "touch",
              overscrollBehaviorX: "contain",
            }}
          >
            <Link
              href="/katalog"
              className={`shrink-0 rounded-full px-6 py-3 text-xs font-semibold transition-colors duration-200 sm:text-sm ${
                !activeCategory
                  ? "bg-[#DC2626] text-white"
                  : "text-gray-600 hover:bg-[#FEE2E2] hover:text-[#DC2626]"
              }`}
            >
              Semua Produk
            </Link>

            {categories.map((category) => {
              const active = activeCategory === category.slug;

              return (
                <Link
                  key={category.id}
                  href={`/katalog?kategori=${encodeURIComponent(category.slug)}`}
                  className={`shrink-0 rounded-full px-5 py-3 text-xs font-medium transition-colors duration-200 sm:text-sm ${
                    active
                      ? "bg-[#DC2626] text-white"
                      : "text-gray-600 hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                  }`}
                >
                  {category.name}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-center gap-2 text-[10px] tracking-wide text-[#DC2626] sm:hidden">
          <span>Geser untuk melihat kategori lainnya</span>
          <span className="animate-pulse">→</span>
        </div>
      </div>
    </section>
  );
}

export default function CategoryIndex() {
  return (
    <Suspense
      fallback={
        <div className="relative z-30 -mt-7 px-5 pb-2">
          <div className="mx-auto h-14 max-w-7xl animate-pulse rounded-full bg-red-50" />
        </div>
      }
    >
      <CategoryIndexContent />
    </Suspense>
  );
}
