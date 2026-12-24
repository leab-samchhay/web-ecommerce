import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { WishlistsModel } from "../../model/WishlistsModel";
import { WishlistsService } from "../../services/WishlistsService";
import { extractApiErrorMessage } from "../../services/ProductImageService";
import { forceLogout, logoutUser } from "./userSlice";

export interface WishlistState {
  items: WishlistsModel[];
  loading: boolean;
  togglingProductIds: number[];
  error: string | null;
}

const initialState: WishlistState = {
  items: [],
  loading: false,
  togglingProductIds: [],
  error: null,
};

export const fetchMyWishlist = createAsyncThunk<
  WishlistsModel[],
  void,
  { rejectValue: string }
>("wishlist/fetchMy", async (_, { rejectWithValue }) => {
  try {
    const res = await WishlistsService.getMyWishlists();
    return res.data.data ?? [];
  } catch (err) {
    return rejectWithValue(extractApiErrorMessage(err, "Failed to load favorites"));
  }
});

export const addFavoriteProduct = createAsyncThunk<
  WishlistsModel,
  number,
  { rejectValue: string }
>("wishlist/add", async (productId, { rejectWithValue }) => {
  try {
    const res = await WishlistsService.addMyWishlist(productId);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractApiErrorMessage(err, "Failed to add product to favorites"));
  }
});

export const removeFavoriteProduct = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("wishlist/remove", async (productId, { rejectWithValue }) => {
  try {
    await WishlistsService.removeMyWishlist(productId);
    return productId;
  } catch (err) {
    return rejectWithValue(extractApiErrorMessage(err, "Failed to remove product from favorites"));
  }
});

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    clearWishlist: (state) => {
      state.items = [];
      state.togglingProductIds = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMyWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to load favorites";
      })
      .addCase(addFavoriteProduct.pending, (state, action) => {
        const productId = action.meta.arg;
        if (!state.togglingProductIds.includes(productId)) {
          state.togglingProductIds.push(productId);
        }
        state.error = null;
      })
      .addCase(addFavoriteProduct.fulfilled, (state, action) => {
        const item = action.payload;
        state.togglingProductIds = state.togglingProductIds.filter((id) => id !== item.productId);
        const exists = state.items.some((w) => w.productId === item.productId);
        if (!exists) {
          state.items.unshift(item);
        }
      })
      .addCase(addFavoriteProduct.rejected, (state, action) => {
        const productId = action.meta.arg;
        state.togglingProductIds = state.togglingProductIds.filter((id) => id !== productId);
        state.error = action.payload ?? "Failed to add product to favorites";
      })
      .addCase(removeFavoriteProduct.pending, (state, action) => {
        const productId = action.meta.arg;
        if (!state.togglingProductIds.includes(productId)) {
          state.togglingProductIds.push(productId);
        }
        state.error = null;
      })
      .addCase(removeFavoriteProduct.fulfilled, (state, action) => {
        const productId = action.payload;
        state.togglingProductIds = state.togglingProductIds.filter((id) => id !== productId);
        state.items = state.items.filter((w) => w.productId !== productId);
      })
      .addCase(removeFavoriteProduct.rejected, (state, action) => {
        const productId = action.meta.arg;
        state.togglingProductIds = state.togglingProductIds.filter((id) => id !== productId);
        state.error = action.payload ?? "Failed to remove product from favorites";
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.items = [];
        state.togglingProductIds = [];
        state.error = null;
      })
      .addCase(forceLogout, (state) => {
        state.items = [];
        state.togglingProductIds = [];
        state.error = null;
      });
  },
});

export const { clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
