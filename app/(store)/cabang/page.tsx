
"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  Phone,
  MessageCircle,
  ArrowUpRight,
  Store,
  Loader2,
  Search,
  Navigation,
  Flower2,
  MapPinned,
} from "lucide-react";

type Branch = {
  id: string | number;
  name: string;
  slug: string;
  address: string;
  phone: string;
  whatsapp: string;
};

function cleanPhone(value: string) {
  return value.replace(/\D/g, "").replace(/^0/, "62");
}

function whatsappLink(value: string) {
  const number = cleanPhone(value);
  return number ? `https://wa.me/${number}` : "";
}

function mapsLink(address: string) {
  return address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        address
      )}`
    : "";
}

export default function CabangPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadBranches() {
      try {
        const response = await fetch("/api/public/cabang", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Gagal mengambil data cabang");
        }

        const result = await response.json();

        if (result.success && Array.isArray(result.data)) {
          setBranches(result.data);
        }
      } catch (error) {
        console.error("Gagal mengambil data cabang:", error);
      } finally {
        setLoading(false);
      }
    }

    loadBranches();
  }, []);

  const filteredBranches = branches.filter((branch) => {
    const keyword = search.toLowerCase();

    return (
      branch.name?.toLowerCase().includes(keyword) ||
      branch.address?.toLowerCase().includes(keyword)
    );
  });

  return (
    <main className="min-h-screen bg-white">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-white to-orange-50">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-rose-100/60 blur-3xl" />
        <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-orange-100/60 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 text-center md:px-8 md:py-28">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-rose-500 shadow-sm">
            <MapPinned size={34} />
          </div>

          <span className="text-sm font-semibold uppercase tracking-[0.25em] text-rose-500">
            Our Locations
          </span>

          <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 md:text-6xl">
            Temukan <span className="text-rose-500">Cabang Kami</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-gray-500 md:text-lg">
            Temukan lokasi cabang terdekat dan hubungi tim kami
            untuk membantu kebutuhan bunga dan hadiah spesial Anda.
          </p>

          <div className="mx-auto mt-8 flex max-w-xl items-center gap-3 rounded-full border border-gray-100 bg-white px-5 py-3.5 shadow-lg shadow-rose-100/50">
            <Search size={20} className="shrink-0 text-rose-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama atau alamat cabang..."
              className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
            />
          </div>
        </div>
      </section>

      {/* DAFTAR CABANG */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-sm font-semibold uppercase tracking-widest text-rose-500">
              Branch Directory
            </span>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Daftar Lokasi Cabang
            </h2>

            <p className="mt-3 text-gray-500">
              Pilih cabang untuk melihat informasi dan menghubungi kami.
            </p>
          </div>

          {!loading && (
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-600">
              <Store size={17} />
              {filteredBranches.length} Cabang
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="flex items-center gap-3 text-gray-500">
              <Loader2 size={23} className="animate-spin" />
              Memuat data cabang...
            </div>
          </div>
        ) : filteredBranches.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBranches.map((branch) => {
              const whatsapp = whatsappLink(
                branch.whatsapp || branch.phone || ""
              );

              const maps = mapsLink(branch.address || "");

              return (
                <article
                  key={branch.id}
                  className="group flex flex-col rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-rose-100 hover:shadow-xl"
                >
                  {/* HEADER CARD */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 transition group-hover:bg-rose-500 group-hover:text-white">
                      <Store size={27} />
                    </div>

                    <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-600">
                      Cabang Florist
                    </span>
                  </div>

                  {/* NAMA CABANG */}
                  <h3 className="mt-6 text-xl font-bold text-gray-900 transition group-hover:text-rose-600">
                    {branch.name}
                  </h3>

                  {/* ALAMAT */}
                  <div className="mt-5 flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-rose-500">
                      <MapPin size={18} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Alamat
                      </p>

                      <p className="mt-1 text-sm leading-6 text-gray-600">
                        {branch.address || "Alamat belum tersedia"}
                      </p>
                    </div>
                  </div>

                  {/* TELEPON */}
                  <div className="mt-4 flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-rose-500">
                      <Phone size={17} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Nomor Telepon
                      </p>

                      <p className="mt-1 text-sm text-gray-600">
                        {branch.phone || branch.whatsapp || "Belum tersedia"}
                      </p>
                    </div>
                  </div>

                  {/* ACTION */}
                  <div className="mt-auto flex gap-3 border-t border-gray-100 pt-6">
                    {whatsapp && (
                      <a
                        href={whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-rose-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
                      >
                        <MessageCircle size={17} />
                        WhatsApp
                      </a>
                    )}

                    {maps && (
                      <a
                        href={maps}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Lihat lokasi di Google Maps"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-500"
                      >
                        <Navigation size={18} />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-gray-200 bg-gray-50 px-6 py-16 text-center">
            <Store
              size={45}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-5 text-xl font-bold text-gray-800">
              {search
                ? "Cabang tidak ditemukan"
                : "Belum Ada Data Cabang"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              {search
                ? "Coba gunakan kata kunci nama atau alamat cabang lainnya."
                : "Informasi cabang akan ditampilkan di halaman ini setelah tersedia."}
            </p>

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-5 rounded-full bg-rose-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-600"
              >
                Reset Pencarian
              </button>
            )}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="px-5 pb-16 md:px-8 md:pb-24">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-14 text-center text-white md:px-16 md:py-16">
          <Flower2 size={36} className="mx-auto mb-6" />

          <h2 className="text-2xl font-bold md:text-4xl">
            Belum Menemukan Cabang Terdekat?
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-rose-50">
            Hubungi kami untuk mendapatkan informasi lebih lanjut
            mengenai lokasi dan layanan cabang.
          </p>

          <a
            href="/kontak"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-rose-600 shadow-lg transition hover:-translate-y-1 hover:bg-rose-50"
          >
            Lihat Informasi Kontak
            <ArrowUpRight size={17} />
          </a>
        </div>
      </section>
    </main>
  );
}
