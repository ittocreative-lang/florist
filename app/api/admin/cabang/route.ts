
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

// GET: Daftar cabang
export async function GET() {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Tidak memiliki akses." },
        { status: 401 }
      );
    }

    const data = await prisma.branch.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ data });
  } catch (error) {
    console.error("GET CABANG ERROR:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data cabang." },
      { status: 500 }
    );
  }
}

// POST: Tambah cabang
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
    const address = String(body.address || "").trim();
    const phone = String(body.phone || "").trim();
    const whatsapp = String(body.whatsapp || "").trim();

    if (!name || !whatsapp) {
      return NextResponse.json(
        { message: "Nama cabang dan WhatsApp wajib diisi." },
        { status: 400 }
      );
    }

    const slug = makeSlug(name);

    if (!slug) {
      return NextResponse.json(
        { message: "Nama cabang tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.branch.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { message: "Nama cabang sudah digunakan." },
        { status: 409 }
      );
    }

    const data = await prisma.branch.create({
      data: {
        name,
        slug,
        address: address || null,
        phone: phone || null,
        whatsapp,
        isActive: true,
      },
    });

    return NextResponse.json(
      { message: "Cabang berhasil ditambahkan.", data },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST CABANG ERROR:", error);
    return NextResponse.json(
      { message: "Gagal menambahkan cabang." },
      { status: 500 }
    );
  }
}

// PATCH: Edit data cabang atau ubah status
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
        { message: "ID cabang tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.branch.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { message: "Cabang tidak ditemukan." },
        { status: 404 }
      );
    }

    const name =
      body.name !== undefined
        ? String(body.name).trim()
        : existing.name;

    const address =
      body.address !== undefined
        ? String(body.address).trim()
        : existing.address;

    const phone =
      body.phone !== undefined
        ? String(body.phone).trim()
        : existing.phone;

    const whatsapp =
      body.whatsapp !== undefined
        ? String(body.whatsapp).trim()
        : existing.whatsapp;

    const isActive =
      typeof body.isActive === "boolean"
        ? body.isActive
        : existing.isActive;

    if (!name || !whatsapp) {
      return NextResponse.json(
        { message: "Nama cabang dan WhatsApp wajib diisi." },
        { status: 400 }
      );
    }

    const slug = makeSlug(name);

    if (!slug) {
      return NextResponse.json(
        { message: "Nama cabang tidak valid." },
        { status: 400 }
      );
    }

    const duplicate = await prisma.branch.findFirst({
      where: {
        slug,
        NOT: { id },
      },
    });

    if (duplicate) {
      return NextResponse.json(
        { message: "Nama cabang sudah digunakan cabang lain." },
        { status: 409 }
      );
    }

    const data = await prisma.branch.update({
      where: { id },
      data: {
        name,
        slug,
        address: address || null,
        phone: phone || null,
        whatsapp,
        isActive,
      },
    });

    return NextResponse.json({
      message: "Data cabang berhasil diperbarui.",
      data,
    });
  } catch (error) {
    console.error("PATCH CABANG ERROR:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui data cabang." },
      { status: 500 }
    );
  }
}
