
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  ArrowRight,
  Loader2,
  Store,
} from "lucide-react";

type Branch = {
  id: number;
  name: string;
  slug: string;
  address: string | null;
  phone: string | null;
  whatsapp: string;
};

export default function BranchSection() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBranches() {
      try {
        const response = await fetch("/api/public/cabang", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Gagal mengambil data cabang.");
        }

        setBranches(result.data || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Terjadi kesalahan."
        );
      } finally {
        setLoading(false);
      }
    }

    loadBranches();
  }, []);

  return (
    <section id="cabang" className="bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-9 text-center">
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Pilih Cabang
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Temukan cabang florist terdekat.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-7 w-7 animate-spin text-[#DC2626]" />
          </div>
        ) : error ? (
          <div className="rounded-xl bg-red-50 p-5 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-3 text-sm font-semibold text-[#DC2626]"
            >
              Coba lagi
            </button>
          </div>
        ) : branches.length === 0 ? (
          <div className="rounded-xl border border-dashed border-red-200 bg-red-50/50 px-5 py-10 text-center">
            <Store className="mx-auto text-[#DC2626]" size={28} />
            <p className="mt-3 text-sm font-medium text-gray-700">
              Belum ada cabang tersedia.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {branches.map((branch) => (
              <article
                key={branch.id}
                className="rounded-xl border border-red-100 p-5 transition hover:border-red-300 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#DC2626]">
                    <Store size={21} />
                  </div>

                  <h3 className="font-bold text-gray-900">
                    {branch.name}
                  </h3>
                </div>

                <div className="mt-4 space-y-2">
                  <p className="flex items-start gap-2 text-xs leading-5 text-gray-500">
                    <MapPin size={15} className="mt-0.5 shrink-0 text-[#DC2626]" />
                    {branch.address || "Alamat belum tersedia"}
                  </p>

                  {branch.phone && (
                    <p className="flex items-center gap-2 text-xs text-gray-500">
                      <Phone size={14} className="shrink-0 text-[#DC2626]" />
                      {branch.phone}
                    </p>
                  )}
                </div>

                <Link
                  href={`/katalog?cabang=${encodeURIComponent(branch.slug)}`}
                  className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B91C1C]"
                >
                  Lihat Katalog
                  <ArrowRight size={16} />
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
