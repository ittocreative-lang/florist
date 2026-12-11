
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
const keys = [
  "store_name",
  "store_tagline",
  "store_logo",
  "store_whatsapp",
  "store_description",
];

    const settings = await prisma.setting.findMany({
      where: {
        key: { in: keys },
      },
      select: {
        key: true,
        value: true,
      },
    });

    const data: Record<string, string> = {
      store_name: "FLORIST",
      store_tagline: "FLOWERS & MOMENTS",
      store_logo: "",
      store_whatsapp: "",
      store_description:
        "Menghadirkan rangkaian bunga untuk setiap momen berharga.",
    };

    for (const setting of settings) {
      data[setting.key] = setting.value || "";
    }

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
    console.error("PUBLIC PENGATURAN ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil pengaturan toko.",
      },
      { status: 500 }
    );
  }
}
