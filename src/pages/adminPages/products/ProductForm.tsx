import React, { useEffect, useState } from "react";
import { Button, Input, InputNumber, message, Select, Switch } from "antd";
import type { ProductModel } from "../../../model/ProductModel";
import { ProductService } from "../../../services/ProductService";
import { CategoryService } from "../../../services/CategoryService";
import type { CategoryModel } from "../../../model/CategoryModel";

const { TextArea } = Input;

interface ProductFormProps {
    open: boolean;
    modal: ProductModel | null;
    onClose: () => void;
    onSuccess: () => void;
}

const emptyProduct: ProductModel = {
    id: 0,
    name: "",
    sku: "",
    description: "",
    price: 0,
    stock: 0,
    isActive: true,
    createdAt: "",
    categoryId: 0,
};


const ProductForm: React.FC<ProductFormProps> = ({ open, modal, onClose, onSuccess }) => {
    const [form, setForm] = useState<ProductModel>(emptyProduct);
    const [loading, setLoading] = useState(false);
    const [category,setCategory] = useState<CategoryModel []>([]);

    const fetchCategory = async ()=>{
        try{
            setLoading(true);
            const res = await CategoryService.getCategoryAll();
            setCategory(res.data.data.data);
        }
        catch(err){
            console.log(err);
        }
        finally{
            setLoading(false);
        }
    }

    // Sync modal prop into form state whenever modal opens or selected product changes
    useEffect(() => {
        if (open) {
            setForm(modal ? { ...modal } : emptyProduct);
        }
    }, [open, modal]);

    useEffect(() =>{
        fetchCategory();
    },[]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            setLoading(true);
            if (form.id > 0) {
                await ProductService.putProduct(form);
                message.success("Product updated successfully");
            } else {
                const payload = {
                    name: form.name,
                    sku: form.sku,
                    description: form.description,
                    price: Number(form.price),
                    stock: Number(form.stock),
                    isActive: form.isActive,
                    createdAt: form.createdAt || new Date().toISOString(),
                    categoryId: Number(form.categoryId),
                };

                await ProductService.postProduct(payload);
                message.success("Product created successfully");
            }
            onSuccess();
            onClose();
        } catch (err) {
            console.error("Save product error:", err);
            message.error("Failed to save product");
        } finally {
            setLoading(false);
        }
    };


    // Replace with real categories from your CategoryService
    const categoryOptions = (category ?? [] )
        .filter((items) => items.isActive)
        .map((items) => ({
            label : items.name,
            value : items.id
        }))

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
                <label htmlFor="sku" className="block mb-1">SKU</label>
                <Input
                    id="sku"
                    name="sku"
                    value={form.sku}
                    onChange={handleChange}
                    placeholder="Input SKU"
                    required
                />
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label htmlFor="price" className="block mb-1">Price</label>
                    <InputNumber
                        id="price"
                        min={0}
                        step={0.01}
                        style={{ width: "100%" }}
                        value={form.price}
                        onChange={(val) => setForm((prev) => ({ ...prev, price: val ?? 0 }))}
                        placeholder="0.00"
                    />
                </div>

                <div>
                    <label htmlFor="stock" className="block mb-1">Stock</label>
                    <InputNumber
                        id="stock"
                        min={0}
                        precision={0}
                        style={{ width: "100%" }}
                        value={form.stock}
                        onChange={(val) => setForm((prev) => ({ ...prev, stock: val ?? 0 }))}
                        placeholder="0"
                    />
                </div>
            </div>

            <div>
                <label htmlFor="category" className="block mb-1">Category</label>
                <Select
                    id="category"
                    style={{ width: "100%" }}
                    placeholder="Select a category"
                    value={form.categoryId || undefined}
                    options={categoryOptions}
                    onChange={(value) => setForm((prev) => ({ ...prev, categoryId: value }))}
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
                    placeholder="Enter product description"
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

export default ProductForm;