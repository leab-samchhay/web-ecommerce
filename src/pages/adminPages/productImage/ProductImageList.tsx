import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Image,
  Modal,
  Popconfirm,
  Space,
  Table,
  Tag,
  message,
} from "antd";
import type { TableColumnsType } from "antd";
import { Pencil, Trash2 } from "lucide-react";
import type { PagedResponse } from "../../../api/pageResponse";
import AdminTableShell from "../../../components/admin/AdminTableShell";
import type { ProductImageModel } from "../../../model/ProductImageModel";
import { ProductImageService } from "../../../services/ProductImageService";
import {
  extractApiErrorMessage,
  resolveProductImageUrl,
} from "../../../utils/apiError";
import ProductImageForm from "./ProductImageForm";

const ProductImageList = () => {
  const [paginationData, setPaginationData] =
    useState<PagedResponse<ProductImageModel>>();
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] =
    useState<ProductImageModel | null>(null);
  const [searchText, setSearchText] = useState("");

  const fetchData = useCallback(async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const res = await ProductImageService.getProductImageBypage(
        page,
        pageSize
      );
      setPaginationData(res.data.data);
    } catch (err) {
      message.error(
        extractApiErrorMessage(err, "Failed to load product images")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData(1, 10);
  }, [fetchData]);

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
        message.success(
          res.data?.message || "Product image deleted successfully"
        );
        const currentPage = paginationData?.pageNumber ?? 1;
        const currentPageSize = paginationData?.pageSize ?? 10;
        const isLastItemOnPage = (paginationData?.data?.length ?? 0) === 1;
        const nextPage =
          isLastItemOnPage && currentPage > 1 ? currentPage - 1 : currentPage;
        await fetchData(nextPage, currentPageSize);
      } else {
        message.error(res.data?.message || "Failed to delete product image");
      }
    } catch (err) {
      message.error(
        extractApiErrorMessage(err, "Failed to delete product image")
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredData = useMemo(() => {
    const items = paginationData?.data ?? [];
    const keyword = searchText.trim().toLowerCase();
    if (!keyword) return items;

    return items.filter((item) => {
      const productName = item.productResponse?.name?.toLowerCase() ?? "";
      return (
        productName.includes(keyword) ||
        String(item.productId).includes(keyword) ||
        String(item.id).includes(keyword)
      );
    });
  }, [paginationData, searchText]);

  const columns: TableColumnsType<ProductImageModel> = [
    {
      title: "ID",
      dataIndex: "id",
      sorter: (a, b) => a.id - b.id,
      width: 70,
    },
    {
      title: "Product",
      key: "product",
      render: (_, record: ProductImageModel) => (
        <span className="font-medium text-slate-900">
          {record.productResponse?.name ?? `Product #${record.productId}`}
        </span>
      ),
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
            width={48}
            height={48}
            className="rounded-lg border border-slate-200 object-contain"
          />
        ) : (
          <span className="text-slate-400">-</span>
        );
      },
    },
    {
      title: "Role",
      dataIndex: "isPrimary",
      render: (isPrimary: boolean) => (
        <Tag color={isPrimary ? "green" : "default"}>
          {isPrimary ? "Primary" : "Gallery"}
        </Tag>
      ),
    },
    {
      title: "Action",
      key: "action",
      align: "center",
      width: 110,
      render: (_, record: ProductImageModel) => (
        <Space size="small">
          <Button
            type="text"
            title="Edit"
            icon={<Pencil size={17} className="text-blue-600" />}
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
        title={selectedRecord ? "Edit Product Image" : "Add New Product Image"}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        destroyOnHidden
      >
        <ProductImageForm
          open={isModalOpen}
          modal={selectedRecord}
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
        title="Product Image List"
        subtitle="Upload and assign primary or secondary product photos"
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search product name or ID..."
        onAdd={handleAdd}
        addLabel="Upload Image"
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
        <Table<ProductImageModel>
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

export default ProductImageList;
