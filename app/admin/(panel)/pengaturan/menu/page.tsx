
"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Save,
  Loader2,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  X,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Navigation,
  Search,
  ShoppingBag,
  RotateCcw,
  GripVertical,
} from "lucide-react";

type NavigationItem = {
  id: string;
  label: string;
  href: string;
  isActive: boolean;
  sortOrder: number;
};

const defaultMenu: NavigationItem[] = [
  {
    id: "menu-1",
    label: "Beranda",
    href: "/#beranda",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "menu-2",
    label: "Katalog",
    href: "/katalog",
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "menu-3",
    label: "Tentang Kami",
    href: "/#tentang",
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "menu-4",
    label: "Lokasi",
    href: "/#cabang",
    isActive: true,
    sortOrder: 4,
  },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-100";

function isValidHref(value: string) {
  const href = value.trim();

  return (
    (href.startsWith("/") && !href.startsWith("//")) ||
    /^https?:\/\/[^\s]+$/i.test(href)
  );
}

export default function MenuPage() {
  const [menu, setMenu] = useState<NavigationItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editHref, setEditHref] = useState("");

  const [showAdd, setShowAdd] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newHref, setNewHref] = useState("");

  const activeCount = menu.filter((item) => item.isActive).length;

  async function loadMenu() {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await fetch(
        "/api/admin/pengaturan/menu",
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Gagal mengambil menu navigasi."
        );
      }

      const loadedMenu = Array.isArray(result.data?.menu)
        ? result.data.menu
        : defaultMenu;

      setMenu(
        [...loadedMenu].sort(
          (a: NavigationItem, b: NavigationItem) =>
            a.sortOrder - b.sortOrder
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengambil menu."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMenu();
  }, []);

  function clearNotification() {
    setMessage("");
    setError("");
  }

  function startEdit(item: NavigationItem) {
    clearNotification();
    setEditingId(item.id);
    setEditLabel(item.label);
    setEditHref(item.href);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditLabel("");
    setEditHref("");
  }

  function saveEdit(id: string) {
    clearNotification();

    if (!editLabel.trim() || !editHref.trim()) {
      setError("Nama menu dan URL wajib diisi.");
      return;
    }

    if (!isValidHref(editHref)) {
      setError("URL harus berupa link internal atau alamat HTTP/HTTPS.");
      return;
    }

    setMenu((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              label: editLabel.trim(),
              href: editHref.trim(),
            }
          : item
      )
    );

    cancelEdit();
    setMessage("Perubahan menu berhasil diperbarui. Jangan lupa simpan.");
  }

  function addMenu() {
    clearNotification();

    if (!newLabel.trim() || !newHref.trim()) {
      setError("Nama menu dan URL wajib diisi.");
      return;
    }

    if (!isValidHref(newHref)) {
      setError("URL harus berupa link internal atau alamat HTTP/HTTPS.");
      return;
    }

    if (menu.length >= 30) {
      setError("Maksimal 30 menu.");
      return;
    }

    const newItem: NavigationItem = {
      id: `menu-${Date.now()}`,
      label: newLabel.trim(),
      href: newHref.trim(),
      isActive: true,
      sortOrder: menu.length + 1,
    };

    setMenu((previous) => [...previous, newItem]);

    setNewLabel("");
    setNewHref("");
    setShowAdd(false);

    setMessage("Menu berhasil ditambahkan. Jangan lupa simpan.");
  }

  function deleteMenu(id: string) {
    const item = menu.find((menuItem) => menuItem.id === id);

    if (!window.confirm(`Hapus menu "${item?.label ?? ""}"?`)) {
      return;
    }

    setMenu((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setEditingId(null);
    setMessage("Menu berhasil dihapus. Jangan lupa simpan.");
    setError("");
  }

  function toggleMenu(id: string) {
    clearNotification();

    setMenu((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, isActive: !item.isActive }
          : item
      )
    );
  }

  function moveMenu(index: number, direction: number) {
    const target = index + direction;

    if (target < 0 || target >= menu.length) return;

    const updated = [...menu];

    [updated[index], updated[target]] = [
      updated[target],
      updated[index],
    ];

    setMenu(updated);
    clearNotification();
  }

  async function saveAll() {
    try {
      setSaving(true);
      clearNotification();

      const orderedMenu = menu.map((item, index) => ({
        ...item,
        sortOrder: index + 1,
      }));

      const response = await fetch(
        "/api/admin/pengaturan/menu",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            menu: orderedMenu,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Gagal menyimpan menu."
        );
      }

      const savedMenu = Array.isArray(result.data?.menu)
        ? result.data.menu
        : orderedMenu;

      setMenu(savedMenu);
      setMessage("Semua menu navigasi berhasil disimpan.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan pengaturan."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-rose-500" />
          <p className="mt-3 text-sm text-slate-500">
            Memuat menu navigasi...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-6">

      {/* HEADER */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-7">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <Navigation size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Menu Navigasi
            </h2>

            <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
              Atur menu utama yang ditampilkan pada website florist.
              Kamu bisa mengubah nama, link, urutan, dan status menu.
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {menu.length} Menu
              </span>

              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                {activeCount} Aktif
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadMenu()}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCcw size={16} />
            Muat Ulang
          </button>

          <button
            type="button"
            onClick={() => void saveAll()}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </section>

      {/* NOTIFICATION */}
      {message && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700">
          <Check size={18} className="mt-0.5 shrink-0" />
          <p>{message}</p>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          <X size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* PREVIEW NAVBAR */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-800">
              Preview Navbar Website
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Gambaran menu aktif beserta fitur pencarian dan keranjang.
            </p>
          </div>

          <span className="flex items-center gap-2 text-xs font-medium text-green-600">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Preview
          </span>
        </div>

        <div className="overflow-x-auto bg-[#faf8f7] p-4 sm:p-7">
          <div className="flex min-w-[620px] items-center justify-between gap-5 rounded-xl border border-[#ead9d8] bg-[#fffdfb] px-6 py-5 shadow-sm">
            <div className="shrink-0">
              <div className="font-serif text-lg font-semibold tracking-wider text-[#443238]">
                FLORIST
              </div>
              <div className="mt-1 text-[9px] tracking-[0.2em] text-[#b47784]">
                FLOWERS & MOMENTS
              </div>
            </div>

            <div className="flex items-center gap-2">
              {menu
                .filter((item) => item.isActive)
                .map((item) => (
                  <span
                    key={item.id}
                    className="whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium text-[#78666a]"
                  >
                    {item.label}
                  </span>
                ))}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ead9d8] bg-white text-[#65545a]">
                <Search size={16} />
              </span>

              <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#ead9d8] bg-white text-[#65545a]">
                <ShoppingBag size={16} />
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border border-white bg-[#b98289]" />
              </span>
            </div>
          </div>

          <p className="mt-3 text-center text-[11px] text-slate-400">
            Preview ilustrasi, bukan tampilan website secara langsung.
          </p>
        </div>
      </section>

      {/* DAFTAR MENU */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-800">
              Daftar Menu Website
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Atur urutan menu menggunakan tombol panah.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowAdd(!showAdd);
              clearNotification();
            }}
            disabled={menu.length >= 30}
            className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={17} />
            Tambah Menu
          </button>
        </div>

        {/* FORM TAMBAH */}
        {showAdd && (
          <div className="border-b border-rose-100 bg-rose-50/40 p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-slate-800">
                  Tambah Menu Baru
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  Masukkan nama dan tujuan link menu.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Nama Menu
                </label>
                <input
                  value={newLabel}
                  onChange={(event) => setNewLabel(event.target.value)}
                  placeholder="Contoh: Tentang Kami"
                  maxLength={80}
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  URL / Link
                </label>
                <input
                  value={newHref}
                  onChange={(event) => setNewHref(event.target.value)}
                  placeholder="Contoh: /#tentang"
                  maxLength={500}
                  className={inputClass}
                />
                <p className="text-xs text-slate-400">
                  Gunakan / untuk halaman internal atau https:// untuk link eksternal.
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={addMenu}
                className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                <Plus size={16} />
                Tambahkan
              </button>
            </div>
          </div>
        )}

        {/* LIST ITEM */}
        <div className="divide-y divide-slate-100">
          {menu.length === 0 && (
            <div className="p-10 text-center">
              <Navigation
                className="mx-auto mb-3 text-slate-300"
                size={32}
              />
              <p className="font-medium text-slate-700">
                Belum ada menu navigasi
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Tambahkan menu pertama untuk website.
              </p>
            </div>
          )}

          {menu.map((item, index) => {
            const editing = editingId === item.id;

            return (
              <div
                key={item.id}
                className={`p-5 transition sm:px-6 ${
                  !item.isActive ? "bg-slate-50/60" : "bg-white"
                }`}
              >
                {editing ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-slate-800">
                          Edit Menu
                        </h4>
                        <p className="mt-1 text-xs text-slate-500">
                          Perubahan belum disimpan ke database.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <X size={19} />
                      </button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">
                          Nama Menu
                        </label>
                        <input
                          value={editLabel}
                          onChange={(event) =>
                            setEditLabel(event.target.value)
                          }
                          maxLength={80}
                          className={inputClass}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">
                          URL / Link
                        </label>
                        <input
                          value={editHref}
                          onChange={(event) =>
                            setEditHref(event.target.value)
                          }
                          maxLength={500}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
                      >
                        Batal
                      </button>

                      <button
                        type="button"
                        onClick={() => saveEdit(item.id)}
                        className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
                      >
                        <Check size={16} />
                        Simpan Perubahan
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <div className="flex items-center gap-3 text-slate-300">
                        <GripVertical size={19} />
                        <span className="text-xs font-bold">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-semibold text-slate-800">
                            {item.label}
                          </h4>

                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                              item.isActive
                                ? "bg-green-50 text-green-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {item.isActive ? "Aktif" : "Nonaktif"}
                          </span>
                        </div>

                        <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                          <ExternalLink size={13} />
                          <span className="truncate">
                            {item.href}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* URUTAN */}
                      <div className="flex items-center rounded-lg border border-slate-200">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => moveMenu(index, -1)}
                          title="Naikkan urutan"
                          className="rounded-l-lg p-2.5 text-slate-500 transition hover:bg-slate-50 disabled:opacity-30"
                        >
                          <ChevronUp size={16} />
                        </button>

                        <div className="h-5 border-l border-slate-200" />

                        <button
                          type="button"
                          disabled={index === menu.length - 1}
                          onClick={() => moveMenu(index, 1)}
                          title="Turunkan urutan"
                          className="rounded-r-lg p-2.5 text-slate-500 transition hover:bg-slate-50 disabled:opacity-30"
                        >
                          <ChevronDown size={16} />
                        </button>
                      </div>

                      {/* STATUS */}
                      <button
                        type="button"
                        onClick={() => toggleMenu(item.id)}
                        title={item.isActive ? "Nonaktifkan" : "Aktifkan"}
                        className={`rounded-lg border p-2.5 transition ${
                          item.isActive
                            ? "border-green-200 text-green-600 hover:bg-green-50"
                            : "border-slate-200 text-slate-400 hover:bg-slate-100"
                        }`}
                      >
                        {item.isActive ? (
                          <Eye size={17} />
                        ) : (
                          <EyeOff size={17} />
                        )}
                      </button>

                      {/* EDIT */}
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        title="Edit menu"
                        className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Pencil size={16} />
                      </button>

                      {/* HAPUS */}
                      <button
                        type="button"
                        onClick={() => deleteMenu(item.id)}
                        title="Hapus menu"
                        className="rounded-lg border border-slate-200 p-2.5 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* FOOTER SAVE */}
      <div className="flex flex-col-reverse justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:px-6">
        <p className="text-xs leading-5 text-slate-400">
          Perubahan urutan, status, tambah, edit, dan hapus menu harus disimpan terlebih dahulu.
        </p>

        <button
          type="button"
          onClick={() => void saveAll()}
          disabled={saving}
          className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {saving ? "Menyimpan..." : "Simpan Semua Perubahan"}
        </button>
      </div>
    </div>
  );
}
