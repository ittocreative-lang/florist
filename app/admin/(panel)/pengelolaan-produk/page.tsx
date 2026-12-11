"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Store,
  Package,
  Tags,
  Pencil,
  Plus,
  X,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Power,
  Flower2,
  MapPin,
} from "lucide-react";

type Branch = {
  id: number;
  name: string;
  address: string | null;
  whatsapp: string;
};

type Category = {
  id: number;
  name: string;
};

type ProductImage = {
  id: number;
  imageUrl: string;
  isPrimary: boolean;
};

type BranchProduct = {
  id: number;
  price: string | number;
  isAvailable: boolean;
};

type Product = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  category: Category;
  images: ProductImage[];
  branchProducts: BranchProduct[];
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100";

const formatRupiah = (value: number | string) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function PengelolaanProdukPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [branchId, setBranchId] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [price, setPrice] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] =
    useState<"success" | "error">("success");

  function showMessage(
    text: string,
    type: "success" | "error" = "success"
  ) {
    setMessage(text);
    setMessageType(type);
  }

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const url = branchId
        ? `/api/admin/pengelolaan-produk?branchId=${branchId}`
        : "/api/admin/pengelolaan-produk";

      const response = await fetch(url, { cache: "no-store" });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengambil data.");
      }

      setBranches(result.branches || []);
      setProducts(result.products || []);
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Terjadi kesalahan.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const categories = useMemo(() => {
    const unique = new Map<number, string>();

    products.forEach((product) => {
      unique.set(product.category.id, product.category.name);
    });

    return Array.from(unique.entries()).map(([id, name]) => ({
      id,
      name,
    }));
  }, [products]);

  const configuredCount = products.filter(
    (product) => product.branchProducts.length > 0
  ).length;

  const availableCount = products.filter(
    (product) => product.branchProducts[0]?.isAvailable
  ).length;

  const unavailableCount = products.filter(
    (product) =>
      product.branchProducts.length > 0 &&
      !product.branchProducts[0].isAvailable
  ).length;

  const filteredProducts = products.filter((product) => {
    const matchSearch = [
      product.name,
      product.description || "",
      product.category.name,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchCategory =
      categoryFilter === "all" ||
      String(product.category.id) === categoryFilter;

    const branchProduct = product.branchProducts[0];

    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "configured" && !!branchProduct) ||
      (statusFilter === "unconfigured" && !branchProduct) ||
      (statusFilter === "available" && branchProduct?.isAvailable) ||
      (statusFilter === "unavailable" &&
        branchProduct &&
        !branchProduct.isAvailable);

    return matchSearch && matchCategory && matchStatus;
  });

  function openForm(product: Product) {
    const branchProduct = product.branchProducts[0];

    setSelectedProduct(product);
    setPrice(branchProduct ? String(branchProduct.price) : "");
    setIsAvailable(branchProduct?.isAvailable ?? true);
    setShowForm(true);
    setMessage("");
  }

  function closeForm() {
    setShowForm(false);
    setSelectedProduct(null);
    setPrice("");
    setIsAvailable(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!branchId || !selectedProduct) {
      showMessage("Pilih cabang dan produk terlebih dahulu.", "error");
      return;
    }

    const numericPrice = Number(price);

    if (!price.trim() || !Number.isFinite(numericPrice) || numericPrice < 0) {
      showMessage("Masukkan harga yang valid.", "error");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/pengelolaan-produk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          branchId: Number(branchId),
          productId: selectedProduct.id,
          price: numericPrice,
          isAvailable,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal menyimpan pengaturan produk."
        );
      }

      closeForm();
      await loadData();
      showMessage(result.message || "Pengaturan produk berhasil disimpan.");
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Terjadi kesalahan.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen space-y-6 bg-[#f7f7f9] p-6 text-gray-900 md:p-8">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-gray-400">
            <span>Manajemen</span>
            <span>/</span>
            <span className="text-rose-600">Produk Cabang</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Pengelolaan Produk Cabang
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Atur harga dan ketersediaan produk di setiap cabang.
          </p>
        </div>
      </div>

      {/* NOTIFIKASI */}
      {message && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
            messageType === "success"
              ? "border-green-100 bg-green-50 text-green-700"
              : "border-red-100 bg-red-50 text-red-700"
          }`}
        >
          <div className="flex items-center gap-2">
            {messageType === "success" ? (
              <CheckCircle2 size={17} />
            ) : (
              <AlertCircle size={17} />
            )}
            {message}
          </div>

          <button onClick={() => setMessage("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* PILIH CABANG */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Pilih Cabang
        </label>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Store
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <select
              value={branchId}
              onChange={(e) => {
                setBranchId(e.target.value);
                setCategoryFilter("all");
                setStatusFilter("all");
                setSearch("");
              }}
              className={`${inputClass} pl-10`}
            >
              <option value="">Pilih cabang untuk mengelola produk</option>

              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {branchId && (
          <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
            <MapPin size={14} />
            Pengaturan yang ditampilkan hanya berlaku untuk cabang terpilih.
          </div>
        )}
      </div>

      {/* STATISTIK */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Master Produk</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {branchId ? products.length : "-"}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Produk aktif di pusat
              </p>
            </div>

            <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
              <Package size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Sudah Diatur</p>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {branchId ? configuredCount : "-"}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Memiliki harga cabang
              </p>
            </div>

            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CheckCircle2 size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Produk Tersedia</p>
              <p className="mt-2 text-3xl font-bold text-blue-600">
                {branchId ? availableCount : "-"}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {branchId ? `${unavailableCount} tidak tersedia` : "Pilih cabang"}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Store size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* DAFTAR PRODUK */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5">
          <div>
            <h2 className="font-semibold text-gray-900">
              Daftar Produk Cabang
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Atur harga jual dan ketersediaan produk untuk cabang ini.
            </p>
          </div>

          {branchId && (
            <div className="flex flex-col gap-2 lg:flex-row">
              <div className="relative flex-1">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama produk..."
                  className={`${inputClass} py-2.5 pl-10`}
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={`${inputClass} py-2.5 lg:w-52`}
              >
                <option value="all">Semua Kategori</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`${inputClass} py-2.5 lg:w-52`}
              >
                <option value="all">Semua Pengaturan</option>
                <option value="configured">Sudah diatur</option>
                <option value="unconfigured">Belum diatur</option>
                <option value="available">Tersedia</option>
                <option value="unavailable">Tidak tersedia</option>
              </select>
            </div>
          )}
        </div>

        {!branchId ? (
          <div className="p-14 text-center">
            <Store
              size={42}
              className="mx-auto text-gray-300"
            />

            <p className="mt-3 font-semibold text-gray-700">
              Pilih Cabang Terlebih Dahulu
            </p>

            <p className="mt-1 text-sm text-gray-400">
              Pilih cabang di atas untuk melihat dan mengatur produknya.
            </p>
          </div>
        ) : loading ? (
          <div className="p-14 text-center text-sm text-gray-500">
            <RefreshCw
              size={25}
              className="mx-auto mb-3 animate-spin text-rose-500"
            />
            Memuat produk cabang...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-14 text-center">
            <Flower2
              size={42}
              className="mx-auto text-gray-300"
            />

            <p className="mt-3 font-semibold text-gray-700">
              Produk tidak ditemukan
            </p>

            <p className="mt-1 text-sm text-gray-400">
              Coba ubah kata kunci atau filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Produk</th>
                  <th className="px-5 py-4">Kategori</th>
                  <th className="px-5 py-4">Harga Cabang</th>
                  <th className="px-5 py-4">Ketersediaan</th>
                  <th className="px-5 py-4 text-center">Aksi</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredProducts.map((item) => {
                  const branchProduct = item.branchProducts[0];
                  const image =
                    item.images?.find((img) => img.isPrimary)?.imageUrl ||
                    item.images?.[0]?.imageUrl;

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-gray-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-rose-50 text-rose-600">
                            {image ? (
                              <img
                                src={image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package size={21} />
                            )}
                          </div>

                          <div>
                            <p className="font-semibold text-gray-800">
                              {item.name}
                            </p>
                            <p className="mt-0.5 text-xs text-gray-400">
                              ID: #{item.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700">
                          <Tags size={13} />
                          {item.category.name}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {branchProduct ? (
                          <span className="font-semibold text-gray-800">
                            {formatRupiah(branchProduct.price)}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">
                            Belum diatur
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {branchProduct ? (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                              branchProduct.isAvailable
                                ? "bg-green-50 text-green-700"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                branchProduct.isAvailable
                                  ? "bg-green-500"
                                  : "bg-gray-400"
                              }`}
                            />
                            {branchProduct.isAvailable
                              ? "Tersedia"
                              : "Tidak tersedia"}
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                            Belum diatur
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-center">
                          <button
                            onClick={() => openForm(item)}
                            title="Atur produk cabang"
                            className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          >
                            {branchProduct ? (
                              <Pencil size={15} />
                            ) : (
                              <Plus size={15} />
                            )}
                            {branchProduct ? "Edit" : "Atur Produk"}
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

        <div className="flex flex-col justify-between gap-2 border-t border-gray-100 px-5 py-4 text-xs text-gray-400 sm:flex-row">
          <span>
            {branchId
              ? `Menampilkan ${filteredProducts.length} dari ${products.length} produk`
              : "Belum ada cabang dipilih"}
          </span>

          {branchId && (
            <span>
              {configuredCount} sudah diatur · {products.length - configuredCount} belum diatur
            </span>
          )}
        </div>
      </div>

      {/* MODAL ATUR PRODUK */}
      {showForm && selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) {
              closeForm();
            }
          }}
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="font-bold text-gray-900">
                  Atur Produk Cabang
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Tentukan harga dan ketersediaan produk.
                </p>
              </div>

              <button
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">
                {selectedProduct.images?.[0]?.imageUrl ? (
                  <img
                    src={
                      selectedProduct.images.find((img) => img.isPrimary)
                        ?.imageUrl ||
                      selectedProduct.images[0].imageUrl
                    }
                    alt={selectedProduct.name}
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                    <Package size={22} />
                  </div>
                )}

                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    {selectedProduct.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {selectedProduct.category.name}
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Cabang
                </label>

                <input
                  value={
                    branches.find((branch) => String(branch.id) === branchId)
                      ?.name || ""
                  }
                  readOnly
                  className={`${inputClass} bg-gray-50`}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Harga Jual Cabang (Rp) *
                </label>

                <input
                  type="number"
                  min="0"
                  step="1000"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Contoh: 450000"
                  className={inputClass}
                />

                {price && Number(price) >= 0 && (
                  <p className="mt-1.5 text-xs text-rose-600">
                    Preview: {formatRupiah(price)}
                  </p>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="h-4 w-4 accent-rose-600"
                />

                <div>
                  <p className="text-sm font-medium text-gray-700">
                    Produk Tersedia
                  </p>
                  <p className="text-xs text-gray-400">
                    Jika tidak dicentang, produk tidak tersedia di cabang ini.
                  </p>
                </div>
              </label>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  disabled={saving}
                  onClick={closeForm}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && (
                    <RefreshCw size={15} className="animate-spin" />
                  )}

                  {saving ? "Menyimpan..." : "Simpan Pengaturan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
