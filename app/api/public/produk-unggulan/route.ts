import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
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
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        category: {
          select: {
            name: true,
          },
        },
        images: {
          select: {
            imageUrl: true,
            isPrimary: true,
          },
          orderBy: {
            isPrimary: "desc",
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
            price: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 8,
    });

    const data = products.map((product) => {
      const prices = product.branchProducts.map((item) =>
        Number(item.price)
      );

      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        description: product.description,
        category: product.category.name,
        image: product.images[0]?.imageUrl || null,
        startingPrice: Math.min(...prices),
      };
    });

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("PUBLIC PRODUK UNGGULAN ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil produk unggulan.",
      },
      { status: 500 }
    );
  }
}
