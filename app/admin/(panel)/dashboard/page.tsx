
import {
  Store,
  Flower2,
  Tags,
  PackageCheck,
  ArrowUpRight,
  Plus,
  TrendingUp,
} from "lucide-react";

export default function DashboardPage() {
  const stats = [
    { title: "Total Cabang", value: "0", icon: Store },
    { title: "Master Produk", value: "0", icon: Flower2 },
    { title: "Kategori", value: "0", icon: Tags },
    { title: "Produk Tersedia", value: "0", icon: PackageCheck },
  ];

  return (
    <div className="p-6 lg:p-9">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Ringkasan manajemen seluruh cabang florist.
          </p>
        </div>

        <div className="rounded-xl bg-white px-4 py-2.5 text-sm text-gray-500 shadow-sm">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-green-500" />
          Sistem Aktif
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                  <Icon size={22} />
                </div>
                <ArrowUpRight size={18} className="text-gray-300" />
              </div>

              <p className="mt-5 text-sm text-gray-500">
                {item.title}
              </p>

              <h3 className="mt-1 text-3xl font-bold text-gray-800">
                {item.value}
              </h3>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-7 xl:col-span-2">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
              <TrendingUp size={22} />
            </div>

            <div>
              <h3 className="font-semibold text-gray-800">
                Manajemen Florist
              </h3>
              <p className="text-sm text-gray-400">
                Pusat pengelolaan bisnis dan produk.
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-xl bg-[#faf7f7] p-6">
            <h4 className="font-semibold text-gray-800">
              Selamat datang di Florist Web!
            </h4>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Kelola cabang, master produk, kategori, dan harga
              produk masing-masing cabang dari satu dashboard.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-7">
          <h3 className="font-semibold text-gray-800">
            Akses Cepat
          </h3>

          <div className="mt-5 space-y-3">
            {[
              { label: "Tambah Cabang", href: "/admin/cabang/tambah", icon: Store },
              { label: "Tambah Produk", href: "/admin/produk/tambah", icon: Plus },
              { label: "Kelola Kategori", href: "/admin/kategori", icon: Tags },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <a
                  key={item.label}
                  href={item.href}
                  className="flex items-center justify-between rounded-xl border border-gray-100 p-3 text-sm text-gray-600 transition hover:border-rose-200 hover:bg-rose-50"
                >
                  <span className="flex items-center gap-3">
                    <Icon size={18} className="text-rose-500" />
                    {item.label}
                  </span>
                  <ArrowUpRight size={16} />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
