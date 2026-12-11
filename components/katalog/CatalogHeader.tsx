
"use client";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
}

export default function CatalogHeader({
  search,
  onSearchChange,
}: Props) {
  return (
    <section className="mb-6">
      <div className="rounded-2xl bg-[#FEF2F2] px-5 py-6 md:px-8 md:py-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DC2626]">
              Our Collection
            </span>

            <h1 className="mt-2 font-serif text-2xl text-gray-800 md:text-3xl">
              Temukan Bunga Favoritmu
            </h1>
          </div>

          <div className="w-full md:max-w-sm">
            <div className="flex items-center rounded-xl border border-red-100 bg-white px-4 py-3 transition focus-within:border-[#DC2626] focus-within:ring-2 focus-within:ring-red-100">
              <svg
                className="mr-3 h-5 w-5 shrink-0 text-[#DC2626]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 4 4" strokeLinecap="round" />
              </svg>

              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari bunga atau produk..."
                className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
