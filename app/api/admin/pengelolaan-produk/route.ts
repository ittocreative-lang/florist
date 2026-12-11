
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

async function checkAdmin() {
  const session = await getSession();
  return !!session && session.role === "ADMIN";
}

// GET: daftar cabang, produk, dan harga masing-masing cabang
export async function GET(request: NextRequest) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Tidak memiliki akses." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const branchIdParam = searchParams.get("branchId");

    const branches = await prisma.branch.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        address: true,
        whatsapp: true,
      },
    });

    // Jika branchId dikirim, validasi cabang
    let branchId: number | undefined;

    if (branchIdParam) {
      branchId = Number(branchIdParam);

      if (!Number.isInteger(branchId) || branchId <= 0) {
        return NextResponse.json(
          { message: "Cabang tidak valid." },
          { status: 400 }
        );
      }

      const branch = await prisma.branch.findFirst({
        where: {
          id: branchId,
          isActive: true,
        },
      });

      if (!branch) {
        return NextResponse.json(
          { message: "Cabang tidak ditemukan atau tidak aktif." },
          { status: 404 }
        );
      }
    }

    // Ambil produk beserta pengaturan harga seluruh cabang.
    // Jika branchId dipilih, hanya ambil pengaturan cabang tersebut.
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        images: {
          orderBy: {
            isPrimary: "desc",
          },
        },
        branchProducts: {
          where: branchId ? { branchId } : undefined,
          select: {
            id: true,
            branchId: true,
            productId: true,
            price: true,
            isAvailable: true,
            branch: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json({
      branches,
      products,
    });
  } catch (error) {
    console.error("GET PRODUK CABANG ERROR:", error);

    return NextResponse.json(
      { message: "Gagal mengambil data produk cabang." },
      { status: 500 }
    );
  }
}

// POST: tambah atau perbarui harga dan ketersediaan produk cabang
export async function POST(request: NextRequest) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Tidak memiliki akses." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const branchId = Number(body.branchId);
    const productId = Number(body.productId);
    const price = Number(body.price);
    const isAvailable = body.isAvailable !== false;

    if (
      !Number.isInteger(branchId) ||
      branchId <= 0 ||
      !Number.isInteger(productId) ||
      productId <= 0
    ) {
      return NextResponse.json(
        { message: "Cabang atau produk tidak valid." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { message: "Harga harus berupa angka dan tidak boleh negatif." },
        { status: 400 }
      );
    }

    const [branch, product] = await Promise.all([
      prisma.branch.findFirst({
        where: {
          id: branchId,
          isActive: true,
        },
      }),
      prisma.product.findFirst({
        where: {
          id: productId,
          isActive: true,
        },
      }),
    ]);

    if (!branch) {
      return NextResponse.json(
        { message: "Cabang tidak ditemukan atau tidak aktif." },
        { status: 404 }
      );
    }

    if (!product) {
      return NextResponse.json(
        { message: "Produk tidak ditemukan atau tidak aktif." },
        { status: 404 }
      );
    }

    const data = await prisma.branchProduct.upsert({
      where: {
        branchId_productId: {
          branchId,
          productId,
        },
      },
      update: {
        price,
        isAvailable,
      },
      create: {
        branchId,
        productId,
        price,
        isAvailable,
      },
      include: {
        branch: true,
        product: true,
      },
    });

    return NextResponse.json({
      message: "Pengaturan produk cabang berhasil disimpan.",
      data,
    });
  } catch (error) {
    console.error("POST PRODUK CABANG ERROR:", error);

    return NextResponse.json(
      { message: "Gagal menyimpan pengaturan produk cabang." },
      { status: 500 }
    );
  }
}
