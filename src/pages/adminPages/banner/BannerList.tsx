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
import { Image as ImageIcon, Pencil, Trash2 } from "lucide-react";
import type { PagedResponse } from "../../../api/pageResponse";
import AdminTableShell from "../../../components/admin/AdminTableShell";
import type { BannerModel } from "../../../model/BannerModel";
import { BannerService } from "../../../services/BannerService";
import {
  extractApiErrorMessage,
  resolveProductImageUrl,
} from "../../../utils/apiError";
import BannerForm from "./BannerForm";

const BannerList = () => {
  const [paginationData, setPaginationData] =
    useState<PagedResponse<BannerModel>>();
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<BannerModel | null>(
    null
  );
  const [searchText, setSearchText] = useState("");

  const fetchData = useCallback(async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const res = await BannerService.getBanners(page, pageSize);
      setPaginationData(res.data.data);
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to load banners"));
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

  const handleEdit = (record: BannerModel) => {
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
      const res = await BannerService.deleteBanner(id);
      if (res.data?.success !== false) {
        message.success(res.data?.message || "Banner deleted successfully");
        const currentPage = paginationData?.pageNumber ?? 1;
        const currentPageSize = paginationData?.pageSize ?? 10;
        const isLastItemOnPage = (paginationData?.data?.length ?? 0) === 1;
        const nextPage =
          isLastItemOnPage && currentPage > 1 ? currentPage - 1 : currentPage;
        await fetchData(nextPage, currentPageSize);
      } else {
        message.error(res.data?.message || "Failed to delete banner");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to delete banner"));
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
        item.title?.toLowerCase().includes(keyword) ||
        item.badge?.toLowerCase().includes(keyword) ||
        item.description?.toLowerCase().includes(keyword)
    );
  }, [paginationData, searchText]);

  const columns: TableColumnsType<BannerModel> = [
    {
      title: "Order",
      dataIndex: "displayOrder",
      sorter: (a, b) => a.displayOrder - b.displayOrder,
      width: 80,
      render: (order: number) => (
        <Tag color="blue" className="font-semibold">
          #{order}
        </Tag>
      ),
    },
    {
      title: "Slide",
      key: "slide",
      render: (_, record) => {
        const src = resolveProductImageUrl(record.imageUrl);
        return (
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              {src ? (
                <Image
                  src={src}
                  alt={record.imageAlt || record.title}
                  width={64}
                  height={48}
                  className="object-contain"
                />
              ) : (
                <ImageIcon size={18} className="text-slate-300" />
              )}
            </div>
            <div className="min-w-0">
              {record.badge && (
                <span className="inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                  {record.badge}
                </span>
              )}
              <p className="m-0 truncate font-semibold text-slate-900">
                {record.title}
              </p>
              <p className="m-0 max-w-xs truncate text-xs text-slate-500">
                {record.description || "-"}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      title: "Link & CTA",
      key: "link",
      render: (_, record) => (
        <div className="text-xs">
          <p className="m-0 font-medium text-slate-800">
            {record.buttonText || "Shop Now"}
          </p>
          <code className="text-slate-500">{record.linkUrl || "/productStore"}</code>
        </div>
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
      width: 110,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            title="Edit"
            icon={<Pencil size={17} className="text-blue-600" />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Delete banner"
            description="Are you sure you want to delete this slide?"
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
        title={selectedRecord ? "Edit Banner Slide" : "Add New Banner Slide"}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        width={680}
        style={{ top: 16 }}
        destroyOnHidden
      >
        <BannerForm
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
        title="Banner Slides"
        subtitle="Manage homepage hero carousel slides, text, and images"
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search banner title or badge..."
        onAdd={handleAdd}
        addLabel="Add Banner"
        onRefresh={() =>
          void fetchData(
            paginationData?.pageNumber ?? 1,
            paginationData?.pageSize ?? 10
          )
        }
        refreshing={loading}
        refreshTooltip="Refresh Banners"
        pagination={{
          current: paginationData?.pageNumber ?? 1,
          pageSize: paginationData?.pageSize ?? 10,
          total: paginationData?.totalRecords ?? 0,
          onChange: (page, pageSize) => void fetchData(page, pageSize),
        }}
      >
        <Table<BannerModel>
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

export default BannerList;
