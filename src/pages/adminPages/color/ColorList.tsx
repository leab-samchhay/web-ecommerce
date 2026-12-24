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
import type { ColorModel } from "../../../model/ColorModel";
import { ColorService } from "../../../services/ColorService";
import { extractApiErrorMessage } from "../../../services/ProductImageService";
import ColorForm from "./ColorForm";

const ColorList = () => {
  const [paginationData, setPaginationData] = useState<PagedResponse<ColorModel>>();
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectRecord, setSelectRecord] = useState<ColorModel | null>(null);
  const [searchText, setSearchText] = useState("");

  const fetchData = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await ColorService.getColors(page, pageSize);
      if (res.data?.success !== false) {
        setPaginationData(res.data.data);
      } else {
        message.error(res.data?.message || "Failed to load colors");
      }
    } catch (err) {
      console.error("Fetch colors error:", err);
      message.error(extractApiErrorMessage(err, "Failed to load colors"));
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

  const handleEdit = (record: ColorModel) => {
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
      const res = await ColorService.deleteColor(id);

      if (res.data?.success !== false) {
        message.success(res.data?.message || "Color deleted successfully");

        const currentPage = paginationData?.pageNumber ?? 1;
        const currentPageSize = paginationData?.pageSize ?? 10;
        const isLastItemOnPage = (paginationData?.data?.length ?? 0) === 1;
        const nextPage =
          isLastItemOnPage && currentPage > 1 ? currentPage - 1 : currentPage;

        await fetchData(nextPage, currentPageSize);
      } else {
        message.error(res.data?.message || "Failed to delete color");
      }
    } catch (err) {
      console.error("Delete color error:", err);
      message.error(extractApiErrorMessage(err, "Failed to delete color"));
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
        item.hexCode?.toLowerCase().includes(keyword)
    );
  }, [paginationData, searchText]);

  const columns: TableColumnsType<ColorModel> = [
    {
      title: "ID",
      dataIndex: "id",
      sorter: (a, b) => a.id - b.id,
      width: 70,
    },
    {
      title: "Name",
      dataIndex: "name",
      render: (name: string, record) => (
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-4 w-4 rounded-full border border-slate-300"
            style={{ backgroundColor: record.hexCode || "#E2E8F0" }}
          />
          <span>{name}</span>
        </div>
      ),
    },
    {
      title: "Hex Code",
      dataIndex: "hexCode",
      render: (hexCode: string | null) =>
        hexCode ? (
          <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
            {hexCode}
          </code>
        ) : (
          <span className="text-slate-400">-</span>
        ),
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (status: number) => (
        <Tag color={status === 1 ? "green" : "red"}>
          {status === 1 ? "Active (1)" : `Inactive (${status})`}
        </Tag>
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
      render: (_, record: ColorModel) => (
        <Space size="small">
          <Button
            type="link"
            title="Edit"
            icon={<Pencil className="w-5 h-5" />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Delete color"
            description="Are you sure you want to delete this color?"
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

  const onChange: TableProps<ColorModel>["onChange"] = (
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
        title={selectRecord ? "Edit Color" : "Add New Color"}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        style={{ top: 20 }}
        destroyOnHidden
      >
        <ColorForm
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
        <p className="text-base font-medium m-0">Color List</p>
        <div className="flex items-center gap-3">
          <Input
            allowClear
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search color name or hex..."
            prefix={<Search size={16} className="text-slate-400" />}
            className="w-64"
          />
          <Button onClick={handleAdd} type="primary">
            Add New
          </Button>
        </div>
      </div>

      <Table<ColorModel>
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

export default ColorList;
