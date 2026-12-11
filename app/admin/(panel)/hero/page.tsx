
"use client";

import { useEffect, useRef, useState } from "react";

type HeroData = {
  id?: string;
  eyebrow: string;
  title: string;
  highlightText: string;
  backgroundImage: string;
  isActive: boolean;
};

const initialData: HeroData = {
  eyebrow: "",
  title: "",
  highlightText: "",
  backgroundImage: "",
  isActive: true,
};

export default function AdminHeroPage() {
  const [form, setForm] = useState<HeroData>(initialData);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadHero() {
      try {
        const response = await fetch("/api/public/hero", {
          cache: "no-store",
        });
        const result = await response.json();

        if (result.success && result.data) {
          setForm({
            ...result.data,
            eyebrow: result.data.eyebrow || "",
            highlightText: result.data.highlightText || "",
            backgroundImage: result.data.backgroundImage || "",
            isActive: true,
          });

          setPreview(result.data.backgroundImage || "");
        }
      } catch {
        setMessage("Gagal mengambil data Hero.");
      } finally {
        setLoading(false);
      }
    }

    loadHero();
  }, []);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("File harus berupa gambar.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setMessage("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const body = new FormData();

      body.append("eyebrow", form.eyebrow);
      body.append("title", form.title);
      body.append("highlightText", form.highlightText);
      body.append("isActive", String(form.isActive));

      if (imageFile) {
        body.append("backgroundImage", imageFile);
      }

      const response = await fetch("/api/admin/hero", {
        method: "POST",
        body,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal menyimpan Hero.");
      }

      setForm((prev) => ({
        ...prev,
        ...result.data,
      }));

      setImageFile(null);
      setPreview(result.data.backgroundImage || preview);

      if (fileRef.current) {
        fileRef.current.value = "";
      }

      setMessage("Pengaturan Hero berhasil disimpan.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-8 text-sm text-gray-500">
        Memuat pengaturan Hero...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Pengaturan Hero
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Atur gambar dan tulisan banner halaman utama florist.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* FORM */}
          <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-gray-800">
              Konten Banner
            </h2>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Tulisan kecil di atas judul
              </label>
              <input
                name="eyebrow"
                value={form.eyebrow}
                onChange={handleChange}
                placeholder="Florist Flowers & Moments"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rose-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Judul utama
              </label>
              <textarea
                name="title"
                value={form.title}
                onChange={handleChange}
                rows={2}
                required
                placeholder="Rangkaian Bunga untuk Setiap"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rose-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Tulisan highlight
              </label>
              <input
                name="highlightText"
                value={form.highlightText}
                onChange={handleChange}
                placeholder="Momen Spesial"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rose-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Gambar Background
              </label>

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleImage}
                className="w-full rounded-xl border border-gray-300 p-3 text-sm"
              />

              <p className="mt-2 text-xs text-gray-400">
                Format gambar JPG, PNG atau WebP. Maksimal 5 MB.
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-gray-50 p-4">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    isActive: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-rose-600"
              />
              <span className="text-sm font-medium text-gray-700">
                Aktifkan Hero di halaman utama
              </span>
            </label>

            {message && (
              <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-rose-600 px-5 py-3 font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Simpan Pengaturan Hero"}
            </button>
          </div>

          {/* PREVIEW */}
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-800">
              Preview Banner
            </h2>

            <div
              className="relative flex min-h-[280px] items-center justify-center overflow-hidden rounded-2xl border bg-[#f9eeee] bg-cover bg-center p-6 text-center"
              style={
                preview
                  ? { backgroundImage: `url("${preview}")` }
                  : undefined
              }
            >
              <div className="absolute inset-0 bg-[#fff8f7]/50" />

              <div className="relative z-10 max-w-xl">
                {form.eyebrow && (
                  <div className="mb-4 inline-block rounded-full border border-rose-200 bg-white/80 px-4 py-2 text-xs text-[#6b454f]">
                    ✿ {form.eyebrow}
                  </div>
                )}

                <h2 className="font-serif text-2xl font-semibold text-[#38292d] sm:text-4xl">
                  {form.title || "Rangkaian Bunga untuk Setiap"}{" "}
                  <span className="italic text-rose-600">
                    {form.highlightText || "Momen Spesial"}
                  </span>
                </h2>
              </div>
            </div>

            <p className="text-xs text-gray-500">
              Preview ini menggambarkan tampilan banner pada halaman utama.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
