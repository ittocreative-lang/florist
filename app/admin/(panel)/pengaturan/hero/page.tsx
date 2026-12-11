
"use client";

import { useEffect, useRef, useState } from "react";
import { Upload, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import SettingForm from "../_components/SettingForm";

export default function HeroPage() {
  const [background, setBackground] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/admin/pengaturan", {
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil data Hero.");
        }

        setBackground(result.data?.hero_background || "");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal mengambil data.");
      }
    }

    void load();
  }, []);

  async function uploadHero(file: File) {
    try {
      setUploading(true);
      setMessage("");
      setError("");

      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        throw new Error("Format gambar harus JPG, PNG, atau WebP.");
      }

      if (file.size > 5 * 1024 * 1024) {
        throw new Error("Ukuran gambar maksimal 5 MB.");
      }

      const formData = new FormData();
      formData.append("backgroundImage", file);

      const response = await fetch(
        "/api/admin/pengaturan/hero-upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Upload gambar gagal.");
      }

      setBackground(result.data.hero_background);
      setMessage("Gambar Hero berhasil diupload.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload gagal.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 border-b border-slate-100 pb-5">
          <h2 className="font-bold text-slate-800">Background Hero</h2>
          <p className="mt-2 text-sm text-slate-500">
            Upload gambar utama untuk banner halaman depan website.
          </p>
        </div>

        {background && (
          <img
            src={background}
            alt="Preview background Hero"
            className="mb-5 h-56 w-full rounded-xl object-cover"
          />
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void uploadHero(file);
          }}
        />

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Upload size={17} />
          )}
          {uploading ? "Mengupload..." : "Upload Background"}
        </button>

        <p className="mt-3 text-xs text-slate-400">
          Format JPG, PNG, WebP. Maksimal 5 MB.
        </p>

        {message && (
          <p className="mt-4 flex items-center gap-2 text-sm text-green-600">
            <CheckCircle2 size={16} /> {message}
          </p>
        )}

        {error && (
          <p className="mt-4 flex items-center gap-2 text-sm text-red-600">
            <AlertCircle size={16} /> {error}
          </p>
        )}
      </section>

      <SettingForm
        title="Konten Hero Banner"
        description="Atur tulisan yang tampil pada banner utama."
        fields={[
          {
            key: "hero_eyebrow",
            label: "Tulisan Kecil (Eyebrow)",
            placeholder: "Florist Flowers & Moments",
          },
          {
            key: "hero_title",
            label: "Judul Utama",
            placeholder: "Rangkaian Bunga untuk Setiap",
          },
          {
            key: "hero_highlight",
            label: "Tulisan Highlight",
            placeholder: "Momen Spesial",
          },
        ]}
      />

      <SettingForm
        title="Status Hero Banner"
        description="Atur apakah Hero Banner ditampilkan pada halaman utama."
        fields={[
          {
            key: "hero_is_active",
            label: "Status Hero (true / false)",
            placeholder: "true",
          },
        ]}
      />
    </div>
  );
}
