
import Link from "next/link";
import { connection } from "next/server";

import {
  Store,
  Flower2,
  Tags,
  PackageCheck,
  ArrowUpRight,
  Plus,
  TrendingUp,
  MapPin,
  Package,
  CheckCircle2,
} from "lucide-react";

import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  // Mencegah query database dijalankan saat prerender build
  await connection();

  const [
    totalCabang,
    cabangAktif,
    totalProduk,
    produkAktif,
    totalKategori,
    kategoriAktif,
    produkTersedia,
    totalPenempatan,
  ] = await Promise.all([
    prisma.branch.count(),

    prisma.branch.count({
      where: { isActive: true },
    }),

    prisma.product.count(),

    prisma.product.count({
      where: { isActive: true },
    }),

    prisma.category.count(),

    prisma.category.count({
      where: { isActive: true },
    }),

    prisma.branchProduct.count({
      where: {
        isAvailable: true,
        product: { isActive: true },
        branch: { isActive: true },
      },
    }),

    prisma.branchProduct.count(),
  ]);

  const stats = [
    {
      title: "Total Cabang",
      value: totalCabang,
      description: `${cabangAktif} cabang aktif`,
      icon: Store,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Master Produk",
      value: totalProduk,
      description: `${produkAktif} produk aktif`,
      icon: Flower2,
      color: "bg-rose-50 text-rose-600",
    },
    {
      title: "Kategori",
      value: totalKategori,
      description: `${kategoriAktif} kategori aktif`,
      icon: Tags,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Produk Tersedia",
      value: produkTersedia,
      description: "Penempatan produk aktif di cabang",
      icon: PackageCheck,
      color: "bg-green-50 text-green-600",
    },
  ];

  const quickActions = [
    {
      label: "Tambah Cabang",
      href: "/admin/cabang/tambah",
      icon: Store,
    },
    {
      label: "Tambah Produk",
      href: "/admin/produk/tambah",
      icon: Plus,
    },
    {
      label: "Kelola Kategori",
      href: "/admin/kategori",
      icon: Tags,
    },
  ];

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-9">
      {/* HEADER DASHBOARD */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-800 sm:text-2xl">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Ringkasan manajemen seluruh cabang florist.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-green-100 bg-white px-4 py-2.5 text-sm text-gray-600 shadow-sm">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          Sistem Aktif
        </div>
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-6"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                >
                  <Icon size={22} />
                </div>

                <ArrowUpRight size={18} className="text-gray-300" />
              </div>

              <p className="mt-5 text-sm text-gray-500">
                {item.title}
              </p>

              <h3 className="mt-1 text-3xl font-bold text-gray-800">
                {item.value.toLocaleString("id-ID")}
              </h3>

              <p className="mt-2 text-xs text-gray-400">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* RINGKASAN DAN AKSES CEPAT */}
      <div className="mt-7 grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7 xl:col-span-2">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <TrendingUp size={22} />
            </div>

            <div>
              <h3 className="font-semibold text-gray-800">
                Manajemen Florist
              </h3>

              <p className="text-xs text-gray-400 sm:text-sm">
                Pusat pengelolaan bisnis dan produk.
              </p>
            </div>
          </div>

          <div className="mt-7 rounded-xl bg-[#faf7f7] p-5 sm:p-6">
            <h4 className="font-semibold text-gray-800">
              Selamat datang di Florist Management!
            </h4>

            <p className="mt-2 text-sm leading-7 text-gray-500">
              Kelola seluruh cabang, master produk, kategori,
              dan harga produk masing-masing cabang melalui
              satu sistem terpusat.
            </p>
          </div>

          {/* RINGKASAN DATA */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl border border-gray-100 p-4">
              <MapPin size={20} className="text-blue-500" />

              <div>
                <p className="text-xs text-gray-400">
                  Cabang Tidak Aktif
                </p>

                <p className="font-semibold text-gray-800">
                  {totalCabang - cabangAktif} cabang
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-gray-100 p-4">
              <Package size={20} className="text-rose-500" />

              <div>
                <p className="text-xs text-gray-400">
                  Penempatan Produk
                </p>

                <p className="font-semibold text-gray-800">
                  {totalPenempatan} penempatan
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-gray-100 p-4 sm:col-span-2">
              <CheckCircle2 size={20} className="text-green-500" />

              <div>
                <p className="text-xs text-gray-400">
                  Produk Aktif di Cabang
                </p>

                <p className="font-semibold text-gray-800">
                  {produkTersedia} penempatan tersedia
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* AKSES CEPAT */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
          <h3 className="font-semibold text-gray-800">
            Akses Cepat
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            Pintasan pengelolaan data.
          </p>

          <div className="mt-5 space-y-3">
            {quickActions.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center justify-between gap-2 rounded-xl border border-gray-100 p-3 text-sm text-gray-600 transition hover:border-rose-200 hover:bg-rose-50"
                >
                  <span className="flex items-center gap-3">
                    <Icon size={18} className="text-rose-500" />
                    {item.label}
                  </span>

                  <ArrowUpRight size={16} />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
