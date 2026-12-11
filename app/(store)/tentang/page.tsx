
"use client";

import { useEffect, useState } from "react";
import {
  Flower2,
  Heart,
  Sparkles,
  Gift,
  ShieldCheck,
  MessageCircle,
  ArrowUpRight,
  Leaf,
  Loader2,
  Star,
  HandHeart,
  Store,
} from "lucide-react";

type StoreSettings = {
  store_name: string;
  store_tagline: string;
  store_description: string;
  store_logo: string;
  store_whatsapp: string;
  store_phone: string;
};

const defaultSettings: StoreSettings = {
  store_name: "Florist",
  store_tagline: "Membuat Setiap Momen Lebih Berkesan",
  store_description:
    "Kami menghadirkan rangkaian bunga pilihan untuk menemani berbagai momen spesial Anda.",
  store_logo: "",
  store_whatsapp: "",
  store_phone: "",
};

function cleanPhone(value: string) {
  return value.replace(/\D/g, "").replace(/^0/, "62");
}

function whatsappLink(value: string) {
  const number = cleanPhone(value);
  return number ? `https://wa.me/${number}` : "";
}

export default function TentangPage() {
  const [settings, setSettings] =
    useState<StoreSettings>(defaultSettings);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch("/api/public/pengaturan", {
          cache: "no-store",
        });

        if (response.ok) {
          const result = await response.json();

          if (result.success && result.data) {
            setSettings((previous) => ({
              ...previous,
              ...result.data,
            }));
          }
        }
      } catch (error) {
        console.error("Gagal mengambil pengaturan toko:", error);
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  const whatsapp = whatsappLink(
    settings.store_whatsapp || settings.store_phone
  );

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-gray-500">
          <Loader2 size={22} className="animate-spin" />
          <span>Memuat informasi toko...</span>
        </div>
      </main>
    );
  }

  const features = [
    {
      icon: Flower2,
      title: "Rangkaian Pilihan",
      description:
        "Pilihan rangkaian bunga yang dapat disesuaikan dengan kebutuhan dan momen spesial Anda.",
    },
    {
      icon: Heart,
      title: "Dibuat dengan Perhatian",
      description:
        "Setiap pesanan kami perhatikan agar dapat memberikan kesan istimewa bagi penerimanya.",
    },
    {
      icon: Gift,
      title: "Untuk Berbagai Momen",
      description:
        "Temani hari bahagia, perayaan, ucapan terima kasih, hingga momen penuh kenangan.",
    },
    {
      icon: ShieldCheck,
      title: "Pelayanan Terpercaya",
      description:
        "Kami berkomitmen memberikan pelayanan yang ramah dan membantu setiap pelanggan.",
    },
  ];

  const values = [
    {
      icon: HandHeart,
      title: "Kepedulian",
      description:
        "Memahami kebutuhan pelanggan dan membantu memilih produk yang tepat.",
    },
    {
      icon: Sparkles,
      title: "Kualitas",
      description:
        "Mengutamakan perhatian terhadap detail dalam setiap pesanan.",
    },
    {
      icon: Leaf,
      title: "Kreativitas",
      description:
        "Menghadirkan pilihan yang menarik untuk berbagai kesempatan.",
    },
  ];

  return (
    <main className="overflow-hidden bg-white">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-white to-orange-50">
        <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full bg-rose-100/60 blur-3xl" />
        <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-orange-100/60 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 text-center md:px-8 md:py-28">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-rose-500 shadow-sm">
            <Flower2 size={34} />
          </div>

          <span className="text-sm font-semibold uppercase tracking-[0.25em] text-rose-500">
            About Us
          </span>

          <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 md:text-6xl">
            Tentang <span className="text-rose-500">Kami</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-gray-500 md:text-lg">
            {settings.store_tagline ||
              "Membuat setiap momen menjadi lebih berkesan."}
          </p>
        </div>
      </section>

      {/* PROFIL TOKO */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          {/* VISUAL */}
          <div className="relative">
            <div className="absolute -left-5 -top-5 h-32 w-32 rounded-full bg-rose-100/70 blur-2xl" />

            <div className="relative flex min-h-[350px] items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-rose-100 via-pink-50 to-orange-100 p-10 md:min-h-[470px]">
              {settings.store_logo ? (
                <div className="flex h-56 w-56 items-center justify-center rounded-3xl bg-white p-8 shadow-xl md:h-64 md:w-64">
                  <img
                    src={settings.store_logo}
                    alt={`Logo ${settings.store_name}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ) : (
                <div className="text-center">
                  <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-white/80 text-rose-500 shadow-xl">
                    <Flower2 size={78} strokeWidth={1.2} />
                  </div>

                  <h2 className="mt-7 text-3xl font-bold text-gray-800">
                    {settings.store_name}
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    Made with love
                  </p>
                </div>
              )}

              <div className="absolute bottom-6 right-6 rounded-2xl bg-white/90 p-4 shadow-lg">
                <Heart
                  size={27}
                  className="fill-rose-400 text-rose-400"
                />
              </div>

              <div className="absolute left-6 top-6 rounded-2xl bg-white/90 p-4 shadow-lg">
                <Sparkles
                  size={25}
                  className="text-orange-400"
                />
              </div>
            </div>
          </div>

          {/* CONTENT */}
          <div>
            <span className="text-sm font-semibold uppercase tracking-widest text-rose-500">
              Our Story
            </span>

            <h2 className="mt-4 text-3xl font-bold leading-tight text-gray-900 md:text-4xl">
              Mengenal Lebih Dekat{" "}
              <span className="text-rose-500">
                {settings.store_name}
              </span>
            </h2>

            <div className="mt-6 space-y-5 text-base leading-8 text-gray-500">
              <p>
                {settings.store_description ||
                  `${settings.store_name} hadir untuk membantu Anda menyampaikan perasaan melalui rangkaian bunga dan hadiah yang berkesan.`}
              </p>

              <p>
                Bagi kami, bunga bukan sekadar hadiah. Bunga merupakan
                salah satu cara untuk menyampaikan perhatian, kasih
                sayang, kebahagiaan, dan berbagai perasaan kepada
                orang-orang terdekat.
              </p>

              <p>
                Karena itu, kami berusaha memberikan pengalaman
                pemesanan yang mudah, pilihan produk yang menarik,
                serta pelayanan yang ramah untuk setiap pelanggan.
              </p>
            </div>

            {whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-rose-500 px-7 py-3.5 font-semibold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-1 hover:bg-rose-600"
              >
                <MessageCircle size={19} />
                Hubungi Kami
                <ArrowUpRight size={17} />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* KEUNGGULAN */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-rose-500">
              Why Choose Us
            </span>

            <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
              Mengapa Memilih Kami?
            </h2>

            <p className="mt-4 leading-7 text-gray-500">
              Kami ingin memberikan lebih dari sekadar produk,
              yaitu pengalaman yang menyenangkan dalam setiap pesanan.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-3xl border border-gray-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
                    <Icon size={27} />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-gray-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* VISI DAN KOMITMEN */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <div className="mb-12 text-center">
          <span className="text-sm font-semibold uppercase tracking-widest text-rose-500">
            Our Values
          </span>

          <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
            Nilai yang Kami Pegang
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-500">
            Setiap langkah kami didasari oleh komitmen untuk
            memberikan pengalaman terbaik kepada pelanggan.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {values.map((value) => {
            const Icon = value.icon;

            return (
              <div
                key={value.title}
                className="text-center"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-500">
                  <Icon size={30} />
                </div>

                <h3 className="mt-5 text-xl font-bold text-gray-900">
                  {value.title}
                </h3>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-gray-500">
                  {value.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* QUOTE */}
      <section className="px-5 pb-16 md:px-8 md:pb-24">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-14 text-center text-white md:px-16 md:py-20">
          <Star
            size={34}
            className="mx-auto mb-6 fill-white text-white"
          />

          <h2 className="mx-auto max-w-3xl text-2xl font-bold leading-snug md:text-4xl">
            Setiap bunga memiliki cerita, dan kami senang menjadi
            bagian dari cerita Anda.
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-rose-50">
            Percayakan momen spesial Anda kepada {settings.store_name}.
            Mari ciptakan kenangan indah bersama.
          </p>

          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-rose-600 shadow-lg transition hover:-translate-y-1 hover:bg-rose-50"
            >
              <MessageCircle size={19} />
              Pesan Sekarang
              <ArrowUpRight size={17} />
            </a>
          )}
        </div>
      </section>
    </main>
  );
}
