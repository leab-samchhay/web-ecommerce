import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Modal, Popconfirm, Space, Table, Tag, message } from "antd";
import type { TableColumnsType, TableProps } from "antd";
import { Pencil, Trash2 } from "lucide-react";
import type { PagedResponse } from "../../../api/pageResponse";
import AdminTableShell from "../../../components/admin/AdminTableShell";
import type { ColorModel } from "../../../model/ColorModel";
import { ColorService } from "../../../services/ColorService";
import { extractApiErrorMessage } from "../../../utils/apiError";
import ColorForm from "./ColorForm";

const ColorList = () => {
  const [paginationData, setPaginationData] =
    useState<PagedResponse<ColorModel>>();
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectRecord, setSelectRecord] = useState<ColorModel | null>(null);
  const [searchText, setSearchText] = useState("");

  const fetchData = useCallback(async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await ColorService.getColors(page, pageSize);
      if (res.data?.success !== false) {
        setPaginationData(res.data.data);
      } else {
        message.error(res.data?.message || "Failed to load colors");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to load colors"));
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
        <div className="flex items-center gap-2.5">
          <span
            className="inline-block h-5 w-5 rounded-full border border-slate-300 shadow-2xs"
            style={{ backgroundColor: record.hexCode || "#E2E8F0" }}
          />
          <span className="font-medium text-slate-900">{name}</span>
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
          {status === 1 ? "Active" : "Inactive"}
        </Tag>
      ),
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      render: (val: string) =>
        val ? new Date(val).toLocaleDateString() : "-",
    },
    {
      title: "Updated At",
      dataIndex: "updatedAt",
      render: (val: string) =>
        val ? new Date(val).toLocaleDateString() : "-",
    },
    {
      title: "Action",
      key: "action",
      align: "center",
      width: 110,
      render: (_, record: ColorModel) => (
        <Space size="small">
          <Button
            type="text"
            title="Edit"
            icon={<Pencil size={17} className="text-blue-600" />}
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
    <>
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

      <AdminTableShell
        title="Color List"
        subtitle="Manage reusable product colors and hex swatches"
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search color name or hex..."
        onAdd={handleAdd}
        addLabel="Add Color"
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
        <Table<ColorModel>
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

export default ColorList;
