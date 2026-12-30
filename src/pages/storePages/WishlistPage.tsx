import { ArrowRight, Heart, Package, ShoppingCart, Trash2 } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useStoreActions } from "../../hooks/useStoreActions";
import { useAppSelector } from "../../store/hooks";
import { resolveProductImageUrl } from "../../utils/apiError";

const WishlistPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { items, loading, togglingProductIds } = useAppSelector(
    (state) => state.wishlist
  );
  const { toggleFavorite, handleAddToCart } = useStoreActions();

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-2xs">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
          <Heart size={28} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">My Favorites</h1>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          Please sign in to view and manage your saved favorite products across
          devices.
        </p>
        <button
          type="button"
          onClick={() => navigate("/login", { state: { from: location } })}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <span>Sign In to View Favorites</span>
          <ArrowRight size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Favorites ({items.length})
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Products you saved for quick access later
          </p>
        </div>
        <Link
          to="/productStore"
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600"
        >
          <span>Browse More</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      {loading && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-2xl border border-slate-200/70 bg-slate-100"
            />
          ))}
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white px-6 py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Heart size={26} />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            No favorite products yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Tap the heart icon on any product in our store to save it here.
          </p>
          <Link
            to="/productStore"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <span>Explore Products</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => {
          const product = item.productResponse;
          const productName = product?.name ?? `Product #${item.productId}`;
          const price = product?.sellingPrice ?? 0;
          const stock = product?.stock ?? 0;
          const imageSrc = resolveProductImageUrl(
            item.productImageUrl || product?.imageResponse?.imageUrl
          );
          const isRemoving = togglingProductIds.includes(item.productId);

          return (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
            >
              <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-50 p-3">
                {imageSrc ? (
                  <img
                    src={imageSrc}
                    alt={productName}
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-300">
                    <Package size={36} />
                  </div>
                )}

                <button
                  type="button"
                  disabled={isRemoving}
                  aria-label="Remove from favorites"
                  onClick={() => void toggleFavorite(item.productId)}
                  className="absolute right-2 top-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/95 text-rose-500 shadow-xs transition hover:bg-rose-50 active:scale-95 disabled:opacity-50"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="mt-3 flex flex-1 flex-col">
                <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 sm:text-base">
                  {productName}
                </h3>

                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="text-lg font-bold text-slate-900">
                    ${Number(price).toFixed(2)}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      stock > 0 ? "text-emerald-600" : "text-rose-500"
                    }`}
                  >
                    {stock > 0 ? `${stock} in stock` : "Out of stock"}
                  </span>
                </div>

                <div className="mt-auto flex flex-col gap-2 pt-3">
                  {product && (
                    <button
                      type="button"
                      disabled={stock <= 0}
                      onClick={() =>
                        handleAddToCart({
                          ...product,
                          imageResponse: product.imageResponse ?? {
                            id: 0,
                            productId: product.id,
                            imageUrl: item.productImageUrl ?? "",
                            isPrimary: true,
                          },
                        })
                      }
                      className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                    >
                      <ShoppingCart size={14} />
                      <span>{stock > 0 ? "Add to Cart" : "Out of Stock"}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isRemoving}
                    onClick={() => void toggleFavorite(item.productId)}
                    className="w-full cursor-pointer rounded-xl border border-rose-200 bg-rose-50 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                  >
                    {isRemoving ? "Removing..." : "Remove Favorite"}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default WishlistPage;
