import type { AuthUserResponsModel } from "./Auth/AuthUserResponsModel";
import type { ProductModel } from "./ProductModel";

export interface WishlistsModel {
  id: number;
  createdAt?: string;
  userId: string;
  productId: number;
  productImageUrl?: string | null;
  productResponse?: ProductModel | null;
  userResponse?: AuthUserResponsModel | null;
}
