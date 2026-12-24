import React, { useEffect, useState } from "react";
import type { ProductImageModel } from "../../../model/ProductImageModel";
import { Button, message, Select, Switch, Upload } from "antd";
import type { GetProp, UploadFile, UploadProps } from "antd";
import ImgCrop from "antd-img-crop";
import {
    extractApiErrorMessage,
    fetchExistingImageAsFile,
    ProductImageService,
    resolveProductImageUrl,
} from "../../../services/ProductImageService";
import { ProductService } from "../../../services/ProductService";
import type { ProductModel } from "../../../model/ProductModel";
import type { ApiResponse } from "../../../api/apiResponse";
import type { PagedResponse } from "../../../api/pageResponse";

interface ProductImageProp {
    open: boolean;
    modal: ProductImageModel | null;
    onClose: () => void;
    onSuccess: () => void;
}

const emptyProductImage: ProductImageModel = {
    id: 0,
    productId: 0,
    imageUrl: "",
    isPrimary: true,
    productResponse: undefined,
};

type FileType = Parameters<GetProp<UploadProps, "beforeUpload">>[0];

const extractProductList = (res: unknown): ProductModel[] => {
    const body = (res as { data?: ApiResponse<PagedResponse<ProductModel>> | PagedResponse<ProductModel> | ProductModel[] })?.data;
    if (Array.isArray(body)) {
        return body;
    }
    if (body && "data" in body) {
        if (Array.isArray(body.data)) {
            return body.data;
        }
        if (body.data && !Array.isArray(body.data) && Array.isArray(body.data.data)) {
            return body.data.data;
        }
    }
    return [];
};

const ProductImageForm: React.FC<ProductImageProp> = ({ open, modal, onClose, onSuccess }) => {
    const [form, setForm] = useState<ProductImageModel>(emptyProductImage);
    const [loading, setLoading] = useState(false);
    const [productLoading, setProductLoading] = useState(false);
    const [productData, setProductData] = useState<ProductModel[]>([]);
    const [fileList, setFileList] = useState<UploadFile[]>([]);

    const fetchProduct = async () => {
        try {
            setProductLoading(true);
            const res = await ProductService.getAllProducts();
            setProductData(extractProductList(res));
        } catch (err) {
            console.error("Fetch products error:", err);
        } finally {
            setProductLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            if (modal) {
                setForm({
                    ...modal,
                    productId: modal.productId || modal.productResponse?.id || 0,
                });
                const previewUrl = resolveProductImageUrl(modal.imageUrl);
                setFileList(
                    previewUrl
                        ? [
                              {
                                  uid: String(modal.id || "-1"),
                                  name: "image",
                                  status: "done",
                                  url: previewUrl,
                              },
                          ]
                        : []
                );
            } else {
                setForm(emptyProductImage);
                setFileList([]);
            }
        }
    }, [open, modal]);

    useEffect(() => {
        fetchProduct();
    }, []);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!form.productId || form.productId <= 0) {
            message.error("Please select a product");
            return;
        }

        if (fileList.length === 0 || (form.id === 0 && !(form.imageUrl instanceof Blob))) {
            message.error("Please upload an image");
            return;
        }

        try {
            setLoading(true);
            if (form.id > 0) {
                let imagePayload: File | string = form.imageUrl;
                if (typeof imagePayload === "string" && imagePayload) {
                    const existingFile = await fetchExistingImageAsFile(imagePayload);
                    if (existingFile) {
                        imagePayload = existingFile;
                    }
                }

                await ProductImageService.putProductImage({
                    ...form,
                    imageUrl: imagePayload,
                });
                message.success("Product image updated successfully");
            } else {
                await ProductImageService.postProductImage({
                    productId: form.productId,
                    imageUrl: form.imageUrl,
                    isPrimary: form.isPrimary,
                });
                message.success("Product image created successfully");
            }

            onSuccess();
            onClose();
        } catch (err) {
            console.error("Save product image error:", err);
            message.error(extractApiErrorMessage(err, "Failed to save product image"));
        } finally {
            setLoading(false);
        }
    };

    const productOptions = (productData ?? [])
        .filter((item) => item.isActive || item.id === form.productId)
        .map((item) => ({
            label: `${item.id} - ${item.name}`,
            value: item.id,
        }));

    const handleUploadChange: UploadProps["onChange"] = ({ fileList: newFileList }) => {
        setFileList(newFileList);
        const selectedFile = newFileList[0]?.originFileObj;

        if (selectedFile) {
            setForm((prev) => ({ ...prev, imageUrl: selectedFile }));
        } else if (newFileList.length === 0) {
            setForm((prev) => ({ ...prev, imageUrl: "" }));
        }
    };

    const handlePreview = async (file: UploadFile) => {
        let src = file.url as string;
        if (!src && file.originFileObj) {
            src = await new Promise((resolve) => {
                const reader = new FileReader();
                reader.readAsDataURL(file.originFileObj as FileType);
                reader.onload = () => resolve(reader.result as string);
            });
        }
        if (!src) return;

        const image = new Image();
        image.src = src;
        const imgWindow = window.open(src);
        imgWindow?.document.write(image.outerHTML);
    };

    return (
        <div>
            <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                    <label htmlFor="productId" className="block mb-1">Product</label>
                    <Select
                        id="productId"
                        style={{ width: "100%" }}
                        placeholder="Select a product"
                        loading={productLoading}
                        value={form.productId || undefined}
                        options={productOptions}
                        onChange={(value: number) => setForm((prev) => ({ ...prev, productId: value }))}
                    />
                </div>

                <div>
                    <label htmlFor="isPrimary" className="block mb-1">Is Primary</label>
                    <Switch
                        id="isPrimary"
                        checked={form.isPrimary}
                        checkedChildren="true"
                        unCheckedChildren="false"
                        onChange={(checked: boolean) => setForm((prev) => ({ ...prev, isPrimary: checked }))}
                    />
                </div>

                <div>
                    <label className="block mb-1">Image</label>
                    <ImgCrop rotationSlider>
                        <Upload
                            listType="picture-card"
                            maxCount={1}
                            fileList={fileList}
                            beforeUpload={() => false}
                            onChange={handleUploadChange}
                            onPreview={handlePreview}
                        >
                            {fileList.length < 1 && "+ Upload"}
                        </Upload>
                    </ImgCrop>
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
        </div>
    );
};

export default ProductImageForm;
