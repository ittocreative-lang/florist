
"use client";

import { useEffect, useRef, useState } from "react";
import {
  Store,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import SettingForm from "./_components/SettingForm";

export default function ProfilTokoPage() {
  const [logo, setLogo] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadLogo() {
      try {
        const response = await fetch("/api/admin/pengaturan", {
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil logo.");
        }

        setLogo(result.data?.store_logo || "");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Gagal mengambil logo."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadLogo();
  }, []);

  async function handleUpload(file: File) {
    try {
      setUploading(true);
      setMessage("");
      setError("");

      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        throw new Error("Format logo harus JPG, PNG, atau WebP.");
      }

      if (file.size > 2 * 1024 * 1024) {
        throw new Error("Ukuran logo maksimal 2 MB.");
      }

      const formData = new FormData();
      formData.append("logo", file);

      const response = await fetch(
        "/api/admin/pengaturan/logo-upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Upload logo gagal.");
      }

      setLogo(result.data.store_logo);
      setMessage("Logo toko berhasil diupload.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Upload logo gagal."
      );
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 border-b border-slate-100 pb-5">
          <h2 className="font-bold text-slate-800">Logo Toko</h2>
          <p className="mt-2 text-sm text-slate-500">
            Atur logo yang digunakan sebagai identitas florist.
          </p>
        </div>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            {loading ? (
              <Loader2 className="animate-spin text-rose-500" />
            ) : logo ? (
              <img
                src={logo}
                alt="Logo toko"
                className="h-full w-full object-contain p-2"
              />
            ) : (
              <Store size={36} className="text-slate-300" />
            )}
          </div>

          <div className="space-y-3">
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleUpload(file);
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
              {uploading ? "Mengupload..." : "Upload Logo"}
            </button>

            <p className="text-xs text-slate-400">
              Format JPG, PNG, WebP. Maksimal 2 MB.
            </p>

            {message && (
              <p className="flex items-center gap-2 text-sm text-green-600">
                <CheckCircle2 size={16} /> {message}
              </p>
            )}

            {error && (
              <p className="flex items-center gap-2 text-sm text-red-600">
                <AlertCircle size={16} /> {error}
              </p>
            )}
          </div>
        </div>
      </section>

      <SettingForm
        title="Profil Toko"
        description="Kelola nama brand, tagline, dan informasi identitas toko."
        fields={[
          {
            key: "store_name",
            label: "Nama Toko",
            placeholder: "Florist Toko",
          },
          {
            key: "store_tagline",
            label: "Tagline",
            placeholder: "FLORIST & MOMENT",
          },
          {
            key: "store_description",
            label: "Deskripsi Toko",
            type: "textarea",
            rows: 5,
            placeholder: "Ceritakan tentang toko florist Anda...",
          },
          {
            key: "store_phone",
            label: "Nomor Telepon",
            type: "tel",
            placeholder: "Masukkan Nomor Telepon",
          },
           {
            key: "store_whatsapp",
            label: "Nomor Whatsapp",
            type: "tel",
            placeholder: "Masukkan Nomor Whatsapp",
          },
          {
            key: "store_email",
            label: "Email",
            type: "email",
            placeholder: "email@tokoflorist.com",
          },
          {
            key: "store_address",
            label: "Alamat Toko",
            type: "textarea",
            rows: 3,
          },
        ]}
      />
    </div>
  );
}
