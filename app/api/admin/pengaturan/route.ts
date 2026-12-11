
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// =====================================================
// DAFTAR PENGATURAN YANG DIIZINKAN
// =====================================================

const allowedKeys = [
  // IDENTITAS TOKO
  "store_name",
  "store_tagline",
  "store_description",
  "store_logo",

  // KONTAK
  "store_phone",
  "store_whatsapp",
  "store_email",
  "store_address",

  // MEDIA SOSIAL
  "social_instagram",
  "social_tiktok",
  "social_facebook",

  // WEBSITE
  "website_title",
  "website_description",
  "footer_text",

  // SEO UTAMA
  "website_keywords",
  "website_author",
  "website_canonical",

  // OPEN GRAPH / SOCIAL MEDIA
  "og_title",
  "og_description",
  "og_image",
  "og_type",
  "og_locale",

  // TWITTER CARD
  "twitter_card",
  "twitter_site",
  "twitter_title",
  "twitter_description",
  "twitter_image",

  // GOOGLE SEARCH CONSOLE
  "google_site_verification",
  "google_analytics_id",
  "google_tag_manager_id",

  // INDEXING
  "seo_robots",
  "seo_sitemap_url",

  // TAMPILAN
  "primary_color",

  // HERO BANNER
  "hero_eyebrow",
  "hero_title",
  "hero_highlight",
  "hero_background",
  "hero_is_active",
];

// =====================================================
// KEY YANG MEMPENGARUHI METADATA WEBSITE
// =====================================================

const metadataKeys = [
  "website_title",
  "website_description",
  "website_keywords",
  "website_author",
  "website_canonical",

  "store_name",
  "store_description",
  "store_logo",

  "og_title",
  "og_description",
  "og_image",
  "og_type",
  "og_locale",

  "twitter_card",
  "twitter_site",
  "twitter_title",
  "twitter_description",
  "twitter_image",

  "google_site_verification",
  "seo_robots",
];

// =====================================================
// CEK AKSES ADMIN
// =====================================================

async function checkAdmin() {
  const session = await getSession();

  return !!session && session.role === "ADMIN";
}

// =====================================================
// MENGAMBIL SELURUH DATA PENGATURAN
// =====================================================

async function getSettingsData() {
  const settings = await prisma.setting.findMany({
    where: {
      key: {
        in: allowedKeys,
      },
    },
    select: {
      key: true,
      value: true,
    },
  });

  const data: Record<string, string> = {};

  for (const key of allowedKeys) {
    data[key] = key === "primary_color" ? "#e11d48" : "";
  }

  for (const setting of settings) {
    data[setting.key] = setting.value || "";
  }

  return data;
}

// =====================================================
// GET: MENGAMBIL PENGATURAN ADMIN
// =====================================================

export async function GET() {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        {
          success: false,
          message: "Tidak memiliki akses.",
        },
        { status: 401 }
      );
    }

    const data = await getSettingsData();

    return NextResponse.json(
      {
        success: true,
        data,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("GET PENGATURAN ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil pengaturan.",
      },
      { status: 500 }
    );
  }
}

// =====================================================
// POST: MENYIMPAN PENGATURAN ADMIN
// =====================================================

export async function POST(request: NextRequest) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        {
          success: false,
          message: "Tidak memiliki akses.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    // VALIDASI FORMAT DATA
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Format data tidak valid.",
        },
        { status: 400 }
      );
    }

    const entries = Object.entries(body);

    // CEK DATA KOSONG
    if (entries.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Tidak ada pengaturan yang dikirim.",
        },
        { status: 400 }
      );
    }

    // VALIDASI KEY DAN VALUE
    const invalidEntry = entries.find(
      ([key, value]) =>
        !allowedKeys.includes(key) ||
        typeof value !== "string" ||
        value.length > 5000
    );

    if (invalidEntry) {
      return NextResponse.json(
        {
          success: false,
          message: "Ada pengaturan yang tidak valid.",
        },
        { status: 400 }
      );
    }

    // SIMPAN SEMUA PENGATURAN
    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.setting.upsert({
          where: { key },
          update: {
            value: value as string,
          },
          create: {
            key,
            value: value as string,
          },
        })
      )
    );

    // INVALIDASI CACHE METADATA JIKA SEO BERUBAH
    const metadataChanged = entries.some(([key]) =>
      metadataKeys.includes(key)
    );

    if (metadataChanged) {
      revalidateTag("site-metadata", { expire: 0 });
    }

    // AMBIL ULANG DATA TERBARU
    const data = await getSettingsData();

    return NextResponse.json(
      {
        success: true,
        message: "Pengaturan berhasil disimpan.",
        data,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("POST PENGATURAN ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal menyimpan pengaturan.",
      },
      { status: 500 }
    );
  }
}
