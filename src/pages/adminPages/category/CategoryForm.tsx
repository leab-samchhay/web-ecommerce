import React, { useEffect, useRef } from "react";
import { Form, Input, Modal, Switch } from "antd";
import type { CategoryModel } from "../../../model/CategoryModel";
import type { CategoryPayload } from "../../../services/CategoryService";

interface CategoryFormProps {
    open: boolean;
    initialData: CategoryModel | null;
    loading?: boolean;
    onSubmit: (values: CategoryPayload) => Promise<void>;
    onCancel: () => void;
}

const toSlug = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const CategoryForm: React.FC<CategoryFormProps> = ({
  open,
  initialData,
  loading = false,
  onSubmit,
  onCancel,
}) => {
  const [form] = Form.useForm<CategoryPayload>();
  const slugTouchedRef = useRef(false);
  const isEditMode = Boolean(initialData);

  useEffect(() => {
      if (!open) return;

      if (initialData) {
          slugTouchedRef.current = true;
          form.setFieldsValue({
              Name: initialData.Name,
              Slug: initialData.Slug,
              Description: initialData.Description ?? "",
              IsActive: initialData.IsActive,
          });
      } else {
          slugTouchedRef.current = false;
          form.resetFields();
          form.setFieldsValue({
              Name: "",
              Slug: "",
              Description: "",
              IsActive: true,
          });
      }
  }, [open, initialData, form]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isEditMode && !slugTouchedRef.current) {
          form.setFieldValue("Slug", toSlug(e.target.value));
      }
  };

  const handleSlugChange = () => {
      slugTouchedRef.current = true;
  };

  const handleOk = async () => {
      try {
          const values = await form.validateFields();
          await onSubmit({
              Name: values.Name.trim(),
              Slug: values.Slug.trim().toLowerCase(),
              Description: (values.Description ?? "").trim(),
              IsActive: Boolean(values.IsActive),
          });
      } catch {
          // Ant Design Form renders validation errors inline
      }
  };

  return (
      <Modal
          title={isEditMode ? "Edit Category" : "Add Category"}
          open={open}
          onOk={() => void handleOk()}
          onCancel={onCancel}
          okText={isEditMode ? "Update" : "Create"}
          confirmLoading={loading}
          maskClosable={!loading}
          closable={!loading}
          cancelButtonProps={{ disabled: loading }}
          forceRender
      >
          <Form<CategoryPayload>
              form={form}
              layout="vertical"
              className="mt-4"
              initialValues={{
                  Name: "",
                  Slug: "",
                  Description: "",
                  IsActive: true,
              }}
          >
              <Form.Item
                  label="Name"
                  name="Name"
                  rules={[
                      { required: true, whitespace: true, message: "Please enter category name." },
                      { max: 100, message: "Name cannot exceed 100 characters." },
                  ]}
              >
                  <Input
                      placeholder="e.g. Electronics"
                      onChange={handleNameChange}
                      disabled={loading}
                  />
              </Form.Item>

              <Form.Item
                  label="Slug"
                  name="Slug"
                  rules={[
                      { required: true, whitespace: true, message: "Please enter category slug." },
                      {
                          pattern: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
                          message: "Slug must contain only lowercase letters, numbers, and hyphens.",
                      },
                      { max: 120, message: "Slug cannot exceed 120 characters." },
                  ]}
              >
                  <Input
                      placeholder="e.g. electronics"
                      onChange={handleSlugChange}
                      disabled={loading}
                  />
              </Form.Item>

              <Form.Item
                  label="Description"
                  name="Description"
                  rules={[
                      { max: 500, message: "Description cannot exceed 500 characters." },
                  ]}
              >
                  <Input.TextArea
                      rows={3}
                      placeholder="Optional category description..."
                      showCount
                      maxLength={500}
                      disabled={loading}
                  />
              </Form.Item>

              <Form.Item
                  label="Status"
                  name="IsActive"
                  valuePropName="checked"
              >
                <Switch
                  checkedChildren="Active"
                  unCheckedChildren="Inactive"
                  disabled={loading}
                />
              </Form.Item>
          </Form>
      </Modal>
  );
};

export default CategoryForm;
