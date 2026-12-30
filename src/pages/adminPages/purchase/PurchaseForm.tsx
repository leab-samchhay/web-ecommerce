import React, { useEffect, useMemo, useState } from "react";
import {
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Select,
  Table,
  Tag,
  message,
} from "antd";
import type { TableColumnsType } from "antd";
import {
  Building2,
  Calendar,
  FileText,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  Receipt,
  Save,
  Trash2,
  Truck,
  User,
} from "lucide-react";
import type { ProductModel } from "../../../model/ProductModel";
import type { PurchaseRequestModel } from "../../../model/PurchaseModel";
import type { SupplierModel } from "../../../model/SupplierModel";
import { ProductService } from "../../../services/ProductService";
import { PurchaseService } from "../../../services/PurchaseService";
import { SupplierService } from "../../../services/SupplierService";
import { extractApiErrorMessage } from "../../../utils/apiError";

interface PurchaseFormProps {
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

interface PurchaseDraftItem {
  productId: number;
  productName: string;
  sku: string;
  currentStock: number;
  quantity: number;
  unitCost: number;
}

interface PurchaseHeaderFields {
  supplierId?: number;
  invoiceNumber?: string;
  purchaseDate?: { toISOString: () => string };
  note?: string;
}

const PurchaseForm: React.FC<PurchaseFormProps> = ({ onClose, onSuccess }) => {
  const [form] = Form.useForm<PurchaseHeaderFields>();
  const [suppliers, setSuppliers] = useState<SupplierModel[]>([]);
  const [products, setProducts] = useState<ProductModel[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState<PurchaseDraftItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<
    number | undefined
  >();

  const selectedSupplierId = Form.useWatch("supplierId", form);

  useEffect(() => {
    let cancelled = false;
    const loadDropdowns = async () => {
      try {
        setLoadingOptions(true);
        const [supplierRes, productRes] = await Promise.all([
          SupplierService.getSuppliersAll(),
          ProductService.getAllProducts(),
        ]);

        if (cancelled) return;

        if (supplierRes.data?.success !== false) {
          setSuppliers(supplierRes.data.data ?? []);
        }
        if (productRes.success) {
          setProducts(productRes.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          message.error(
            extractApiErrorMessage(err, "Failed to load suppliers or products")
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingOptions(false);
        }
      }
    };

    void loadDropdowns();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedSupplier = useMemo(
    () => suppliers.find((s) => s.id === selectedSupplierId) ?? null,
    [suppliers, selectedSupplierId]
  );

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalAmount = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + Number((item.quantity * item.unitCost).toFixed(2)),
        0
      ),
    [items]
  );

  const handleAddProduct = (productId?: number) => {
    const targetId = productId ?? selectedProductId;
    if (!targetId) return;

    const product = products.find((p) => p.id === targetId);
    if (!product) return;

    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.productId === product.id);
      if (existingIndex >= 0) {
        message.info(`Merged quantity for "${product.name}"`);
        return prev.map((row, idx) =>
          idx === existingIndex ? { ...row, quantity: row.quantity + 1 } : row
        );
      }

      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          currentStock: product.stock,
          quantity: 1,
          unitCost: Number(Number(product.costPrice ?? 0).toFixed(2)),
        },
      ];
    });

