import { useCallback, useEffect, useState } from "react";
import {
  Button,
  DatePicker,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  message,
} from "antd";
import type { TableColumnsType, TableProps } from "antd";
import { Eye, Filter, PackageCheck, RotateCcw, XCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { PagedResponse } from "../../../api/pageResponse";
import AdminTableShell from "../../../components/admin/AdminTableShell";
import PurchaseStatusTag from "../../../components/admin/PurchaseStatusTag";
import type {
  PurchaseModel,
  PurchaseStatus,
} from "../../../model/PurchaseModel";
import { PurchaseService } from "../../../services/PurchaseService";
import { extractApiErrorMessage } from "../../../utils/apiError";
import PurchaseReceiveModal from "./PurchaseReceiveModal";

type DateRangeValue = [
  { format: (fmt: string) => string } | null,
  { format: (fmt: string) => string } | null,
] | null;

const PurchaseList = () => {
  const navigate = useNavigate();
  const [paginationData, setPaginationData] =
    useState<PagedResponse<PurchaseModel>>();
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const [dateRange, setDateRange] = useState<DateRangeValue>(null);

  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [receivePurchaseId, setReceivePurchaseId] = useState<number | null>(
    null
  );

  const fromDate = dateRange?.[0]?.format("YYYY-MM-DD");
  const toDate = dateRange?.[1]?.format("YYYY-MM-DD");
  const hasActiveFilters = Boolean(statusFilter || dateRange || searchText.trim());

  const handleResetFilters = () => {
    setSearchText("");
    setStatusFilter(undefined);
    setDateRange(null);
  };

  const fetchData = useCallback(
    async (page = 1, pageSize = 10) => {
      setLoading(true);
      try {
        const res = await PurchaseService.getPurchases(page, pageSize, {
          status: statusFilter,
          search: searchText,
          fromDate,
          toDate,
        });
        if (res.data?.success !== false) {
          setPaginationData(res.data.data);
        } else {
          message.error(res.data?.message || "Failed to load purchases");
        }
      } catch (err) {
        message.error(extractApiErrorMessage(err, "Failed to load purchases"));
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, searchText, fromDate, toDate]
  );

  useEffect(() => {
    void fetchData(1, 10);
  }, [fetchData]);

  const handleOpenReceive = (purchaseId: number) => {
    setReceivePurchaseId(purchaseId);
    setIsReceiveModalOpen(true);
  };

  const handleCancelPurchase = async (purchaseId: number) => {
    try {
      setLoading(true);
      const res = await PurchaseService.cancelPurchase(purchaseId);
      if (res.data?.success !== false) {
        message.success(res.data?.message || "Purchase cancelled successfully");
        await fetchData(
          paginationData?.pageNumber ?? 1,
          paginationData?.pageSize ?? 10
        );
      } else {
        message.error(res.data?.message || "Failed to cancel purchase");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to cancel purchase"));
    } finally {
      setLoading(false);
    }
  };

  const columns: TableColumnsType<PurchaseModel> = [
    {
      title: "Purchase ID",
      dataIndex: "purchaseId",
      sorter: (a, b) => a.purchaseId - b.purchaseId,
      width: 105,
    },
    {
      title: "Invoice Number",
      dataIndex: "invoiceNumber",
      width: 150,
      ellipsis: true,
      render: (invoice: string) => (
        <span className="font-medium text-slate-900">{invoice}</span>
      ),
    },
    {
      title: "Supplier Name",
      dataIndex: "supplierName",
      width: 200 ,
      ellipsis: true,
      render: (name: string | null) => name || "-",
    },
    {
      title: " Date",
      dataIndex: "purchaseDate",
      width: 130,
      render: (val: string) =>
        val ? new Date(val).toLocaleDateString() : "-",
    },
    {
      title: "Total Amount",
      dataIndex: "totalAmount",
      width: 120,
      align: "right",
      render: (total: number) => (
        <span className="font-semibold text-blue-600">
          ${Number(total).toFixed(2)}
        </span>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      width: 105,
      render: (status: PurchaseStatus) => <PurchaseStatusTag status={status} />,
    },
    {
      title: "Actions",
      key: "action",
      align: "center",
      width: 135,
      render: (_, record) => {
        const canReceive =
          record.status === "Pending" || record.status === "Partial";
        const canCancel = record.status === "Pending";

        return (
          <Space size="small">
            <Button
              type="text"
              title="View Details"
              icon={<Eye size={17} className="text-slate-600" />}
              onClick={() => navigate(`/dashboard/purchase/${record.purchaseId}`)}
            />
            <Button
              type="text"
              title="Receive Purchase"
              disabled={!canReceive}
              icon={
                <PackageCheck
                  size={17}
                  className={canReceive ? "text-emerald-600" : "text-slate-300"}
                />
              }
              onClick={() => handleOpenReceive(record.purchaseId)}
            />
            {canCancel && (
              <Popconfirm
                title="Cancel purchase"
                description="Are you sure you want to cancel this pending purchase?"
                okText="Yes"
                cancelText="No"
                onConfirm={() => handleCancelPurchase(record.purchaseId)}
              >
                <Button
                  type="text"
                  danger
                  title="Cancel Purchase"
                  icon={<XCircle size={17} />}
                />
              </Popconfirm>
            )}
          </Space>
        );
      },
    },
  ];

  const onChange: TableProps<PurchaseModel>["onChange"] = (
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
        title="Receive Purchase"
        open={isReceiveModalOpen}
        onCancel={() => {
          setIsReceiveModalOpen(false);
          setReceivePurchaseId(null);
        }}
        footer={null}
        width={740}
        style={{ top: 20 }}
        destroyOnHidden
      >
        <PurchaseReceiveModal
          open={isReceiveModalOpen}
          purchaseId={receivePurchaseId}
          onClose={() => {
            setIsReceiveModalOpen(false);
            setReceivePurchaseId(null);
          }}
          onSuccess={() =>
            fetchData(
              paginationData?.pageNumber ?? 1,
              paginationData?.pageSize ?? 10
            )
          }
        />
      </Modal>

      <AdminTableShell
        title="Purchase List"
        subtitle="Manage supplier purchase orders, receiving, and payment totals"
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search invoice number or supplier..."
        onAdd={() => navigate("/dashboard/purchase/create")}
        addLabel="Create Purchase"
        onRefresh={() =>
          void fetchData(
            paginationData?.pageNumber ?? 1,
            paginationData?.pageSize ?? 10
          )
        }
        refreshing={loading}
        filterBar={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Filter size={13} />
                Filters
              </span>

              <Select
                allowClear
                placeholder="All Status"
                value={statusFilter}
                onChange={(val) => setStatusFilter(val)}
                className="w-36"
                options={[
                  { label: "Pending", value: "Pending" },
                  { label: "Partial", value: "Partial" },
                  { label: "Received", value: "Received" },
                  { label: "Cancelled", value: "Cancelled" },
                ]}
              />

              <DatePicker.RangePicker
                allowClear
                value={dateRange as never}
                placeholder={["From date", "To date"]}
                onChange={(vals) => setDateRange(vals as DateRangeValue)}
              />
            </div>

            {hasActiveFilters && (
              <Button
                size="small"
                type="text"
                icon={<RotateCcw size={14} />}
                onClick={handleResetFilters}
                className="text-slate-600 hover:text-blue-600"
              >
                Reset Filters
              </Button>
            )}
          </div>
        }
        pagination={{
          current: paginationData?.pageNumber ?? 1,
          pageSize: paginationData?.pageSize ?? 10,
          total: paginationData?.totalRecords ?? 0,
          onChange: (page, pageSize) => void fetchData(page, pageSize),
        }}
      >
        <Table<PurchaseModel>
          rowKey="purchaseId"
          columns={columns}
          dataSource={paginationData?.data ?? []}
          loading={loading}
          onChange={onChange}
          pagination={false}
        />
      </AdminTableShell>
    </>
  );
};

export default PurchaseList;
