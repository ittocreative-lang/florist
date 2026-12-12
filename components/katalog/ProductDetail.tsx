
"use client";

import { useState } from "react";
import {
  ShoppingCart,
  Check,
  Share2,
  Copy,
  MessageCircle,
} from "lucide-react";

import type { CatalogProduct } from "./types";
import RelatedProducts from "./RelatedProducts";

interface Props {
  product: CatalogProduct;
  onBack: () => void;
  relatedProducts: CatalogProduct[];
  onProductClick: (product: CatalogProduct) => void;
}

const CART_STORAGE_KEY = "florist_cart";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);

const getWhatsapp = (phone: string) =>
  phone.replace(/\D/g, "").replace(/^0/, "62");

export default function ProductDetail({
  product,
  onBack,
  relatedProducts,
  onProductClick,
}: Props) {
  const [addedBranch, setAddedBranch] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const images = product.images?.length
    ? product.images.map((item) => item.imageUrl)
    : product.image
      ? [product.image]
      : [];

  const shareUrl =
    typeof window !== "undefined" ? window.location.href : "";

  const shareText = `Lihat produk ${product.name} dari Florist. Harga mulai ${formatPrice(product.priceFrom)}.`;

  function shareWhatsApp() {
    const url = `https://wa.me/?text=${encodeURIComponent(
      `${shareText}\n${shareUrl}`
    )}`;

    window.open(url, "_blank", "noopener,noreferrer");
  }

  function shareFacebook() {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
      shareUrl
    )}`;

    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Gagal menyalin link. Silakan salin URL secara manual.");
    }
  }

  function addToCart(item: (typeof product.branches)[number]) {
    const branch = item.branch;
    const branchId = String(branch.id);
    const productId = String(product.id);

    const cartItem = {
      productId,
      name: product.name,
      price: Number(item.price),
      image: images[0] || "",
      quantity: 1,
      branchId,
      branchName: branch.name,
      branchAddress: branch.address || "",
      branchWhatsapp: getWhatsapp(
        branch.whatsapp || branch.phone || ""
      ),
    };

    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      const cart = stored ? JSON.parse(stored) : [];
      const currentCart = Array.isArray(cart) ? cart : [];

      const existingIndex = currentCart.findIndex(
        (cartItem: any) =>
          String(cartItem.productId) === productId &&
          String(cartItem.branchId || "") === branchId
      );

      let updatedCart;

      if (existingIndex >= 0) {
        updatedCart = currentCart.map((cartItem: any, index: number) =>
          index === existingIndex
            ? {
                ...cartItem,
                quantity:
                  Number(cartItem.quantity ?? cartItem.qty ?? 0) + 1,
              }
            : cartItem
        );
      } else {
        updatedCart = [...currentCart, cartItem];
      }

      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(updatedCart)
      );

      window.dispatchEvent(new Event("cart-updated"));

      setAddedBranch(branchId);
      setTimeout(() => setAddedBranch(null), 1800);
    } catch (error) {
      console.error("Gagal menambahkan produk ke keranjang:", error);
      alert("Produk gagal ditambahkan ke keranjang.");
    }
  }

  return (
    <div>
      <button
        onClick={onBack}
        className="mb-6 text-sm font-medium text-[#DC2626] transition hover:text-[#B91C1C] hover:underline"
      >
        ← Kembali ke Katalog
      </button>

      <div className="grid gap-8 md:grid-cols-2">
        {/* FOTO PRODUK */}
        <div>
          {images.length > 0 ? (
            <div className="space-y-4">
              {images.map((src, index) => (
                <img
                  key={`${src}-${index}`}
                  src={src}
                  alt={product.name}
                  className="aspect-square w-full rounded-2xl bg-red-50 object-cover"
                />
              ))}
            </div>
          ) : (
            <div className="flex aspect-square items-center justify-center rounded-2xl bg-red-50 text-gray-400">
              No Image
            </div>
          )}
        </div>

        {/* INFORMASI PRODUK */}
        <div>
          <p className="text-xs uppercase tracking-widest text-[#DC2626]">
            {product.category?.name || "Collection"}
          </p>

          <h1 className="mt-3 font-serif text-3xl text-gray-800 md:text-4xl">
            {product.name}
          </h1>

          <p className="mt-5 text-sm text-gray-400">
            Harga mulai dari
          </p>

          <p className="text-2xl font-bold text-[#DC2626]">
            {formatPrice(product.priceFrom)}
          </p>

          {/* TOMBOL SHARE */}
          <div className="mt-5">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Share2 size={16} />
              Bagikan Produk
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={shareWhatsApp}
                className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-green-700 sm:text-sm"
              >
                <MessageCircle size={17} />
                WhatsApp
              </button>

              <button
                type="button"
                onClick={shareFacebook}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 sm:text-sm"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.168 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.973h-1.513c-1.49 0-1.955.931-1.955 1.886v2.262h3.328l-.532 3.49h-2.796V24C19.612 23.168 24 18.1 24 12.073Z" />
                </svg>
                Facebook
              </button>

              <button
                type="button"
                onClick={copyLink}
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#DC2626] transition hover:bg-red-50 sm:text-sm"
              >
                {copied ? <Check size={17} /> : <Copy size={17} />}
                {copied ? "Link Tersalin" : "Salin Link"}
              </button>
            </div>
          </div>

          <div className="my-6 border-t border-red-100" />

          {/* DESKRIPSI */}
          <h3 className="font-semibold text-gray-800">
            Deskripsi Produk
          </h3>

          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
            {product.description || "Belum ada deskripsi produk."}
          </p>

          {/* DAFTAR CABANG */}
          <div className="my-6">
            <h3 className="mb-4 font-semibold text-gray-800">
              Tersedia di Cabang
            </h3>

            <div className="space-y-3">
              {product.branches.map((item) => {
                const branch = item.branch;

                const whatsapp = getWhatsapp(
                  branch.whatsapp || branch.phone || ""
                );

                const message = encodeURIComponent(
                  `Halo, saya ingin memesan ${product.name} dari ${branch.name}. Apakah produk ini tersedia?`
                );

                const branchId = String(branch.id);
                const isAdded = addedBranch === branchId;

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-red-100 bg-white p-4 transition hover:border-[#DC2626] hover:shadow-md hover:shadow-red-100/50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="font-semibold text-gray-800">
                          {branch.name}
                        </h4>

                        {branch.address && (
                          <p className="mt-1 text-xs leading-6 text-gray-500">
                            {branch.address}
                          </p>
                        )}
                      </div>

                      <span className="shrink-0 rounded-full bg-[#FEF2F2] px-3 py-1 text-[10px] font-semibold text-[#DC2626]">
                        Cabang
                      </span>
                    </div>

                    <div className="mt-3 border-t border-red-50 pt-3">
                      <p className="text-[11px] text-gray-400">
                        Harga produk
                      </p>

                      <p className="text-lg font-bold text-[#DC2626]">
                        {formatPrice(item.price)}
                      </p>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {/* TOMBOL KERANJANG */}
                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-semibold transition sm:text-sm ${
                          isAdded
                            ? "border-green-200 bg-green-50 text-green-700"
                            : "border-red-200 bg-white text-[#DC2626] hover:bg-red-50"
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check size={17} />
                            Ditambahkan
                          </>
                        ) : (
                          <>
                            <ShoppingCart size={17} />
                            Keranjang
                          </>
                        )}
                      </button>

                      {/* PESAN LANGSUNG */}
                      {whatsapp ? (
                        <a
                          href={`https://wa.me/${whatsapp}?text=${message}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex w-full items-center justify-center rounded-xl bg-[#DC2626] px-3 py-3 text-center text-xs font-semibold text-white transition hover:bg-[#B91C1C] sm:text-sm"
                        >
                          Pesan Whatsapp →
                        </a>
                      ) : (
                        <div className="flex items-center justify-center rounded-xl bg-gray-100 px-2 py-2 text-center text-[11px] text-gray-500">
                          WhatsApp belum tersedia
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* PRODUK TERKAIT */}
      <RelatedProducts
        products={relatedProducts}
        onProductClick={onProductClick}
      />
    </div>
  );
}
