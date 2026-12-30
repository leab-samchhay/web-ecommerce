import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Image, Modal, Popconfirm, Space, Table, Tag, message } from "antd";
import type { TableColumnsType, TableProps } from "antd";
import { Image as ImageIcon, Pencil, Trash2 } from "lucide-react";
import type { PagedResponse } from "../../../api/pageResponse";
import AdminTableShell from "../../../components/admin/AdminTableShell";
import type { CategoryModel } from "../../../model/CategoryModel";
import { CategoryService } from "../../../services/CategoryService";
import {
  extractApiErrorMessage,
  resolveProductImageUrl,
} from "../../../utils/apiError";
import CategoryForm from "./CategoryForm";

const CategoryList: React.FC = () => {
  const [paginationData, setPaginationData] =
    useState<PagedResponse<CategoryModel>>();
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectRecord, setSelectRecord] = useState<CategoryModel | null>(null);
  const [searchText, setSearchText] = useState("");

  const fetchData = useCallback(async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await CategoryService.getCategory(page, pageSize);
      setPaginationData(res.data.data);
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to load categories"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData(1, 10);
  }, [fetchData]);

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
          isLastItemOnPage && currentPage > 1 ? currentPage - 1 : currentPage;
        await fetchData(nextPage, currentPageSize);
      } else {
        message.error(res.data?.message || "Failed to delete category");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to delete category"));
    } finally {
      setLoading(false);
    }
  };

  const filteredData = useMemo(() => {
    const items = paginationData?.data ?? [];
    const keyword = searchText.trim().toLowerCase();
    if (!keyword) return items;

    return items.filter(
      (item) =>
        item.name?.toLowerCase().includes(keyword) ||
        item.slug?.toLowerCase().includes(keyword) ||
        item.description?.toLowerCase().includes(keyword)
    );
  }, [paginationData, searchText]);

  const columns: TableColumnsType<CategoryModel> = [
    {
      title: "ID",
      dataIndex: "id",
      sorter: (a, b) => a.id - b.id,
      width: 70,
    },
    {
      title: "Image",
      dataIndex: "cateImage",
      width: 84,
      render: (cateImage: string | null | undefined, record: CategoryModel) => {
        const src = resolveProductImageUrl(cateImage);
        return (
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            {src ? (
              <Image
                src={src}
                alt={record.name}
                width={44}
                height={44}
                className="object-cover"
              />
            ) : (
              <ImageIcon size={17} className="text-slate-300" />
            )}
          </div>
        );
      },
    },
    {
      title: "Name",
      dataIndex: "name",
      render: (name: string) => (
        <span className="font-medium text-slate-900">{name}</span>
      ),
    },
    {
      title: "Slug",
      dataIndex: "slug",
      render: (slug: string) => (
        <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
          {slug}
        </code>
      ),
    },
    {
      title: "Description",
      dataIndex: "description",
      ellipsis: true,
      render: (desc: string) => desc || <span className="text-slate-400">-</span>,
    },
    {
      title: "Status",
      dataIndex: "isActive",
      render: (isActive: boolean) => (
        <Tag color={isActive ? "green" : "red"}>
          {isActive ? "Active" : "Inactive"}
        </Tag>
      ),
    },
    {
      title: "Action",
      key: "action",
      align: "center",
      width: 110,
      render: (_, record: CategoryModel) => (
        <Space size="small">
          <Button
            type="text"
            title="Edit"
            icon={<Pencil size={17} className="text-blue-600" />}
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
              type="text"
              danger
              title="Delete"
              icon={<Trash2 size={17} />}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const onChange: TableProps<CategoryModel>["onChange"] = (
    pagination,
    _filters,
    _sorter,
    extra
  ) => {
    if (extra.action === "paginate" && pagination.current && pagination.pageSize) {
      void fetchData(pagination.current, pagination.pageSize);
    }
  };

  return (
    <>
      <Modal
        title={selectRecord ? "Edit Category" : "Add New Category"}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        destroyOnHidden
      >
        <CategoryForm
          open={isModalOpen}
          modal={selectRecord}
          onClose={handleCloseModal}
          onSuccess={() =>
            fetchData(
              paginationData?.pageNumber ?? 1,
              paginationData?.pageSize ?? 10
            )
          }
        />
      </Modal>

      <AdminTableShell
        title="Category List"
        subtitle="Organize your storefront product categories"
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search category name or slug..."
        onAdd={handleAdd}
        addLabel="Add Category"
        onRefresh={() =>
          void fetchData(
            paginationData?.pageNumber ?? 1,
            paginationData?.pageSize ?? 10
          )
        }
        refreshing={loading}
        refreshTooltip="Refresh Categories"
        pagination={{
          current: paginationData?.pageNumber ?? 1,
          pageSize: paginationData?.pageSize ?? 10,
          total: paginationData?.totalRecords ?? 0,
          onChange: (page, pageSize) => void fetchData(page, pageSize),
        }}
      >
        <Table<CategoryModel>
          rowKey="id"
          columns={columns}
          dataSource={filteredData}
          loading={loading}
          scroll={{ x: "max-content" }}
          onChange={onChange}
          pagination={false}
        />
      </AdminTableShell>
    </>
  );
};

export default CategoryList;
