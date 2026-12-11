
"use client";

import { useState } from "react";
import PriceRangeFilter from "./PriceRangeFilter";
import type { CatalogCategory } from "./types";

interface Props {
  categories: CatalogCategory[];
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  minPrice: string;
  maxPrice: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
  sort: string;
  onSortChange: (value: string) => void;
  onReset: () => void;
}

function FilterSection({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-1 text-left"
      >
        <span className="text-sm font-semibold text-gray-800">
          {title}
        </span>

        <svg
          className={`h-4 w-4 text-[#DC2626] transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path
            d="m6 9 6 6 6-6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div
        className={`grid transition-all duration-300 ease-in-out ${
          open
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="pb-2 pt-4">{children}</div>
        </div>
      </div>
    </section>
  );
}

function CategoryRadio({
  value,
  label,
  checked,
  onChange,
}: {
  value: string;
  label: string;
  checked: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm">
      <input
        type="radio"
        name="catalog-category"
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="peer sr-only"
      />

      <span
        className={`flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
          checked
            ? "border-[#DC2626] bg-[#DC2626]"
            : "border-gray-300 bg-white"
        }`}
      >
        {checked && (
          <span className="h-2 w-2 rounded-full bg-white" />
        )}
      </span>

      <span
        className={
          checked
            ? "font-semibold text-[#DC2626]"
            : "text-gray-600"
        }
      >
        {label}
      </span>
    </label>
  );
}

export default function CatalogSidebar({
  categories,
  selectedCategory,
  onCategoryChange,
  minPrice,
  maxPrice,
  onMinChange,
  onMaxChange,
  sort,
  onSortChange,
  onReset,
}: Props) {
  return (
    <aside className="h-fit rounded-2xl border border-red-100 bg-white p-5">
      {/* HEADER */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="font-serif text-xl text-gray-800">
            Filter
          </h2>
          <p className="mt-1 text-[11px] text-gray-400">
            Sesuaikan pencarian produk
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-[#DC2626] transition hover:text-[#B91C1C] hover:underline"
        >
          Reset
        </button>
      </div>

      <div className="divide-y divide-red-100">
        {/* KATEGORI */}
        <div className="py-4 first:pt-0">
          <FilterSection title="Kategori">
            <div className="space-y-2">
              <CategoryRadio
                value=""
                label="Semua Produk"
                checked={selectedCategory === ""}
                onChange={onCategoryChange}
              />

              {categories.map((category) => (
                <CategoryRadio
                  key={category.id}
                  value={String(category.id)}
                  label={category.name}
                  checked={selectedCategory === String(category.id)}
                  onChange={onCategoryChange}
                />
              ))}
            </div>
          </FilterSection>
        </div>

        {/* RENTANG HARGA */}
        <div className="py-4">
          <FilterSection title="Rentang Harga">
            <PriceRangeFilter
              minPrice={minPrice}
              maxPrice={maxPrice}
              onMinChange={onMinChange}
              onMaxChange={onMaxChange}
            />
          </FilterSection>
        </div>

        {/* URUTKAN */}
        <div className="py-4 last:pb-0">
          <FilterSection title="Urutkan Harga">
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value)}
              className="w-full rounded-lg border border-red-100 bg-red-50/50 px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-[#DC2626] focus:bg-white focus:ring-2 focus:ring-red-100"
            >
              <option value="default">Terbaru</option>
              <option value="low">Harga Termurah</option>
              <option value="high">Harga Termahal</option>
              <option value="name">Nama Produk</option>
            </select>
          </FilterSection>
        </div>
      </div>
    </aside>
  );
}