    setSelectedProductId(undefined);
  };

  const handleItemChange = (
    productId: number,
    field: "quantity" | "unitCost",
    value: number | null
  ) => {
    setItems((prev) =>
      prev.map((row) => {
        if (row.productId !== productId) return row;
        if (field === "quantity") {
          const qty = value && value > 0 ? Math.floor(value) : 1;
          return { ...row, quantity: qty };
        }
        const cost = value !== null && value >= 0 ? Number(value) : 0;
        return { ...row, unitCost: cost };
      })
    );
  };

  const handleRemoveItem = (productId: number) => {
    setItems((prev) => prev.filter((row) => row.productId !== productId));
  };

  const handleFinish = async (values: PurchaseHeaderFields) => {
    if (!values.supplierId) {
      message.error("Please select a supplier.");
      return;
    }

    if (items.length === 0) {
      message.error("Please add at least one product to the purchase.");
      return;
    }

    for (const item of items) {
      if (item.quantity <= 0) {
        message.error(`Quantity for ${item.productName} must be greater than 0.`);
        return;
      }
      if (item.unitCost < 0) {
        message.error(`Unit cost for ${item.productName} cannot be negative.`);
        return;
      }
    }

    try {
      setSaving(true);
      const payload: PurchaseRequestModel = {
        supplierId: values.supplierId,
        invoiceNumber: values.invoiceNumber?.trim() || null,
        purchaseDate: values.purchaseDate
          ? values.purchaseDate.toISOString()
          : null,
        note: values.note?.trim() || null,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitCost: Number(item.unitCost.toFixed(2)),
        })),
      };

      const res = await PurchaseService.createPurchase(payload);
      if (res.data?.success !== false) {
        message.success(
          res.data?.message || "Purchase saved with status Pending"
        );
        await onSuccess();
      } else {
        message.error(res.data?.message || "Failed to save purchase");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to save purchase"));
    } finally {
      setSaving(false);
    }
  };

  const columns: TableColumnsType<PurchaseDraftItem> = [
    {
      title: "#",
      key: "index",
      width: 48,
      align: "center",
      render: (_, __, index) => (
        <span className="text-xs font-medium text-slate-400">{index + 1}</span>
      ),
    },
    {
      title: "Product",
      dataIndex: "productName",
      ellipsis: true,
      render: (name: string, record) => (
        <div className="min-w-0">
          <p className="m-0 truncate font-medium text-slate-900">{name}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>SKU: {record.sku || "-"}</span>
            <span>•</span>
            <span>Stock: {record.currentStock}</span>
          </div>
        </div>
      ),
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      width: 110,
      render: (qty: number, record) => (
        <InputNumber
          min={1}
          precision={0}
          value={qty}
          onChange={(val) => handleItemChange(record.productId, "quantity", val)}
          className="w-full"
        />
      ),
    },
    {
      title: "Unit Cost",
      dataIndex: "unitCost",
      width: 130,
      render: (cost: number, record) => (
        <InputNumber
          min={0}
          step={0.01}
          precision={2}
          prefix="$"
          value={cost}
          onChange={(val) => handleItemChange(record.productId, "unitCost", val)}
          className="w-full"
        />
      ),
    },
    {
      title: "SubTotal",
      key: "subTotal",
      width: 115,
      align: "right",
      render: (_, record) => (
        <span className="font-semibold text-slate-900">
          ${(record.quantity * record.unitCost).toFixed(2)}
        </span>
      ),
    },
    {
      title: "",
      key: "remove",
      width: 48,
      align: "center",
      render: (_, record) => (
        <Button
          type="text"
          danger
          title="Remove product"
          icon={<Trash2 size={16} />}
          onClick={() => handleRemoveItem(record.productId)}
        />
      ),
    },
  ];

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish}>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left Main Workspace: Supplier + Products */}
        <div className="space-y-5 xl:col-span-8">
          {/* Card 1: Supplier Selection */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-600 ring-1 ring-blue-600/15">
                  1
                </span>
                <div>
                  <h4 className="m-0 text-sm font-semibold text-slate-900">
                    Select Supplier
                  </h4>
                  <p className="m-0 text-xs text-slate-500">
                    Choose one active supplier for this purchase order
                  </p>
                </div>
              </div>
              {selectedSupplier && (
                <Tag color="green" className="m-0">
                  Selected
                </Tag>
              )}
            </div>

            <Form.Item
              name="supplierId"
              className="mb-3"
              rules={[{ required: true, message: "Please select a supplier." }]}
            >
              <Select
                size="large"
                showSearch
                loading={loadingOptions}
                placeholder="Search supplier by name, company, or phone..."
                optionFilterProp="label"
                options={suppliers.map((s) => ({
                  value: s.id,
                  label: `${s.supplierName} — ${s.companyName} (${s.phone})`,
                  disabled: !s.isActive,
                }))}
              />
            </Form.Item>

            {selectedSupplier ? (
              <div className="rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50/50 via-white to-slate-50 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600">
                    <Truck size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="m-0 text-sm font-semibold text-slate-900">
                      {selectedSupplier.supplierName}
                    </p>
                    <div className="mt-2 grid grid-cols-1 gap-x-4 gap-y-1.5 text-xs text-slate-600 sm:grid-cols-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 size={13} className="shrink-0 text-slate-400" />
                        <span className="truncate">
                          {selectedSupplier.companyName}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Phone size={13} className="shrink-0 text-slate-400" />
                        <span>{selectedSupplier.phone}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Mail size={13} className="shrink-0 text-slate-400" />
                        <span className="truncate">{selectedSupplier.email}</span>
                      </span>
                      {selectedSupplier.contactPerson && (
                        <span className="inline-flex items-center gap-1.5">
                          <User size={13} className="shrink-0 text-slate-400" />
                          <span className="truncate">
                            {selectedSupplier.contactPerson}
                          </span>
                        </span>
                      )}
                      {selectedSupplier.address && (
                        <span className="inline-flex items-center gap-1.5 sm:col-span-2">
                          <MapPin size={13} className="shrink-0 text-slate-400" />
                          <span className="truncate">
                            {selectedSupplier.address}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-4 text-xs text-slate-400">
                Select a supplier above to preview contact details
              </div>
            )}
          </section>

          {/* Card 2: Product Selection & Line Items */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-600 ring-1 ring-blue-600/15">
                  2
                </span>
                <div>
                  <h4 className="m-0 text-sm font-semibold text-slate-900">
                    Purchase Products
                  </h4>
                  <p className="m-0 text-xs text-slate-500">
                    Add products, adjust quantities and unit costs
                  </p>
                </div>
              </div>
              <Tag color="blue" className="m-0">
                {items.length} {items.length === 1 ? "item" : "items"}
              </Tag>
            </div>

            <div className="mb-4 flex flex-col gap-2 sm:flex-row">
              <Select
                size="large"
                showSearch
                allowClear
                loading={loadingOptions}
                value={selectedProductId}
                onChange={(val) => {
                  setSelectedProductId(val);
                  if (val) handleAddProduct(val);
                }}
                placeholder="Search product by name or SKU (Stock & Cost shown)..."
                optionFilterProp="label"
                className="flex-1"
                options={products.map((p) => ({
                  value: p.id,
                  label: `${p.name} (${p.sku || "No SKU"}) — Stock: ${p.stock} | Cost: $${Number(p.costPrice ?? 0).toFixed(2)}`,
                }))}
              />
              <Button
                size="large"
                type="default"
                icon={<Plus size={16} />}
                onClick={() => handleAddProduct()}
                disabled={!selectedProductId}
                className="sm:w-28"
              >
                Add
              </Button>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200/80">
              <Table<PurchaseDraftItem>
                rowKey="productId"
                columns={columns}
                dataSource={items}
                pagination={false}
                size="middle"
                locale={{
                  emptyText: (
                    <div className="flex flex-col items-center gap-1.5 py-8 text-slate-400">
                      <Package size={26} className="stroke-[1.5]" />
                      <span className="text-sm font-medium text-slate-500">
                        No products added yet
                      </span>
                      <span className="text-xs">
                        Use the product search above to add items to this order
                      </span>
                    </div>
                  ),
                }}
              />
            </div>
          </section>
        </div>

        {/* Right Sidebar: Header Details + Summary + Actions */}
        <div className="space-y-5 xl:col-span-4">
          <div className="space-y-5 xl:sticky xl:top-22">
            {/* Card 3: Invoice & Date Details */}
            <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-600 ring-1 ring-blue-600/15">
                  3
                </span>
                <div>
                  <h4 className="m-0 text-sm font-semibold text-slate-900">
                    Invoice & Schedule
                  </h4>
                  <p className="m-0 text-xs text-slate-500">
                    Optional invoice reference and notes
                  </p>
                </div>
              </div>

              <Form.Item
                label={
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <Receipt size={13} className="text-slate-400" />
                    Invoice Number
                  </span>
                }
                name="invoiceNumber"
                extra={
                  <span className="text-[11px] text-slate-400">
                    Leave blank to auto-generate (e.g. PO-...)
                  </span>
                }
                rules={[
                  {
                    max: 100,
                    message: "Invoice number cannot exceed 100 characters.",
                  },
                ]}
              >
                <Input placeholder="Optional invoice number" maxLength={100} />
              </Form.Item>

              <Form.Item
                label={
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <Calendar size={13} className="text-slate-400" />
                    Purchase Date
                  </span>
                }
                name="purchaseDate"
              >
                <DatePicker
                  showTime
                  className="w-full"
                  placeholder="Now (default)"
                />
              </Form.Item>

              <Form.Item
                label={
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <FileText size={13} className="text-slate-400" />
                    Note
                  </span>
                }
                name="note"
                className="mb-0"
                rules={[
                  { max: 500, message: "Note cannot exceed 500 characters." },
                ]}
              >
                <Input.TextArea
                  rows={3}
                  placeholder="Optional delivery or supplier note..."
                  maxLength={500}
                />
              </Form.Item>
            </section>

            {/* Card 4: Order Summary & Submit */}
            <section className="rounded-2xl border border-slate-200/90 bg-gradient-to-b from-white to-slate-50/80 p-5 shadow-2xs">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="m-0 text-sm font-semibold text-slate-900">
                  Purchase Summary
                </h4>
                <Tag color="gold" className="m-0">
                  Pending
                </Tag>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Total Products</span>
                  <span className="font-semibold text-slate-900">
                    {items.length}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Total Quantity</span>
                  <span className="font-semibold text-slate-900">
                    {totalQuantity} units
                  </span>
                </div>

                <div className="my-2 border-t border-slate-200/90 pt-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-slate-800">
                      Total Amount
                    </span>
                    <span className="text-2xl font-bold tracking-tight text-blue-600">
                      ${totalAmount.toFixed(2)}
                    </span>
                  </div>
                  <p className="m-0 mt-1 text-[11px] text-slate-400">
                    Stock will only increase after items are received.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={saving}
                  icon={<Save size={16} />}
                  className="!h-11 !rounded-xl !border-0 !bg-blue-600 !font-semibold hover:!bg-blue-700"
                >
                  Save as Pending
                </Button>
                <Button
                  size="large"
                  onClick={onClose}
                  disabled={saving}
                  className="!h-10 !rounded-xl"
                >
                  Cancel
                </Button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </Form>
  );
};

export default PurchaseForm;
