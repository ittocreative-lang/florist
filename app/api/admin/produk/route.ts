
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const UPLOAD_DIR = path.join(
  process.cwd(),
  "public",
  "uploads",
  "products"
);

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// ========================================
// CEK ADMIN
// ========================================

async function checkAdmin() {
  const session = await getSession();

  return !!session && session.role === "ADMIN";
}

// ========================================
// SLUG
// ========================================

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ========================================
// UPLOAD GAMBAR
// ========================================

async function saveImage(file: File): Promise<string> {
  const extension = allowedTypes[file.type];

  if (!extension) {
    throw new Error("Format gambar harus JPG, PNG, atau WEBP.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }

  if (file.size === 0) {
    throw new Error("File gambar kosong.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const isJpeg =
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;

  const isPng =
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([
        0x89, 0x50, 0x4e, 0x47,
        0x0d, 0x0a, 0x1a, 0x0a,
      ])
    );

  const isWebp =
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP";

  const validSignature =
    (extension === "jpg" && isJpeg) ||
    (extension === "png" && isPng) ||
    (extension === "webp" && isWebp);

  if (!validSignature) {
    throw new Error("Isi file tidak sesuai dengan format gambar.");
  }

  await mkdir(UPLOAD_DIR, { recursive: true });

  const filename = `${randomUUID()}.${extension}`;
  const filepath = path.join(UPLOAD_DIR, filename);

  await writeFile(filepath, buffer);

  return `/uploads/products/${filename}`;
}

// ========================================
// HAPUS GAMBAR
// ========================================

async function deleteImage(imageUrl?: string | null) {
  if (!imageUrl || !imageUrl.startsWith("/uploads/products/")) {
    return;
  }

  const filename = path.basename(imageUrl);
  const filepath = path.join(UPLOAD_DIR, filename);

  try {
    await unlink(filepath);
  } catch {
    // File lama mungkin sudah tidak tersedia.
  }
}

// ========================================
// FORM DATA HELPERS
// ========================================

function getFormString(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value.trim() : "";
}

function getUploadedFile(formData: FormData): File | null {
  const value = formData.get("image");

  if (
    value &&
    typeof value !== "string" &&
    "arrayBuffer" in value &&
    value.size > 0
  ) {
    return value as File;
  }

  return null;
}

// ========================================
// GET: DAFTAR PRODUK
// ========================================

export async function GET() {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Tidak memiliki akses." },
        { status: 401 }
      );
    }

    const data = await prisma.product.findMany({
      include: {
        category: true,
        images: {
          orderBy: {
            isPrimary: "desc",
          },
        },
        _count: {
          select: {
            branchProducts: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ data });
  } catch (error) {
    console.error("GET PRODUK ERROR:", error);

    return NextResponse.json(
      { message: "Gagal mengambil data produk." },
      { status: 500 }
    );
  }
}

// ========================================
// POST: TAMBAH PRODUK
// ========================================

export async function POST(request: NextRequest) {
  let uploadedImage: string | null = null;

  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Tidak memiliki akses." },
        { status: 401 }
      );
    }

    const formData = await request.formData();

    const name = getFormString(formData, "name");
    const categoryId = Number(
      getFormString(formData, "categoryId")
    );
    const description = getFormString(formData, "description");
    const image = getUploadedFile(formData);

    if (!name || !Number.isInteger(categoryId) || categoryId <= 0) {
      return NextResponse.json(
        { message: "Nama produk dan kategori wajib diisi." },
        { status: 400 }
      );
    }

    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        isActive: true,
      },
    });

    if (!category) {
      return NextResponse.json(
        { message: "Kategori tidak ditemukan atau tidak aktif." },
        { status: 400 }
      );
    }

    const baseSlug = createSlug(name);

    if (!baseSlug) {
      return NextResponse.json(
        { message: "Nama produk tidak valid." },
        { status: 400 }
      );
    }

    let slug = baseSlug;
    let counter = 1;

    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    if (image) {
      uploadedImage = await saveImage(image);
    }

    const data = await prisma.product.create({
      data: {
        name,
        slug,
        categoryId,
        description: description || null,
        isActive: true,
        ...(uploadedImage
          ? {
              images: {
                create: {
                  imageUrl: uploadedImage,
                  isPrimary: true,
                },
              },
            }
          : {}),
      },
      include: {
        category: true,
        images: true,
      },
    });

    return NextResponse.json(
      {
        message: "Produk berhasil ditambahkan.",
        data,
      },
      { status: 201 }
    );
  } catch (error) {
    if (uploadedImage) {
      await deleteImage(uploadedImage);
    }

    console.error("POST PRODUK ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Gagal menambahkan produk.";

    return NextResponse.json({ message }, { status: 500 });
  }
}

// ========================================
// PATCH: EDIT PRODUK
// ========================================

export async function PATCH(request: NextRequest) {
  let uploadedImage: string | null = null;

  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Tidak memiliki akses." },
        { status: 401 }
      );
    }

    const formData = await request.formData();

    const id = Number(getFormString(formData, "id"));
    const name = getFormString(formData, "name");
    const categoryId = Number(
      getFormString(formData, "categoryId")
    );
    const description = getFormString(formData, "description");
    const isActive = getFormString(formData, "isActive") === "true";
    const image = getUploadedFile(formData);

    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !name ||
      !Number.isInteger(categoryId) ||
      categoryId <= 0
    ) {
      return NextResponse.json(
        { message: "Data produk belum lengkap." },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({
      where: { id },
      include: {
        images: {
          where: {
            isPrimary: true,
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { message: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        isActive: true,
      },
    });

    if (!category) {
      return NextResponse.json(
        { message: "Kategori tidak ditemukan atau tidak aktif." },
        { status: 400 }
      );
    }

    const baseSlug = createSlug(name);

    if (!baseSlug) {
      return NextResponse.json(
        { message: "Nama produk tidak valid." },
        { status: 400 }
      );
    }

    let slug = baseSlug;
    let counter = 1;

    while (true) {
      const duplicate = await prisma.product.findFirst({
        where: {
          slug,
          NOT: { id },
        },
      });

      if (!duplicate) break;

      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    if (image) {
      uploadedImage = await saveImage(image);
    }

    const oldImage = existing.images[0]?.imageUrl ?? null;

    const data = await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          name,
          slug,
          categoryId,
          description: description || null,
          isActive,
        },
      });

      if (uploadedImage) {
        if (existing.images[0]) {
          await tx.productImage.update({
            where: {
              id: existing.images[0].id,
            },
            data: {
              imageUrl: uploadedImage,
              isPrimary: true,
            },
          });
        } else {
          await tx.productImage.create({
            data: {
              productId: id,
              imageUrl: uploadedImage,
              isPrimary: true,
            },
          });
        }
      }

      return tx.product.findUnique({
        where: { id },
        include: {
          category: true,
          images: true,
          _count: {
            select: {
              branchProducts: true,
            },
          },
        },
      });
    });

    if (uploadedImage && oldImage) {
      await deleteImage(oldImage);
    }

    return NextResponse.json({
      message: "Produk berhasil diperbarui.",
      data,
    });
  } catch (error) {
    if (uploadedImage) {
      await deleteImage(uploadedImage);
    }

    console.error("PATCH PRODUK ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Gagal memperbarui produk.";

    return NextResponse.json({ message }, { status: 500 });
  }
}
