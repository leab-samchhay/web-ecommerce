import React, { useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Upload,
  message,
} from "antd";
import type { UploadFile, UploadProps } from "antd";
import { Plus } from "lucide-react";
import type { BannerModel, BannerPayload } from "../../../model/BannerModel";
import { BannerService } from "../../../services/BannerService";
import {
  extractApiErrorMessage,
  resolveProductImageUrl,
} from "../../../utils/apiError";

const { TextArea } = Input;

interface BannerFormProps {
  open: boolean;
  modal: BannerModel | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

const GRADIENT_OPTIONS = [
  {
    label: "Cool Slate & Blue",
    value: "from-slate-100 via-blue-50/70 to-indigo-100/70",
  },
  {
    label: "Sky & Indigo",
    value: "from-blue-50 via-indigo-50 to-slate-100",
  },
  {
    label: "Warm Amber & Rose",
    value: "from-amber-50 via-orange-50/80 to-rose-50",
  },
  {
    label: "Fresh Emerald & Teal",
    value: "from-emerald-50 via-teal-50/70 to-cyan-50",
  },
  {
    label: "Soft Violet & Pink",
    value: "from-violet-50 via-purple-50/70 to-pink-50",
  },
];

const BannerForm: React.FC<BannerFormProps> = ({
  open,
  modal,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm<BannerPayload>();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (!open) return;

    if (modal) {
      form.setFieldsValue({
        badge: modal.badge ?? "",
        title: modal.title ?? "",
        description: modal.description ?? "",
        imageUrl: modal.imageUrl ?? "",
        imageAlt: modal.imageAlt ?? "",
        linkUrl: modal.linkUrl ?? "/productStore",
        buttonText: modal.buttonText ?? "Shop Now",
        bgGradient:
          modal.bgGradient ??
          "from-slate-100 via-blue-50/70 to-indigo-100/70",
        displayOrder: modal.displayOrder ?? 0,
        isActive: modal.isActive ?? true,
      });
      const preview = resolveProductImageUrl(modal.imageUrl);
      setFileList(
        preview
          ? [
              {
                uid: String(modal.id),
                name: "banner-image",
                status: "done",
                url: preview,
              },
            ]
          : []
      );
      setSelectedFile(null);
    } else {
      form.resetFields();
      form.setFieldsValue({
        badge: "Featured Collection",
        title: "",
        description: "",
        imageUrl: "",
        imageAlt: "",
        linkUrl: "/productStore",
        buttonText: "Shop Now",
        bgGradient: "from-slate-100 via-blue-50/70 to-indigo-100/70",
        displayOrder: 1,
        isActive: true,
      });
      setFileList([]);
      setSelectedFile(null);
    }
  }, [open, modal, form]);

  const handleUploadChange: UploadProps["onChange"] = ({
    fileList: newFileList,
  }) => {
    setFileList(newFileList);
    const origin = newFileList[0]?.originFileObj;
    if (origin) {
      setSelectedFile(origin);
    } else if (newFileList.length === 0) {
      setSelectedFile(null);
      form.setFieldValue("imageUrl", "");
    }
  };

  const handleFinish = async (values: BannerPayload) => {
    const manualImageUrl = values.imageUrl?.trim();
    if (!selectedFile && !manualImageUrl) {
      message.error("Please upload a banner image or provide an image URL");
      return;
    }

    try {
      setLoading(true);
      const payload: BannerPayload = {
        badge: values.badge?.trim() || null,
        title: values.title.trim(),
        description: values.description?.trim() || null,
        imageFile: selectedFile,
        imageUrl: manualImageUrl || null,
        imageAlt: values.imageAlt?.trim() || values.title.trim(),
        linkUrl: values.linkUrl?.trim() || "/productStore",
        buttonText: values.buttonText?.trim() || "Shop Now",
        bgGradient:
          values.bgGradient ||
          "from-slate-100 via-blue-50/70 to-indigo-100/70",
        displayOrder: Number(values.displayOrder ?? 0),
        isActive: Boolean(values.isActive),
      };

      if (modal && modal.id > 0) {
        const res = await BannerService.putBanner(modal.id, payload);
        message.success(res.data?.message || "Banner updated successfully");
      } else {
        const res = await BannerService.postBanner(payload);
        message.success(res.data?.message || "Banner created successfully");
      }

      await onSuccess();
      onClose();
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to save banner"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Form.Item
          label="Title"
          name="title"
          rules={[{ required: true, message: "Please input slide title" }]}
        >
          <Input placeholder="e.g. Discover Amazing Products" />
        </Form.Item>

        <Form.Item label="Badge" name="badge">
          <Input placeholder="e.g. Featured Collection" />
        </Form.Item>
      </div>

      <Form.Item label="Description" name="description">
        <TextArea
          rows={2}
          maxLength={500}
          placeholder="Short promotional text shown under the title"
        />
      </Form.Item>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Form.Item label="Button Text" name="buttonText">
          <Input placeholder="Shop Now" />
        </Form.Item>

        <Form.Item label="Link URL" name="linkUrl">
          <Input placeholder="/productStore" />
        </Form.Item>

        <Form.Item label="Display Order" name="displayOrder">
          <InputNumber min={0} precision={0} style={{ width: "100%" }} />
        </Form.Item>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Form.Item label="Background Theme" name="bgGradient">
          <Select options={GRADIENT_OPTIONS} />
        </Form.Item>

        <Form.Item label="Status" name="isActive" valuePropName="checked">
          <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
        </Form.Item>
      </div>

      <Form.Item label="Upload Banner Image">
        <Upload
          listType="picture-card"
          maxCount={1}
          fileList={fileList}
          beforeUpload={() => false}
          onChange={handleUploadChange}
          accept=".jpg,.jpeg,.png,.webp"
        >
          {fileList.length < 1 && (
            <div className="flex flex-col items-center gap-1 text-slate-500">
              <Plus size={18} />
              <span className="text-xs">Upload</span>
            </div>
          )}
        </Upload>
      </Form.Item>

      <Form.Item label="Or Image URL (optional if uploaded)" name="imageUrl">
        <Input placeholder="https://... or uploads/Banners/..." />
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

export default BannerForm;
