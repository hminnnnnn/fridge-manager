export type Category = '육류' | '해산물' | '채소' | '과일' | '유제품' | '냉동' | '양념' | '음료' | '기타'
export type StorageType = '냉장' | '냉동' | '실온'
export type Unit = '개' | 'g' | 'ml' | '팩' | '봉' | '병' | '캔' | '박스'
export type ItemStatus = 'fresh' | 'expiring_soon' | 'expired' | 'consumed'

export interface FridgeItem {
  id: string; user_id: string; name: string; category: Category; quantity: number;
  unit: Unit; purchase_date: string; expiry_date: string; storage_type: StorageType;
  memo: string | null; consumed_at: string | null; scan_id: string | null;
  created_at: string; updated_at: string;
}

export interface FridgeItemWithStatus extends FridgeItem {
  status: ItemStatus; days_until_expiry: number;
}

export interface ScanResult { scan_id: string; items: ScannedItem[]; source: string; }

export interface ScannedItem {
  name: string; quantity: number; unit: Unit; price: number | null;
  category: Category; storage_type: StorageType;
}

export interface DashboardStats { total: number; expiring_soon: number; expired: number; }
