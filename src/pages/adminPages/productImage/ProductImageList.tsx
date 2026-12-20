import { useEffect, useState } from "react";
import type { ProductImageModel } from "../../../model/ProductImageModel";
import {
    extractApiErrorMessage,
    ProductImageService,
    resolveProductImageUrl,
} from "../../../services/ProductImageService";
import { Button, Image, Input, message, Modal, Pagination, Popconfirm, Space, Table, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { Pencil, Search, Trash2 } from "lucide-react";
import type { PagedResponse } from "../../../api/pageResponse";
import ProductImageForm from "./ProductImageForm";

const ProductImageList = () => {
    const [paginationData, setPaginationData] = useState<PagedResponse<ProductImageModel>>();
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<ProductImageModel | null>(null);
    const [searchText, setSearchText] = useState("");

    const fetchData = async (page: number = 1, pageSize: number = 10) => {
        try {
            setLoading(true);
            const res = await ProductImageService.getProductImageBypage(page, pageSize);
            setPaginationData(res.data.data);
        } catch (err) {
            console.error("Fetch product images error:", err);
            message.error(extractApiErrorMessage(err, "Failed to load product images"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData(1, 10);
    }, []);

    const handleAdd = () => {
        setSelectedRecord(null);
        setIsModalOpen(true);
    };

    const handleEdit = (record: ProductImageModel) => {
        setSelectedRecord(record);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedRecord(null);
    };

    const handleDelete = async (id: number) => {
        try {
            setLoading(true);
            const res = await ProductImageService.deleteProductImage(id);

            if (res.data?.success !== false) {
                message.success(res.data?.message || "Product image deleted successfully");

                const currentPage = paginationData?.pageNumber ?? 1;
                const currentPageSize = paginationData?.pageSize ?? 10;
                const isLastItemOnPage = (paginationData?.data?.length ?? 0) === 1;

                const nextPage =
                    isLastItemOnPage && currentPage > 1
                        ? currentPage - 1
                        : currentPage;

                await fetchData(nextPage, currentPageSize);
            } else {
                message.error(res.data?.message || "Failed to delete product image");
            }
        } catch (err) {
            console.error("Delete product image error:", err);
            message.error(extractApiErrorMessage(err, "Failed to delete product image"));
        } finally {
            setLoading(false);
        }
    };

    const filteredData = (paginationData?.data ?? []).filter((item) => {
        const keyword = searchText.trim().toLowerCase();
        if (!keyword) return true;
        const productName = item.productResponse?.name?.toLowerCase() ?? "";
        return (
            productName.includes(keyword) ||
            String(item.productId).includes(keyword) ||
            String(item.id).includes(keyword)
        );
    });

    const columns: TableColumnsType<ProductImageModel> = [
        {
            title: "ID",
            dataIndex: "id",
            sorter: (a, b) => a.id - b.id,
        },
        {
            title: "Product",
            key: "product",
            render: (_, record: ProductImageModel) =>
                record.productResponse?.name ?? `Product #${record.productId}`,
        },
        {
            title: "Image",
            dataIndex: "imageUrl",
            render: (imageUrl: File | string, record: ProductImageModel) => {
                const src = resolveProductImageUrl(imageUrl);
                return src ? (
                    <Image
                        src={src}
                        alt={record.productResponse?.name ?? `Product #${record.productId}`}
                        width={40}
                        height={40}
                        className="rounded object-cover"
                    />
                ) : (
                    "-"
                );
            },
        },
        {
            title: "Is Primary",
            dataIndex: "isPrimary",
            render: (isPrimary: boolean) => (
                <Tag color={isPrimary ? "green" : "default"}>
                    {isPrimary ? "Primary" : "Secondary"}
                </Tag>
            ),
        },
        {
            title: "Action",
            key: "action",
            align: "center",
            render: (_, record: ProductImageModel) => (
                <Space size="small">
                    <Button
                        type="link"
                        icon={<Pencil className="w-5 h-5" />}
                        onClick={() => handleEdit(record)}
                    />
                    <Popconfirm
                        title="Delete product image"
                        description="Are you sure you want to delete this product image?"
                        okText="Yes"
                        cancelText="No"
                        onConfirm={() => handleDelete(record.id)}
                    >
                        <Button
                            type="link"
                            danger
                            icon={<Trash2 className="w-5 h-5" />}
                        />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div className="relative">
            <Modal
                title={selectedRecord ? "Edit Product Image" : "Add New Product Image"}
                open={isModalOpen}
                onCancel={handleCloseModal}
                footer={null}
            >
                <ProductImageForm
                    open={isModalOpen}
                    modal={selectedRecord}
                    onClose={handleCloseModal}
                    onSuccess={() =>
                        fetchData(paginationData?.pageNumber ?? 1, paginationData?.pageSize ?? 10)
                    }
                />
            </Modal>

            <div className="sticky top-0 z-30 flex h-15 items-center justify-between bg-white px-2 py-5 mb-0">
                <p className="text-base font-medium m-0">Product Image List</p>
                <div className="flex items-center gap-3">
                    <Input.Search
                        allowClear
                        value={searchText}
                        placeholder="Search product name or ID..."
                        prefix={<Search size={16} className="text-slate-400" />}
                        onChange={(e) => setSearchText(e.target.value)}
                        onSearch={(value) => setSearchText(value)}
                        className="w-64"
                    />
                    <Button onClick={handleAdd} type="primary">Add New</Button>
                </div>
            </div>

            <Table<ProductImageModel>
                rowKey="id"
                columns={columns}
                dataSource={filteredData}
                loading={loading}
                sticky={{ offsetHeader: 48 }}
                pagination={false}
            />

            <div className="sticky bottom-0 z-20 flex justify-end border-t border-gray-200 bg-white px-3 py-3">
                <Pagination
                    current={paginationData?.pageNumber ?? 1}
                    pageSize={paginationData?.pageSize ?? 10}
                    total={paginationData?.totalRecords ?? 0}
                    showSizeChanger
                    onChange={(page, pageSize) => fetchData(page, pageSize)}
                />
            </div>
        </div>
    );
};

export default ProductImageList;
