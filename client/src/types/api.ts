/** Type-only contracts for the existing RIPT Rental API. */

export type RoomCategory = "lodging" | "service-apartment" | "house";

export type RoomStatus =
  | "available"
  | "rented"
  | "maintenance"
  | "hidden"
  | "deleted";

export interface Room {
  _id?: string;
  id?: string;
  title: string;
  /** The API also accepts legacy category names. */
  category: string;
  categoryGroup?: RoomCategory;
  price: number;
  district: string;
  image?: string;
  images?: string[];
  description?: string;
  amenities?: string[];
  area?: number;
  roomNumber?: string;
  blockId?: string | null | { _id?: string; name?: string };
  electricityPrice?: number;
  waterPrice?: number;
  serviceFee?: number;
  status?: RoomStatus;
  createdAt?: string;
  updatedAt?: string;
  desc?: string;
  img?: string;
  bedrooms?: number;
  bathrooms?: number;
  daysPosted?: number;
  isRented?: boolean;
  isAvailable?: boolean;
  currentElectricity?: number;
  currentWater?: number;
  currentTenant?: { name?: string; phone?: string; startDate?: string };
  tenant?: { name?: string; phone?: string; startDate?: string };
  blockName?: string;
  ownerName?: string;
  ownerPhone?: string;
  type?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface RoomListData {
  rooms: Room[];
  pagination: Pagination;
}

export interface ApiResponse<TData> {
  success: boolean;
  message?: string;
  data: TData;
}
