export type AssetStatus = "active" | "broken" | "repairing" | "retired";

export interface Asset {
  id: string;
  category_id?: string;
  name: string;
  description?: string;
  brand?: string;
  model?: string;
  serial_number?: string;
  price?: number;
  purchased_at?: string;
  warranty_expires_at?: string;
  status: AssetStatus;
  location?: string;
  image_url?: string;
  created_at: string;
}
