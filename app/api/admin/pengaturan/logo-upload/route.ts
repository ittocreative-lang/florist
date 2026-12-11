
import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const MAX_SIZE = 2 * 1024 * 1024;

const allowedTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session || session.role !== "ADMIN") {
      return NextResponse.json(
        { message: "Tidak memiliki akses." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("logo");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { message: "Silakan pilih file logo." },
        { status: 400 }
      );
    }

    const extension = allowedTypes[file.type];

    if (!extension) {
      return NextResponse.json(
        { message: "Format logo harus JPG, PNG, atau WebP." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_SIZE) {
      return NextResponse.json(
        { message: "Ukuran logo maksimal 2 MB." },
        { status: 400 }
      );
    }

    const uploadDirectory = path.join(
      process.cwd(),
      "public",
      "uploads",
      "logo"
    );

    await mkdir(uploadDirectory, { recursive: true });

    const filename = `${randomUUID()}${extension}`;
    const bytes = await file.arrayBuffer();

    await writeFile(
      path.join(uploadDirectory, filename),
      Buffer.from(bytes)
    );

    const logoUrl = `/uploads/logo/${filename}`;

    await prisma.setting.upsert({
      where: { key: "store_logo" },
      update: { value: logoUrl },
      create: {
        key: "store_logo",
        value: logoUrl,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Logo toko berhasil diupload.",
      data: {
        store_logo: logoUrl,
      },
    });
  } catch (error) {
    console.error("UPLOAD LOGO ERROR:", error);

    return NextResponse.json(
      { message: "Gagal mengupload logo toko." },
      { status: 500 }
    );
  }
}
