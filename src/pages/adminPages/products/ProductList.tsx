import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Modal, Popconfirm, Space, Table, Tag, message } from "antd";
import type { TableColumnsType } from "antd";
import { Eye, Package, Pencil, Trash2 } from "lucide-react";
import type { PagedResponse } from "../../../api/pageResponse";
import AdminTableShell from "../../../components/admin/AdminTableShell";
import type { ProductModel } from "../../../model/ProductModel";
import { ProductService } from "../../../services/ProductService";
import {
  extractApiErrorMessage,
  resolveProductImageUrl,
} from "../../../utils/apiError";
import ProductForm from "./ProductForm";
import ProductListDetail from "./ProductListDetail";

const ProductList: React.FC = () => {
  const [paginationData, setPaginationData] =
    useState<PagedResponse<ProductModel>>();
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailProductId, setDetailProductId] = useState<number | null>(null);

  const fetchData = useCallback(async (page = 1, pageSize = 10) => {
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
  }, []);

  useEffect(() => {
    void fetchData(1, 10);
  }, [fetchData]);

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
        const nextPage =
          isLastItemOnPage && currentPage > 1 ? currentPage - 1 : currentPage;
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
        item.barcode?.toLowerCase().includes(keyword) ||
        item.categoryResponse?.name?.toLowerCase().includes(keyword)
    );
  }, [paginationData, searchText]);

  const columns: TableColumnsType<ProductModel> = [
    {
      title: "ID",
      dataIndex: "id",
      sorter: (a, b) => a.id - b.id,
      width: 68,
    },
    {
      title: "Product",
      dataIndex: "name",
      render: (name: string, record) => {
        const img = resolveProductImageUrl(record.imageResponse?.imageUrl);
        return (
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              {img ? (
                <img
                  src={img}
                  alt={name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <Package size={16} className="text-slate-300" />
              )}
            </div>
            <div className="min-w-0">
              <p className="m-0 truncate font-medium text-slate-900">{name}</p>
              <p className="m-0 text-xs text-slate-400">
                SKU: {record.sku || "-"}
                {record.barcode ? ` • Barcode: ${record.barcode}` : ""}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      title: "Barcode",
      dataIndex: "barcode",
      render: (barcode: string | null | undefined) => (
        <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
          {barcode || "-"}
        </code>
      ),
    },
    {
      title: "Category",
      key: "category",
      render: (_, record) => (
        <span className="text-slate-700">
          {record.categoryResponse?.name ?? record.categoryId ?? "-"}
        </span>
      ),
    },
    {
      title: "Cost Price",
      dataIndex: "costPrice",
      sorter: (a, b) => a.costPrice - b.costPrice,
      render: (costPrice: number) => (
        <span className="font-medium text-slate-700">
          ${Number(costPrice).toFixed(2)}
        </span>
      ),
    },
    {
      title: "Selling Price",
      dataIndex: "sellingPrice",
      sorter: (a, b) => a.sellingPrice - b.sellingPrice,
      render: (sellingPrice: number) => (
        <span className="font-semibold text-blue-600">
          ${Number(sellingPrice).toFixed(2)}
        </span>
      ),
    },
    {
      title: "Stock",
      dataIndex: "stock",
      sorter: (a, b) => a.stock - b.stock,
      render: (stock: number) => (
        <Tag color={stock > 5 ? "blue" : stock > 0 ? "orange" : "red"}>
          {stock} units
        </Tag>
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
      width: 130,
      render: (_, record: ProductModel) => (
        <Space size="small">
          <Button
            type="text"
            title="View Detail"
            icon={<Eye size={17} className="text-slate-600" />}
            onClick={() => handleViewDetail(record.id)}
          />
          <Button
            type="text"
            title="Update"
            icon={<Pencil size={17} className="text-blue-600" />}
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

  return (
    <>
      <Modal
        title="Product Detail"
        open={isDetailModalOpen}
        onCancel={handleCloseDetailModal}
        footer={<Button onClick={handleCloseDetailModal}>Close</Button>}
        width={720}
        style={{ top: 16 }}
        destroyOnHidden
      >
        <ProductListDetail
          open={isDetailModalOpen}
          productId={detailProductId}
        />
      </Modal>

      <Modal
        title={editingProductId ? "Update Product" : "Add New Product"}
        open={isFormModalOpen}
        onCancel={handleCloseFormModal}
        footer={null}
        width={760}
        style={{ top: 16 }}
        destroyOnHidden
      >
        <ProductForm
          open={isFormModalOpen}
          productId={editingProductId}
          onClose={handleCloseFormModal}
          onSuccess={() =>
            fetchData(
              paginationData?.pageNumber ?? 1,
              paginationData?.pageSize ?? 10
            )
          }
        />
      </Modal>

      <AdminTableShell
        title="Product List"
        subtitle="Manage catalog items, pricing, stock, and specifications"
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search name, SKU, category..."
        onAdd={handleAdd}
        addLabel="Add Product"
        onRefresh={() =>
          void fetchData(
            paginationData?.pageNumber ?? 1,
            paginationData?.pageSize ?? 10
          )
        }
        refreshing={loading}
        pagination={{
          current: paginationData?.pageNumber ?? 1,
          pageSize: paginationData?.pageSize ?? 10,
          total: paginationData?.totalRecords ?? 0,
          onChange: (page, pageSize) => void fetchData(page, pageSize),
        }}
      >
        <Table<ProductModel>
          rowKey="id"
          columns={columns}
          dataSource={filteredData}
          loading={loading}
          scroll={{ x: "max-content" }}
          pagination={false}
        />
      </AdminTableShell>
    </>
  );
};

export default ProductList;
