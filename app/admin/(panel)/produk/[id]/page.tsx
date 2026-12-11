"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProdukForm from "../components/ProdukForm";

export default function EditProdukPage() {
  const params = useParams();
  const id = params.id as string;

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProduct() {
      try {
        const response = await fetch(`/api/admin/produk/${id}`, {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
  throw new Error(
    result.error || result.message || "Gagal mengambil produk."
  );
}
        setProduct(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Terjadi kesalahan."
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchProduct();
    }
  }, [id]);

  if (loading) {
    return <div className="p-6">Memuat data produk...</div>;
  }

  if (error || !product) {
    return (
      <div className="p-6 text-red-600">
        {error || "Produk tidak ditemukan."}
      </div>
    );
  }

  return <ProdukForm mode="edit" product={product} />;
}