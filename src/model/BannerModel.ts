export interface BannerModel {
  id: number;
  badge?: string | null;
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  linkUrl?: string | null;
  buttonText?: string | null;
  bgGradient?: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BannerPayload {
  badge?: string | null;
  title: string;
  description?: string | null;
  imageFile?: File | Blob | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  linkUrl?: string | null;
  buttonText?: string | null;
  bgGradient?: string | null;
  displayOrder: number;
  isActive: boolean;
}
