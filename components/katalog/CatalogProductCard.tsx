
"use client";

import type { CatalogProduct } from "./types";

interface Props {
  product: CatalogProduct;
  onClick: (product: CatalogProduct) => void;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);

export default function CatalogProductCard({
  product,
  onClick,
}: Props) {
  return (
    <button
      type="button"
      onClick={() => onClick(product)}
      className="group overflow-hidden rounded-2xl border border-red-100 bg-white text-left transition duration-300 hover:-translate-y-1 hover:border-[#DC2626] hover:shadow-lg hover:shadow-red-100/60"
    >
      <div className="aspect-[4/5] overflow-hidden bg-red-50">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">
            No Image
          </div>
        )}
      </div>

      <div className="p-4">
        <p className="mb-2 text-[10px] uppercase tracking-wider text-[#DC2626]">
          {product.category?.name || "Collection"}
        </p>

        <h3 className="line-clamp-1 font-serif text-lg text-gray-800">
          {product.name}
        </h3>

        <p className="mt-2 text-[11px] text-gray-400">
          Mulai dari
        </p>

        <p className="text-sm font-bold text-[#DC2626]">
          {formatPrice(product.priceFrom)}
        </p>

        <p className="mt-2 text-[11px] text-gray-500">
          Tersedia di {product.branches.length} cabang
        </p>

        <div className="mt-4 border-t border-red-100 pt-3 text-xs font-semibold text-[#DC2626] transition group-hover:text-[#B91C1C]">
          Lihat Detail →
        </div>
      </div>
    </button>
  );
}
