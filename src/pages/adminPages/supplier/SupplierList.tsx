import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Modal, Popconfirm, Space, Table, Tag, message } from "antd";
import type { TableColumnsType, TableProps } from "antd";
import { Eye, Pencil, Trash2 } from "lucide-react";
import type { PagedResponse } from "../../../api/pageResponse";
import AdminTableShell from "../../../components/admin/AdminTableShell";
import type { SupplierModel } from "../../../model/SupplierModel";
import { SupplierService } from "../../../services/SupplierService";
import { extractApiErrorMessage } from "../../../utils/apiError";
import SupplierForm from "./SupplierForm";
import SupplierListDetail from "./SupplierListDetail";

const SupplierList = () => {
  const [paginationData, setPaginationData] =
    useState<PagedResponse<SupplierModel>>();
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectRecord, setSelectRecord] = useState<SupplierModel | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailSupplierId, setDetailSupplierId] = useState<number | null>(null);
  const [searchText, setSearchText] = useState("");

  const fetchData = useCallback(async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await SupplierService.getSuppliers(page, pageSize);
      if (res.data?.success !== false) {
        setPaginationData(res.data.data);
      } else {
        message.error(res.data?.message || "Failed to load suppliers");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to load suppliers"));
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

  const handleViewDetail = (id: number) => {
    setDetailSupplierId(id);
    setIsDetailModalOpen(true);
  };

  const handleEdit = (record: SupplierModel) => {
    setSelectRecord(record);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectRecord(null);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setDetailSupplierId(null);
  };

  const handleDelete = async (id: number) => {
    try {
      setLoading(true);
      const res = await SupplierService.deleteSupplier(id);

      if (res.data?.success !== false) {
        message.success(res.data?.message || "Supplier deleted successfully");
        const currentPage = paginationData?.pageNumber ?? 1;
        const currentPageSize = paginationData?.pageSize ?? 10;
        const isLastItemOnPage = (paginationData?.data?.length ?? 0) === 1;
        const nextPage =
          isLastItemOnPage && currentPage > 1 ? currentPage - 1 : currentPage;
        await fetchData(nextPage, currentPageSize);
      } else {
        message.error(res.data?.message || "Failed to delete supplier");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to delete supplier"));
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
        item.supplierName?.toLowerCase().includes(keyword) ||
        item.companyName?.toLowerCase().includes(keyword) ||
        item.contactPerson?.toLowerCase().includes(keyword) ||
        item.phone?.toLowerCase().includes(keyword) ||
        item.email?.toLowerCase().includes(keyword) ||
        item.address?.toLowerCase().includes(keyword)
    );
  }, [paginationData, searchText]);

  const columns: TableColumnsType<SupplierModel> = [
    {
      title: "ID",
      dataIndex: "id",
      sorter: (a, b) => a.id - b.id,
      width: 64,
    },
    {
      title: "Supplier",
      dataIndex: "supplierName",
      ellipsis: true,
      width: 250 ,
      render: (name: string, record) => (
        <div className="min-w-0">
          <p className="m-0 truncate font-medium text-slate-900">{name}</p>
          <p className="m-0 truncate text-xs text-slate-400">
            {record.companyName}
          </p>
        </div>
      ),
    },
    {
      title: "Phone",
      dataIndex: "phone",
      width: 250 ,
      ellipsis: true,
    },
    {
      title: "Email",
      dataIndex: "email",
      width: 250 ,
      ellipsis: true,
    },
    {
      title: "Status",
      dataIndex: "isActive",
      width: 100,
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
      render: (_, record: SupplierModel) => (
        <Space size="small">
          <Button
            type="text"
            title="View Detail"
            icon={<Eye size={17} className="text-slate-600" />}
            onClick={() => handleViewDetail(record.id)}
          />
          <Button
            type="text"
            title="Edit"
            icon={<Pencil size={17} className="text-blue-600" />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Delete supplier"
            description="Are you sure you want to delete this supplier?"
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

  const onChange: TableProps<SupplierModel>["onChange"] = (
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
        title="Supplier Detail"
        open={isDetailModalOpen}
        onCancel={handleCloseDetailModal}
        footer={<Button onClick={handleCloseDetailModal}>Close</Button>}
        width={640}
        style={{ top: 20 }}
        destroyOnHidden
      >
        <SupplierListDetail
          open={isDetailModalOpen}
          supplierId={detailSupplierId}
        />
      </Modal>

      <Modal
        title={selectRecord ? "Edit Supplier" : "Add New Supplier"}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        width={640}
        style={{ top: 20 }}
        destroyOnHidden
      >
        <SupplierForm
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
        title="Supplier List"
        subtitle="Manage suppliers, company contacts, and active status"
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search supplier, company, phone, email..."
        onAdd={handleAdd}
        addLabel="Add Supplier"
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
        <Table<SupplierModel>
          rowKey="id"
          columns={columns}
          dataSource={filteredData}
          loading={loading}
          onChange={onChange}
          pagination={false}
        />
      </AdminTableShell>
    </>
  );
};

export default SupplierList;
