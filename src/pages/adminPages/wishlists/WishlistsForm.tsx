import React, { useEffect, useState } from "react";
import { Button, Form, Input, Select, message } from "antd";
import type { AuthUserResponsModel } from "../../../model/Auth/AuthUserResponsModel";
import type { ProductModel } from "../../../model/ProductModel";
import type { WishlistsModel } from "../../../model/WishlistsModel";
import { AuthUserService } from "../../../services/auth/AuthUserService";
import { ProductService } from "../../../services/ProductService";
import { WishlistsService } from "../../../services/WishlistsService";
import { extractApiErrorMessage } from "../../../utils/apiError";

interface WishlistsFormProps {
  open: boolean;
  modal: WishlistsModel | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

interface WishlistFormValues {
  userId: string;
  productId: number;
}

const WishlistsForm: React.FC<WishlistsFormProps> = ({
  open,
  modal,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm<WishlistFormValues>();
  const [loading, setLoading] = useState(false);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [products, setProducts] = useState<ProductModel[]>([]);
  const [users, setUsers] = useState<AuthUserResponsModel[]>([]);

  useEffect(() => {
    let cancelled = false;
    const loadOptions = async () => {
      try {
        setOptionsLoading(true);
        const [prodRes, userRes] = await Promise.allSettled([
          ProductService.getAllProducts(),
          AuthUserService.getUserAll(),
        ]);

        if (cancelled) return;

        if (prodRes.status === "fulfilled" && prodRes.value.success) {
          setProducts(prodRes.value.data ?? []);
        }
        if (
          userRes.status === "fulfilled" &&
          userRes.value.data?.success !== false
        ) {
          setUsers(userRes.value.data?.data ?? []);
        }
      } finally {
        if (!cancelled) setOptionsLoading(false);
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
        userId: modal.userId,
        productId: modal.productId,
      });
    } else {
      form.resetFields();
    }
  }, [open, modal, form]);

  const handleFinish = async (values: WishlistFormValues) => {
    try {
      setLoading(true);
      const payload = {
        userId: values.userId.trim(),
        productId: Number(values.productId),
      };

      if (modal && modal.id > 0) {
        const res = await WishlistsService.putWishlists({
          ...modal,
          ...payload,
        });
        message.success(
          res.data?.message || "Wishlist entry updated successfully"
        );
      } else {
        const res = await WishlistsService.postWishlists(payload);
        message.success(
          res.data?.message || "Wishlist entry created successfully"
        );
      }

      await onSuccess();
      onClose();
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to save wishlist entry"));
    } finally {
      setLoading(false);
    }
  };

  const productOptions = products.map((p) => ({
    label: `#${p.id} - ${p.name}`,
    value: p.id,
  }));

  const userOptions = users
    .filter((u) => Boolean(u.id))
    .map((u) => ({
      label: `${u.username} (${u.email || u.id})`,
      value: u.id as string,
    }));

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish}>
      <Form.Item
        label="Customer / User"
        name="userId"
        rules={[{ required: true, message: "Please select or enter a user ID" }]}
      >
        {userOptions.length > 0 ? (
          <Select
            showSearch
            optionFilterProp="label"
            loading={optionsLoading}
            placeholder="Select a user"
            options={userOptions}
          />
        ) : (
          <Input placeholder="Enter User ID" />
        )}
      </Form.Item>

      <Form.Item
        label="Product"
        name="productId"
        rules={[{ required: true, message: "Please select a product" }]}
      >
        <Select
          showSearch
          optionFilterProp="label"
          loading={optionsLoading}
          placeholder="Select a product"
          options={productOptions}
        />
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

export default WishlistsForm;
