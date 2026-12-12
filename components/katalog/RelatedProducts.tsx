
"use client";

import type { CatalogProduct } from "./types";

interface Props {
  products: CatalogProduct[];
  onProductClick: (product: CatalogProduct) => void;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);

export default function RelatedProducts({
  products,
  onProductClick,
}: Props) {
  if (products.length === 0) return null;

  return (
    <section className="mt-14 border-t border-gray-100 pt-8">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-800">
          Produk Terkait
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Produk lainnya yang mungkin kamu suka.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((item) => {
          const image =
            item.images?.find((img) => img.isPrimary)?.imageUrl ||
            item.images?.[0]?.imageUrl ||
            item.image;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onProductClick(item)}
              className="group text-left"
            >
              <div className="aspect-square overflow-hidden rounded-xl bg-gray-100">
                {image ? (
                  <img
                    src={image}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-400">
                    No Image
                  </div>
                )}
              </div>

              <h3 className="mt-3 line-clamp-2 text-sm font-medium text-gray-800 group-hover:text-[#DC2626]">
                {item.name}
              </h3>

              <p className="mt-1 text-sm font-semibold text-[#DC2626]">
                {formatPrice(item.priceFrom)}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
