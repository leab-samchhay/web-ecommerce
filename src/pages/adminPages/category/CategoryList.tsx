import React, { useCallback, useEffect, useState } from "react";
import {
    Alert,
    Button,
    Input,
    Popconfirm,
    Select,
    Space,
    Table,
    Tag,
    Tooltip,
    message,
} from "antd";
import type { TableProps } from "antd";
import type { SorterResult } from "antd/es/table/interface";
import axios from "axios";
import { Pencil, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import type { CategoryModel } from "../../../model/CategoryModel";
import {
    CategoryService,
    type CategoryPayload,
    type CategoryQueryParams,
} from "../../../services/CategoryService";
import CategoryForm from "./CategoryForm";

type StatusFilter = "all" | "active" | "inactive";

interface TableFilters {
    search: string;
    status: StatusFilter;
    page: number;
    pageSize: number;
    sortBy?: string;
    sortOrder?: "ascend" | "descend";
}

const STATUS_OPTIONS: { label: string; value: StatusFilter }[] = [
    { label: "All Status", value: "all" },
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
];

const INITIAL_FILTERS: TableFilters = {
    search: "",
    status: "all",
    page: 1,
    pageSize: 10,
    sortBy: undefined,
    sortOrder: undefined,
};

const toIsActive = (status: StatusFilter): boolean | undefined => {
    if (status === "active") return true;
    if (status === "inactive") return false;
    return undefined;
};

const extractErrorMessage = (err: unknown, fallback: string): string => {
    if (axios.isAxiosError(err)) {
        const resData = err.response?.data as Record<string, unknown> | undefined;
        const apiMessage = resData?.message ?? resData?.Message;
        if (typeof apiMessage === "string" && apiMessage.trim()) {
            return apiMessage;
        }
        if (err.message) {
            return err.message;
        }
    }
    if (err instanceof Error && err.message) {
        return err.message;
    }
    return fallback;
};

const CategoryList: React.FC = () => {
    const [data, setData] = useState<CategoryModel[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [searchInput, setSearchInput] = useState("");
    const [filters, setFilters] = useState<TableFilters>(INITIAL_FILTERS);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<CategoryModel | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const [messageApi, contextHolder] = message.useMessage();

    // ទាញទិន្នន័យ Categories តាមលក្ខខណ្ឌ filters
    const fetchCategories = useCallback(
        async (currentFilters: TableFilters, signal?: AbortSignal) => {
            setLoading(true);
            setError(null);

            const query: CategoryQueryParams = {
                page: currentFilters.page,
                pageSize: currentFilters.pageSize,
                search: currentFilters.search.trim() || undefined,
                sortBy: currentFilters.sortBy,
                sortOrder: currentFilters.sortOrder
                    ? currentFilters.sortOrder === "ascend"
                        ? "asc"
                        : "desc"
                    : undefined,
                isActive: toIsActive(currentFilters.status),
            };

            try {
                const res = await CategoryService.getCategories(query, signal);
                if (signal?.aborted) return;

                if (!res.success) {
                    setError(res.message || "Failed to load categories.");
                    setData([]);
                    return;
                }

                setData(res.data.data);
                setTotal(res.data.totalRecords);
            } catch (err) {
                if (signal?.aborted || axios.isCancel(err)) return;
                setError(
                    err instanceof Error ? err.message : "Unable to fetch categories."
                );
                setData([]);
            } finally {
                if (!signal?.aborted) {
                    setLoading(false);
                }
            }
        },
        []
    );

    // ពន្យារពេលស្វែងរក (Debounce) 400ms ដើម្បីកាត់បន្ថយការហៅ API ច្រើនដង
    useEffect(() => {
        const timer = setTimeout(() => {
            setFilters((prev) => ({
                ...prev,
                search: searchInput.trim(),
                page: 1,
            }));
        }, 400);

        return () => clearTimeout(timer);
    }, [searchInput]);

    // ហៅទិន្នន័យរាល់ពេល filters ផ្លាស់ប្តូរ
    useEffect(() => {
        const controller = new AbortController();
        void fetchCategories(filters, controller.signal);
        return () => controller.abort();
    }, [filters, fetchCategories]);

    const handleTableChange: TableProps<CategoryModel>["onChange"] = (
        pagination,
        _tableFilters,
        sorter
    ) => {
        const singleSorter = (
            Array.isArray(sorter) ? sorter[0] : sorter
        ) as SorterResult<CategoryModel> | undefined;

        const nextSortOrder = singleSorter?.order ?? undefined;
        const nextSortBy = nextSortOrder
            ? String(singleSorter?.field ?? singleSorter?.columnKey ?? "")
            : undefined;

        const nextPageSize = pagination.pageSize ?? filters.pageSize;
        const resetPage =
            nextSortBy !== filters.sortBy ||
            nextSortOrder !== filters.sortOrder ||
            nextPageSize !== filters.pageSize;

        setFilters((prev) => ({
            ...prev,
            sortBy: nextSortBy,
            sortOrder: nextSortOrder,
            pageSize: nextPageSize,
            page: resetPage ? 1 : (pagination.current ?? 1),
        }));
    };

    const handleReset = () => {
        setSearchInput("");
        setFilters(INITIAL_FILTERS);
    };

    const handleOpenCreate = () => {
        setEditingCategory(null);
        setIsModalOpen(true);
    };

    const handleOpenEdit = (record: CategoryModel) => {
        setEditingCategory(record);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        if (submitting) return;
        setIsModalOpen(false);
        setEditingCategory(null);
    };

    const handleFormSubmit = async (values: CategoryPayload) => {
        setSubmitting(true);
        try {
            if (editingCategory) {
                const res = await CategoryService.updateCategory({
                    Id: editingCategory.Id,
                    ...values,
                });
                if (!res.success) {
                    void messageApi.error(res.message || "Failed to update category.");
                    return;
                }
                void messageApi.success(res.message || "Category updated successfully.");
            } else {
                const res = await CategoryService.createCategory(values);
                if (!res.success) {
                    void messageApi.error(res.message || "Failed to create category.");
                    return;
                }
                void messageApi.success(res.message || "Category created successfully.");
            }

            setIsModalOpen(false);
            setEditingCategory(null);
            await fetchCategories(filters);
        } catch (err) {
            const fallback = editingCategory
                ? "Failed to update category."
                : "Failed to create category.";
            void messageApi.error(extractErrorMessage(err, fallback));
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        setDeletingId(id);
        try {
            const res = await CategoryService.deleteCategory(id);
            if (!res.success) {
                void messageApi.error(res.message || "Failed to delete category.");
                return;
            }
            void messageApi.success(res.message || "Category deleted successfully.");

            if (data.length === 1 && filters.page > 1) {
                setFilters((prev) => ({ ...prev, page: prev.page - 1 }));
            } else {
                await fetchCategories(filters);
            }
        } catch (err) {
            void messageApi.error(extractErrorMessage(err, "Failed to delete category."));
        } finally {
            setDeletingId(null);
        }
    };

    const columns: TableProps<CategoryModel>["columns"] = [
        {
            title: "ID",
            dataIndex: "Id",
            key: "Id",
            width: 80,
            sorter: true,
            sortOrder: filters.sortBy === "Id" ? filters.sortOrder : null,
        },
        {
            title: "Name",
            dataIndex: "Name",
            key: "Name",
            sorter: true,
            sortOrder: filters.sortBy === "Name" ? filters.sortOrder : null,
        },
        {
            title: "Slug",
            dataIndex: "Slug",
            key: "Slug",
            sorter: true,
            sortOrder: filters.sortBy === "Slug" ? filters.sortOrder : null,
        },
        {
            title: "Description",
            dataIndex: "Description",
            key: "Description",
            ellipsis: true,
            render: (value: string) => value || "-",
        },
        {
            title: "Status",
            dataIndex: "IsActive",
            key: "IsActive",
            width: 120,
            sorter: true,
            sortOrder: filters.sortBy === "IsActive" ? filters.sortOrder : null,
            render: (isActive: boolean) => (
                <Tag color={isActive ? "green" : "default"}>
                    {isActive ? "Active" : "Inactive"}
                </Tag>
            ),
        },
        {
            title: "Action",
            key: "action",
            width: 110,
            align: "center",
            render: (_, record) => (
                <Space size="small">
                    <Tooltip title="Edit">
                        <Button
                            type="text"
                            size="small"
                            icon={<Pencil size={15} />}
                            onClick={() => handleOpenEdit(record)}
                            aria-label={`Edit ${record.Name}`}
                        />
                    </Tooltip>

                    <Popconfirm
                        title="Delete category"
                        description={`Are you sure you want to delete "${record.Name}"?`}
                        okText="Delete"
                        cancelText="Cancel"
                        okButtonProps={{
                            danger: true,
                            loading: deletingId === record.Id,
                        }}
                        onConfirm={() => void handleDelete(record.Id)}
                    >
                        <Tooltip title="Delete">
                            <Button
                                type="text"
                                danger
                                size="small"
                                icon={<Trash2 size={15} />}
                                loading={deletingId === record.Id}
                                aria-label={`Delete ${record.Name}`}
                            />
                        </Tooltip>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const hasActiveFilters =
        Boolean(searchInput.trim()) ||
        filters.status !== "all" ||
        Boolean(filters.sortBy);

    return (
        <div className="flex h-full flex-col gap-4">
            {contextHolder}
            {/* Header & Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-lg font-semibold text-slate-900">
                    Categories
                </h1>

                <Space wrap>
                    <Input.Search
                        allowClear
                        value={searchInput}
                        placeholder="Search category name or slug..."
                        prefix={<Search size={16} className="text-slate-400" />}
                        onChange={(e) => setSearchInput(e.target.value)}
                        onSearch={(value) =>
                            setFilters((prev) => ({
                                ...prev,
                                search: value.trim(),
                                page: 1,
                            }))
                        }
                        className="w-64"
                    />

                    <Select<StatusFilter>
                        value={filters.status}
                        options={STATUS_OPTIONS}
                        onChange={(status) =>
                            setFilters((prev) => ({ ...prev, status, page: 1 }))
                        }
                        className="w-36"
                    />

                    <Button
                        icon={<RotateCcw size={15} />}
                        onClick={handleReset}
                        disabled={!hasActiveFilters && !loading}
                    >
                        Reset
                    </Button>

                    <Button
                        type="primary"
                        icon={<Plus size={15} />}
                        onClick={handleOpenCreate}
                    >
                        Add New
                    </Button>
                </Space>
            </div>

            {/* Error Alert */}
            {error && (
                <Alert
                    type="error"
                    showIcon
                    title="Failed to load categories"
                    description={error}
                    action={
                        <Button size="small" onClick={() => void fetchCategories(filters)}>
                            Retry
                        </Button>
                    }
                />
            )}

            {/* Data Table */}
            <div className="min-h-0 flex-1 overflow-auto">
                <Table<CategoryModel>
                    columns={columns}
                    rowKey={(record) => record.Id}
                    dataSource={data}
                    loading={loading}
                    size="middle"
                    scroll={{ x: "max-content" }}
                    pagination={{
                        current: filters.page,
                        pageSize: filters.pageSize,
                        total,
                        showSizeChanger: true,
                        pageSizeOptions: ["5", "10", "20", "50"],
                        showTotal: (totalCount, range) =>
                            `${range[0]}-${range[1]} of ${totalCount} categories`,
                    }}
                    onChange={handleTableChange}
                />
            </div>

            {/* Add / Edit Modal */}
            <CategoryForm
                open={isModalOpen}
                initialData={editingCategory}
                loading={submitting}
                onSubmit={handleFormSubmit}
                onCancel={handleCloseModal}
            />
        </div>
    );
};

export default CategoryList;