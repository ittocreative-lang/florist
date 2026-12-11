
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Pencil,
  Power,
  RefreshCw,
  Package,
  CheckCircle2,
  CircleX,
  Filter,
  ImageIcon,
  Flower2,
} from "lucide-react";

type Produk = {
  id: number;
  name: string;
  slug: string;
  categoryId: number;
  description: string | null;
  isActive: boolean;
  category?: { name: string };
  images?: {
    imageUrl: string;
    isPrimary: boolean;
  }[];
  _count?: { branchProducts: number };
};

type Kategori = {
  id: number;
  name: string;
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-rose-400 focus:ring-4 focus:ring-rose-50";

export default function ProdukPage() {
  const [produk, setProduk] = useState<Produk[]>([]);
  const [kategori, setKategori] = useState<Kategori[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const [pRes, kRes] = await Promise.all([
        fetch("/api/admin/produk", { cache: "no-store" }),
        fetch("/api/admin/kategori", { cache: "no-store" }),
      ]);

      const [p, k] = await Promise.all([
        pRes.json(),
        kRes.json(),
      ]);

      if (!pRes.ok) {
        throw new Error(p.message || "Gagal mengambil produk.");
      }

      if (!kRes.ok) {
        throw new Error(k.message || "Gagal mengambil kategori.");
      }

      setProduk(p.data || []);
      setKategori(k.data || []);
      setMessage("");
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Gagal memuat data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function toggleStatus(item: Produk) {
    const next = !item.isActive;

    if (
      !window.confirm(
        `${next ? "Aktifkan" : "Nonaktifkan"} produk "${item.name}"?`
      )
    ) {
      return;
    }

    setUpdatingId(item.id);
    setMessage("");

    try {
      const fd = new FormData();

      fd.append("id", String(item.id));
      fd.append("name", item.name);
      fd.append("categoryId", String(item.categoryId));
      fd.append("description", item.description || "");
      fd.append("isActive", String(next));

      const res = await fetch("/api/admin/produk", {
        method: "PATCH",
        body: fd,
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(
          result.message || "Gagal mengubah status."
        );
      }

      await loadData();
    } catch (e) {
      setMessage(
        e instanceof Error
          ? e.message
          : "Gagal mengubah status."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const filtered = produk.filter((p) => {
    const keyword = search.toLowerCase();

    const matchSearch = `${p.name} ${
      p.description || ""
    } ${p.slug}`
      .toLowerCase()
      .includes(keyword);

    const matchCategory =
      categoryFilter === "all" ||
      String(p.categoryId) === categoryFilter;

    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && p.isActive) ||
      (statusFilter === "inactive" && !p.isActive);

    return matchSearch && matchCategory && matchStatus;
  });

  const active = produk.filter((p) => p.isActive).length;
  const inactive = produk.length - active;

  return (
    <main className="min-h-screen space-y-6 bg-[#fafafa] p-4 text-gray-900 sm:p-6 lg:p-8">

      {/* HEADER */}
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-gray-400">
            <span>Manajemen</span>
            <span>/</span>
            <span className="font-semibold text-rose-600">
              Produk
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
              <Flower2 size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                Master Produk
              </h1>
              <p className="mt-0.5 text-sm text-gray-500">
                Kelola produk karangan bunga dan katalog florist.
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/admin/produk/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-rose-200 transition hover:bg-rose-700 active:scale-[0.98]"
        >
          <Plus size={18} />
          Tambah Produk
        </Link>
      </header>

      {/* ERROR MESSAGE */}
      {message && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{message}</span>
          <button
            onClick={() => setMessage("")}
            className="font-semibold hover:text-red-900"
          >
            Tutup
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Produk
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight">
                {produk.length}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Seluruh produk terdaftar
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Package size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Produk Aktif
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-green-600">
                {active}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Produk tersedia di katalog
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <CheckCircle2 size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Produk Nonaktif
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-gray-500">
                {inactive}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Produk tidak ditampilkan
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
              <CircleX size={23} />
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT TABLE */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* TOOLBAR */}
        <div className="border-b border-gray-100 p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="font-semibold text-gray-900">
              Daftar Produk
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Lihat dan kelola seluruh produk florist.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_220px_180px_auto]">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                className={`${inputClass} pl-10`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama produk atau slug..."
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                className={`${inputClass} pl-10`}
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value)
                }
              >
                <option value="all">Semua Kategori</option>
                {kategori.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name}
                  </option>
                ))}
              </select>
            </div>

            <select
              className={inputClass}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
            </select>

            <button
              onClick={loadData}
              disabled={loading}
              title="Muat ulang data"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              <span className="md:hidden">Refresh</span>
            </button>
          </div>
        </div>

        {/* TABLE */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw
              size={28}
              className="animate-spin text-rose-500"
            />
            <p className="mt-4 text-sm text-gray-500">
              Memuat data produk...
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-400">
              <ImageIcon size={30} />
            </div>
            <h3 className="mt-4 font-semibold text-gray-800">
              {produk.length === 0
                ? "Belum Ada Produk"
                : "Produk Tidak Ditemukan"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-gray-400">
              {produk.length === 0
                ? "Mulai tambahkan produk untuk mengisi katalog florist."
                : "Coba ubah kata kunci pencarian atau filter kategori."}
            </p>

            {produk.length === 0 && (
              <Link
                href="/admin/produk/new"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                <Plus size={17} />
                Tambah Produk
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50/80 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-4">Produk</th>
                  <th className="px-5 py-4">Kategori</th>
                  <th className="px-5 py-4">Slug</th>
                  <th className="px-5 py-4 text-center">
                    Cabang
                  </th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filtered.map((item) => {
                  const img =
                    item.images?.find((i) => i.isPrimary)
                      ?.imageUrl ||
                    item.images?.[0]?.imageUrl;

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-rose-50/30"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {img ? (
                            <img
                              src={img}
                              alt={item.name}
                              className="h-12 w-12 rounded-xl border border-gray-100 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-300">
                              <Flower2 size={22} />
                            </div>
                          )}

                          <div>
                            <p className="font-semibold text-gray-800">
                              {item.name}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              ID: #{item.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                          {item.category?.name || "-"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        {item.slug}
                      </td>

                      <td className="px-5 py-4 text-center">
                        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600">
                          {item._count?.branchProducts || 0} cabang
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                            item.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              item.isActive
                                ? "bg-green-500"
                                : "bg-gray-400"
                            }`}
                          />
                          {item.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-center gap-2">
                          <Link
                            href={`/admin/produk/${item.id}`}
                            title="Edit produk"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Pencil size={16} />
                          </Link>

                          <button
                            onClick={() => toggleStatus(item)}
                            disabled={updatingId === item.id}
                            title={
                              item.isActive
                                ? "Nonaktifkan produk"
                                : "Aktifkan produk"
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                          >
                            {updatingId === item.id ? (
                              <RefreshCw
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <Power size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* FOOTER */}
        <div className="flex flex-col justify-between gap-2 border-t border-gray-100 px-5 py-4 text-xs text-gray-400 sm:flex-row sm:items-center">
          <span>
            Menampilkan{" "}
            <strong className="text-gray-700">
              {filtered.length}
            </strong>{" "}
            dari{" "}
            <strong className="text-gray-700">
              {produk.length}
            </strong>{" "}
            produk
          </span>

          <span>
            {active} aktif · {inactive} nonaktif
          </span>
        </div>
      </section>
    </main>
  );
}
