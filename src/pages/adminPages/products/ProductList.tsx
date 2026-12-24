import React, { useEffect, useMemo, useState } from "react";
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
import type { TableColumnsType } from "antd";
import { Eye, Pencil, Search, Trash2 } from "lucide-react";
import type { ProductModel } from "../../../model/ProductModel";
import type { PagedResponse } from "../../../api/pageResponse";
import { ProductService } from "../../../services/ProductService";
import { extractApiErrorMessage } from "../../../services/ProductImageService";
import ProductForm from "./ProductForm";
import ProductListDetail from "./ProductListDetail";

const ProductList: React.FC = () => {
  const [paginationData, setPaginationData] = useState<PagedResponse<ProductModel>>();
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");

  // Create / Update Modal state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);

  // View Detail Modal state
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailProductId, setDetailProductId] = useState<number | null>(null);

  const fetchData = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await ProductService.getProducts(page, pageSize);
      if (res.success) {
        setPaginationData(res.data);
      } else {
        message.error(res.message || "Failed to load products");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to load products"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData(1, 10);
  }, []);

  const handleAdd = () => {
    setEditingProductId(null);
    setIsFormModalOpen(true);
  };

  const handleViewDetail = (id: number) => {
    setDetailProductId(id);
    setIsDetailModalOpen(true);
  };

  const handleEdit = (id: number) => {
    setEditingProductId(id);
    setIsFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
    setEditingProductId(null);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setDetailProductId(null);
  };

  const handleDelete = async (id: number) => {
    try {
      setLoading(true);
      const res = await ProductService.deleteProduct(id);

      if (res.success) {
        message.success(res.message || "Product deleted successfully");

        const currentPage = paginationData?.pageNumber ?? 1;
        const currentPageSize = paginationData?.pageSize ?? 10;
        const isLastItemOnPage = (paginationData?.data?.length ?? 0) === 1;
        const nextPage = isLastItemOnPage && currentPage > 1 ? currentPage - 1 : currentPage;

        await fetchData(nextPage, currentPageSize);
      } else {
        message.error(res.message || "Failed to delete product");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to delete product"));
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
        item.sku?.toLowerCase().includes(keyword) ||
        item.categoryResponse?.name?.toLowerCase().includes(keyword)
    );
  }, [paginationData, searchText]);

  const columns: TableColumnsType<ProductModel> = [
    {
      title: "ID",
      dataIndex: "id",
      sorter: (a, b) => a.id - b.id,
      width: 70,
    },
    {
      title: "Name",
      dataIndex: "name",
    },
    {
      title: "Category",
      key: "category",
      render: (_, record) => record.categoryResponse?.name ?? record.categoryId ?? "-",
    },
    {
      title: "SKU",
      dataIndex: "sku",
    },
    {
      title: "Price",
      dataIndex: "price",
      sorter: (a, b) => a.price - b.price,
      render: (price: number) => `$${Number(price).toFixed(2)}`,
    },
    {
      title: "Stock",
      dataIndex: "stock",
      sorter: (a, b) => a.stock - b.stock,
    },
    {
      title: "Specs",
      key: "specifications",
      render: (_, record) => (
        <Tag color="blue">{record.specifications?.length ?? 0} specs</Tag>
      ),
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
      render: (_, record: ProductModel) => (
        <Space size="small">
          <Button
            type="link"
            title="View Detail"
            icon={<Eye className="w-5 h-5" />}
            onClick={() => handleViewDetail(record.id)}
          />
          <Button
            type="link"
            title="Update"
            icon={<Pencil className="w-5 h-5" />}
            onClick={() => handleEdit(record.id)}
          />
          <Popconfirm
            title="Delete product"
            description="This will delete this product and all of its specifications. Continue?"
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

  return (
    <div className="relative">
      {/* View Detail Modal */}
      <Modal
        title="Product Detail"
        open={isDetailModalOpen}
        onCancel={handleCloseDetailModal}
        footer={<Button onClick={handleCloseDetailModal}>Close</Button>}
        width={700}
        style={{top:10}}
        destroyOnHidden
      >
        <ProductListDetail open={isDetailModalOpen} productId={detailProductId} />
      </Modal>

      {/* Create / Update Modal */}
      <Modal
        title={editingProductId ? "Update Product" : "Add New Product"}
        open={isFormModalOpen}
        onCancel={handleCloseFormModal}
        footer={null}
        width={750}
        style={{ top: 10 }}
        destroyOnHidden
      >
        <ProductForm
          open={isFormModalOpen}
          productId={editingProductId}
          onClose={handleCloseFormModal}
          onSuccess={() =>
            fetchData(paginationData?.pageNumber ?? 1, paginationData?.pageSize ?? 10)
          }
        />
      </Modal>

      {/* Header */}
      <div className="sticky top-0 z-30 flex h-15 items-center justify-between bg-white px-2 py-5 mb-0">
        <p className="text-base font-medium m-0">Product List</p>
        <div className="flex items-center gap-3">
          <Input
            allowClear
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search name, SKU, category..."
            prefix={<Search size={16} className="text-slate-400" />}
            className="w-64"
          />
          <Button onClick={handleAdd} type="primary">
            Add New
          </Button>
        </div>
      </div>

      <Table<ProductModel>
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

export default ProductList;
