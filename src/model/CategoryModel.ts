export interface CategoryModel {
    id: number;
    name: string;
    slug: string;
    cateImage?: string | null;
    description: string;
    isActive: boolean;
}

export interface CategoryPayload {
    name: string;
    slug: string;
    description?: string;
    isActive: boolean;
    cateImage?: File | null;
}
