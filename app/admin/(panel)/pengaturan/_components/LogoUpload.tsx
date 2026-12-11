
"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Upload, X } from "lucide-react";

export default function LogoUpload() {
  const [logo, setLogo] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadLogo() {
      try {
        const response = await fetch("/api/admin/pengaturan", {
          cache: "no-store",
        });

        const result = await response.json();

        if (response.ok && result.success) {
          const logoUrl = result.data?.store_logo || "";
          setLogo(logoUrl);
          setPreview(logoUrl);
        }
      } catch (err) {
        console.error("Gagal mengambil logo:", err);
      } finally {
        setLoading(false);
      }
    }

    loadLogo();
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp",
      "image/svg+xml",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError(true);
      setMessage("Format file harus PNG, JPG, WEBP, atau SVG.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 2 * 1024 * 1024) {
      setError(true);
      setMessage("Ukuran logo maksimal 2 MB.");
      e.target.value = "";
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setMessage("");
    setError(false);
  }

  function cancelSelection() {
    setFile(null);
    setPreview(logo);
    setMessage("");
  }

  async function handleUpload() {
    if (!file) return;

    setUploading(true);
    setMessage("");
    setError(false);

    try {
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
        throw new Error(result.message || "Gagal mengupload logo.");
      }

      const logoUrl =
        result.data?.store_logo ||
        result.data?.path ||
        "";

      if (!logoUrl) {
        throw new Error("Upload berhasil, tetapi URL logo tidak ditemukan.");
      }

      setLogo(logoUrl);
      setPreview(logoUrl);
      setFile(null);
      setMessage("Logo toko berhasil diperbarui.");
    } catch (err) {
      setError(true);
      setMessage(
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <p className="text-sm text-slate-500">Memuat logo toko...</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-slate-800">
          Logo Toko
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Upload logo yang akan digunakan pada website florist.
        </p>
      </div>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
          {preview ? (
            <img
              src={preview}
              alt="Logo toko"
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <ImagePlus size={28} />
              <span className="text-xs">Belum ada logo</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-700">
            <Upload size={16} />
            Pilih Logo
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          {file && (
            <>
              <button
                type="button"
                onClick={handleUpload}
                disabled={uploading}
                className="rounded-xl bg-pink-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-pink-700 disabled:opacity-50"
              >
                {uploading ? "Mengupload..." : "Upload Logo"}
              </button>

              <button
                type="button"
                onClick={cancelSelection}
                disabled={uploading}
                className="rounded-xl border border-slate-200 p-3 text-slate-500 hover:bg-slate-50"
                aria-label="Batalkan pilihan logo"
              >
                <X size={16} />
              </button>
            </>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Format PNG, JPG, WEBP, atau SVG. Maksimal 2 MB.
      </p>

      {file && (
        <p className="mt-2 text-xs text-slate-500">
          File dipilih: {file.name}
        </p>
      )}

      {message && (
        <p
          className={`mt-4 text-sm ${
            error ? "text-red-600" : "text-green-600"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
