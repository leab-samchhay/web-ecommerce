import { useCallback, useEffect, useState } from "react";
import {extractApiErrorMessage,ProductImageService,resolveProductImageUrl} from "../../services/ProductImageService";
import { message, Pagination } from "antd";
import type { ProductImageModel } from "../../model/ProductImageModel";
import type { PagedResponse } from "../../api/pageResponse";
import { VscHeart, VscHeartFilled } from "react-icons/vsc";

const ProductsPage = () => {
    const [paginationData, setPaginationData] = useState<PagedResponse<ProductImageModel> | null>(null);
    const [loading, setLoading] = useState(false);

    // Favorite Products
    const [favorites, setFavorites] = useState<number[]>([]);

    // Fetch API
    const fetchData = useCallback(async (
        page: number = 1,
        pageSize: number = 10
    ) => {
        try {
            setLoading(true);
            const res = await ProductImageService.getProductImageBypage(page, pageSize);
            setPaginationData(res.data.data);
        } catch (err) {
            console.error("Fetch product images error:", err);

            message.error(
                extractApiErrorMessage(
                    err,
                    "Failed to load product images"
                )
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchData(1, 10);
    }, [fetchData]);

    // Toggle Favorite
    const toggleFavorite = (productId: number) => {
        setFavorites((prev) =>
            prev.includes(productId)
                ? prev.filter((id) => id !== productId)
                : [...prev, productId]
        );
    };

    const products = paginationData?.data ?? [];

    return (
        <div className="p-5">
            <h1 className="text-2xl font-bold mb-5">
                Products
            </h1>

            {loading && (
                <p className="text-gray-500">Loading products...</p>
            )}

            {!loading && products.length === 0 && (
                <p className="text-gray-500">No products found.</p>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {products.map((item) => {
                    const product = item.productResponse;
                    const productName = product?.name ?? `Product #${item.productId}`;
                    const price = product?.price ?? 0;
                    const stock = product?.stock ?? 0;
                    const imageSrc = resolveProductImageUrl(item.imageUrl);
                    const isFavorite = favorites.includes(item.productId);
                    
                    return (
                        <div
                            key={item.id}
                            className="w-full relative rounded-2xl border border-black/10 bg-white p-3"
                        >
                            {/* Product Image */}
                            <div className="relative">
                                {imageSrc ? (
                                    <img
                                        src={imageSrc}
                                        alt={productName}
                                        className="aspect-square w-full object-contain rounded-xl border border-black/5 shadow-sm hover:scale-102 duration-500"
                                    />
                                ) : (
                                    <div className="aspect-square w-full flex items-center justify-center rounded-xl border border-black/5 bg-gray-100 text-sm text-gray-400">
                                        No image
                                    </div>
                                )}

                                {/* Favorite Icon */}
                                <button
                                    type="button"
                                    aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                                    onClick={() => toggleFavorite(item.productId)}
                                    className="absolute top-2 right-2 h-9 w-9 flex items-center justify-center rounded-full bg-gray-50 border border-black/5 cursor-pointer active:scale-95"
                                >
                                    {isFavorite ? (
                                        <VscHeartFilled className="text-red-500 w-5 h-5" />
                                    ) : (
                                        <VscHeart className="w-5 h-5" />
                                    )}
                                </button>
                            </div>

                            {/* Product Information */}
                            <p className="mt-2 text-lg font-medium">
                                {productName}
                            </p>

                            <p className="font-bold">
                                ${price}
                            </p>

                            <p className="text-sm text-gray-500">
                                Stock: {stock}
                            </p>

                            <button
                                type="button"
                                disabled={stock <= 0}
                                className="mt-2 cursor-pointer w-full rounded-lg bg-blue-500 py-2 text-white hover:bg-blue-800 duration-500 active:scale-95 disabled:cursor-not-allowed disabled:bg-gray-300"
                            >
                                {stock > 0 ? "Add to cart" : "Out of stock"}
                            </button>
                        </div>
                    );
                })}
            </div>

            {(paginationData?.totalRecords ?? 0) > 0 && (
                <div className="mt-6 flex justify-end">
                    <Pagination
                        current={paginationData?.pageNumber ?? 1}
                        pageSize={paginationData?.pageSize ?? 10}
                        total={paginationData?.totalRecords ?? 0}
                        showSizeChanger
                        onChange={(page, pageSize) => fetchData(page, pageSize)}
                    />
                </div>
            )}
        </div>
    );
};

export default ProductsPage;
