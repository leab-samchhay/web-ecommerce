import React, { useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Spin,
  Switch,
  message,
} from "antd";
import { MinusCircle, Plus } from "lucide-react";
import type { ProductPayload } from "../../../model/ProductModel";
import type { CategoryModel } from "../../../model/CategoryModel";
import { ProductService } from "../../../services/ProductService";
import { CategoryService } from "../../../services/CategoryService";
import { extractApiErrorMessage } from "../../../services/ProductImageService";

const { TextArea } = Input;

interface ProductFormProps {
  open: boolean;
  productId: number | null;
  onClose: () => void;
  onSuccess: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({
    open,
    productId,
    onClose,
    onSuccess,
}) => {
    const [form] = Form.useForm<ProductPayload>();
    const [submitting, setSubmitting] = useState(false);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [categories, setCategories] = useState<CategoryModel[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await CategoryService.getCategory(1, 100);
                setCategories(res.data.data.data ?? []);
            } catch (err) {
                console.error("Load categories error:", err);
            }
        };
        void fetchCategories();
    }, []);

    // Load product + specifications by id when updating, or reset when creating
    useEffect(() => {
        if (!open) return;

        if (!productId) {
            form.resetFields();
            form.setFieldsValue({
                name: "",
                sku: "",
                barcode: "",
                description: "",
                costPrice: 0,
                sellingPrice: 0,
                stock: 0,
                isActive: true,
                specifications: [],
            });

            return;
        }

        const fetchProductById = async () => {
            try {
                setLoadingDetail(true);
                const res = await ProductService.getProductById(productId);
                if (res.success && res.data) {
                    const item = res.data;
                    form.setFieldsValue({
                        categoryId: item.categoryId ?? undefined,
                        name: item.name,
                        sku: item.sku,
                        barcode: item.barcode ?? "",
                        description: item.description,
                        costPrice: item.costPrice,
                        sellingPrice: item.sellingPrice,
                        stock: item.stock,
                        isActive: item.isActive,
                        specifications: (item.specifications ?? []).map((s) => ({
                            id: s.id,
                            specName: s.specName,
                            specValue: s.specValue,
                        })),
                    });
                } else {
                    message.error(res.message || "Failed to load product");
                }
            } catch (err) {
                message.error(extractApiErrorMessage(err, "Failed to load product"));
            } finally {
                setLoadingDetail(false);
            }
        };

        void fetchProductById();

    }, [open, productId, form]);

    const handleFinish = async (values: ProductPayload) => {
        try {
            setSubmitting(true);

            const payload: ProductPayload = {
                categoryId: Number(values.categoryId),
                name: values.name.trim(),
                sku: values.sku.trim(),
                barcode: values.barcode?.trim() ?? "",
                description: values.description?.trim() ?? "",
                costPrice: Number(values.costPrice),
                sellingPrice: Number(values.sellingPrice),
                stock: Number(values.stock),
                isActive: Boolean(values.isActive),
                specifications: (values.specifications ?? []).map((spec) => ({
                    ...(spec.id && spec.id > 0 ? { id: spec.id } : {}),
                    specName: spec.specName.trim(),
                    specValue: spec.specValue.trim(),
                })),
            };

            if (productId && productId > 0) {
                const res = await ProductService.updateProduct(productId, payload);
                message.success(res.message || "Product updated successfully");
            } else {
                const res = await ProductService.createProduct(payload);
                message.success(res.message || "Product created successfully");
            }

            onSuccess();
            onClose();
        } catch (err) {
            message.error(extractApiErrorMessage(err, "Failed to save product"));
        } finally {
            setSubmitting(false);
        }
    };

    const categoryOptions = categories
        .filter((item) => item.isActive)
        .map((item) => ({
            label: item.name,
            value: item.id,
        }));

    if (loadingDetail) {
        return (
            <div className="flex justify-center py-10">
                <Spin size="large" />
            </div>
        );
    }

    return (
        <Form form={form} layout="vertical" onFinish={handleFinish}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Form.Item
                    label="Name"
                    name="name"
                    rules={[{ required: true, message: "Please input product name" }]}
                >
                    <Input placeholder="Input name" />
                </Form.Item>

                <Form.Item
                    label="SKU"
                    name="sku"
                    rules={[{ required: true, message: "Please input SKU" }]}
                >
                    <Input placeholder="Input SKU" />
                </Form.Item>

                <Form.Item
                    label="Barcode"
                    name="barcode"
                >
                    <Input placeholder="Input barcode (optional)" />
                </Form.Item>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Form.Item
                    label="Cost Price"
                    name="costPrice"
                    rules={[{ required: true, message: "Please input cost price" }]}
                >
                    <InputNumber min={0} step={0.01} style={{ width: "100%" }} placeholder="0.00" />
                </Form.Item>

                <Form.Item
                    label="Selling Price"
                    name="sellingPrice"
                    rules={[{ required: true, message: "Please input selling price" }]}
                >
                    <InputNumber min={0} step={0.01} style={{ width: "100%" }} placeholder="0.00" />
                </Form.Item>

                <Form.Item
                    label="Stock"
                    name="stock"
                    rules={[{ required: true, message: "Please input stock" }]}
                >
                    <InputNumber
                        min={0}
                        precision={0}
                        style={{ width: "100%" }}
                        placeholder="0"
                    />
                </Form.Item>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Form.Item
                    label="Category"
                    name="categoryId"
                    rules={[{ required: true, message: "Please select a category" }]}
                >
                    <Select placeholder="Select a category" options={categoryOptions} />
                </Form.Item>

                <Form.Item label="Status" name="isActive" valuePropName="checked">
                    <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
                </Form.Item>

            </div>

            <Form.Item label="Description" name="description">
                <TextArea rows={3} placeholder="Enter product description" maxLength={500} />
            </Form.Item>

            <Form.List name="specifications">
                {(fields, { add, remove }) => (
                    <div className="mb-4">
                        <label className="block mb-2 font-medium">Product Specifications</label>
                        {fields.map(({ key, name, ...restField }) => (
                            <Space key={key} align="baseline" className="flex mb-2 w-full">
                                {/* Preserve existing specification id when updating */}
                                <Form.Item {...restField} name={[name, "id"]} hidden>
                                    <Input />
                                </Form.Item>

                                <Form.Item
                                    {...restField}
                                    name={[name, "specName"]}
                                    rules={[
                                        { required: true, message: "Spec name is required" },
                                        { max: 150, message: "Max 150 characters" },
                                    ]}
                                >
                                    <Input placeholder="Spec Name (e.g. RAM)" />
                                </Form.Item>

                                <Form.Item
                                    {...restField}
                                    name={[name, "specValue"]}
                                    rules={[
                                        { required: true, message: "Spec value is required" },
                                        { max: 150, message: "Max 150 characters" },
                                    ]}
                                >
                                    <Input placeholder="Spec Value (e.g. 16GB)" />
                                </Form.Item>

                                <Button
                                    type="text"
                                    danger
                                    icon={<MinusCircle size={18} />}
                                    onClick={() => remove(name)}
                                />

                            </Space>
                        ))}

                        <Button type="dashed" onClick={() => add()} icon={<Plus size={16} />} block>
                            Add Specification
                        </Button>
                    </div>
                )}
            </Form.List>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-200">
                <Button onClick={onClose} disabled={submitting}>
                    Cancel
                </Button>

                <Button type="primary" htmlType="submit" loading={submitting}>
                    {productId ? "Update" : "Create"}
                </Button>

            </div>
        </Form>
    );
};

export default ProductForm;
