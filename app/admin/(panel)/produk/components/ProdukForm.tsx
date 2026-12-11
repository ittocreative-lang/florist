
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Image as ImageIcon, Plus, RefreshCw } from "lucide-react";

type Kategori = {
  id: number;
  name: string;
  isActive: boolean;
};

type Branch = {
  id: number;
  name: string;
  address: string | null;
  whatsapp: string;
};

type BranchSetting = {
  price: string;
  isAvailable: boolean;
};

type Produk = {
  id: number;
  name: string;
  slug: string;
  categoryId: number;
  description: string | null;
  isActive: boolean;
  images?: {
    id: number;
    imageUrl: string;
    isPrimary: boolean;
  }[];
  branchProducts?: {
    id: number;
    branchId?: number;
    branch?: { id: number };
    price: number | string;
    isAvailable: boolean;
  }[];
};

type ProdukFormProps = {
  mode: "new" | "edit";
  product?: Produk | null;
};

const initialForm = {
  name: "",
  categoryId: "",
  description: "",
  isActive: true,
  image: null as File | null,
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100";

const formatRupiah = (value: number | string) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function ProdukForm({
  mode,
  product = null,
}: ProdukFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit";

  const [kategori, setKategori] = useState<Kategori[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);

  const [form, setForm] = useState(initialForm);
  const [branchSettings, setBranchSettings] = useState<
    Record<number, BranchSetting>
  >({});

  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );

  const existingImage =
    product?.images?.find((img) => img.isPrimary)?.imageUrl ||
    product?.images?.[0]?.imageUrl ||
    "";

  // Ambil kategori dan cabang
  useEffect(() => {
    async function loadData() {
      setLoading(true);

      try {
        const [kategoriRes, branchRes] = await Promise.all([
          fetch("/api/admin/kategori", { cache: "no-store" }),
          fetch("/api/admin/pengelolaan-produk", {
            cache: "no-store",
          }),
        ]);

        const kategoriResult = await kategoriRes.json();
        const branchResult = await branchRes.json();

        if (!kategoriRes.ok) {
          throw new Error(
            kategoriResult.message || "Gagal mengambil kategori."
          );
        }

        if (!branchRes.ok) {
          throw new Error(
            branchResult.message || "Gagal mengambil data cabang."
          );
        }

        const branchList: Branch[] = branchResult.branches || [];

        setKategori(kategoriResult.data || []);
        setBranches(branchList);

        // Siapkan harga dan ketersediaan awal
        const settings: Record<number, BranchSetting> = {};

        branchList.forEach((branch) => {
          const saved = product?.branchProducts?.find(
            (entry) =>
              entry.branchId === branch.id ||
              entry.branch?.id === branch.id
          );

          settings[branch.id] = {
            price: saved ? String(saved.price) : "",
            isAvailable: saved?.isAvailable ?? true,
          };
        });

        setBranchSettings(settings);
      } catch (error) {
        setMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengambil data.",
        );
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [product]);

  // Isi form ketika mode edit
  useEffect(() => {
    if (isEdit && product) {
      setForm({
        name: product.name,
        categoryId: String(product.categoryId),
        description: product.description || "",
        isActive: product.isActive,
        image: null,
      });
    } else {
      setForm(initialForm);
    }
  }, [isEdit, product]);

  // Preview foto baru
  useEffect(() => {
    if (!form.image) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(form.image);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [form.image]);

  function updateBranchSetting(
    branchId: number,
    changes: Partial<BranchSetting>
  ) {
    setBranchSettings((prev) => ({
      ...prev,
      [branchId]: {
        ...(prev[branchId] || {
          price: "",
          isAvailable: true,
        }),
        ...changes,
      },
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.name.trim() || !form.categoryId) {
      setMessage("Nama produk dan kategori wajib diisi.");
      setMessageType("error");
      return;
    }

    if (form.image) {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ];

      if (!allowedTypes.includes(form.image.type)) {
        setMessage("Format gambar harus JPG, PNG, atau WEBP.");
        setMessageType("error");
        return;
      }

      if (form.image.size > 5 * 1024 * 1024) {
        setMessage("Ukuran gambar maksimal 5 MB.");
        setMessageType("error");
        return;
      }
    }

    const configuredBranches = Object.entries(branchSettings).filter(
      ([, setting]) => setting.price.trim() !== ""
    );

    for (const [, setting] of configuredBranches) {
      const price = Number(setting.price);

      if (!Number.isFinite(price) || price < 0) {
        setMessage("Harga cabang harus berupa angka yang valid.");
        setMessageType("error");
        return;
      }
    }

    setSaving(true);
    setMessage("");

    try {
      const formData = new FormData();

      formData.append("name", form.name.trim());
      formData.append("categoryId", form.categoryId);
      formData.append("description", form.description);
      formData.append("isActive", String(form.isActive));

      if (isEdit && product) {
        formData.append("id", String(product.id));
      }

      if (form.image) {
        formData.append("image", form.image);
      }

      const response = await fetch("/api/admin/produk", {
        method: isEdit ? "PATCH" : "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal menyimpan produk."
        );
      }

      let savedProductId =
        (isEdit ? product?.id : null) ??
        result.data?.id ??
        result.product?.id ??
        result.id;

      // Fallback jika API tidak mengembalikan ID
      if (configuredBranches.length > 0 && !savedProductId) {
        const refreshResponse = await fetch("/api/admin/produk", {
          cache: "no-store",
        });

        const refreshResult = await refreshResponse.json();

        const matching = (refreshResult.data || []).filter(
          (item: Produk) =>
            item.name === form.name.trim() &&
            item.categoryId === Number(form.categoryId)
        );

        savedProductId = matching[matching.length - 1]?.id;
      }

      if (configuredBranches.length > 0 && !savedProductId) {
        throw new Error(
          "Produk tersimpan, tetapi ID produk tidak ditemukan untuk menyimpan harga cabang."
        );
      }

      // Simpan harga dan ketersediaan masing-masing cabang
      for (const [branchKey, setting] of configuredBranches) {
        const branchResponse = await fetch(
          "/api/admin/pengelolaan-produk",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              branchId: Number(branchKey),
              productId: Number(savedProductId),
              price: Number(setting.price),
              isAvailable: setting.isAvailable,
            }),
          }
        );

        const branchResult = await branchResponse.json();

        if (!branchResponse.ok) {
          const branchName =
            branches.find(
              (branch) => branch.id === Number(branchKey)
            )?.name || branchKey;

          throw new Error(
            branchResult.message ||
              `Gagal menyimpan harga cabang ${branchName}.`
          );
        }
      }

      setMessage(
        isEdit
          ? "Produk berhasil diperbarui."
          : "Produk berhasil ditambahkan."
      );
      setMessageType("success");

      router.push("/admin/produk");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan produk."
      );
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen space-y-6 bg-[#f7f7f9] p-6 text-gray-900 md:p-8">
      {/* HEADER */}
      <div>
        <button
          type="button"
          onClick={() => router.push("/admin/produk")}
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-rose-600"
        >
          <ArrowLeft size={17} />
          Kembali ke daftar produk
        </button>

        <div className="mb-2 flex items-center gap-2 text-xs text-gray-400">
          <span>Manajemen</span>
          <span>/</span>
          <span>Produk</span>
          <span>/</span>
          <span className="text-rose-600">
            {isEdit ? "Edit Produk" : "Tambah Produk"}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? "Edit Produk" : "Tambah Produk"}
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          {isEdit
            ? "Perbarui informasi dan pengaturan produk."
            : "Masukkan informasi produk baru ke katalog."}
        </p>
      </div>

      {/* NOTIFIKASI */}
      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            messageType === "success"
              ? "border-green-100 bg-green-50 text-green-700"
              : "border-red-100 bg-red-50 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-14 text-center text-sm text-gray-500">
          <RefreshCw
            size={25}
            className="mx-auto mb-3 animate-spin text-rose-500"
          />
          Memuat data...
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7"
        >
          {/* FOTO PRODUK */}
          <section>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Foto Produk
            </label>

            <label className="group flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 transition hover:border-rose-400 hover:bg-rose-50/30">
              {preview || existingImage ? (
                <div className="relative w-full">
                  <img
                    src={preview || existingImage}
                    alt="Preview produk"
                    className="h-52 w-full object-contain"
                  />

                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-black/50 py-2.5 text-xs font-medium text-white">
                    <Plus size={15} />
                    Klik untuk mengganti foto
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center px-5 py-10 text-center">
                  <div className="rounded-xl bg-white p-3 text-rose-600 shadow-sm">
                    <ImageIcon size={28} />
                  </div>

                  <p className="mt-3 text-sm font-semibold text-gray-700">
                    Pilih foto produk
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    JPG, PNG, WEBP · Maksimal 5 MB
                  </p>
                </div>
              )}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setForm((prev) => ({
                    ...prev,
                    image: file,
                  }));
                  e.target.value = "";
                }}
              />
            </label>

            {form.image && (
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    image: null,
                  }))
                }
                className="mt-2 text-xs font-medium text-red-600 hover:underline"
              >
                Batalkan foto baru
              </button>
            )}
          </section>

          {/* NAMA PRODUK */}
          <section>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Nama Produk *
            </label>

            <input
              required
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="Contoh: Bouquet Mawar Premium"
              className={inputClass}
            />
          </section>

          {/* KATEGORI */}
          <section>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Kategori *
            </label>

            <select
              required
              value={form.categoryId}
              onChange={(e) =>
                setForm({
                  ...form,
                  categoryId: e.target.value,
                })
              }
              className={inputClass}
            >
              <option value="">Pilih kategori produk</option>

              {kategori
                .filter(
                  (item) =>
                    item.isActive ||
                    String(item.id) === form.categoryId
                )
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
            </select>
          </section>

          {/* DESKRIPSI */}
          <section>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Deskripsi Produk
            </label>

            <textarea
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value,
                })
              }
              placeholder="Jelaskan detail produk..."
              className={inputClass}
            />
          </section>

          
{/* HARGA CABANG */}
<section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">

  {/* HEADER */}
  <div className="border-b border-gray-100 px-5 py-4">
    <h3 className="text-sm font-semibold text-gray-900">
      Harga & Ketersediaan Cabang
    </h3>
    <p className="mt-1 text-xs text-gray-500">
      Atur harga jual dan ketersediaan produk di setiap cabang.
    </p>
  </div>

  {branches.length === 0 ? (
    <div className="p-5">
      <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-700">
        Data cabang belum tersedia. Periksa pengaturan cabang terlebih dahulu.
      </p>
    </div>
  ) : (
    <div className="divide-y divide-gray-100">
      {branches.map((branch) => {
        const setting = branchSettings[branch.id] || {
          price: "",
          isAvailable: true,
        };

        return (
          <div
            key={branch.id}
            className="flex flex-col gap-4 px-5 py-4 transition hover:bg-gray-50/70 sm:flex-row sm:items-center sm:justify-between"
          >
            {/* INFO CABANG */}
            <div className="min-w-0 sm:w-[35%]">
              <p className="text-sm font-semibold text-gray-800">
                {branch.name}
              </p>

              {branch.address && (
                <p className="mt-1 truncate text-xs text-gray-400">
                  {branch.address}
                </p>
              )}
            </div>

            {/* HARGA */}
            <div className="w-full sm:max-w-[230px]">
              <label className="mb-1.5 block text-xs font-medium text-gray-500">
                Harga jual
              </label>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400">
                  Rp
                </span>

                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={setting.price}
                  onChange={(e) =>
                    updateBranchSetting(branch.id, {
                      price: e.target.value,
                    })
                  }
                  placeholder="Masukkan harga"
                  className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-300 focus:border-rose-400 focus:ring-2 focus:ring-rose-50"
                />
              </div>

              {setting.price !== "" &&
                Number(setting.price) >= 0 && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {formatRupiah(setting.price)}
                  </p>
                )}
            </div>

            {/* STATUS */}
            <div className="flex items-center justify-between gap-3 sm:min-w-[125px] sm:justify-end">
              <span className="text-xs font-medium text-gray-500 sm:hidden">
                Ketersediaan
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={setting.isAvailable}
                onClick={() =>
                  updateBranchSetting(branch.id, {
                    isAvailable: !setting.isAvailable,
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  setting.isAvailable
                    ? "bg-rose-600"
                    : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                    setting.isAvailable
                      ? "translate-x-6"
                      : "translate-x-1"
                  }`}
                />
              </button>

              <span
                className={`hidden min-w-[65px] text-xs font-medium sm:inline ${
                  setting.isAvailable
                    ? "text-green-600"
                    : "text-gray-400"
                }`}
              >
                {setting.isAvailable ? "Tersedia" : "Nonaktif"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  )}

  {/* FOOTER */}
  {branches.length > 0 && (
    <div className="border-t border-gray-100 bg-gray-50/70 px-5 py-3">
      <p className="text-xs text-gray-400">
        {branches.length} cabang terdaftar
      </p>
    </div>
  )}
</section>


          {/* STATUS PRODUK */}
          {isEdit && (
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({
                    ...form,
                    isActive: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-rose-600"
              />

              <div>
                <p className="text-sm font-medium text-gray-700">
                  Produk Aktif
                </p>
                <p className="text-xs text-gray-400">
                  Produk aktif dapat ditampilkan di katalog.
                </p>
              </div>
            </label>
          )}

          {/* TOMBOL */}
          <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
            <button
              type="button"
              disabled={saving}
              onClick={() => router.push("/admin/produk")}
              className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving && (
                <RefreshCw size={15} className="animate-spin" />
              )}

              {saving
                ? "Menyimpan..."
                : isEdit
                  ? "Simpan Perubahan"
                  : "Simpan Produk"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
