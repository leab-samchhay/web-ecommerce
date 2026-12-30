import React, { useEffect, useState } from "react";
import { Button, Form, Input, Modal, Switch, Upload, message } from "antd";
import type { UploadFile, UploadProps } from "antd";
import { Plus } from "lucide-react";
import type { CategoryModel, CategoryPayload } from "../../../model/CategoryModel";
import { CategoryService } from "../../../services/CategoryService";
import {
  extractApiErrorMessage,
  resolveProductImageUrl,
} from "../../../utils/apiError";

const { TextArea } = Input;

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

interface CategoryFormProps {
  open: boolean;
  modal: CategoryModel | null;
  onClose: () => void;
  onSuccess: () => void;
}

type CategoryFormValues = Omit<CategoryPayload, "cateImage">;

const CategoryForm: React.FC<CategoryFormProps> = ({
  open,
  modal,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm<CategoryFormValues>();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");

  useEffect(() => {
    if (!open) return;

    if (modal) {
      form.setFieldsValue({
        name: modal.name ?? "",
        slug: modal.slug ?? "",
        description: modal.description ?? "",
        isActive: modal.isActive ?? true,
      });
      const previewUrl = resolveProductImageUrl(modal.cateImage);
      setFileList(
        previewUrl
          ? [
              {
                uid: String(modal.id),
                name: "category-image",
                status: "done",
                url: previewUrl,
              },
            ]
          : []
      );
      setSelectedFile(null);
    } else {
      form.resetFields();
      form.setFieldsValue({
        name: "",
        slug: "",
        description: "",
        isActive: true,
      });
      setFileList([]);
      setSelectedFile(null);
    }
  }, [open, modal, form]);

  const handleBeforeUpload: UploadProps["beforeUpload"] = (file) => {
    const ext = file.name.toLowerCase();
    const validExt =
      ALLOWED_IMAGE_TYPES.includes(file.type) ||
      /\.(jpe?g|png|webp)$/.test(ext);
    if (!validExt) {
      message.error("Invalid image format (allowed: .jpg, .jpeg, .png, .webp)");
      return Upload.LIST_IGNORE;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      message.error("Image size must be 5MB or smaller");
      return Upload.LIST_IGNORE;
    }
    return false;
  };

  const handleUploadChange: UploadProps["onChange"] = ({
    fileList: newFileList,
  }) => {
    setFileList(newFileList);
    const origin = newFileList[0]?.originFileObj;
    if (origin) {
      setSelectedFile(origin);
    } else if (newFileList.length === 0) {
      setSelectedFile(null);
    }
  };

  const handlePreview = async (file: UploadFile) => {
    let src = file.url || file.thumbUrl || "";
    if (!src && file.originFileObj) {
      src = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file.originFileObj as File);
        reader.onload = () => resolve(String(reader.result ?? ""));
        reader.onerror = () => reject(new Error("Failed to read file"));
      });
    }
    if (!src) return;
    setPreviewImage(src);
    setPreviewOpen(true);
  };

  const handleFinish = async (values: CategoryFormValues) => {
    try {
      setLoading(true);
      const payload: CategoryPayload = {
        name: values.name.trim(),
        slug: values.slug.trim(),
        description: values.description?.trim() ?? "",
        isActive: Boolean(values.isActive),
        cateImage: selectedFile,
      };

      if (modal && modal.id > 0) {
        await CategoryService.putCategory(modal.id, payload);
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
    <>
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

        <Form.Item
          label="Category Image"
          extra={
            modal?.cateImage && !selectedFile
              ? "Upload a new image to replace the current one (.jpg, .jpeg, .png, .webp, max 5MB)."
              : "Optional. Upload an image (.jpg, .jpeg, .png, .webp, max 5MB)."
          }
        >
          <Upload
            listType="picture-card"
            maxCount={1}
            fileList={fileList}
            beforeUpload={handleBeforeUpload}
            onChange={handleUploadChange}
            onPreview={handlePreview}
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

      <Modal
        open={previewOpen}
        title="Category Image Preview"
        footer={null}
        onCancel={() => setPreviewOpen(false)}
      >
        <img
          alt="Category preview"
          className="max-h-96 w-full rounded-lg object-contain"
          src={previewImage}
        />
      </Modal>
    </>
  );
};

export default CategoryForm;
