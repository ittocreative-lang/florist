
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Store,
  MapPin,
  Phone,
  MessageCircle,
  X,
  RefreshCw,
  Pencil,
  Power,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

type Cabang = {
  id: number;
  name: string;
  slug: string;
  address: string | null;
  phone: string | null;
  whatsapp: string;
  isActive: boolean;
  createdAt: string;
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100";

const initialForm = {
  name: "",
  address: "",
  phone: "",
  whatsapp: "",
};

export default function CabangPage() {
  const [cabang, setCabang] = useState<Cabang[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );

  const [form, setForm] = useState(initialForm);

  // =========================
  // NOTIFIKASI
  // =========================

  function showMessage(text: string, type: "success" | "error" = "success") {
    setMessage(text);
    setMessageType(type);
  }

  // =========================
  // AMBIL DATA CABANG
  // =========================

  const loadCabang = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch("/api/admin/cabang");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengambil data cabang.");
      }

      setCabang(result.data || []);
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
    loadCabang();
  }, [loadCabang]);

  // =========================
  // BUKA FORM TAMBAH
  // =========================

  function openAddForm() {
    setEditingId(null);
    setForm(initialForm);
    setShowForm(true);
    setMessage("");
  }

  // =========================
  // BUKA FORM EDIT
  // =========================

  function openEditForm(item: Cabang) {
    setEditingId(item.id);

    setForm({
      name: item.name,
      address: item.address || "",
      phone: item.phone || "",
      whatsapp: item.whatsapp,
    });

    setShowForm(true);
    setMessage("");
  }

  // =========================
  // SIMPAN CABANG
  // =========================

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setMessage("");

    try {
      const isEditing = editingId !== null;

      const response = await fetch("/api/admin/cabang", {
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
        throw new Error(
          result.message ||
            (isEditing
              ? "Gagal memperbarui cabang."
              : "Gagal menambahkan cabang.")
        );
      }

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);

      showMessage(
        isEditing
          ? "Data cabang berhasil diperbarui."
          : "Cabang berhasil ditambahkan."
      );

      await loadCabang();
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Terjadi kesalahan.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // AKTIF / NONAKTIF CABANG
  // =========================

  async function toggleStatus(item: Cabang) {
    const nextStatus = !item.isActive;

    const confirmation = window.confirm(
      nextStatus
        ? `Aktifkan kembali cabang "${item.name}"?`
        : `Nonaktifkan cabang "${item.name}"?`
    );

    if (!confirmation) return;

    setUpdatingId(item.id);
    setMessage("");

    try {
      const response = await fetch("/api/admin/cabang", {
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
        throw new Error(
          result.message || "Gagal mengubah status cabang."
        );
      }

      showMessage(
        nextStatus
          ? `Cabang ${item.name} berhasil diaktifkan.`
          : `Cabang ${item.name} berhasil dinonaktifkan.`
      );

      await loadCabang();
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Terjadi kesalahan.",
        "error"
      );
    } finally {
      setUpdatingId(null);
    }
  }

  // =========================
  // PENCARIAN
  // =========================

  const filteredCabang = cabang.filter((item) =>
    [
      item.name,
      item.address || "",
      item.phone || "",
      item.whatsapp,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalAktif = cabang.filter((item) => item.isActive).length;
  const totalNonaktif = cabang.length - totalAktif;

  // =========================
  // TAMPILAN
  // =========================

  return (
    <div className="min-h-screen space-y-6 bg-[#f7f7f9] p-6 text-gray-900 md:p-8">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-gray-400">
            <span>Manajemen</span>
            <span>/</span>
            <span className="text-rose-600">Cabang</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Master Cabang
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Kelola seluruh cabang florist dan informasi kontaknya.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
        >
          <Plus size={18} />
          Tambah Cabang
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
              <p className="text-sm text-gray-500">Total Cabang</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {cabang.length}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Seluruh cabang terdaftar
              </p>
            </div>

            <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
              <Store size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Cabang Aktif</p>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {totalAktif}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Cabang beroperasi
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
              <p className="text-sm text-gray-500">Cabang Nonaktif</p>
              <p className="mt-2 text-3xl font-bold text-gray-500">
                {totalNonaktif}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Cabang tidak beroperasi
              </p>
            </div>

            <div className="rounded-xl bg-gray-100 p-3 text-gray-500">
              <Store size={24} />
            </div>
          </div>
        </div>

      </div>

      {/* TABEL CABANG */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* HEADER TABEL */}
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              Daftar Cabang
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Informasi seluruh cabang yang terdaftar.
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
                placeholder="Cari cabang..."
                className={`${inputClass} py-2.5 pl-10 pr-4 sm:w-64`}
              />
            </div>

            <button
              onClick={loadCabang}
              disabled={loading}
              title="Muat ulang data"
              className="rounded-xl border border-gray-200 px-3 text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {/* ISI TABEL */}
        {loading ? (
          <div className="p-14 text-center text-sm text-gray-500">
            <RefreshCw
              size={25}
              className="mx-auto mb-3 animate-spin text-rose-500"
            />
            Memuat data cabang...
          </div>
        ) : filteredCabang.length === 0 ? (
          <div className="p-14 text-center">
            <Store
              className="mx-auto text-gray-300"
              size={42}
            />

            <p className="mt-3 font-semibold text-gray-700">
              {search ? "Cabang tidak ditemukan" : "Belum ada cabang"}
            </p>

            <p className="mt-1 text-sm text-gray-400">
              {search
                ? "Coba gunakan kata kunci lain."
                : "Silakan tambahkan cabang pertama."}
            </p>

            {!search && (
              <button
                onClick={openAddForm}
                className="mt-4 text-sm font-semibold text-rose-600 hover:text-rose-700"
              >
                + Tambah Cabang
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">

              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Nama Cabang</th>
                  <th className="px-5 py-4">Alamat</th>
                  <th className="px-5 py-4">Telepon</th>
                  <th className="px-5 py-4">WhatsApp</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Aksi</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredCabang.map((item) => (
                  <tr
                    key={item.id}
                    className={`transition hover:bg-gray-50/70 ${
                      !item.isActive ? "bg-gray-50/50" : ""
                    }`}
                  >
                    {/* NAMA */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                          <Store size={19} />
                        </div>

                        <div>
                          <p className="font-semibold text-gray-800">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-400">
                            ID Cabang: #{item.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* ALAMAT */}
                    <td className="px-5 py-4 text-gray-600">
                      <div className="flex max-w-xs items-start gap-2">
                        <MapPin
                          size={15}
                          className="mt-0.5 shrink-0 text-gray-400"
                        />
                        <span>
                          {item.address || "-"}
                        </span>
                      </div>
                    </td>

                    {/* TELEPON */}
                    <td className="px-5 py-4 text-gray-600">
                      <div className="flex items-center gap-2">
                        <Phone
                          size={15}
                          className="text-gray-400"
                        />
                        {item.phone || "-"}
                      </div>
                    </td>

                    {/* WHATSAPP */}
                    <td className="px-5 py-4 text-gray-600">
                      <div className="flex items-center gap-2">
                        <MessageCircle
                          size={15}
                          className="text-green-500"
                        />
                        {item.whatsapp}
                      </div>
                    </td>

                    {/* STATUS */}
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

                    {/* AKSI */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">

                        <button
                          onClick={() => openEditForm(item)}
                          title="Edit cabang"
                          className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => toggleStatus(item)}
                          disabled={updatingId === item.id}
                          title={
                            item.isActive
                              ? "Nonaktifkan cabang"
                              : "Aktifkan cabang"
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

        {/* FOOTER */}
        <div className="flex flex-col justify-between gap-2 border-t border-gray-100 px-5 py-4 text-xs text-gray-400 sm:flex-row">
          <span>
            Menampilkan {filteredCabang.length} dari {cabang.length} cabang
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

            {/* HEADER MODAL */}
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-5">
              <div>
                <h2 className="font-bold text-gray-900">
                  {editingId ? "Edit Cabang" : "Tambah Cabang"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {editingId
                    ? "Perbarui informasi cabang."
                    : "Lengkapi informasi cabang baru."}
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM */}
            <form
              onSubmit={handleSubmit}
              className="space-y-4 p-5"
            >

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Nama Cabang *
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Contoh: Florist Cikarang"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Alamat Cabang
                </label>

                <textarea
                  rows={3}
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                  placeholder="Masukkan alamat lengkap cabang"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Nomor Telepon
                </label>

                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value })
                  }
                  placeholder="08xxxxxxxxxx"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Nomor WhatsApp *
                </label>

                <input
                  type="tel"
                  required
                  value={form.whatsapp}
                  onChange={(e) =>
                    setForm({ ...form, whatsapp: e.target.value })
                  }
                  placeholder="628xxxxxxxxxx"
                  className={inputClass}
                />

                <p className="mt-1 text-xs text-gray-400">
                  Gunakan format 62, tanpa tanda + atau spasi.
                </p>
              </div>

              {/* TOMBOL MODAL */}
              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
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
                      : "Simpan Cabang"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
