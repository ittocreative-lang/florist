
"use client";

import { Bell, Search, UserCircle } from "lucide-react";

export default function Header({ name }: { name: string }) {
  return (
    <header
      className="
        sticky top-0 z-50
        flex h-[76px] w-full shrink-0
        items-center justify-between
        border-b border-gray-200
        bg-white
        pl-[76px] pr-4
        sm:pr-6 md:pl-6 lg:pr-9
      "
    >
      {/* INFORMASI ADMIN */}
      <div className="min-w-0">
        <p className="text-xs text-gray-400">
          Florist Management
        </p>

        <h2 className="truncate text-sm font-semibold text-gray-800 sm:text-base">
          {name}
        </h2>
      </div>

      {/* AKSI HEADER */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <button
          type="button"
          aria-label="Cari"
          className="hidden text-gray-400 transition hover:text-gray-700 sm:block"
        >
          <Search size={20} />
        </button>

        <button
          type="button"
          aria-label="Notifikasi"
          className="relative text-gray-400 transition hover:text-gray-700"
        >
          <Bell size={20} />
          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-rose-500" />
        </button>

        <div className="flex items-center border-l border-gray-200 pl-3 sm:pl-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-100 text-rose-600 sm:h-10 sm:w-10">
            <UserCircle size={23} />
          </div>

          <div className="ml-3 hidden sm:block">
            <p className="text-sm font-semibold text-gray-800">
              {name}
            </p>
            <p className="text-xs text-gray-400">
              Admin Pusat
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
