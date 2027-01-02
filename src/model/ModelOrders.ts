export interface PlaceOrderPayload {
  userId: string;
  addressId?: number | null;
  recipientName?: string;
  phone?: string;
  addressLine?: string;
  city?: string;
  country?: string;
  paymentMethod: string; // "COD" | "ABA" | "KHQR"
  shippingFee?: number;
  discountAmount?: number;
}

export interface UpdateOrderStatusPayload {
  changedBy: string;
  trackingNumber?: string;
}

export interface SettlePaymentPayload {
  orderId: number;
  transactionRef?: string;
}

export interface OrderSummary {
  id: number;
  orderNumber: string;
  userId?: string;
  addressSnapshot?: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

export interface OrderDetail extends OrderSummary {
    subTotal: number;
    discountAmount: number;
    shippingFee: number;
    items: {
        id: number;
        productId: number;
        phoneNameSnapshot: string;
        unitPrice: number;
        quantity: number;
        lineTotal: number;
    }[];
    payments: {
        id: number;
        provider: string;
        transactionRef?: string;
        amount: number;
        status: string;
        paidAt?: string;
    }[];
    statusHistories: {
        oldStatus?: string;
        newStatus: string;
        changedBy: string;
        changedAt: string;
    }[];
}