import type { ColorModel } from "./ColorModel";

export interface ProductColorModel {
  id: number;
  productId: number;
  productName: string | null;
  colorId: number;
  color: ColorModel | null;
  qty: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductColorRequestModel {
  productId: number;
  colorId: number;
  qty: number | null;
}
