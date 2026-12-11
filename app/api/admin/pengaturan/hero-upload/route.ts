
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedMimeTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export async function POST(request: NextRequest) {
  let savedFilePath = "";

  try {
    // CEK LOGIN ADMIN
    const session = await getSession();

    if (!session || session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Tidak memiliki akses." },
        { status: 401 }
      );
    }

    // AMBIL FILE
    const formData = await request.formData();
    const file = formData.get("backgroundImage");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Gambar belum dipilih." },
        { status: 400 }
      );
    }

    // VALIDASI FORMAT
    const extension = allowedMimeTypes[file.type];

    if (!extension) {
      return NextResponse.json(
        {
          success: false,
          message: "Format gambar harus JPG, PNG, atau WebP.",
        },
        { status: 400 }
      );
    }

    // VALIDASI UKURAN
    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "Ukuran gambar harus lebih dari 0 dan maksimal 5 MB.",
        },
        { status: 400 }
      );
    }

    // SIAPKAN FOLDER UPLOAD
    const uploadDirectory = path.join(
      process.cwd(),
      "public",
      "uploads",
      "hero"
    );

    await mkdir(uploadDirectory, { recursive: true });

    // NAMA FILE ACAK
    const fileName = `${randomUUID()}${extension}`;

    savedFilePath = path.join(uploadDirectory, fileName);

    // SIMPAN FILE
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    await writeFile(savedFilePath, buffer);

    // SIMPAN PATH KE DATABASE
    const imageUrl = `/uploads/hero/${fileName}`;

    await prisma.setting.upsert({
      where: {
        key: "hero_background",
      },
      update: {
        value: imageUrl,
      },
      create: {
        key: "hero_background",
        value: imageUrl,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Gambar Hero berhasil diupload.",
      data: {
        hero_background: imageUrl,
      },
    });
  } catch (error) {
    // HAPUS FILE JIKA PENYIMPANAN DATABASE GAGAL
    if (savedFilePath) {
      try {
        await unlink(savedFilePath);
      } catch {
        // Abaikan jika file sudah tidak tersedia
      }
    }

    console.error("HERO UPLOAD ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengupload gambar Hero.",
      },
      { status: 500 }
    );
  }
}
