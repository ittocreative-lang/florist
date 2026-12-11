
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Loader2,
  PackageOpen,
} from "lucide-react";

type Product = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  category: string;
  image: string | null;
  startingPrice: number;
};

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/public/produk-unggulan",
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Gagal mengambil produk."
          );
        }

        if (!cancelled) {
          setProducts(result.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Terjadi kesalahan."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  function formatRupiah(price: number) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(price);
  }

  return (
    <section
      id="produk-unggulan"
      className="bg-[#fffaf9] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">

        {/* HEADER */}
        <div className="mb-12 text-center">
          <h2 className="mt-4 font-serif text-3xl font-semibold text-[#38292d] sm:text-4xl">
            Produk Unggulan
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-gray-500">
            Temukan rangkaian bunga pilihan untuk setiap momen
            istimewa Anda.
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-600">
            {error}
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && products.length === 0 && (
          <div className="rounded-2xl border border-dashed border-rose-200 bg-white px-5 py-14 text-center">
            <PackageOpen className="mx-auto h-10 w-10 text-rose-400" />

            <h3 className="mt-4 font-semibold text-gray-800">
              Belum ada produk unggulan
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Silakan lihat seluruh produk yang tersedia di katalog.
            </p>
          </div>
        )}

        {/* PRODUCT GRID */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/katalog?produk=${encodeURIComponent(product.slug)}`}
                className="group overflow-hidden rounded-2xl border border-rose-100/70 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-100/60"
              >
                {/* IMAGE */}
                <div className="relative aspect-[4/5] overflow-hidden bg-rose-50">
                  <img
                    src={
                      product.image ||
                      "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=700&q=85"
                    }
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-medium text-rose-600 shadow-sm">
                    {product.category}
                  </span>
                </div>

                {/* PRODUCT INFO */}
                <div className="p-4 sm:p-5">
                  <h3 className="line-clamp-1 text-sm font-bold text-[#38292d] sm:text-base">
                    {product.name}
                  </h3>

                  {product.description && (
                    <p className="mt-2 line-clamp-2 min-h-[36px] text-xs leading-5 text-gray-500">
                      {product.description}
                    </p>
                  )}

                  {/* PRICE */}
                  <div className="mt-4 border-t border-gray-100 pt-3">
                    <p className="text-[10px] text-gray-400">
                      Mulai dari
                    </p>

                    <p className="mt-1 text-sm font-bold text-rose-600 sm:text-base">
                      {formatRupiah(product.startingPrice)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-gray-700 transition group-hover:text-rose-600">
                    Lihat Produk
                    <ArrowRight
                      size={15}
                      className="transition group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* ALL PRODUCTS - ALWAYS VISIBLE */}
        <div className="mt-12 text-center">
          <Link
            href="/katalog"
            className="inline-flex items-center gap-3 rounded-full bg-rose-600 px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-rose-200/50 transition hover:-translate-y-0.5 hover:bg-rose-700"
          >
            Lihat Semua Produk
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
