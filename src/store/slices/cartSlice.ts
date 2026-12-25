import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface CartItem {
  key: string; // `${productId}-${colorId ?? "default"}`
  productId: number;
  name: string;
  sku?: string;
  price: number;
  stock: number;
  quantity: number;
  imageUrl: string;
  categoryName?: string;
  colorId?: number | null;
  colorName?: string | null;
  colorHex?: string | null;
}

export interface AddToCartPayload {
  productId: number;
  name: string;
  sku?: string;
  price: number;
  stock: number;
  quantity?: number;
  imageUrl: string;
  categoryName?: string;
  colorId?: number | null;
  colorName?: string | null;
  colorHex?: string | null;
}

export interface CartState {
  items: CartItem[];
}

const CART_STORAGE_KEY = "shopEase_cart";

const loadCartFromStorage = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const persistCart = (items: CartItem[]) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
};

export const buildCartKey = (productId: number, colorId?: number | null): string =>
  `${productId}-${colorId ?? "default"}`;

const initialState: CartState = {
  items: loadCartFromStorage(),
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<AddToCartPayload>) => {
      const payload = action.payload;
      const key = buildCartKey(payload.productId, payload.colorId);
      const addQty = Math.max(1, payload.quantity ?? 1);
      const existing = state.items.find((item) => item.key === key);

      if (existing) {
        existing.quantity = Math.min(
          Math.max(1, payload.stock || existing.stock),
          existing.quantity + addQty
        );
        existing.price = payload.price;
        existing.stock = payload.stock;
      } else {
        state.items.unshift({
          key,
          productId: payload.productId,
          name: payload.name,
          sku: payload.sku,
          price: payload.price,
          stock: payload.stock,
          quantity: Math.min(Math.max(1, payload.stock), addQty),
          imageUrl: payload.imageUrl,
          categoryName: payload.categoryName,
          colorId: payload.colorId ?? null,
          colorName: payload.colorName ?? null,
          colorHex: payload.colorHex ?? null,
        });
      }
      persistCart(state.items);
    },

    updateCartQuantity: (
      state,
      action: PayloadAction<{ key: string; quantity: number }>
    ) => {
      const item = state.items.find((i) => i.key === action.payload.key);
      if (!item) return;
      const maxQty = Math.max(1, item.stock);
      item.quantity = Math.max(1, Math.min(maxQty, action.payload.quantity));
      persistCart(state.items);
    },

    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.key !== action.payload);
      persistCart(state.items);
    },

    clearCart: (state) => {
      state.items = [];
      persistCart(state.items);
    },
  },
});

export const { addToCart, updateCartQuantity, removeFromCart, clearCart } =
  cartSlice.actions;
export default cartSlice.reducer;
