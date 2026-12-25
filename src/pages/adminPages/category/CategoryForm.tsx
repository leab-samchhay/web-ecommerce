import React, { useEffect, useState } from "react";
import { Button, Form, Input, Switch, message } from "antd";
import type { CategoryModel } from "../../../model/CategoryModel";
import { CategoryService } from "../../../services/CategoryService";
import { extractApiErrorMessage } from "../../../utils/apiError";

const { TextArea } = Input;

interface CategoryFormProps {
  open: boolean;
  modal: CategoryModel | null;
  onClose: () => void;
  onSuccess: () => void;
}

type CategoryFormValues = Omit<CategoryModel, "id">;

const CategoryForm: React.FC<CategoryFormProps> = ({
  open,
  modal,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm<CategoryFormValues>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (modal) {
      form.setFieldsValue({
        name: modal.name ?? "",
        slug: modal.slug ?? "",
        description: modal.description ?? "",
        isActive: modal.isActive ?? true,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        name: "",
        slug: "",
        description: "",
        isActive: true,
      });
    }
  }, [open, modal, form]);

  const handleFinish = async (values: CategoryFormValues) => {
    try {
      setLoading(true);
      const payload = {
        name: values.name.trim(),
        slug: values.slug.trim(),
        description: values.description?.trim() ?? "",
        isActive: Boolean(values.isActive),
      };

      if (modal && modal.id > 0) {
        await CategoryService.putCategory({
          id: modal.id,
          ...payload,
        });
        message.success("Category updated successfully");
      } else {
        await CategoryService.postCategory(payload);
        message.success("Category created successfully");
      }

      onSuccess();
      onClose();
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to save category"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish}>
      <Form.Item
        label="Name"
        name="name"
        rules={[{ required: true, message: "Please input category name" }]}
      >
        <Input
          placeholder="e.g. Electronics"
          onChange={(e) => {
            if (!modal) {
              const generated = e.target.value
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-+|-+$/g, "");
              form.setFieldValue("slug", generated);
            }
          }}
        />
      </Form.Item>

      <Form.Item
        label="Slug"
        name="slug"
        rules={[{ required: true, message: "Please input category slug" }]}
      >
        <Input placeholder="e.g. electronics" />
      </Form.Item>

      <Form.Item label="Description" name="description">
        <TextArea
          rows={3}
          placeholder="Enter category description"
          maxLength={500}
        />
      </Form.Item>

      <Form.Item label="Status" name="isActive" valuePropName="checked">
        <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
      </Form.Item>

      <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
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

export default CategoryForm;
