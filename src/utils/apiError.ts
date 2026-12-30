const ASSET_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5023/api"
).replace(/\/api\/?$/, "");

export const resolveProductImageUrl = (
  imageUrl: File | string | null | undefined
): string => {
  if (typeof imageUrl !== "string" || !imageUrl.trim()) {
    return "";
  }
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }

  let cleanPath = imageUrl.replace(/^\/+/, "");
  if (
    cleanPath.startsWith("uploads/") &&
    !cleanPath.startsWith("uploads/ProductImages/") &&
    !cleanPath.startsWith("uploads/Banners/") &&
    !cleanPath.startsWith("uploads/CateImage/")
  ) {
    cleanPath = cleanPath.replace(/^uploads\//, "uploads/ProductImages/");
  } else if (!cleanPath.includes("/")) {
    cleanPath = `uploads/ProductImages/${cleanPath}`;
  }

  return `${ASSET_BASE_URL}/${cleanPath}`;
};

export const extractApiErrorMessage = (
  err: unknown,
  fallback: string
): string => {
  const axiosErr = err as {
    message?: string;
    response?: {
      data?:
        | {
            message?: string;
            title?: string;
            errors?: Record<string, string[]>;
          }
        | string;
    };
  };
  const data = axiosErr.response?.data;
  const validationErrors =
    data && typeof data === "object" && data.errors
      ? Object.values(data.errors).flat().join(" ")
      : "";

  return (
    (typeof data === "string"
      ? data
      : data?.message || validationErrors || data?.title) ||
    axiosErr.message ||
    fallback
  );
};
