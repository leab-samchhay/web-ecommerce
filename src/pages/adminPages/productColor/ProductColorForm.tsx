import React, { useEffect, useState } from "react";
import { Button, Form, InputNumber, Select, message } from "antd";
import type {
  ProductColorModel,
  ProductColorRequestModel,
} from "../../../model/ProductColorModel";
import type { ProductModel } from "../../../model/ProductModel";
import type { ColorModel } from "../../../model/ColorModel";
import { ProductColorService } from "../../../services/ProductColorService";
import { ProductService } from "../../../services/ProductService";
import { ColorService } from "../../../services/ColorService";
import { extractApiErrorMessage } from "../../../services/ProductImageService";

interface ProductColorFormProps {
  open: boolean;
  modal: ProductColorModel | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

const ProductColorForm: React.FC<ProductColorFormProps> = ({
  open,
  modal,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm<ProductColorRequestModel>();
  const [loading, setLoading] = useState(false);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [products, setProducts] = useState<ProductModel[]>([]);
  const [colors, setColors] = useState<ColorModel[]>([]);

  useEffect(() => {
    let cancelled = false;

    const loadOptions = async () => {
      try {
        setOptionsLoading(true);
        const [productRes, colorRes] = await Promise.all([
          ProductService.getAllProducts(),
          ColorService.getColorsAll(),
        ]);

        if (cancelled) return;

        if (productRes.success) {
          setProducts(productRes.data ?? []);
        }
        if (colorRes.data?.success !== false) {
          setColors(colorRes.data.data ?? []);
        }
      } catch (err) {
        console.error("Failed to load products or colors:", err);
      } finally {
        if (!cancelled) {
          setOptionsLoading(false);
        }
      }
    };

    void loadOptions();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    if (modal) {
      form.setFieldsValue({
        productId: modal.productId,
        colorId: modal.colorId,
        qty: modal.qty ?? 0,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        qty: 0,
      });
    }
  }, [open, modal, form]);

  const handleFinish = async (values: ProductColorRequestModel) => {
    try {
      setLoading(true);
      const payload: ProductColorRequestModel = {
        productId: Number(values.productId),
        colorId: Number(values.colorId),
        qty: values.qty !== null && values.qty !== undefined ? Number(values.qty) : 0,
      };

      if (modal && modal.id > 0) {
        const res = await ProductColorService.putProductColor(modal.id, payload);
        message.success(res.data?.message || "Product color updated successfully");
      } else {
        const res = await ProductColorService.postProductColor(payload);
        message.success(res.data?.message || "Product color created successfully");
        form.resetFields();
      }

      await onSuccess();
      onClose();
    } catch (err) {
      console.error("Save product color error:", err);
      message.error(extractApiErrorMessage(err, "Failed to save product color"));
    } finally {
      setLoading(false);
    }
  };

  const productOptions = products.map((item) => ({
    label: `#${item.id} - ${item.name}`,
    value: item.id,
  }));

  const colorOptions = colors.map((item) => ({
    label: item.hexCode ? `${item.name} (${item.hexCode})` : item.name,
    value: item.id,
    hexCode: item.hexCode,
    name: item.name,
  }));

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish}>
      <Form.Item
        label="Product"
        name="productId"
        rules={[{ required: true, message: "Please select a product." }]}
      >
        <Select
          showSearch
          optionFilterProp="label"
          loading={optionsLoading}
          placeholder="Select a product"
          options={productOptions}
        />
      </Form.Item>

      <Form.Item
        label="Color"
        name="colorId"
        rules={[{ required: true, message: "Please select a color." }]}
      >
        <Select
          showSearch
          optionFilterProp="label"
          loading={optionsLoading}
          placeholder="Select a color"
          options={colorOptions}
          optionRender={(option) => (
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-3.5 w-3.5 rounded-full border border-slate-300"
                style={{ backgroundColor: option.data.hexCode || "#E2E8F0" }}
              />
              <span>{option.data.label}</span>
            </div>
          )}
        />
      </Form.Item>

      <Form.Item
        label="Quantity"
        name="qty"
        rules={[
          { required: true, message: "Please input quantity." },
          {
            type: "number",
            min: 0,
            message: "Qty cannot be negative.",
          },
        ]}
      >
        <InputNumber
          min={0}
          precision={0}
          style={{ width: "100%" }}
          placeholder="0"
        />
      </Form.Item>

      <div className="flex justify-end gap-2 pt-3 border-t border-gray-200">
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button type="primary" htmlType="submit" loading={loading}>
          {modal ? "Update" : "Create"}
        </Button>
      </div>
    </Form>
  );
};

export default ProductColorForm;
