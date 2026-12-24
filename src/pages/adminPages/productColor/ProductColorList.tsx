import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Input,
  Modal,
  Pagination,
  Popconfirm,
  Space,
  Table,
  Tag,
  message,
} from "antd";
import type { TableColumnsType, TableProps } from "antd";
import { Pencil, Search, Trash2 } from "lucide-react";
import type { PagedResponse } from "../../../api/pageResponse";
import type { ProductColorModel } from "../../../model/ProductColorModel";
import { ProductColorService } from "../../../services/ProductColorService";
import { extractApiErrorMessage } from "../../../services/ProductImageService";
import ProductColorForm from "./ProductColorForm";

const ProductColorList = () => {
  const [paginationData, setPaginationData] =
    useState<PagedResponse<ProductColorModel>>();
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectRecord, setSelectRecord] = useState<ProductColorModel | null>(null);
  const [searchText, setSearchText] = useState("");

  const fetchData = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await ProductColorService.getProductColors(page, pageSize);
      if (res.data?.success !== false) {
        setPaginationData(res.data.data);
      } else {
        message.error(res.data?.message || "Failed to load product colors");
      }
    } catch (err) {
      console.error("Fetch product colors error:", err);
      message.error(extractApiErrorMessage(err, "Failed to load product colors"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData(1, 10);
  }, []);

  const handleAdd = () => {
    setSelectRecord(null);
    setIsModalOpen(true);
  };

  const handleEdit = (record: ProductColorModel) => {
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
      const res = await ProductColorService.deleteProductColor(id);

      if (res.data?.success !== false) {
        message.success(res.data?.message || "Product color deleted successfully");

        const currentPage = paginationData?.pageNumber ?? 1;
        const currentPageSize = paginationData?.pageSize ?? 10;
        const isLastItemOnPage = (paginationData?.data?.length ?? 0) === 1;
        const nextPage =
          isLastItemOnPage && currentPage > 1 ? currentPage - 1 : currentPage;

        await fetchData(nextPage, currentPageSize);
      } else {
        message.error(res.data?.message || "Failed to delete product color");
      }
    } catch (err) {
      console.error("Delete product color error:", err);
      message.error(extractApiErrorMessage(err, "Failed to delete product color"));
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
        item.productName?.toLowerCase().includes(keyword) ||
        item.color?.name?.toLowerCase().includes(keyword) ||
        item.color?.hexCode?.toLowerCase().includes(keyword) ||
        String(item.productId).includes(keyword) ||
        String(item.colorId).includes(keyword)
    );
  }, [paginationData, searchText]);

  const columns: TableColumnsType<ProductColorModel> = [
    {
      title: "ID",
      dataIndex: "id",
      sorter: (a, b) => a.id - b.id,
      width: 70,
    },
    {
      title: "Product",
      key: "product",
      render: (_, record) => (
        <span>
          {record.productName ?? `Product #${record.productId}`}
        </span>
      ),
    },
    {
      title: "Color",
      key: "color",
      render: (_, record) => (
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-4 w-4 rounded-full border border-slate-300"
            style={{ backgroundColor: record.color?.hexCode || "#E2E8F0" }}
          />
          <span>{record.color?.name ?? `Color #${record.colorId}`}</span>
          {record.color?.hexCode && (
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-600">
              {record.color.hexCode}
            </code>
          )}
        </div>
      ),
    },
    {
      title: "Qty",
      dataIndex: "qty",
      sorter: (a, b) => (a.qty ?? 0) - (b.qty ?? 0),
      render: (qty: number | null) => (
        <Tag color={(qty ?? 0) > 0 ? "blue" : "default"}>{qty ?? 0}</Tag>
      ),
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      render: (val: string) => (val ? new Date(val).toLocaleString() : "-"),
    },
    {
      title: "Updated At",
      dataIndex: "updatedAt",
      render: (val: string) => (val ? new Date(val).toLocaleString() : "-"),
    },
    {
      title: "Action",
      key: "action",
      align: "center",
      render: (_, record: ProductColorModel) => (
        <Space size="small">
          <Button
            type="link"
            title="Edit"
            icon={<Pencil className="w-5 h-5" />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Delete product color"
            description="Are you sure you want to delete this product color?"
            okText="Yes"
            cancelText="No"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button
              type="link"
              danger
              title="Delete"
              icon={<Trash2 className="w-5 h-5" />}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const onChange: TableProps<ProductColorModel>["onChange"] = (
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
    <div className="relative">
      <Modal
        title={selectRecord ? "Edit Product Color" : "Add New Product Color"}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        style={{ top: 20 }}
        destroyOnHidden
      >
        <ProductColorForm
          open={isModalOpen}
          modal={selectRecord}
          onClose={handleCloseModal}
          onSuccess={async () => {
            const pageSize = paginationData?.pageSize ?? 10;
            if (!selectRecord) {
              setSearchText("");
              await fetchData(1, pageSize);
            } else {
              await fetchData(paginationData?.pageNumber ?? 1, pageSize);
            }
          }}
        />
      </Modal>

      <div className="sticky top-0 z-30 flex h-15 items-center justify-between bg-white px-2 py-5 mb-0">
        <p className="text-base font-medium m-0">Product Color List</p>
        <div className="flex items-center gap-3">
          <Input
            allowClear
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search product or color..."
            prefix={<Search size={16} className="text-slate-400" />}
            className="w-64"
          />
          <Button onClick={handleAdd} type="primary">
            Add New
          </Button>
        </div>
      </div>

      <Table<ProductColorModel>
        rowKey="id"
        columns={columns}
        dataSource={filteredData}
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

export default ProductColorList;
