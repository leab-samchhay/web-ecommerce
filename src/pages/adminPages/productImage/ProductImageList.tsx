import { useEffect, useState } from "react"
import type { ProductImageModel } from "../../../model/ProductImageModel";
import { ProductImageService } from "../../../services/ProductImageService";

import { Button, Image, Input, message, Modal, Pagination, Popconfirm, Space, Table } from 'antd';
import type { TableColumnsType } from 'antd';
import { Pencil, Search, Trash2 } from "lucide-react";
import type { PagedResponse } from "../../../api/pageResponse";
import ProductImageForm from "./ProductImageForm";

const ASSET_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5023/api").replace(/\/api\/?$/, "");

const getImageSrc = (imageUrl: File | string): string => {
    if (typeof imageUrl !== "string" || !imageUrl) {
        return "";
    }
    if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
        return imageUrl;
    }

    let cleanPath = imageUrl.replace(/^\/+/, "");

    // បើ backend ផ្ញើមកត្រឹម uploads/... ឲ្យប្តូរទៅ uploads/ProductImages/...
    if (cleanPath.startsWith("uploads/") && !cleanPath.startsWith("uploads/ProductImages/")) {
        cleanPath = cleanPath.replace(/^uploads\//, "uploads/ProductImages/");
    } else if (!cleanPath.includes("/")) {
        // ករណី backend ផ្ញើមកតែឈ្មោះ file (ឧ. abc.jpg)
        cleanPath = `uploads/ProductImages/${cleanPath}`;
    }

    return `${ASSET_BASE_URL}/${cleanPath}`;
};

const ProductImageList = () => {

    const [paginationData,setPaginationData] = useState<PagedResponse<ProductImageModel>> ();
    const [loading,setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectRecoard,setSelectRecoard] = useState<ProductImageModel | null> (null);

    const fetchData = async (page :  number = 1, pageSize : number = 10) => {
        try{
            setLoading(true);
            const res = await ProductImageService.getProductImageBypage(page,pageSize);
            setPaginationData(res.data.data);
        }
        catch(err){
            console.log(err);
        }
        finally{
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchData(1,10);
    },[]);

    const handleAdd = () => {
        setSelectRecoard(null);
        setIsModalOpen(true);
    };

    const handleEdit = (record: ProductImageModel) => {
        setSelectRecoard(record);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectRecoard(null);
    };

    const handleDelete = async (id: number) => {
        try {
            setLoading(true);
            const res = await ProductImageService.deleteProductImage(id);

            if (res?.success !== false) {
                message.success(res?.message || 'Product deleted successfully');

                const currentPage = paginationData?.pageNumber ?? 1;
                const currentPageSize = paginationData?.pageSize ?? 10;
                const isLastItemOnPage = (paginationData?.data?.length ?? 0) === 1;

                const nextPage =
                    isLastItemOnPage && currentPage > 1
                        ? currentPage - 1
                        : currentPage;

                await fetchData(nextPage, currentPageSize);
            } else {
                message.error(res?.message || 'Failed to delete product');
            }
        } catch (err) {
            console.error('Delete product error:', err);
            message.error('Failed to delete product');
        } finally {
            setLoading(false);
        }
    };

    const columns: TableColumnsType<ProductImageModel> = [
        {
            title: 'ID',
            dataIndex: 'id',
            sorter: (a, b) => a.id - b.id,
        },
        {
            title: 'Product',
            key: 'product',
            render: (_, record: ProductImageModel) =>
                record.productResponse?.name ?? `Product #${record.productId}`,
        },
        {
            title: 'Image',
            dataIndex: 'imageUrl',
            render: (imageUrl: File | string, record: ProductImageModel) => {
                const src = getImageSrc(imageUrl);
                return src ? (
                    <Image
                        src={src}
                        alt={record.productResponse?.name ?? `Product #${record.productId}`}
                        width={40}
                        height={40}
                        className="rounded object-cover"
                    />
                ) : (
                    '-'
                );
            },
        },
        
        {
            title: 'Action',
            key: 'action',
            align: 'center',
            render: (_, record: ProductImageModel) => (
                <Space size="small">
                    <Button
                        type="link"
                        icon={<Pencil className='w-5 h-5' />}
                        onClick={() => handleEdit(record)}
                    />
                    <Popconfirm
                        title="Delete product"
                        description="Are you sure you want to delete this product?"
                        okText="Yes"
                        cancelText="No"
                        onConfirm={() => handleDelete(record.id)}
                    >
                        <Button
                            type="link"
                            danger
                            icon={<Trash2 className='w-5 h-5' />}
                        />
                    </Popconfirm>
                </Space>
            ),

        }
    ];

    return (
        <div className="relative">

            <Modal
                title={selectRecoard ? "Edit Product" : "Add New Product"}
                open={isModalOpen}
                onCancel={handleCloseModal}
                footer={null}
            >
                <ProductImageForm
                    open={isModalOpen}
                    modal={selectRecoard}
                    onClose={handleCloseModal}
                    onSuccess={() =>
                        fetchData(paginationData?.pageNumber ?? 1, paginationData?.pageSize ?? 10)
                    }
                />
            </Modal>

            <div className="sticky top-0 z-30 flex h-15 items-center justify-between bg-white px-2 py-5 mb-0">
                <p className="text-base font-medium m-0">Product List</p>
                <div className='flex items-center gap-3' >
                    <Input.Search
                        allowClear
                        // value={searchInput}
                        placeholder="Search category name or slug..."
                        prefix={<Search size={16} className="text-slate-400" />}
                        // onChange={(e) => setSearchInput(e.target.value)}
                        // onSearch={(value) =>
                        //     setFilters((prev) => ({
                        //         ...prev,
                        //         search: value.trim(),
                        //         page: 1,
                        //     }))
                        // }
                        className="w-64"
                    />
                    <Button onClick={handleAdd} type="primary">Add New</Button>
                </div>
               
            </div>

            <Table<ProductImageModel>
                rowKey="id"
                columns={columns}
                dataSource={paginationData?.data ?? []}
                loading={loading}
                sticky={{ offsetHeader: 48 }}
                // onChange={onChange}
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
    )

}

export default ProductImageList