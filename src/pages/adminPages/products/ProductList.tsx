import React, { useEffect, useState } from 'react';
import { Input, message, Pagination, Table, Tag } from 'antd';
import type { TableColumnsType, TableProps } from 'antd';
import type { ProductModel } from '../../../model/ProductModel';
import { ProductService } from '../../../services/ProductService';
import type { PagedResponse } from '../../../api/pageResponse';
import { Button, Popconfirm, Space } from 'antd';
import { Pencil, Search, Trash2 } from "lucide-react";
import { Modal } from 'antd';
import ProductForm from './ProductForm';



const ProductList: React.FC = () => {
    const [paginationData, setPaginationData] = useState<PagedResponse<ProductModel>>();
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectRecoard,setSelectRecoard] = useState<ProductModel | null> (null);

    const fetchData = async (page: number = 1, pageSize: number = 10) => {
        setLoading(true);
        try {
            const res = await ProductService.getProduct(page, pageSize);
            setPaginationData(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setSelectRecoard(null);
        setIsModalOpen(true);
    };

    const handleEdit = (record: ProductModel) => {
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
            const res = await ProductService.deleteProduct(id);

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

    const columns: TableColumnsType<ProductModel> = [
        {
            title: 'ID',
            dataIndex: 'id',
            sorter: (a, b) => a.id - b.id,
        },
        {
            title: 'Name',
            dataIndex: 'name',
        },
        {
            title: 'SKU',
            dataIndex: 'sku',
        },
        {
            title: 'Price',
            dataIndex: 'price',
            sorter: (a, b) => a.price - b.price,
        },
        {
            title: 'Stock',
            dataIndex: 'stock',
            sorter: (a, b) => a.stock - b.stock,
        },
        {
            title: 'Status',
            dataIndex: 'isActive',
            render: (isActive: boolean) => (
                <Tag color={isActive ? 'green' : 'red'}>{isActive ? 'Active' : 'Inactive'}</Tag>
            ),
        },
        {
            title: 'Action',
            key: 'action',
            align: 'center',
            render: (_, record: ProductModel) => (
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

    useEffect(() => {
        fetchData(1, 10);
    }, []);

    const onChange: TableProps<ProductModel>['onChange'] = (
        pagination,
        filters,
        sorter,
        extra,
    ) => {
        console.log('params', pagination, filters, sorter, extra);

        if (extra.action === 'paginate' && pagination.current && pagination.pageSize) {
            fetchData(pagination.current, pagination.pageSize);
        }
    };

    return (
        <div className="relative">

            <Modal
                title={selectRecoard ? "Edit Product" : "Add New Product"}
                open={isModalOpen}
                onCancel={handleCloseModal}
                footer={null}
            >
                <ProductForm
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

            <Table<ProductModel>
                rowKey="id"
                columns={columns}
                dataSource={paginationData?.data ?? []}
                loading={loading}
                sticky={{ offsetHeader: 48 }}
                onChange={onChange}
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

export default ProductList;