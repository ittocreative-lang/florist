
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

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

async function checkAdmin() {
  const session = await getSession();

  return !!session && session.role === "ADMIN";
}

function validHref(value: string) {
  const href = value.trim();

  return (
    (href.startsWith("/") && !href.startsWith("//")) ||
    /^https?:\/\/[^\s]+$/i.test(href)
  );
}

function parseMenu(value: string | null): NavigationItem[] {
  if (!value) return defaultMenu;

  try {
    const parsed = JSON.parse(value);

    if (!Array.isArray(parsed)) return defaultMenu;

    if (!validateMenu(parsed)) return defaultMenu;

    return parsed.sort(
      (a: NavigationItem, b: NavigationItem) =>
        a.sortOrder - b.sortOrder
    );
  } catch {
    return defaultMenu;
  }
}

// Tetap disediakan untuk kompatibilitas data lama.
function parseButton(value: string | null): NavigationButton {
  if (!value) return defaultButton;

  try {
    const parsed = JSON.parse(value);

    if (
      !parsed ||
      typeof parsed.label !== "string" ||
      typeof parsed.href !== "string"
    ) {
      return defaultButton;
    }

    return {
      label: parsed.label,
      href: parsed.href,
      isActive: parsed.isActive === true,
    };
  } catch {
    return defaultButton;
  }
}

function validateMenu(value: unknown): value is NavigationItem[] {
  if (!Array.isArray(value) || value.length > 30) {
    return false;
  }

  return value.every((item) => {
    return (
      item !== null &&
      typeof item === "object" &&
      typeof item.id === "string" &&
      item.id.trim().length > 0 &&
      item.id.length <= 100 &&
      typeof item.label === "string" &&
      item.label.trim().length > 0 &&
      item.label.length <= 80 &&
      typeof item.href === "string" &&
      item.href.length <= 500 &&
      validHref(item.href) &&
      typeof item.isActive === "boolean" &&
      Number.isInteger(item.sortOrder) &&
      item.sortOrder >= 0
    );
  });
}

// GET: mengambil konfigurasi navigasi
export async function GET() {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        {
          success: false,
          message: "Tidak memiliki akses.",
        },
        { status: 401 }
      );
    }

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

    const menuSetting = settings.find(
      (item) => item.key === "navigation_menu"
    );

    const buttonSetting = settings.find(
      (item) => item.key === "navigation_button"
    );

    return NextResponse.json({
      success: true,
      data: {
        menu: parseMenu(menuSetting?.value ?? null),

        // Hanya untuk kompatibilitas dengan data lama.
        // Tidak lagi digunakan di halaman Admin Menu.
        button: parseButton(buttonSetting?.value ?? null),
      },
    });
  } catch (error) {
    console.error("GET MENU NAVIGASI ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil menu navigasi.",
      },
      { status: 500 }
    );
  }
}

// POST: menyimpan konfigurasi menu
export async function POST(request: NextRequest) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        {
          success: false,
          message: "Tidak memiliki akses.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    if (!body || !validateMenu(body.menu)) {
      return NextResponse.json(
        {
          success: false,
          message: "Data menu tidak valid.",
        },
        { status: 400 }
      );
    }

    // Urutan array dari halaman Admin menjadi acuan utama.
    const menu: NavigationItem[] = body.menu.map(
      (item: NavigationItem, index: number) => ({
        id: item.id.trim(),
        label: item.label.trim(),
        href: item.href.trim(),
        isActive: item.isActive,
        sortOrder: index + 1,
      })
    );

    // Simpan hanya navigation_menu.
    // navigation_button lama tidak diubah atau dihapus.
    await prisma.setting.upsert({
      where: {
        key: "navigation_menu",
      },
      update: {
        value: JSON.stringify(menu),
      },
      create: {
        key: "navigation_menu",
        value: JSON.stringify(menu),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Menu navigasi berhasil disimpan.",
      data: {
        menu,
      },
    });
  } catch (error) {
    console.error("POST MENU NAVIGASI ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal menyimpan menu navigasi.",
      },
      { status: 500 }
    );
  }
}
