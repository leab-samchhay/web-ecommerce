export interface StockMovementModel {
  id: number;
  productId: number;
  productName: string | null;
  productSku: string | null;
  movementType: string | null;
  quantityIn: number;
  quantityOut: number;
  balanceBefore: number;
  balanceAfter: number;
  referenceType: string | null;
  referenceId: number | null;
  createAt: string;
}
