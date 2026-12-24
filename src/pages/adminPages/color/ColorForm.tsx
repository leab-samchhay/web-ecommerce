import React, { useEffect, useState } from "react";
import { Button, Form, Input, Select, message } from "antd";
import type { ColorModel, ColorRequestModel } from "../../../model/ColorModel";
import { ColorService } from "../../../services/ColorService";
import { extractApiErrorMessage } from "../../../services/ProductImageService";

interface ColorFormProps {
  open: boolean;
  modal: ColorModel | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/;

const ColorForm: React.FC<ColorFormProps> = ({ open, modal, onClose, onSuccess }) => {
  const [form] = Form.useForm<ColorRequestModel>();
  const [loading, setLoading] = useState(false);
  const hexValue = Form.useWatch("hexCode", form);

  useEffect(() => {
    if (!open) return;

    if (modal) {
      form.setFieldsValue({
        name: modal.name ?? "",
        hexCode: modal.hexCode ?? "",
        status: modal.status ?? 0,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        name: "",
        hexCode: "",
        status: 1,
      });
    }
  }, [open, modal, form]);

  const handleFinish = async (values: ColorRequestModel) => {
    try {
      setLoading(true);
      const trimmedHex = values.hexCode?.trim();
      const payload: ColorRequestModel = {
        name: values.name.trim(),
        hexCode: trimmedHex ? trimmedHex.toUpperCase() : null,
        status: Number(values.status),
      };

      if (modal && modal.id > 0) {
        const res = await ColorService.putColor(modal.id, payload);
        message.success(res.data?.message || "Color updated successfully");
      } else {
        const res = await ColorService.postColor(payload);
        message.success(res.data?.message || "Color created successfully");
        form.resetFields();
      }

      await onSuccess();
      onClose();
    } catch (err) {
      console.error("Save color error:", err);
      message.error(extractApiErrorMessage(err, "Failed to save color"));
    } finally {
      setLoading(false);
    }
  };

  const pickerColor =
    hexValue && /^#[0-9A-Fa-f]{6}$/.test(hexValue.trim()) ? hexValue.trim() : "#000000";

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish}>
      <Form.Item
        label="Color Name"
        name="name"
        rules={[
          { required: true, message: "Color name is required." },
          { max: 100, message: "Color name cannot exceed 100 characters." },
        ]}
      >
        <Input placeholder="e.g. White, Midnight Blue" />
      </Form.Item>

      <Form.Item
        label="Hex Code"
        name="hexCode"
        rules={[
          {
            validator: (_, value?: string) => {
              const trimmed = value?.trim();
              if (!trimmed || HEX_COLOR_REGEX.test(trimmed)) {
                return Promise.resolve();
              }
              return Promise.reject(
                new Error("HexCode must be a valid hex color (e.g. #FF5733 or #FFF).")
              );
            },
          },
        ]}
      >
        <Input
          placeholder="#FF5733 (optional)"
          maxLength={7}
          addonAfter={
            <input
              type="color"
              aria-label="Pick hex color"
              value={pickerColor}
              onChange={(e) =>
                form.setFieldValue("hexCode", e.target.value.toUpperCase())
              }
              className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
            />
          }
        />
      </Form.Item>

      <Form.Item
        label="Status"
        name="status"
        rules={[{ required: true, message: "Please select status" }]}
      >
        <Select
          options={[
            { label: "Active (1)", value: 1 },
            { label: "Inactive (0)", value: 0 },
          ]}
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

export default ColorForm;
