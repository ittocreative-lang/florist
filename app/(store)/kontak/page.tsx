
"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Camera,
  Globe2,
  Music2,
  ArrowUpRight,
  Flower2,
  Clock,
  Store,
  Loader2,
} from "lucide-react";

type StoreSettings = {
  store_name: string;
  store_description: string;
  store_phone: string;
  store_whatsapp: string;
  store_email: string;
  store_address: string;
  social_instagram: string;
  social_tiktok: string;
  social_facebook: string;
};

type Branch = {
  id: string | number;
  name: string;
  slug: string;
  address: string;
  phone: string;
  whatsapp: string;
};

const defaultSettings: StoreSettings = {
  store_name: "Florist",
  store_description: "",
  store_phone: "",
  store_whatsapp: "",
  store_email: "",
  store_address: "",
  social_instagram: "",
  social_tiktok: "",
  social_facebook: "",
};

function cleanPhone(value: string) {
  return value.replace(/\D/g, "").replace(/^0/, "62");
}

function whatsappLink(value: string) {
  const number = cleanPhone(value);
  return number ? `https://wa.me/${number}` : "";
}

function normalizeSocialUrl(
  value: string,
  platform: "instagram" | "facebook" | "tiktok"
) {
  if (!value) return "";

  const input = value.trim();

  if (/^https?:\/\//i.test(input)) {
    return input;
  }

  const username = input.replace(/^@/, "");

  const urls = {
    instagram: `https://www.instagram.com/${username}/`,
    facebook: `https://www.facebook.com/${username}`,
    tiktok: `https://www.tiktok.com/@${username}`,
  };

  return urls[platform];
}

