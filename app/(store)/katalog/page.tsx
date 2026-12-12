
"use client";

import { useEffect, useMemo, useState } from "react";

import CatalogHeader from "@/components/katalog/CatalogHeader";
import CatalogSidebar from "@/components/katalog/CatalogSidebar";
import CatalogToolbar from "@/components/katalog/CatalogToolbar";
import CatalogProductGrid from "@/components/katalog/CatalogProductGrid";
import ProductDetail from "@/components/katalog/ProductDetail";

import type {
  CatalogCategory,
  CatalogProduct,
} from "@/components/katalog/types";

export default function KatalogPage() {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [selectedProductSlug, setSelectedProductSlug] = useState("");

  // Menandakan URL sudah selesai dibaca
  const [urlReady, setUrlReady] = useState(false);

  const [detailProduct, setDetailProduct] =
    useState<CatalogProduct | null>(null);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("default");

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState("");

  // Drawer filter mobile
  const [filterOpen, setFilterOpen] = useState(false);

  // Sinkronisasi URL
  useEffect(() => {
    const syncUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setSelectedProductSlug(params.get("produk") || "");
      setUrlReady(true);
    };

    syncUrl();
    window.addEventListener("popstate", syncUrl);

    return () => {
      window.removeEventListener("popstate", syncUrl);
    };
  }, []);

  // Mengambil seluruh katalog
  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        setLoadingProducts(true);
        setError("");

        const response = await fetch("/api/public/katalog", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Gagal mengambil data katalog."
          );
        }

        if (active) {
          setProducts(result.data || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat katalog."
          );
        }
      } finally {
        if (active) setLoadingProducts(false);
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  // Mengambil detail produk
  useEffect(() => {
    if (!selectedProductSlug) {
      setDetailProduct(null);
      return;
    }

    let active = true;

    async function loadDetail() {
      try {
        setLoadingDetail(true);
        setError("");

        const response = await fetch(
          `/api/public/katalog?produk=${encodeURIComponent(
            selectedProductSlug
          )}`,
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Produk tidak ditemukan."
          );
        }

        if (active) {
          setDetailProduct(result.data);
        }
      } catch (err) {
        if (active) {
          setDetailProduct(null);
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat detail produk."
          );
        }
      } finally {
        if (active) setLoadingDetail(false);
      }
    }

    loadDetail();

    return () => {
      active = false;
    };
  }, [selectedProductSlug]);

  // Kunci scroll saat drawer terbuka
  useEffect(() => {
    if (!filterOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [filterOpen]);

  // Update URL
  function updateUrl(productSlug = "") {
    const url = productSlug
      ? `/katalog?produk=${encodeURIComponent(productSlug)}`
      : "/katalog";

    window.history.pushState({}, "", url);
    setSelectedProductSlug(productSlug);
  }

  // Klik produk
  function handleProductClick(product: CatalogProduct) {
    setFilterOpen(false);
    updateUrl(product.slug);
    setDetailProduct(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Kembali ke katalog
  function handleBackToCatalog() {
    updateUrl("");
    setDetailProduct(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Kategori dari seluruh produk
  const categories: CatalogCategory[] = useMemo(() => {
    const map = new Map<string, CatalogCategory>();

    products.forEach((product) => {
      if (product.category?.id && product.category.name) {
        map.set(product.category.id, {
          id: product.category.id,
          name: product.category.name,
        });
      }
    });

    return Array.from(map.values());
  }, [products]);

  // Filter dan pencarian
  const filteredProducts = useMemo(() => {
    let result = [...products];

    const keyword = search.trim().toLowerCase();

    if (keyword) {
      result = result.filter((product) =>
        product.name.toLowerCase().includes(keyword)
      );
    }

    if (selectedCategory) {
      result = result.filter(
        (product) => product.category?.id === selectedCategory
      );
    }

    if (minPrice !== "") {
      result = result.filter(
        (product) => product.priceFrom >= Number(minPrice)
      );
    }

    if (maxPrice !== "") {
      result = result.filter(
        (product) => product.priceFrom <= Number(maxPrice)
      );
    }

    switch (sort) {
      case "low":
        result.sort((a, b) => a.priceFrom - b.priceFrom);
        break;

      case "high":
        result.sort((a, b) => b.priceFrom - a.priceFrom);
        break;

      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return result;
  }, [
    products,
    search,
    selectedCategory,
    minPrice,
    maxPrice,
    sort,
  ]);

  // Reset filter
  function handleResetFilter() {
    setSearch("");
    setSelectedCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("default");
  }

  const activeFilterCount = [
    selectedCategory !== "",
    minPrice !== "",
    maxPrice !== "",
    sort !== "default",
  ].filter(Boolean).length;

  const sidebarProps = {
    categories,
    selectedCategory,
    onCategoryChange: setSelectedCategory,
    minPrice,
    maxPrice,
    onMinChange: setMinPrice,
    onMaxChange: setMaxPrice,
    sort,
    onSortChange: setSort,
    onReset: handleResetFilter,
  };

  return (
    <main className="min-h-screen bg-[#FFFCFB]">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-12">

        {/* TUNGGU URL SELESAI DIBACA */}
        {!urlReady ? (
          <div className="py-24 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#FEE2E2] border-t-[#DC2626]" />
            <p className="mt-4 text-sm text-gray-500">
              Memuat halaman...
            </p>
          </div>
        ) : selectedProductSlug ? (

          /* HALAMAN DETAIL PRODUK */
          loadingDetail ? (
            <div className="py-24 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#FEE2E2] border-t-[#DC2626]" />
              <p className="mt-4 text-sm text-gray-500">
                Memuat detail produk...
              </p>
            </div>
          ) : detailProduct ? (
<ProductDetail
  product={detailProduct}
  onBack={handleBackToCatalog}
  relatedProducts={products
    .filter(
      (item) =>
        item.category?.id === detailProduct.category?.id &&
        item.id !== detailProduct.id
    )
    .slice(0, 4)}
  onProductClick={handleProductClick}
/>
          ) : (
            <div className="rounded-2xl border border-[#FEE2E2] bg-white p-10 text-center">
              <p className="text-xl font-semibold text-gray-800">
                Produk tidak ditemukan
              </p>

              <p className="mt-2 text-sm text-gray-500">
                {error || "Produk tidak tersedia."}
              </p>

              <button
                onClick={handleBackToCatalog}
                className="mt-5 rounded-xl bg-[#DC2626] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#B91C1C]"
              >
                Kembali ke Katalog
              </button>
            </div>
          )
        ) : (

          /* HALAMAN KATALOG */
          <>
            <CatalogHeader
              search={search}
              onSearchChange={setSearch}
            />

            {error && (
              <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">

              {/* SIDEBAR DESKTOP */}
              <aside className="sticky top-26 hidden lg:block">
                <CatalogSidebar {...sidebarProps} />
              </aside>

              {/* KONTEN KATALOG */}
              <section className="min-w-0">

                {/* TOOLBAR MOBILE */}
                <div className="mb-4 flex items-center justify-between lg:hidden">
                  <span className="text-sm font-medium text-gray-500">
                    Menampilkan{" "}
                    <span className="font-semibold text-gray-800">
                      {filteredProducts.length}
                    </span>{" "}
                    produk
                  </span>

                  <button
                    type="button"
                    onClick={() => setFilterOpen(true)}
                    className="flex items-center gap-2 rounded-lg border border-[#FEE2E2] bg-white px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:bg-red-50"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    >
                      <path
                        d="M4 7h16M7 12h10m-7 5h4"
                        strokeLinecap="round"
                      />
                    </svg>

                    Filter

                    {activeFilterCount > 0 && (
                      <span className="text-xs text-[#DC2626]">
                        ({activeFilterCount})
                      </span>
                    )}
                  </button>
                </div>

                <CatalogToolbar total={filteredProducts.length} />

                {loadingProducts ? (
                  <div className="py-24 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#FEE2E2] border-t-[#DC2626]" />
                    <p className="mt-4 text-sm text-gray-500">
                      Memuat semua produk...
                    </p>
                  </div>
                ) : (
                  <CatalogProductGrid
                    products={filteredProducts}
                    onProductClick={handleProductClick}
                  />
                )}
              </section>
            </div>
          </>
        )}
      </div>

      {/* DRAWER FILTER MOBILE */}
      {filterOpen && !selectedProductSlug && (
        <div className="fixed inset-0 z-[100] lg:hidden">

          {/* BACKDROP */}
          <button
            type="button"
            aria-label="Tutup filter"
            onClick={() => setFilterOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />

          {/* PANEL */}
          <div className="absolute inset-x-0 bottom-0 max-h-[88dvh] animate-[slideUp_0.3s_ease-out] overflow-y-auto rounded-t-[24px] bg-[#FFFCFB] shadow-2xl">

            {/* HEADER DRAWER */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#FEE2E2] bg-[#FFFCFB] px-5 py-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  Filter Produk
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Atur pencarian sesuai kebutuhan
                </p>
              </div>

              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                aria-label="Tutup"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FEE2E2] text-gray-600 transition hover:bg-red-50"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path
                    d="m18 6-12 12M6 6l12 12"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            {/* FILTER CONTENT */}
            <div className="p-4">
              <CatalogSidebar {...sidebarProps} />
            </div>

            {/* FOOTER DRAWER */}
            <div className="sticky bottom-0 border-t border-[#FEE2E2] bg-white p-4">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleResetFilter}
                  className="flex-1 rounded-xl border border-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#DC2626] transition hover:bg-red-50"
                >
                  Reset
                </button>

                <button
                  type="button"
                  onClick={() => setFilterOpen(false)}
                  className="flex-[2] rounded-xl bg-[#DC2626] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#B91C1C]"
                >
                  Terapkan Filter ({filteredProducts.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes slideUp {
          from {
            transform: translateY(100%);
            opacity: 0.7;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </main>
  );
}
