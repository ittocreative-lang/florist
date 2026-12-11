interface Props {
  total: number;
}

export default function CatalogToolbar({ total }: Props) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <div>
        <h2 className="font-serif text-2xl text-[#493A37]">
          Semua Produk
        </h2>
        <p className="mt-1 text-xs text-[#9A8983]">
          Menampilkan {total} produk
        </p>
      </div>
    </div>
  );
}