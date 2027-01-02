import { useCallback, useEffect, useState } from "react";
import { Button, DatePicker, Select, Table, Tag, message } from "antd";
import type { TableColumnsType, TableProps } from "antd";
import { Filter, RotateCcw } from "lucide-react";
import type { PagedResponse } from "../../../api/pageResponse";
import AdminTableShell from "../../../components/admin/AdminTableShell";
import { useRealtimeUpdates } from "../../../hooks/useRealtimeUpdates";
import type { ProductModel } from "../../../model/ProductModel";
import type { StockMovementModel } from "../../../model/StockMovementModel";
import { ProductService } from "../../../services/ProductService";
import { StockMovementService } from "../../../services/StockMovementService";
import { extractApiErrorMessage } from "../../../utils/apiError";

type DateRangeValue = [
  { format: (fmt: string) => string } | null,
  { format: (fmt: string) => string } | null,
] | null;

const StockMovementList = () => {
  const [paginationData, setPaginationData] =
    useState<PagedResponse<StockMovementModel>>();
  const [products, setProducts] = useState<ProductModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [movementTypeFilter, setMovementTypeFilter] = useState<
    string | undefined
  >(undefined);
  const [productFilter, setProductFilter] = useState<number | undefined>();
  const [dateRange, setDateRange] = useState<DateRangeValue>(null);

  const fromDate = dateRange?.[0]?.format("YYYY-MM-DD");
  const toDate = dateRange?.[1]?.format("YYYY-MM-DD");
  const hasActiveFilters = Boolean(
    productFilter ||
      dateRange ||
      searchText.trim() ||
      movementTypeFilter
  );

  const handleResetFilters = () => {
    setSearchText("");
    setProductFilter(undefined);
    setDateRange(null);
    setMovementTypeFilter(undefined);
  };

  useEffect(() => {
    let cancelled = false;
    const loadProducts = async () => {
      try {
        const res = await ProductService.getAllProducts();
        if (!cancelled && res.success) {
          setProducts(res.data ?? []);
        }
      } catch {
        // Non-critical dropdown failure handled silently; table still loads.
      }
    };
    void loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchData = useCallback(
    async (page = 1, pageSize = 10) => {
      setLoading(true);
      try {
        const res = await StockMovementService.getMovements(page, pageSize, {
          movementType: movementTypeFilter,
          productId: productFilter,
          search: searchText,
          fromDate,
          toDate,
        });
        if (res.data?.success !== false) {
          setPaginationData(res.data.data);
        } else {
          message.error(res.data?.message || "Failed to load stock movements");
        }
      } catch (err) {
        message.error(
          extractApiErrorMessage(err, "Failed to load stock movements")
        );
      } finally {
        setLoading(false);
      }
    },
    [movementTypeFilter, productFilter, searchText, fromDate, toDate]
  );

  useEffect(() => {
    void fetchData(1, 10);
  }, [fetchData]);

  useRealtimeUpdates((evt) => {
    if (evt.type === "catalog_updated" || evt.type === "order_updated") {
      void fetchData(
        paginationData?.pageNumber ?? 1,
        paginationData?.pageSize ?? 10
      );
    }
  });

  const columns: TableColumnsType<StockMovementModel> = [
    {
      title: "Product",
      dataIndex: "productName",
      width:200,
      ellipsis: true,
      render: (name: string | null, record) => (
        <div className="min-w-0">
          <p className="m-0 truncate font-medium text-slate-900">
            {name || `Product #${record.productId}`}
          </p>
          <p className="m-0 truncate text-xs text-slate-400">
            SKU: {record.productSku || "-"}
          </p>
        </div>
      ),
    },
    {
      title: "Movement Type",
      dataIndex: "movementType",
      width: 130,
      render: (type: string | null) => (
        <Tag
          color={
            type === "Purchase"
              ? "blue"
              : type === "Sale"
                ? "volcano"
                : "default"
          }
        >
          {type || "-"}
        </Tag>
      ),
    },
    {
      title: "Qty In",
      dataIndex: "quantityIn",
      width: 100,
      align: "center",
      render: (qty: number) => (
        <span
          className={
            qty > 0 ? "font-semibold text-emerald-600" : "text-slate-400"
          }
        >
          {qty > 0 ? `+${qty}` : "0"}
        </span>
      ),
    },
    {
      title: "Qty Out",
      dataIndex: "quantityOut",
      width: 105,
      align: "center",
      render: (qty: number) => (
        <span
          className={
            qty > 0 ? "font-semibold text-rose-600" : "text-slate-400"
          }
        >
          {qty}
        </span>
      ),
    },
    {
      title: "Balance Before",
      dataIndex: "balanceBefore",
      width: 125,
      align: "center",
    },
    {
      title: "Balance After",
      dataIndex: "balanceAfter",
      width: 110,
      align: "center",
      render: (val: number) => (
        <span className="font-semibold text-slate-900">{val}</span>
      ),
    },
    {
      title: "Reference ID",
      dataIndex: "referenceId",
      width: 125,
      align: "center",
      render: (refId: number | null, record) =>
        refId ? (
          <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
            {record.referenceType
              ? `${record.referenceType} #${refId}`
              : `#${refId}`}
          </code>
        ) : (
          "-"
        ),
    },
    {
      title: "Date",
      dataIndex: "createAt",
      width: 165,
      render: (val: string) => (val ? new Date(val).toLocaleString() : "-"),
    },
  ];

  const onChange: TableProps<StockMovementModel>["onChange"] = (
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
    <AdminTableShell
      title="Stock Movement History"
      subtitle="Audit trail of inventory balance changes from purchases and sales"
      searchValue={searchText}
      onSearchChange={setSearchText}
      searchPlaceholder="Search product, SKU, reference ID..."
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
              placeholder="All Types"
              value={movementTypeFilter}
              onChange={(val) => setMovementTypeFilter(val)}
              className="w-34"
              options={[
                { label: "Purchase", value: "Purchase" },
                { label: "Sale", value: "Sale" },
              ]}
            />

            <Select
              showSearch
              allowClear
              placeholder="All Products"
              optionFilterProp="label"
              value={productFilter}
              onChange={(val) => setProductFilter(val)}
              className="w-52"
              options={products.map((p) => ({
                value: p.id,
                label: p.name,
              }))}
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
      <Table<StockMovementModel>
        rowKey="id"
        columns={columns}
        dataSource={paginationData?.data ?? []}
        loading={loading}
        onChange={onChange}
        pagination={false}
        tableLayout="fixed"
      />
    </AdminTableShell>
  );
};

export default StockMovementList;
