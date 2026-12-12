import type { ProductModel } from "./ProductModel";

export interface ProductImageModel {
    id: number;
    productId: number;
    imageUrl: File | string;
    isPrimary: boolean;
    productResponse?: ProductModel | null;
}
