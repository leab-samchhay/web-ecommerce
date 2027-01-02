export interface AddressPayload {
  userId: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  city: string;
  country: string;
  isDefault?: boolean;
}

export interface AddressModel extends AddressPayload {
  id: number;
}