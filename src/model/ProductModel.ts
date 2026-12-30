import type { CategoryModel } from "./CategoryModel";
import type { ProductImageModel } from "./ProductImageModel";
import type { ProductColorModel } from "./ProductColorModel";

export interface ProductSpecificationItem {
  id?: number;
  productId?: number;
  specName: string;
  specValue: string;
}

export interface ProductModel {
  id: number;
  name: string;
  sku: string;
  barcode?: string | null;
  description: string;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  isActive: boolean;
  createdAt: string;
  categoryId: number | null;
  categoryResponse?: CategoryModel | null;
  imageResponse?: ProductImageModel | null;
  specifications?: ProductSpecificationItem[];
  productColors?: ProductColorModel[];
}

export interface ProductPayload {
  categoryId: number;
  name: string;
  sku: string;
  barcode?: string;
  description?: string;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  isActive: boolean;
  specifications?: ProductSpecificationItem[];
}
