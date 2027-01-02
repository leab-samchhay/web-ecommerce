import { RotateCcw, ShieldCheck, Truck } from "lucide-react";
import type { ProductSpecificationItem } from "../../../model/ProductModel";

export type DetailTab = "description" | "specifications" | "delivery";

interface ProductDetailTabsProps {
  description?: string;
  specifications: ProductSpecificationItem[];
  activeTab: DetailTab;
  onChangeTab: (tab: DetailTab) => void;
}

const TAB_ITEMS: { key: DetailTab; label: string }[] = [
  { key: "description", label: "Description" },
  { key: "specifications", label: "Specifications" },
  { key: "delivery", label: "Delivery & Returns" },
];

const SpecificationsTable = ({
  specifications,
}: {
  specifications: ProductSpecificationItem[];
}) => (
  <div className="overflow-hidden rounded-xl border border-slate-200/80">
    <table className="w-full text-left text-sm">
      <tbody className="divide-y divide-slate-100">
        {specifications.map((spec, idx) => (
          <tr key={spec.id ?? idx} className="bg-white">
            <th className="w-2/5 bg-slate-50/70 px-4 py-3 font-medium text-slate-600">
              {spec.specName}
            </th>
            <td className="px-4 py-3 text-slate-800">{spec.specValue}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const ProductDetailTabs = ({
  description,
  specifications,
  activeTab,
  onChangeTab,
}: ProductDetailTabsProps) => {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 lg:col-span-8">
      <div className="flex gap-6 border-b border-slate-200">
        {TAB_ITEMS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onChangeTab(tab.key)}
              className={`cursor-pointer border-b-2 pb-3 text-sm font-semibold transition ${
                active
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="pt-5">
        {activeTab === "description" && (
          <div className="space-y-6">
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {description?.trim() ||
                "Designed with quality materials and reliable performance for everyday use."}
            </p>
            {specifications.length > 0 && (
              <SpecificationsTable specifications={specifications} />
            )}
          </div>
        )}

        {activeTab === "specifications" && (
          <>
            {specifications.length > 0 ? (
              <SpecificationsTable specifications={specifications} />
            ) : (
              <p className="text-sm text-slate-500">
                No specifications listed for this product.
              </p>
            )}
          </>
        )}

        {activeTab === "delivery" && (
          <div className="space-y-3 text-sm text-slate-600">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 shrink-0 text-blue-600" size={18} />
              <p>
                Orders are dispatched promptly with nationwide shipping and
                tracking support.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <RotateCcw className="mt-0.5 shrink-0 text-blue-600" size={18} />
              <p>
                7-day easy return guarantee for unused items in original
                packaging.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 shrink-0 text-blue-600" size={18} />
              <p>100% genuine product quality verified by our store team.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetailTabs;
