import { Package } from "lucide-react";

export interface GalleryImage {
  id: string;
  url: string;
  isPrimary: boolean;
}

interface ProductImageGalleryProps {
  productName: string;
  images: GalleryImage[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

const ProductImageGallery = ({
  productName,
  images,
  activeIndex,
  onSelectIndex,
}: ProductImageGalleryProps) => {
  const currentImage = images[activeIndex]?.url ?? "";

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row lg:col-span-6">
      {/* Thumbnails */}
      {images.length > 0 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1 sm:max-h-[460px] sm:w-20 sm:shrink-0 sm:flex-col sm:overflow-y-auto sm:pb-0">
          {images.map((img, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                aria-label={`View product image ${idx + 1}`}
                aria-current={isActive ? "true" : undefined}
                className={`h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-slate-50 p-1.5 transition-all sm:h-[72px] sm:w-full ${
                  isActive
                    ? "border-2 border-blue-600 ring-2 ring-blue-500/20"
                    : "border border-slate-200 hover:border-slate-300"
                }`}
              >
                <img
                  src={img.url}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  className="h-full w-full object-contain"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Main Image Viewer */}
      <div className="relative flex aspect-square flex-1 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/70 bg-slate-50 p-6 sm:min-h-[420px]">
        {currentImage ? (
          <img
            key={`${activeIndex}-${currentImage}`}
            src={currentImage}
            alt={productName}
            className="animate-gallery-ltr h-full max-h-[420px] w-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-300">
            <Package className="h-16 w-16 stroke-[1.3]" />
            <span className="text-sm text-slate-400">No Image Available</span>
          </div>
        )}

        {images.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-600 shadow-xs">
            {activeIndex + 1} / {images.length}
          </span>
        )}
      </div>
    </div>
  );
};

export default ProductImageGallery;
