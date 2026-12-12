import React, { useEffect, useState } from "react";
import { Button, Input, message, Switch } from "antd";
import type { CategoryModel } from "../../../model/CategoryModel";
import { CategoryService } from "../../../services/CategoryService";

const { TextArea } = Input;

interface CategoryFormProps {
    open: boolean;
    modal: CategoryModel | null;
    onClose: () => void;
    onSuccess: () => void;
}

const emptyCategory: CategoryModel = {
    id: 0,
    name: "",
    slug: "",
    description: "",
    isActive: true,
};

const CategoryForm: React.FC<CategoryFormProps> = ({ open, modal, onClose, onSuccess }) => {
    const [form, setForm] = useState<CategoryModel>(emptyCategory);
    const [loading, setLoading] = useState(false);

    // Sync modal prop into form state whenever modal opens or selected category changes
    useEffect(() => {
        if (open) {
            setForm(modal ? { ...modal } : emptyCategory);
        }
    }, [open, modal]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            setLoading(true);
            if (form.id > 0) {
                await CategoryService.putCategory(form);
                message.success("Category updated successfully");
            } else {
                const payload = {
                    name: form.name,
                    slug: form.slug,
                    description: form.description,
                    isActive: form.isActive,
                };

                await CategoryService.postCategory(payload);
                message.success("Category created successfully");
            }
            onSuccess();
            onClose();
        } catch (err) {
            console.error("Save category error:", err);
            message.error("Failed to save category");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3">
            <div>
                <label htmlFor="name" className="block mb-1">Name</label>
                <Input
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Input name"
                    required
                />
            </div>

            <div>
                <label htmlFor="slug" className="block mb-1">Slug</label>
                <Input
                    id="slug"
                    name="slug"
                    value={form.slug}
                    onChange={handleChange}
                    placeholder="Input slug"
                    required
                />
            </div>

            <div>
                <label htmlFor="description" className="block mb-1">Description</label>
                <TextArea
                    rows={3}
                    name="description"
                    id="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Enter category description"
                    maxLength={500}
                />
            </div>

            <div>
                <label htmlFor="isActive" className="block mb-1">Status</label>
                <Switch
                    id="isActive"
                    checked={form.isActive}
                    checkedChildren="Active"
                    unCheckedChildren="Inactive"
                    onChange={(checked) => setForm((prev) => ({ ...prev, isActive: checked }))}
                />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-200">
                <Button onClick={onClose} disabled={loading}>
                    Cancel
                </Button>
                <Button type="primary" htmlType="submit" loading={loading}>
                    {form.id > 0 ? "Update" : "Create"}
                </Button>
            </div>
        </form>
    );
};

export default CategoryForm;
