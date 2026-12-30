import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Image, Modal, Popconfirm, Space, Table, Tag, message } from "antd";
import type { TableColumnsType, TableProps } from "antd";
import { Package, Pencil, Trash2 } from "lucide-react";
import type { PagedResponse } from "../../../api/pageResponse";
import AdminTableShell from "../../../components/admin/AdminTableShell";
import type { WishlistsModel } from "../../../model/WishlistsModel";
import { WishlistsService } from "../../../services/WishlistsService";
import {
  extractApiErrorMessage,
  resolveProductImageUrl,
} from "../../../utils/apiError";
import WishlistsForm from "./WishlistsForm";

const WishlistsList = () => {
  const [paginationData, setPaginationData] =
    useState<PagedResponse<WishlistsModel>>();
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectRecord, setSelectRecord] = useState<WishlistsModel | null>(null);
  const [searchText, setSearchText] = useState("");

  const fetchData = useCallback(async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await WishlistsService.getWishlists(page, pageSize);
      setPaginationData(res.data.data);
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to load wishlists"));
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

  const handleEdit = (record: WishlistsModel) => {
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
      const res = await WishlistsService.deleteWishlists(id);

      if (res.data?.success !== false) {
        message.success(res.data?.message || "Wishlist item deleted successfully");
        const currentPage = paginationData?.pageNumber ?? 1;
        const currentPageSize = paginationData?.pageSize ?? 10;
        const isLastItemOnPage = (paginationData?.data?.length ?? 0) === 1;
        const nextPage =
          isLastItemOnPage && currentPage > 1 ? currentPage - 1 : currentPage;
        await fetchData(nextPage, currentPageSize);
      } else {
        message.error(res.data?.message || "Failed to delete wishlist item");
      }
    } catch (err) {
      message.error(
        extractApiErrorMessage(err, "Failed to delete wishlist item")
      );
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
        item.productResponse?.name?.toLowerCase().includes(keyword) ||
        item.userResponse?.username?.toLowerCase().includes(keyword) ||
        item.userResponse?.email?.toLowerCase().includes(keyword) ||
        item.userId?.toLowerCase().includes(keyword) ||
        String(item.productId).includes(keyword)
    );
  }, [paginationData, searchText]);

  const columns: TableColumnsType<WishlistsModel> = [
    {
      title: "ID",
      dataIndex: "id",
      sorter: (a, b) => a.id - b.id,
      width: 70,
    },
    {
      title: "Product",
      key: "product",
      render: (_, record) => {
        const img = resolveProductImageUrl(
          record.productImageUrl ||
            record.productResponse?.imageResponse?.imageUrl
        );
        return (
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              {img ? (
                <Image
                  src={img}
                  alt={record.productResponse?.name ?? `Product #${record.productId}`}
                  width={40}
                  height={40}
                  className="object-contain"
                />
              ) : (
                <Package size={16} className="text-slate-300" />
              )}
            </div>
            <div className="min-w-0">
              <p className="m-0 truncate font-medium text-slate-900">
                {record.productResponse?.name ?? `Product #${record.productId}`}
              </p>
              <p className="m-0 text-xs text-slate-400">
                Product ID: {record.productId}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      title: "Customer",
      dataIndex: "userId",
      render: (userId: string, record) => (
        <div>
          <p className="m-0 text-sm font-medium text-slate-800">
            {record.userResponse?.username || "User"}
          </p>
          <code className="text-xs text-slate-500">{userId}</code>
        </div>
      ),
    },
    {
      title: "Selling Price",
      key: "sellingPrice",
      render: (_, record) =>
        record.productResponse?.sellingPrice !== undefined ? (
          <Tag color="blue">
            ${Number(record.productResponse.sellingPrice).toFixed(2)}
          </Tag>
        ) : (
          "-"
        ),
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      render: (val?: string) =>
        val ? new Date(val).toLocaleString() : "-",
    },
    {
      title: "Action",
      key: "action",
      align: "center",
      width: 110,
      render: (_, record: WishlistsModel) => (
        <Space size="small">
          <Button
            type="text"
            title="Edit"
            icon={<Pencil size={17} className="text-blue-600" />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Delete wishlist item"
            description="Are you sure you want to remove this wishlist entry?"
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

  const onChange: TableProps<WishlistsModel>["onChange"] = (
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
        title={selectRecord ? "Edit Wishlist Entry" : "Add Wishlist Entry"}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        destroyOnHidden
      >
        <WishlistsForm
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
        title="Wishlist List"
        subtitle="Inspect and manage customer favorite items"
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search product, username, or user ID..."
        onAdd={handleAdd}
        addLabel="Add Wishlist"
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
        <Table<WishlistsModel>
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

export default WishlistsList;
