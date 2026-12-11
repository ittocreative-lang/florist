"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Tags,
  Pencil,
  Power,
  X,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Flower2,
} from "lucide-react";

type Kategori = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
  createdAt: string;
};

const initialForm = {
  name: "",
  description: "",
  image: "",
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100";

const defaultCategories = [
  {
    name: "Bunga Papan",
    description: "Karangan bunga papan untuk berbagai acara dan ucapan.",
  },
  {
    name: "Bunga Papan Pernikahan",
    description: "Karangan bunga untuk ucapan pernikahan dan happy wedding.",
  },
  {
    name: "Bunga Papan Duka Cita",
    description: "Karangan bunga untuk ucapan belasungkawa.",
  },
  {
    name: "Standing Flower",
    description: "Rangkaian bunga berdiri untuk berbagai acara.",
  },
  {
    name: "Hand Bouquet",
    description: "Buket bunga tangan untuk hadiah dan perayaan.",
  },
  {
    name: "Flower Box",
    description: "Rangkaian bunga dalam kotak untuk hadiah.",
  },
];

export default function KategoriPage() {
  const [kategori, setKategori] = useState<Kategori[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const [form, setForm] = useState(initialForm);

  function showMessage(
    text: string,
    type: "success" | "error" = "success"
  ) {
    setMessage(text);
    setMessageType(type);
  }

  // Ambil data kategori
  const loadKategori = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch("/api/admin/kategori");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengambil kategori.");
      }

      setKategori(result.data || []);
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Terjadi kesalahan.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadKategori();
  }, [loadKategori]);

  // Form tambah
  function openAddForm() {
    setEditingId(null);
    setForm(initialForm);
    setShowForm(true);
    setMessage("");
  }

  // Form edit
  function openEditForm(item: Kategori) {
    setEditingId(item.id);

    setForm({
      name: item.name,
      description: item.description || "",
      image: item.image || "",
    });

    setShowForm(true);
    setMessage("");
  }

  // Simpan kategori
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setMessage("");

    try {
      const isEditing = editingId !== null;

      const response = await fetch("/api/admin/kategori", {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          ...(isEditing ? { id: editingId } : {}),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menyimpan kategori.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);

      showMessage(
        isEditing
          ? "Kategori berhasil diperbarui."
          : "Kategori berhasil ditambahkan."
      );

      await loadKategori();
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Terjadi kesalahan.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  // Aktif / nonaktif
  async function toggleStatus(item: Kategori) {
    const nextStatus = !item.isActive;

    const confirmation = window.confirm(
      nextStatus
        ? `Aktifkan kategori "${item.name}"?`
        : `Nonaktifkan kategori "${item.name}"?`
    );

    if (!confirmation) return;

    setUpdatingId(item.id);

    try {
      const response = await fetch("/api/admin/kategori", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: item.id,
          isActive: nextStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengubah status.");
      }

      showMessage(
        nextStatus
          ? "Kategori berhasil diaktifkan."
          : "Kategori berhasil dinonaktifkan."
      );

      await loadKategori();
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Terjadi kesalahan.",
        "error"
      );
    } finally {
      setUpdatingId(null);
    }
  }

  // Pencarian
  const filteredKategori = kategori.filter((item) =>
    [item.name, item.description || ""]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalAktif = kategori.filter((item) => item.isActive).length;
  const totalNonaktif = kategori.length - totalAktif;

  return (
    <div className="min-h-screen space-y-6 bg-[#f7f7f9] p-6 text-gray-900 md:p-8">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-gray-400">
            <span>Manajemen</span>
            <span>/</span>
            <span className="text-rose-600">Kategori</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Master Kategori
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Kelola kategori karangan bunga dan produk florist.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
        >
          <Plus size={18} />
          Tambah Kategori
        </button>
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

      {/* STATISTIK */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Kategori</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {kategori.length}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Seluruh kategori
              </p>
            </div>

            <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
              <Tags size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Kategori Aktif</p>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {totalAktif}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Siap digunakan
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
              <p className="text-sm text-gray-500">Kategori Nonaktif</p>
              <p className="mt-2 text-3xl font-bold text-gray-500">
                {totalNonaktif}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Tidak ditampilkan
              </p>
            </div>

            <div className="rounded-xl bg-gray-100 p-3 text-gray-500">
              <Tags size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* DAFTAR KATEGORI */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              Daftar Kategori
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Kategori produk yang tersedia di sistem.
            </p>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kategori..."
                className={`${inputClass} py-2.5 pl-10 pr-4 sm:w-64`}
              />
            </div>

            <button
              onClick={loadKategori}
              disabled={loading}
              title="Muat ulang"
              className="rounded-xl border border-gray-200 px-3 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-14 text-center text-sm text-gray-500">
            <RefreshCw
              size={25}
              className="mx-auto mb-3 animate-spin text-rose-500"
            />
            Memuat kategori...
          </div>
        ) : filteredKategori.length === 0 ? (
          <div className="p-14 text-center">
            <Flower2
              size={42}
              className="mx-auto text-gray-300"
            />

            <p className="mt-3 font-semibold text-gray-700">
              {search ? "Kategori tidak ditemukan" : "Belum ada kategori"}
            </p>

            <p className="mt-1 text-sm text-gray-400">
              {search
                ? "Coba kata kunci lainnya."
                : "Tambahkan kategori produk pertama."}
            </p>

            {!search && (
              <button
                onClick={openAddForm}
                className="mt-4 text-sm font-semibold text-rose-600"
              >
                + Tambah Kategori
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Kategori</th>
                  <th className="px-5 py-4">Deskripsi</th>
                  <th className="px-5 py-4">Slug</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Aksi</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredKategori.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-gray-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-rose-50 text-rose-600">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Flower2 size={21} />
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

                    <td className="max-w-xs px-5 py-4 text-gray-600">
                      <p className="line-clamp-2">
                        {item.description || "-"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
                        {item.slug}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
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
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditForm(item)}
                          title="Edit kategori"
                          className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => toggleStatus(item)}
                          disabled={updatingId === item.id}
                          title={
                            item.isActive
                              ? "Nonaktifkan kategori"
                              : "Aktifkan kategori"
                          }
                          className={`rounded-lg border p-2 transition disabled:opacity-50 ${
                            item.isActive
                              ? "border-gray-200 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                              : "border-green-200 bg-green-50 text-green-600 hover:bg-green-100"
                          }`}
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
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-gray-100 px-5 py-4 text-xs text-gray-400 sm:flex-row">
          <span>
            Menampilkan {filteredKategori.length} dari {kategori.length} kategori
          </span>
          <span>
            {totalAktif} aktif · {totalNonaktif} nonaktif
          </span>
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) {
              setShowForm(false);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">

            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-5">
              <div>
                <h2 className="font-bold text-gray-900">
                  {editingId ? "Edit Kategori" : "Tambah Kategori"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {editingId
                    ? "Perbarui informasi kategori."
                    : "Masukkan informasi kategori baru."}
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 p-5"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Nama Kategori *
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Contoh: Bunga Papan"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Deskripsi
                </label>

                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                  placeholder="Jelaskan kategori produk..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  URL Gambar Kategori
                </label>

                <input
                  type="url"
                  value={form.image}
                  onChange={(e) =>
                    setForm({ ...form, image: e.target.value })
                  }
                  placeholder="https://contoh.com/gambar.jpg"
                  className={inputClass}
                />

                <p className="mt-1 text-xs text-gray-400">
                  Opsional. Masukkan alamat gambar yang dapat diakses publik.
                </p>

                {form.image && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-gray-200">
                    <img
                      src={form.image}
                      alt="Preview kategori"
                      className="h-36 w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowForm(false)}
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

                  {saving
                    ? "Menyimpan..."
                    : editingId
                      ? "Simpan Perubahan"
                      : "Simpan Kategori"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
