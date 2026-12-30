import { useCallback } from "react";
import { message } from "antd";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { ProductModel } from "../model/ProductModel";
import type { ProductColorModel } from "../model/ProductColorModel";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { addToCart } from "../store/slices/cartSlice";
import {
  addFavoriteProduct,
  removeFavoriteProduct,
} from "../store/slices/wishlistSlice";
import { resolveProductImageUrl } from "../utils/apiError";

export const useStoreActions = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAuth();
  const { items: wishlistItems, togglingProductIds } = useAppSelector(
    (state) => state.wishlist
  );

  const isFavorite = useCallback(
    (productId: number) => wishlistItems.some((w) => w.productId === productId),
    [wishlistItems]
  );

  const toggleFavorite = useCallback(
    async (productId: number) => {
      if (!isAuthenticated) {
        message.warning("Please sign in first to save favorites");
        navigate("/login", { state: { from: location } });
        return;
      }

      const currentlyFavorite = wishlistItems.some(
        (w) => w.productId === productId
      );

      try {
        if (currentlyFavorite) {
          await dispatch(removeFavoriteProduct(productId)).unwrap();
          message.success("Removed from favorites");
        } else {
          await dispatch(addFavoriteProduct(productId)).unwrap();
          message.success("Added to favorites");
        }
      } catch (err) {
        message.error(
          typeof err === "string" ? err : "Failed to update favorites"
        );
      }
    },
    [dispatch, isAuthenticated, location, navigate, wishlistItems]
  );

  const handleAddToCart = useCallback(
    (
      product: ProductModel,
      options?: { quantity?: number; color?: ProductColorModel | null }
    ) => {
      if (product.stock <= 0) {
        message.warning("This product is currently out of stock");
        return;
      }

      const selectedColor =
        options?.color ?? product.productColors?.[0] ?? null;

      dispatch(
        addToCart({
          productId: product.id,
          name: product.name,
          sku: product.sku,
          price: product.sellingPrice,
          stock: product.stock,
          quantity: options?.quantity ?? 1,
          imageUrl: resolveProductImageUrl(product.imageResponse?.imageUrl),
          categoryName: product.categoryResponse?.name,
          colorId: selectedColor?.colorId ?? null,
          colorName: selectedColor?.color?.name ?? null,
          colorHex: selectedColor?.color?.hexCode ?? null,
        })
      );

      message.success(`Added "${product.name}" to cart`);
    },
    [dispatch]
  );

  return {
    wishlistItems,
    togglingProductIds,
    isFavorite,
    toggleFavorite,
    handleAddToCart,
  };
};
