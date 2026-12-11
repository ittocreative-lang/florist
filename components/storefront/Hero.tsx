
"use client";

import { useEffect, useState } from "react";

type HeroData = {
  hero_eyebrow: string;
  hero_title: string;
  hero_highlight: string;
  hero_background: string;
  hero_is_active: string;
};

const defaultHero: HeroData = {
  hero_eyebrow: "Florist Flowers & Moments",
  hero_title: "Rangkaian Bunga untuk Setiap",
  hero_highlight: "Momen Spesial",
  hero_background: "",
  hero_is_active: "true",
};

export default function Hero() {
  const [hero, setHero] = useState<HeroData>(defaultHero);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHero() {
      try {
        const response = await fetch("/api/public/hero", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Gagal mengambil pengaturan Hero");
        }

        const result = await response.json();

        if (result.success && result.data) {
          setHero({
            ...defaultHero,
            ...result.data,
          });
        }
      } catch (error) {
        console.error("Gagal mengambil data Hero:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchHero();
  }, []);

  if (loading) {
    return (
      <section className="flex min-h-[180px] items-center justify-center bg-[#f9eeee]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-rose-300 border-t-rose-600" />
      </section>
    );
  }

  if (hero.hero_is_active === "false") {
    return null;
  }

  return (
    <section
      id="beranda"
      className="relative flex min-h-[180px] items-center justify-center overflow-hidden bg-[#f9eeee] bg-cover bg-center px-5 pt-7 pb-14 sm:min-h-[220px] sm:pt-8 sm:pb-16 lg:min-h-[300px] lg:pb-20"
      style={
        hero.hero_background
          ? {
              backgroundImage: `url("${hero.hero_background}")`,
            }
          : undefined
      }
    >
      {!hero.hero_background && (
        <div className="absolute inset-0 bg-gradient-to-r from-[#f9e5e9] via-[#fff8f7] to-[#f9e5e9]" />
      )}

      <div className="absolute inset-0 bg-[#fff8f7]/45" />

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        {hero.hero_eyebrow && (
          <div className="mb-4 inline-flex items-center rounded-full border border-rose-200 bg-white/70 px-5 py-2 text-xs font-medium text-[#6b454f] shadow-sm backdrop-blur-sm sm:text-sm">
            <span className="mr-2 text-rose-600">✿</span>
            {hero.hero_eyebrow}
          </div>
        )}

        <h1 className="font-serif text-2xl font-semibold leading-tight text-[#38292d] sm:text-4xl lg:text-5xl">
          {hero.hero_title || defaultHero.hero_title}

          {hero.hero_highlight && (
            <>
              {" "}
              <span className="italic text-rose-600">
                {hero.hero_highlight}
              </span>
            </>
          )}
        </h1>
      </div>
    </section>
  );
}
