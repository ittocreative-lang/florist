
"use client";

import { useEffect, useState } from "react";
import {
  X,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  MessageCircle,
  MapPin,
} from "lucide-react";

type CartItem = {
  productId: string;
  name: string;
  price: number;
  image?: string;
  quantity?: number;
  qty?: number;
  variant?: string;
  branchId?: string;
  branchName?: string;
  branchAddress?: string;
  branchWhatsapp?: string;
};

type CartModalProps = {
  open: boolean;
  onClose: () => void;
  whatsappNumber?: string;
};

const CART_STORAGE_KEY = "florist_cart";

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function CartModal({
  open,
  onClose,
  whatsappNumber = "",
}: CartModalProps) {
  const [items, setItems] = useState<CartItem[]>([]);

  function loadCart() {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) : [];
      setItems(Array.isArray(parsed) ? parsed : []);
    } catch {
      setItems([]);
    }
  }

  useEffect(() => {
    if (!open) return;

    loadCart();

    function handleCartUpdate() {
      loadCart();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("cart-updated", handleCartUpdate);
    window.addEventListener("storage", handleCartUpdate);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("cart-updated", handleCartUpdate);
      window.removeEventListener("storage", handleCartUpdate);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  function saveCart(updated: CartItem[]) {
    setItems(updated);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("cart-updated"));
  }

  function getQuantity(item: CartItem) {
    return Math.max(0, Number(item.quantity ?? item.qty ?? 0));
  }

  function updateQuantity(index: number, change: number) {
    const updated = items
      .map((item, itemIndex) => {
        if (itemIndex !== index) return item;

        return {
          ...item,
          quantity: getQuantity(item) + change,
        };
      })
      .filter((item) => getQuantity(item) > 0);

    saveCart(updated);
  }

  function removeItem(index: number) {
    saveCart(items.filter((_, itemIndex) => itemIndex !== index));
  }

  const totalItems = items.reduce(
    (sum, item) => sum + getQuantity(item),
    0
  );

  const total = items.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * getQuantity(item),
    0
  );

  // Kelompokkan produk berdasarkan cabang
  const branchGroups = Object.values(
    items.reduce(
      (groups, item, index) => {
        const branchId = item.branchId || "default";

        if (!groups[branchId]) {
          groups[branchId] = {
            branchId,
            branchName: item.branchName || "Toko",
            branchAddress: item.branchAddress || "",
            branchWhatsapp:
              item.branchWhatsapp || whatsappNumber,
            items: [],
          };
        }

        groups[branchId].items.push({
          ...item,
          cartIndex: index,
        });

        return groups;
      },
      {} as Record<
        string,
        {
          branchId: string;
          branchName: string;
          branchAddress: string;
          branchWhatsapp: string;
          items: (CartItem & { cartIndex: number })[];
        }
      >
    )
  );

  function checkoutBranch(group: (typeof branchGroups)[number]) {
    const phone = group.branchWhatsapp.replace(/\D/g, "");

    if (!phone) {
      alert(
        `Nomor WhatsApp untuk ${group.branchName} belum tersedia.`
      );
      return;
    }

    const branchTotal = group.items.reduce(
      (sum, item) =>
        sum + Number(item.price || 0) * getQuantity(item),
      0
    );

    const message = [
      `Halo ${group.branchName}, saya ingin memesan produk berikut:`,
      "",
      ...group.items.map((item, index) => {
        const quantity = getQuantity(item);
        const price = Number(item.price || 0);

        return [
          `${index + 1}. ${item.name}`,
          item.variant ? `Varian: ${item.variant}` : "",
          `${quantity} x ${formatRupiah(price)}`,
          `Subtotal: ${formatRupiah(quantity * price)}`,
        ]
          .filter(Boolean)
          .join("\n");
      }),
      "",
      `Total Pesanan: ${formatRupiah(branchTotal)}`,
      "",
      "Mohon informasi lebih lanjut mengenai pesanan saya. Terima kasih.",
    ].join("\n");

    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-modal-title"
        className="absolute right-0 top-0 flex h-full w-full max-w-[480px] flex-col bg-white shadow-2xl animate-in slide-in-from-right duration-300"
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2
              id="cart-modal-title"
              className="text-xl font-bold text-gray-900"
            >
              Keranjang Belanja
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {totalItems} produk dipilih
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-red-50 hover:text-red-600"
          >
            <X size={19} />
          </button>
        </div>

        {/* CONTENT */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {items.length === 0 ? (
            <div className="flex h-full min-h-[350px] flex-col items-center justify-center text-center">
              <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-500">
                <ShoppingBag size={34} strokeWidth={1.5} />
              </div>

              <h3 className="text-lg font-semibold text-gray-900">
                Keranjang Masih Kosong
              </h3>

              <p className="mt-2 max-w-[260px] text-sm leading-6 text-gray-500">
                Yuk, pilih produk favoritmu dan tambahkan ke keranjang.
              </p>

              <button
                type="button"
                onClick={onClose}
                className="mt-6 rounded-lg bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Lihat Katalog
              </button>
            </div>
          ) : (
            <div className="space-y-7">
              {branchGroups.map((group) => {
                const branchTotal = group.items.reduce(
                  (sum, item) =>
                    sum +
                    Number(item.price || 0) * getQuantity(item),
                  0
                );

                return (
                  <section
                    key={group.branchId}
                    className="overflow-hidden rounded-2xl border border-red-100"
                  >
                    {/* CABANG */}
                    <div className="border-b border-red-100 bg-red-50/70 p-4">
                      <div className="flex items-start gap-2">
                        <MapPin
                          size={18}
                          className="mt-0.5 shrink-0 text-red-600"
                        />

                        <div>
                          <h3 className="font-bold text-gray-900">
                            {group.branchName}
                          </h3>

                          {group.branchAddress && (
                            <p className="mt-1 text-xs leading-5 text-gray-500">
                              {group.branchAddress}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* PRODUK CABANG */}
                    <div className="space-y-4 p-4">
                      {group.items.map((item) => {
                        const quantity = getQuantity(item);
                        const price = Number(item.price || 0);

                        return (
                          <div
                            key={`${item.productId}-${item.cartIndex}`}
                            className="flex gap-3 border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                          >
                            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-gray-400">
                                  <ShoppingBag size={24} />
                                </div>
                              )}
                            </div>

                            <div className="flex min-w-0 flex-1 flex-col justify-between">
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <h4 className="line-clamp-2 text-sm font-semibold text-gray-900">
                                      {item.name}
                                    </h4>

                                    {item.variant && (
                                      <p className="mt-1 text-xs text-gray-500">
                                        {item.variant}
                                      </p>
                                    )}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeItem(item.cartIndex)
                                    }
                                    aria-label={`Hapus ${item.name}`}
                                    className="rounded-lg p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>

                                <p className="mt-1 text-sm font-semibold text-red-600">
                                  {formatRupiah(price)}
                                </p>
                              </div>

                              <div className="mt-3 flex items-center justify-between">
                                <div className="flex items-center gap-3 rounded-lg border border-gray-200 px-2 py-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuantity(item.cartIndex, -1)
                                    }
                                    aria-label="Kurangi jumlah"
                                    className="text-gray-600 hover:text-red-600"
                                  >
                                    <Minus size={14} />
                                  </button>

                                  <span className="min-w-4 text-center text-sm font-semibold text-gray-800">
                                    {quantity}
                                  </span>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuantity(item.cartIndex, 1)
                                    }
                                    aria-label="Tambah jumlah"
                                    className="text-gray-600 hover:text-red-600"
                                  >
                                    <Plus size={14} />
                                  </button>
                                </div>

                                <span className="text-xs font-semibold text-gray-800">
                                  {formatRupiah(price * quantity)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* TOTAL DAN CHECKOUT CABANG */}
                    <div className="border-t border-gray-100 bg-gray-50 p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm text-gray-500">
                          Total {group.branchName}
                        </span>

                        <span className="font-bold text-gray-900">
                          {formatRupiah(branchTotal)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => checkoutBranch(group)}
                        disabled={!group.branchWhatsapp.replace(/\D/g, "")}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                      >
                        <MessageCircle size={18} />
                        Pesan ke WhatsApp {group.branchName}
                      </button>

                      {!group.branchWhatsapp.replace(/\D/g, "") && (
                        <p className="mt-2 text-center text-xs text-red-500">
                          Nomor WhatsApp cabang belum tersedia.
                        </p>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>

        {/* FOOTER */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 bg-white px-5 py-5 sm:px-6">
            <div className="mb-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Total item</span>
                <span>{totalItems} item</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-800">
                  Total Semua Cabang
                </span>

                <span className="text-xl font-bold text-red-600">
                  {formatRupiah(total)}
                </span>
              </div>
            </div>

            <p className="text-center text-xs leading-5 text-gray-400">
              Silakan tekan tombol WhatsApp pada masing-masing cabang
              untuk mengirim pesanan secara terpisah.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
