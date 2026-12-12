
"use client";

import { useEffect, useState } from "react";
import { MessageCircle, ArrowUpRight, Headset } from "lucide-react";

export default function ContactWhatsApp() {
  const [whatsapp, setWhatsapp] = useState("");

  useEffect(() => {
    let mounted = true;

    async function fetchWhatsApp() {
      try {
        const response = await fetch(
          `/api/public/pengaturan?t=${Date.now()}`,
          { cache: "no-store" }
        );

        if (!response.ok) return;

        const result = await response.json();

        if (mounted && result.success && result.data) {
          setWhatsapp(result.data.store_whatsapp || "");
        }
      } catch (error) {
        console.error("Gagal mengambil nomor WhatsApp:", error);
      }
    }

    fetchWhatsApp();

    return () => {
      mounted = false;
    };
  }, []);

  const phone = whatsapp.replace(/\D/g, "");

  const message = encodeURIComponent(
    "Halo, saya ingin bertanya tentang produk bunga."
  );

  const whatsappUrl = `https://wa.me/${phone}?text=${message}`;

  return (
    <section className="bg-white px-5 py-16 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-10 overflow-hidden rounded-[2rem] bg-[#F8F3F1] p-7 md:grid-cols-2 md:p-14">

          {/* LEFT CONTENT */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#304A66]">
              <Headset size={15} />
              Hubungi Kami
            </span>

            <h2 className="mt-6 max-w-md text-3xl font-bold leading-tight text-[#304A66] md:text-4xl">
              Ada yang Ingin Ditanyakan?
            </h2>

            <p className="mt-5 max-w-md text-sm leading-7 text-gray-600 md:text-base">
              Hubungi kami melalui WhatsApp untuk mendapatkan
              informasi mengenai produk, harga, dan pemesanan.
            </p>

            {phone && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#25D366] px-7 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1EBE5D] hover:shadow-md"
              >
                <MessageCircle size={20} />
                Chat WhatsApp
                <ArrowUpRight size={17} />
              </a>
            )}
          </div>

          {/* RIGHT CARD */}
          <div className="flex justify-center md:justify-end">
            <div className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-sm md:p-9">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E9F9EF] text-[#25D366]">
                <MessageCircle size={32} />
              </div>

              <h3 className="mt-6 text-xl font-bold text-[#304A66]">
                Layanan WhatsApp
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Hubungi kami untuk informasi lebih lanjut mengenai
                katalog, ketersediaan produk, dan pemesanan.
              </p>

              <div className="mt-7 border-t border-gray-100 pt-5">
                <p className="text-xs text-gray-400">
                  Layanan pelanggan
                </p>
                <p className="mt-1 font-semibold text-[#304A66]">
                  WhatsApp Customer Service
                </p>
              </div>

              {phone && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/30 py-3 text-sm font-semibold text-[#169B50] transition hover:bg-[#E9F9EF]"
                >
                  Mulai Percakapan
                  <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
