import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const setting = await prisma.setting.findUnique({
      where: {
        key: "store_logo",
      },
      select: {
        value: true,
      },
    });

    if (!setting?.value) {
      return NextResponse.json(
        { success: false, message: "Logo belum tersedia." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          favicon: setting.value,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("FAVICON ERROR:", error);

    return NextResponse.json(
      { success: false },
      { status: 500 }
    );
  }
}