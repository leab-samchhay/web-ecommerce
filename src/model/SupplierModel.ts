export interface SupplierModel {
  id: number;
  supplierName: string;
  companyName: string;
  contactPerson: string | null;
  phone: string;
  email: string;
  address: string | null;
  isActive: boolean;
  createAt: string | null;
  updateAt: string | null;
}

export interface SupplierRequestModel {
  supplierName: string;
  companyName: string;
  contactPerson?: string | null;
  phone: string;
  email: string;
  address?: string | null;
  isActive: boolean;
}
