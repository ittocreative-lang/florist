export interface CatalogCategory {
  id: string | number;
  name: string;
  slug: string;
}

export interface CatalogBranch {
  id: string;
  name: string;
  slug: string;
  address?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
}

export interface ProductBranch {
  id: string;
  price: number;
  branch: CatalogBranch;
}

export interface CatalogProduct {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  category?: CatalogCategory | null;
  image?: string | null;
  images?: {
    id: string;
    imageUrl: string;
    isPrimary?: boolean;
  }[];
  priceFrom: number;
  branches: ProductBranch[];
}
