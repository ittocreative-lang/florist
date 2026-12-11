
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type NavigationItem = {
  id: string;
  label: string;
  href: string;
  isActive: boolean;
  sortOrder: number;
};

type NavigationButton = {
  label: string;
  href: string;
  isActive: boolean;
};

const defaultMenu: NavigationItem[] = [
  {
    id: "menu-1",
    label: "Beranda",
    href: "/#beranda",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "menu-2",
    label: "Katalog",
    href: "/katalog",
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "menu-3",
    label: "Tentang Kami",
    href: "/#tentang",
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "menu-4",
    label: "Lokasi",
    href: "/#cabang",
    isActive: true,
    sortOrder: 4,
  },
];

const defaultButton: NavigationButton = {
  label: "Pilih Cabang",
  href: "/#cabang",
  isActive: true,
};

export async function GET() {
  try {
    const settings = await prisma.setting.findMany({
      where: {
        key: {
          in: ["navigation_menu", "navigation_button"],
        },
      },
      select: {
        key: true,
        value: true,
      },
    });

    const menuValue = settings.find(
      (item) => item.key === "navigation_menu"
    )?.value;

    const buttonValue = settings.find(
      (item) => item.key === "navigation_button"
    )?.value;

    let menu: NavigationItem[] = defaultMenu;
    let button: NavigationButton = defaultButton;

    // Parse menu dari database
    if (menuValue) {
      try {
        const parsed = JSON.parse(menuValue);

        if (Array.isArray(parsed)) {
          menu = parsed;
        }
      } catch (error) {
        console.error("PARSE NAVIGATION MENU ERROR:", error);
      }
    }

    // Parse tombol dari database
    if (buttonValue) {
      try {
        const parsed = JSON.parse(buttonValue);

        if (
          parsed &&
          typeof parsed.label === "string" &&
          typeof parsed.href === "string" &&
          typeof parsed.isActive === "boolean"
        ) {
          button = parsed;
        }
      } catch (error) {
        console.error("PARSE NAVIGATION BUTTON ERROR:", error);
      }
    }

    // Filter dan urutkan menu
    const activeMenus = menu
      .filter(
        (item) =>
          item &&
          item.isActive === true &&
          typeof item.label === "string" &&
          typeof item.href === "string"
      )
      .sort(
        (a, b) =>
          Number(a.sortOrder) - Number(b.sortOrder)
      );

    return NextResponse.json(
      {
        success: true,
        data: {
          navigation_menu: activeMenus,
          navigation_button: button,
        },
      },
      {
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate, proxy-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch (error) {
    console.error("PUBLIC NAVIGATION ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil navigasi website.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
