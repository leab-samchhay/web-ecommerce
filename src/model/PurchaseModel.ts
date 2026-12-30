export type PurchaseStatus = "Pending" | "Partial" | "Received" | "Cancelled";

export interface PurchaseDetailModel {
  purchaseDetailId: number;
  purchaseId: number;
  productId: number;
  productName: string | null;
  productSku: string | null;
  currentStock: number;
  quantity: number;
  receivedQuantity: number;
  remainingQuantity: number;
  unitCost: number;
  subTotal: number;
}

export interface PurchaseModel {
  purchaseId: number;
  supplierId: number;
  supplierName: string | null;
  companyName: string | null;
  supplierPhone: string | null;
  supplierEmail: string | null;
  invoiceNumber: string;
  totalAmount: number;
  status: PurchaseStatus;
  purchaseDate: string;
  receivedDate: string | null;
  note: string | null;
  createdAt: string;
  totalOrderedQuantity: number;
  totalReceivedQuantity: number;
  purchaseDetails: PurchaseDetailModel[];
}

export interface PurchaseDetailItemRequest {
  productId: number;
  quantity: number;
  unitCost: number;
}

export interface PurchaseRequestModel {
  supplierId: number;
  invoiceNumber?: string | null;
  purchaseDate?: string | null;
  note?: string | null;
  items: PurchaseDetailItemRequest[];
}

export interface ReceivePurchaseItemRequest {
  purchaseDetailId: number;
  receiveQuantity: number;
}

export interface ReceivePurchaseRequestModel {
  receivedDate?: string | null;
  note?: string | null;
  items: ReceivePurchaseItemRequest[];
}
