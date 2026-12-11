
"use client";

interface Props {
  minPrice: string;
  maxPrice: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
}

export default function PriceRangeFilter({
  minPrice,
  maxPrice,
  onMinChange,
  onMaxChange,
}: Props) {
  const inputClass =
    "w-full rounded-lg border border-[#FEE2E2] bg-[#FEF2F2] px-3 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 outline-none transition focus:border-[#DC2626] focus:bg-white focus:ring-2 focus:ring-red-100";

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        <input
          type="number"
          min="0"
          value={minPrice}
          onChange={(e) => onMinChange(e.target.value)}
          placeholder="Minimum"
          className={inputClass}
        />

        <input
          type="number"
          min="0"
          value={maxPrice}
          onChange={(e) => onMaxChange(e.target.value)}
          placeholder="Maksimum"
          className={inputClass}
        />
      </div>
    </div>
  );
}