export default function KontakPage() {
  const [settings, setSettings] =
    useState<StoreSettings>(defaultSettings);

  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadContactData() {
      try {
        const [settingsResponse, branchResponse] =
          await Promise.all([
            fetch("/api/public/pengaturan", {
              cache: "no-store",
            }),
            fetch("/api/public/cabang", {
              cache: "no-store",
            }),
          ]);

        if (settingsResponse.ok) {
          const result = await settingsResponse.json();

          if (result.success && result.data) {
            setSettings((previous) => ({
              ...previous,
              ...result.data,
            }));
          }
        }

        if (branchResponse.ok) {
          const result = await branchResponse.json();

          if (result.success && Array.isArray(result.data)) {
            setBranches(result.data);
          }
        }
      } catch (error) {
        console.error("Gagal mengambil data kontak:", error);
      } finally {
        setLoading(false);
      }
    }

    loadContactData();
  }, []);

  const mainWhatsapp = whatsappLink(
    settings.store_whatsapp || settings.store_phone
  );

  const contactItems = [
    {
      icon: MessageCircle,
      title: "WhatsApp",
      value: settings.store_whatsapp || settings.store_phone,
      href: mainWhatsapp,
      action: "Chat Sekarang",
      color: "bg-green-50 text-green-600",
    },
    {
      icon: Phone,
      title: "Telepon",
      value: settings.store_phone,
      href: settings.store_phone
        ? `tel:${settings.store_phone}`
        : "",
      action: "Hubungi Kami",
      color: "bg-rose-50 text-rose-600",
    },
    {
      icon: Mail,
      title: "Email",
      value: settings.store_email,
      href: settings.store_email
        ? `mailto:${settings.store_email}`
        : "",
      action: "Kirim Email",
      color: "bg-orange-50 text-orange-600",
    },
    {
      icon: MapPin,
      title: "Alamat Utama",
      value: settings.store_address,
      href: settings.store_address
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            settings.store_address
          )}`
        : "",
      action: "Lihat Lokasi",
      color: "bg-blue-50 text-blue-600",
    },
  ];

  const socials = [
    {
      name: "Instagram",
      value: normalizeSocialUrl(
        settings.social_instagram,
        "instagram"
      ),
      icon: Camera,
      color: "hover:bg-pink-50 hover:text-pink-600",
    },
    {
      name: "TikTok",
      value: normalizeSocialUrl(
        settings.social_tiktok,
        "tiktok"
      ),
      icon: Music2,
      color: "hover:bg-gray-100 hover:text-gray-900",
    },
    {
      name: "Facebook",
      value: normalizeSocialUrl(
        settings.social_facebook,
        "facebook"
      ),
      icon: Globe2,
      color: "hover:bg-blue-50 hover:text-blue-600",
    },
  ].filter((item) => item.value);

  if (loading) {
    return (
      <main className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-500">
          <Loader2 className="animate-spin" size={22} />
          <span>Memuat informasi kontak...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-white">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-white to-orange-50">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-rose-100/60 blur-3xl" />
        <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-orange-100/60 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 text-center md:px-8 md:py-28">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-rose-500 shadow-sm">
            <Flower2 size={30} />
          </div>

          <span className="text-sm font-semibold uppercase tracking-[0.25em] text-rose-500">
            Kami Siap Membantu
          </span>

          <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 md:text-6xl">
            Hubungi <span className="text-rose-500">Kami</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-gray-500 md:text-lg">
            Punya pertanyaan atau ingin memesan rangkaian bunga?
            Jangan ragu untuk menghubungi kami. Kami siap membantu
            setiap momen spesial Anda.
          </p>

          {mainWhatsapp && (
            <a
              href={mainWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-rose-500 px-7 py-3.5 font-semibold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-1 hover:bg-rose-600"
            >
              <MessageCircle size={19} />
              Hubungi via WhatsApp
              <ArrowUpRight size={17} />
            </a>
          )}
        </div>
      </section>

      {/* INFORMASI KONTAK */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
        <div className="mb-10 text-center">
          <span className="text-sm font-semibold uppercase tracking-widest text-rose-500">
            Contact Information
          </span>

          <h2 className="mt-3 text-3xl font-bold text-gray-900">
            Informasi Kontak
          </h2>

          <p className="mt-3 text-gray-500">
            Temukan cara terbaik untuk menghubungi kami.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {contactItems.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}
                >
                  <Icon size={23} />
                </div>

                <h3 className="mt-5 font-bold text-gray-900">
                  {item.title}
                </h3>

                <p className="mt-2 min-h-12 break-words text-sm leading-6 text-gray-500">
                  {item.value || "Belum tersedia"}
                </p>

                {item.href && (
                  <a
                    href={item.href}
                    target={
                      item.title === "Alamat Utama"
                        ? "_blank"
                        : undefined
                    }
                    rel={
                      item.title === "Alamat Utama"
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-rose-500 hover:text-rose-700"
                  >
                    {item.action}
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CABANG */}
      <section className="bg-gray-50 py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mb-10 text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-rose-500">
              Our Locations
            </span>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Temukan Cabang Kami
            </h2>

            <p className="mt-3 text-gray-500">
              Kunjungi cabang kami atau hubungi cabang terdekat.
            </p>
          </div>

          {branches.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {branches.map((branch) => {
                const branchWhatsapp = whatsappLink(
                  branch.whatsapp || branch.phone
                );

                return (
                  <div
                    key={branch.id}
                    className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                        <Store size={23} />
                      </div>

                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                        Cabang Florist
                      </span>
                    </div>

                    <h3 className="mt-5 text-xl font-bold text-gray-900">
                      {branch.name}
                    </h3>

                    <div className="mt-4 flex gap-3 text-sm leading-6 text-gray-500">
                      <MapPin
                        size={18}
                        className="mt-1 shrink-0 text-rose-500"
                      />
                      <span>
                        {branch.address || "Alamat belum tersedia"}
                      </span>
                    </div>

                    {branch.phone && (
                      <div className="mt-3 flex items-center gap-3 text-sm text-gray-500">
                        <Phone
                          size={17}
                          className="text-rose-500"
                        />
                        {branch.phone}
                      </div>
                    )}

                    <div className="mt-6 flex flex-wrap gap-3">
                      {branchWhatsapp && (
                        <a
                          href={branchWhatsapp}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-rose-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
                        >
                          <MessageCircle size={17} />
                          Chat Cabang
                        </a>
                      )}

                      {branch.address && (
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            branch.address
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:border-rose-300 hover:text-rose-500"
                          title="Lihat lokasi"
                        >
                          <MapPin size={18} />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-12 text-center">
              <Store className="mx-auto text-gray-300" size={38} />

              <h3 className="mt-4 font-semibold text-gray-800">
                Informasi cabang belum tersedia
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Silakan hubungi kontak utama kami untuk informasi lebih lanjut.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* MEDIA SOSIAL */}
      {socials.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-16 text-center md:px-8 md:py-20">
          <span className="text-sm font-semibold uppercase tracking-widest text-rose-500">
            Stay Connected
          </span>

          <h2 className="mt-3 text-3xl font-bold text-gray-900">
            Ikuti Media Sosial Kami
          </h2>

          <p className="mt-3 text-gray-500">
            Dapatkan inspirasi bunga dan informasi terbaru dari kami.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {socials.map((social) => {
              const Icon = social.icon;

              return (
                <a
                  key={social.name}
                  href={social.value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-3 rounded-full border border-gray-200 px-6 py-3 font-medium text-gray-700 transition ${social.color}`}
                >
                  <Icon size={20} />
                  {social.name}
                  <ArrowUpRight size={15} />
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="px-5 pb-16 md:px-8 md:pb-20">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-12 text-center text-white md:px-12 md:py-16">
          <Clock className="mx-auto mb-5" size={34} />

          <h2 className="text-2xl font-bold md:text-4xl">
            Ada Momen Spesial?
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-rose-50">
            Ceritakan kebutuhan bunga Anda kepada kami.
            Kami siap membantu membuat momen spesial menjadi lebih berkesan.
          </p>

          {mainWhatsapp && (
            <a
              href={mainWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-rose-600 shadow-lg transition hover:-translate-y-1 hover:bg-rose-50"
            >
              <MessageCircle size={19} />
              Mulai Konsultasi
            </a>
          )}
        </div>
      </section>
    </main>
  );
}
