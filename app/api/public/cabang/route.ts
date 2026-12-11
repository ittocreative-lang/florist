
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const branches = await prisma.branch.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        address: true,
        phone: true,
        whatsapp: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json({
      success: true,
      data: branches,
    });
  } catch (error) {
    console.error("PUBLIC CABANG ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data cabang.",
      },
      { status: 500 }
    );
  }
}
