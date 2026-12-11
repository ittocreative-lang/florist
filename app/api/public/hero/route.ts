
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const keys = [
      "hero_eyebrow",
      "hero_title",
      "hero_highlight",
      "hero_background",
      "hero_is_active",
    ];

    const settings = await prisma.setting.findMany({
      where: {
        key: {
          in: keys,
        },
      },
    });

    const data: Record<string, string> = {};

    settings.forEach((setting) => {
      data[setting.key] = setting.value ?? "";
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          hero_eyebrow: data.hero_eyebrow || "Florist Flowers & Moments",
          hero_title: data.hero_title || "Rangkaian Bunga untuk Setiap",
          hero_highlight: data.hero_highlight || "Momen Spesial",
          hero_background: data.hero_background || "",
          hero_is_active: data.hero_is_active || "true",
        },
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Gagal mengambil pengaturan Hero:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil pengaturan Hero",
      },
      { status: 500 }
    );
  }
}
