
"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";

export default function WhatsAppFloating() {
  const [whatsapp, setWhatsapp] = useState("");
  const [loading, setLoading] = useState(true);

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
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchWhatsApp();

    return () => {
      mounted = false;
    };
  }, []);

  const phone = whatsapp.replace(/\D/g, "");

  if (loading || !phone) return null;

  const message = encodeURIComponent(
    "Halo, saya ingin bertanya tentang produk bunga."
  );

  const whatsappUrl = `https://wa.me/${phone}?text=${message}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hubungi kami melalui WhatsApp"
      className="
        fixed bottom-5 right-5 z-[60]
        flex h-14 w-14 items-center justify-center
        rounded-full bg-[#25D366] text-white
        shadow-xl shadow-green-900/20
        transition-all duration-300
        hover:scale-110 hover:bg-[#20bd5a]
        active:scale-95
        sm:bottom-7 sm:right-7 sm:h-16 sm:w-16
      "
    >
      <MessageCircle size={29} strokeWidth={2.2} />

      <span className="absolute right-0 top-0 flex h-3.5 w-3.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-300 opacity-75" />
        <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500" />
      </span>
    </a>
  );
}
