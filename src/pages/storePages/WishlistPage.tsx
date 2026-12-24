import { message } from "antd";
import { Heart, Trash2 } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { resolveProductImageUrl } from "../../services/ProductImageService";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { removeFavoriteProduct } from "../../store/slices/wishlistSlice";

const WishlistPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useAppDispatch();
    const { isAuthenticated } = useAuth();
    const { items, loading, togglingProductIds } = useAppSelector((state) => state.wishlist);

    const handleRemove = async (productId: number) => {
        try {
            await dispatch(removeFavoriteProduct(productId)).unwrap();
            message.success("Removed from favorites");
        } catch (err) {
            message.error(typeof err === "string" ? err : "Failed to remove favorite");
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <Heart className="mb-3 h-10 w-10 text-rose-500" />
                <h1 className="text-xl font-semibold text-slate-800">My Favorites</h1>
                <p className="mt-1 text-sm text-slate-500">
                    Please login to view and manage your favorite products.
                </p>
                <button
                    type="button"
                    onClick={() => navigate("/login", { state: { from: location } })}
                    className="mt-4 cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                    Login
                </button>
            </div>
        );
    }

    return (
        <div className="p-5">
            <div className="mb-5 flex items-center justify-between">
                <h1 className="text-2xl font-bold">My Favorites ({items.length})</h1>
                <Link
                    to="/productStore"
                    className="text-sm font-medium text-blue-600 hover:underline"
                >
                    Browse Products
                </Link>
            </div>

            {loading && <p className="text-gray-500">Loading favorites...</p>}

            {!loading && items.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
                    No favorite products yet.
                </div>
            )}

            <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
                {items.map((item) => {
                    const product = item.productResponse;
                    const productName = product?.name ?? `Product #${item.productId}`;
                    const price = product?.price ?? 0;
                    const stock = product?.stock ?? 0;
                    const imageSrc = item.productImageUrl
                        ? resolveProductImageUrl(item.productImageUrl)
                        : "";
                    const isRemoving = togglingProductIds.includes(item.productId);

                    return (
                        <div
                            key={item.id}
                            className="relative w-full rounded-2xl border border-black/10 bg-white p-3"
                        >
                            <div className="relative">
                                {imageSrc ? (
                                    <img
                                        src={imageSrc}
                                        alt={productName}
                                        className="aspect-square w-full rounded-xl border border-black/5 object-contain shadow-sm"
                                    />
                                ) : (
                                    <div className="flex aspect-square w-full items-center justify-center rounded-xl border border-black/5 bg-gray-100 text-sm text-gray-400">
                                        No image
                                    </div>
                                )}

                                <button
                                    type="button"
                                    disabled={isRemoving}
                                    aria-label="Remove from favorites"
                                    onClick={() => void handleRemove(item.productId)}
                                    className="absolute right-2 top-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/5 bg-white text-rose-500 shadow-sm hover:bg-rose-50 active:scale-95 disabled:opacity-50"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>

                            <p className="mt-2 text-lg font-medium">{productName}</p>
                            <p className="font-bold">${price}</p>
                            <p className="text-sm text-gray-500">Stock: {stock}</p>

                            <button
                                type="button"
                                disabled={isRemoving}
                                onClick={() => void handleRemove(item.productId)}
                                className="mt-2 w-full cursor-pointer rounded-lg border border-rose-200 bg-rose-50 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-100 disabled:opacity-50"
                            >
                                {isRemoving ? "Removing..." : "Delete Favorite"}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default WishlistPage;
