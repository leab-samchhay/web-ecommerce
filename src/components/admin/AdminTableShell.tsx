import type { ReactNode } from "react";
import { Button, Input, Pagination, Tooltip } from "antd";
import { Plus, RefreshCw, Search } from "lucide-react";

interface AdminTableShellProps {
  title: string;
  subtitle?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  onAdd?: () => void;
  addLabel?: string;
  onRefresh?: () => void;
  refreshing?: boolean;
  refreshTooltip?: string;
  extraActions?: ReactNode;
  filterBar?: ReactNode;
  children: ReactNode;
  pagination?: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
}

const AdminTableShell = ({
  title,
  subtitle,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  onAdd,
  addLabel = "Add New",
  onRefresh,
  refreshing = false,
  refreshTooltip = "Refresh",
  extraActions,
  filterBar,
  children,
  pagination,
}: AdminTableShellProps) => {
  const startItem =
    pagination && pagination.total > 0
      ? (pagination.current - 1) * pagination.pageSize + 1
      : 0;
  const endItem = pagination
    ? Math.min(pagination.current * pagination.pageSize, pagination.total)
    : 0;

  return (
    <div className="flex flex-col">
      {/* Header Toolbar */}
      <div className="flex flex-col gap-4 border-b border-slate-200/80 bg-white px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Left Section: Title & Short Description */}
        <div className="flex min-w-0 flex-col justify-center">
          <h3 className="m-0 text-lg font-bold tracking-tight text-slate-900">
            {title}
          </h3>
          {subtitle && (
            <p className="m-0 mt-1 text-sm text-slate-500">{subtitle}</p>
          )}
        </div>

        {/* Right Section: Search + Refresh + Add */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-nowrap lg:justify-end">
          <Input
            allowClear
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            prefix={<Search size={17} className="mr-1 text-slate-400" />}
            className="!h-[44px] w-full !rounded-[11px] !border-slate-200 !bg-white !px-3.5 text-sm !transition-all !duration-200 hover:!border-slate-300 focus-within:!border-blue-600 focus-within:!shadow-[0_0_0_3px_rgba(37,99,235,0.12)] sm:flex-1 lg:w-[320px] lg:flex-none xl:w-[350px]"
          />

          <div className="flex items-center gap-3 shrink-0">
            {onRefresh && (
              <Tooltip title={refreshTooltip}>
                <Button
                  type="default"
                  onClick={onRefresh}
                  aria-label={refreshTooltip}
                  className="!flex !h-[44px] !w-[44px] shrink-0 !items-center !justify-center !rounded-[10px] !border-slate-200 !bg-white !p-0 !text-slate-600 !shadow-none !transition-all !duration-200 hover:!border-slate-300 hover:!bg-slate-50 hover:!text-slate-900"
                  icon={
                    <RefreshCw
                      size={17}
                      className={refreshing ? "animate-spin text-blue-600" : ""}
                    />
                  }
                />
              </Tooltip>
            )}

            {extraActions}

            {onAdd && (
              <Button
                onClick={onAdd}
                type="primary"
                icon={<Plus size={17} />}
                className="!inline-flex !h-[44px] flex-1 !items-center !justify-center gap-1.5 !rounded-[10px] !border-0 !bg-blue-600 !px-5 !text-sm !font-semibold !text-white !shadow-none !transition-all !duration-200 hover:!bg-blue-700 sm:flex-none"
              >
                {addLabel}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Optional Secondary Filter Bar */}
      {filterBar && (
        <div className="border-b border-slate-200/80 bg-slate-50/70 px-5 py-3">
          {filterBar}
        </div>
      )}

      {/* Table Content */}
      <div className="min-w-0 overflow-x-auto">{children}</div>

      {/* Pagination Footer */}
      {pagination && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-5 py-3 sm:flex-row">
          <span className="text-xs text-slate-500">
            {pagination.total > 0
              ? `Showing ${startItem}–${endItem} of ${pagination.total} records`
              : "No records to display"}
          </span>
          <Pagination
            current={pagination.current}
            pageSize={pagination.pageSize}
            total={pagination.total}
            showSizeChanger
            onChange={pagination.onChange}
          />
        </div>
      )}
    </div>
  );
};

export default AdminTableShell;
