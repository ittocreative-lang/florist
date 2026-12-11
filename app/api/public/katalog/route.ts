
import { NextRequest, NextResponse, connection } from "next/server";
import { prisma } from "@/lib/prisma";

function formatProduct(product: any) {
  const availableBranches = product.branchProducts
    .filter((item: any) => item.isAvailable && item.branch?.isActive)
    .map((item: any) => ({
      id: item.id,
      price: Number(item.price),
      branch: {
        id: item.branch.id,
        name: item.branch.name,
        slug: item.branch.slug,
        address: item.branch.address,
        phone: item.branch.phone,
        whatsapp: item.branch.whatsapp,
      },
    }));

  const prices = availableBranches.map((item: any) => item.price);

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    category: product.category
      ? {
          id: product.category.id,
          name: product.category.name,
        }
      : null,
    image:
      product.images?.find((image: any) => image.isPrimary)?.imageUrl ||
      product.images?.[0]?.imageUrl ||
      null,
    images: product.images || [],
    priceFrom: prices.length ? Math.min(...prices) : 0,
    branches: availableBranches,
  };
}

export async function GET(request: NextRequest) {
  await connection();

  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("produk");

    const includeData = {
      category: {
        select: {
          id: true,
          name: true,
        },
      },
      images: {
        orderBy: {
          isPrimary: "desc" as const,
        },
        select: {
          id: true,
          imageUrl: true,
          isPrimary: true,
        },
      },
      branchProducts: {
        where: {
          isAvailable: true,
          branch: {
            isActive: true,
          },
        },
        select: {
          id: true,
          price: true,
          isAvailable: true,
          branch: {
            select: {
              id: true,
              name: true,
              slug: true,
              address: true,
              phone: true,
              whatsapp: true,
              isActive: true,
            },
          },
        },
      },
    };

    // DETAIL PRODUK
    if (slug) {
      const product = await prisma.product.findFirst({
        where: {
          slug,
          isActive: true,
          branchProducts: {
            some: {
              isAvailable: true,
              branch: {
                isActive: true,
              },
            },
          },
        },
        include: includeData,
      });

      if (!product) {
        return NextResponse.json(
          {
            success: false,
            message: "Produk tidak ditemukan atau tidak tersedia.",
          },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: formatProduct(product),
      });
    }

    // SEMUA PRODUK DARI SELURUH CABANG
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        branchProducts: {
          some: {
            isAvailable: true,
            branch: {
              isActive: true,
            },
          },
        },
      },
      include: includeData,
      orderBy: {
        createdAt: "desc",
      },
    });

    const data = products
      .map(formatProduct)
      .filter((product) => product.branches.length > 0);

    return NextResponse.json({
      success: true,
      data,
      total: data.length,
    });
  } catch (error) {
    console.error("PUBLIC KATALOG ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data katalog.",
      },
      { status: 500 }
    );
  }
}
