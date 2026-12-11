
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

async function checkAdmin() {
  const session = await getSession();
  return !!session && session.role === "ADMIN";
}

function makeSlug(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// GET: Daftar kategori
export async function GET() {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Tidak memiliki akses." },
        { status: 401 }
      );
    }

    const data = await prisma.category.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ data });
  } catch (error) {
    console.error("GET KATEGORI ERROR:", error);

    return NextResponse.json(
      { message: "Gagal mengambil data kategori." },
      { status: 500 }
    );
  }
}

// POST: Tambah kategori
export async function POST(request: NextRequest) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Tidak memiliki akses." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const name = String(body.name || "").trim();
    const description = String(body.description || "").trim();
    const image = String(body.image || "").trim();

    if (!name) {
      return NextResponse.json(
        { message: "Nama kategori wajib diisi." },
        { status: 400 }
      );
    }

    const slug = makeSlug(name);

    if (!slug) {
      return NextResponse.json(
        { message: "Nama kategori tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.category.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { message: "Kategori sudah digunakan." },
        { status: 409 }
      );
    }

    const data = await prisma.category.create({
      data: {
        name,
        slug,
        description: description || null,
        image: image || null,
        isActive: true,
      },
    });

    return NextResponse.json(
      {
        message: "Kategori berhasil ditambahkan.",
        data,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST KATEGORI ERROR:", error);

    return NextResponse.json(
      { message: "Gagal menambahkan kategori." },
      { status: 500 }
    );
  }
}

// PATCH: Edit kategori dan ubah status
export async function PATCH(request: NextRequest) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Tidak memiliki akses." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const id = Number(body.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "ID kategori tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.category.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { message: "Kategori tidak ditemukan." },
        { status: 404 }
      );
    }

    const name =
      body.name !== undefined
        ? String(body.name).trim()
        : existing.name;

    const description =
      body.description !== undefined
        ? String(body.description).trim()
        : existing.description;

    const image =
      body.image !== undefined
        ? String(body.image).trim()
        : existing.image;

    const isActive =
      typeof body.isActive === "boolean"
        ? body.isActive
        : existing.isActive;

    if (!name) {
      return NextResponse.json(
        { message: "Nama kategori wajib diisi." },
        { status: 400 }
      );
    }

    const slug = makeSlug(name);

    if (!slug) {
      return NextResponse.json(
        { message: "Nama kategori tidak valid." },
        { status: 400 }
      );
    }

    const duplicate = await prisma.category.findFirst({
      where: {
        slug,
        NOT: { id },
      },
    });

    if (duplicate) {
      return NextResponse.json(
        { message: "Nama kategori sudah digunakan." },
        { status: 409 }
      );
    }

    const data = await prisma.category.update({
      where: { id },
      data: {
        name,
        slug,
        description: description || null,
        image: image || null,
        isActive,
      },
    });

    return NextResponse.json({
      message: "Kategori berhasil diperbarui.",
      data,
    });
  } catch (error) {
    console.error("PATCH KATEGORI ERROR:", error);

    return NextResponse.json(
      { message: "Gagal memperbarui kategori." },
      { status: 500 }
    );
  }
}
