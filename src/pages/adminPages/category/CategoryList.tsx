import React, { useEffect, useState } from "react";
import { Button, Input, message, Modal, Pagination, Popconfirm, Space, Table, Tag } from "antd";
import type { TableColumnsType, TableProps } from "antd";
import { Pencil, Search, Trash2 } from "lucide-react";
import type { PagedResponse } from "../../../api/pageResponse";
import type { CategoryModel } from "../../../model/CategoryModel";
import { CategoryService } from "../../../services/CategoryService";
import CategoryForm from "./CategoryForm";

const CategoryList: React.FC = () => {
    const [paginationData, setPaginationData] = useState<PagedResponse<CategoryModel>>();
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectRecord, setSelectRecord] = useState<CategoryModel | null>(null);

    const fetchData = async (page: number = 1, pageSize: number = 10) => {
        setLoading(true);
        try {
            const res = await CategoryService.getCategory(page, pageSize);
            setPaginationData(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setSelectRecord(null);
        setIsModalOpen(true);
    };

    const handleEdit = (record: CategoryModel) => {
        setSelectRecord(record);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectRecord(null);
    };

    const handleDelete = async (id: number) => {
        try {
            setLoading(true);
            const res = await CategoryService.deleteCategory(id);

            if (res.data?.success !== false) {
                message.success(res.data?.message || "Category deleted successfully");

                const currentPage = paginationData?.pageNumber ?? 1;
                const currentPageSize = paginationData?.pageSize ?? 10;
                const isLastItemOnPage = (paginationData?.data?.length ?? 0) === 1;

                const nextPage =
                    isLastItemOnPage && currentPage > 1
                        ? currentPage - 1
                        : currentPage;

                await fetchData(nextPage, currentPageSize);
            } else {
                message.error(res.data?.message || "Failed to delete category");
            }
        } catch (err) {
            console.error("Delete category error:", err);
            message.error("Failed to delete category");
        } finally {
            setLoading(false);
        }
    };

    const columns: TableColumnsType<CategoryModel> = [
        {
            title: "ID",
            dataIndex: "id",
            sorter: (a, b) => a.id - b.id,
        },
        {
            title: "Name",
            dataIndex: "name",
        },
        {
            title: "Slug",
            dataIndex: "slug",
        },
        {
            title: "Description",
            dataIndex: "description",
        },
        {
            title: "Status",
            dataIndex: "isActive",
            render: (isActive: boolean) => (
                <Tag color={isActive ? "green" : "red"}>{isActive ? "Active" : "Inactive"}</Tag>
            ),
        },
        {
            title: "Action",
            key: "action",
            align: "center",
            render: (_, record: CategoryModel) => (
                <Space size="small">
                    <Button
                        type="link"
                        icon={<Pencil className="w-5 h-5" />}
                        onClick={() => handleEdit(record)}
                    />
                    <Popconfirm
                        title="Delete category"
                        description="Are you sure you want to delete this category?"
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

    useEffect(() => {
        fetchData(1, 10);
    }, []);

    const onChange: TableProps<CategoryModel>["onChange"] = (
        pagination,
        filters,
        sorter,
        extra,
    ) => {
        console.log("params", pagination, filters, sorter, extra);

        if (extra.action === "paginate" && pagination.current && pagination.pageSize) {
            fetchData(pagination.current, pagination.pageSize);
        }
    };

    return (
        <div className="relative">
            <Modal
                title={selectRecord ? "Edit Category" : "Add New Category"}
                open={isModalOpen}
                onCancel={handleCloseModal}
                footer={null}
            >
                <CategoryForm
                    open={isModalOpen}
                    modal={selectRecord}
                    onClose={handleCloseModal}
                    onSuccess={() =>
                        fetchData(paginationData?.pageNumber ?? 1, paginationData?.pageSize ?? 10)
                    }
                />
            </Modal>

            <div className="sticky top-0 z-50 flex h-15 items-center justify-between bg-white px-2 py-5 mb-0">
                <p className="text-base font-medium m-0">Category List</p>
                <div className="flex items-center gap-3">
                    <Input.Search
                        allowClear
                        placeholder="Search category name or slug..."
                        prefix={<Search size={16} className="text-slate-400" />}
                        className="w-64"
                    />
                    <Button onClick={handleAdd} type="primary">Add New</Button>
                </div>
            </div>

            <Table<CategoryModel>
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

export default CategoryList;
