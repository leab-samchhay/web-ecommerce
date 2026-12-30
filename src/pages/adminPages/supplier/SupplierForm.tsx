import React, { useEffect, useState } from "react";
import { Button, Form, Input, Switch, message } from "antd";
import type {
  SupplierModel,
  SupplierRequestModel,
} from "../../../model/SupplierModel";
import { SupplierService } from "../../../services/SupplierService";
import { extractApiErrorMessage } from "../../../utils/apiError";

interface SupplierFormProps {
  open: boolean;
  modal: SupplierModel | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

const SupplierForm: React.FC<SupplierFormProps> = ({
  open,
  modal,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm<SupplierRequestModel>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (modal) {
      form.setFieldsValue({
        supplierName: modal.supplierName ?? "",
        companyName: modal.companyName ?? "",
        contactPerson: modal.contactPerson ?? "",
        phone: modal.phone ?? "",
        email: modal.email ?? "",
        address: modal.address ?? "",
        isActive: modal.isActive ?? true,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        supplierName: "",
        companyName: "",
        contactPerson: "",
        phone: "",
        email: "",
        address: "",
        isActive: true,
      });
    }
  }, [open, modal, form]);

  const handleFinish = async (values: SupplierRequestModel) => {
    try {
      setLoading(true);
      const trimmedContact = values.contactPerson?.trim();
      const trimmedAddress = values.address?.trim();

      const payload: SupplierRequestModel = {
        supplierName: values.supplierName.trim(),
        companyName: values.companyName.trim(),
        contactPerson: trimmedContact ? trimmedContact : null,
        phone: values.phone.trim(),
        email: values.email.trim(),
        address: trimmedAddress ? trimmedAddress : null,
        isActive: Boolean(values.isActive),
      };

      if (modal && modal.id > 0) {
        const res = await SupplierService.putSupplier(modal.id, payload);
        message.success(res.data?.message || "Supplier updated successfully");
      } else {
        const res = await SupplierService.postSupplier(payload);
        message.success(res.data?.message || "Supplier created successfully");
        form.resetFields();
      }

      await onSuccess();
      onClose();
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to save supplier"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish}>
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <Form.Item
          label="Supplier Name"
          name="supplierName"
          rules={[
            { required: true, whitespace: true, message: "Supplier name is required." },
            { min: 2, message: "Supplier name must be at least 2 characters." },
            { max: 50, message: "Supplier name cannot exceed 50 characters." },
          ]}
        >
          <Input placeholder="e.g. Tech Distributing" maxLength={50} />
        </Form.Item>

        <Form.Item
          label="Company Name"
          name="companyName"
          rules={[
            { required: true, whitespace: true, message: "Company name is required." },
            { min: 2, message: "Company name must be at least 2 characters." },
            { max: 50, message: "Company name cannot exceed 50 characters." },
          ]}
        >
          <Input placeholder="e.g. Tech Co., Ltd." maxLength={50} />
        </Form.Item>

        <Form.Item
          label="Contact Person"
          name="contactPerson"
          rules={[
            {
              validator: (_, value?: string) => {
                const trimmed = value?.trim();
                if (!trimmed || (trimmed.length >= 2 && trimmed.length <= 50)) {
                  return Promise.resolve();
                }
                return Promise.reject(
                  new Error("Contact person must be between 2 and 50 characters.")
                );
              },
            },
          ]}
        >
          <Input placeholder="e.g. Sok Dara (optional)" maxLength={50} />
        </Form.Item>

        <Form.Item
          label="Phone"
          name="phone"
          rules={[
            { required: true, whitespace: true, message: "Phone is required." },
            { min: 2, message: "Phone must be at least 2 characters." },
            { max: 100, message: "Phone cannot exceed 100 characters." },
          ]}
        >
          <Input placeholder="e.g. +855 12 345 678" maxLength={100} />
        </Form.Item>
      </div>

      <Form.Item
        label="Email"
        name="email"
        rules={[
          { required: true, whitespace: true, message: "Email is required." },
          { type: "email", message: "Please enter a valid email address." },
          { max: 200, message: "Email cannot exceed 200 characters." },
        ]}
      >
        <Input placeholder="e.g. contact@supplier.com" maxLength={200} />
      </Form.Item>

      <Form.Item
        label="Address"
        name="address"
        rules={[
          {
            validator: (_, value?: string) => {
              const trimmed = value?.trim();
              if (!trimmed || (trimmed.length >= 2 && trimmed.length <= 500)) {
                return Promise.resolve();
              }
              return Promise.reject(
                new Error("Address must be between 2 and 500 characters.")
              );
            },
          },
        ]}
      >
        <Input.TextArea
          rows={3}
          placeholder="Supplier address (optional)"
          maxLength={500}
        />
      </Form.Item>

      <Form.Item label="Active" name="isActive" valuePropName="checked">
        <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
      </Form.Item>

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-3">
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

export default SupplierForm;
