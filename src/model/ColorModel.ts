export interface ColorModel {
  id: number;
  name: string;
  hexCode: string | null;
  status: number;
  createdAt: string;
  updatedAt: string;
}

export interface ColorRequestModel {
  name: string;
  hexCode: string | null;
  status: number;
}
