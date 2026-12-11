
"use client";

import type { CatalogProduct } from "./types";
import CatalogProductCard from "./CatalogProductCard";

interface Props {
  products: CatalogProduct[];
  onProductClick: (product: CatalogProduct) => void;
}

export default function CatalogProductGrid({
  products,
  onProductClick,
}: Props) {
  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-red-200 bg-[#FEF2F2] py-20 text-center">
        <p className="font-serif text-xl text-gray-800">
          Produk tidak ditemukan
        </p>

        <p className="mt-2 text-sm text-gray-500">
          Coba ubah filter atau kata pencarian.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {products.map((product) => (
        <CatalogProductCard
          key={product.id}
          product={product}
          onClick={onProductClick}
        />
      ))}
    </div>
  );
}
