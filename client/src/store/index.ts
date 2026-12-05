import { configureStore } from "@reduxjs/toolkit";
import roomReducer from "./slices/roomSlice";
import invoiceReducer from "./slices/invoiceSlice";

export const store = configureStore({
  reducer: {
    rooms: roomReducer,
    invoices: invoiceReducer,
  },
});

interface TenantSummary {
  name?: string;
  phone?: string;
  startDate?: string;
}

interface BlockSummary {
  _id: string;
  name: string;
}

interface RoomRecord {
  _id: string;
  id?: string;
  title: string;
  category?: string;
  type?: string;
  categoryGroup?: string;
  price: number;
  area?: number;
  district?: string;
  description?: string;
  desc?: string;
  image?: string;
  img?: string;
  images?: string[];
  amenities?: string[];
  status?: string;
  isRented?: boolean;
  isAvailable?: boolean;
  blockId?: string | BlockSummary;
  blockName?: string;
  roomNumber?: string;
  bedrooms?: number;
  bathrooms?: number;
  electricityPrice?: number;
  waterPrice?: number;
  serviceFee?: number;
  currentElectricity?: number;
  currentWater?: number;
  currentTenant?: TenantSummary;
  tenant?: TenantSummary;
  ownerName?: string;
  ownerPhone?: string;
  [field: string]: unknown;
}

interface InvoiceRecord {
  _id: string;
  id?: string;
  status: string;
  roomId?: string | { roomNumber?: string; title?: string };
  tenantId?: string | { name?: string };
  contractId?: string | { tenantName?: string };
  amount?: number;
  totalAmount?: number;
  dueDate?: string;
  invoiceCode?: string;
  roomNumber?: string;
  roomTitle?: string;
  roomDistrict?: string;
  tenantName?: string;
  tenantEmail?: string;
  tenantPhone?: string;
  month?: number;
  year?: number;
  electricityCost?: number;
  electricityUsage?: number;
  waterCost?: number;
  waterUsage?: number;
  serviceFee?: number;
  paidAt?: string;
  paymentConfirmationStatus?: string;
  paymentRejectionReason?: string;
  paymentSubmittedAt?: string;
  createdAt?: string;
  [field: string]: unknown;
}

interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface RoomSliceState {
  items: RoomRecord[];
  rooms: RoomRecord[];
  blocks: BlockSummary[];
  loading: boolean;
  error: string | null;
}

interface DashboardStats {
  roomStatusCounts: { available?: number; rented?: number; maintenance?: number; total?: number };
  unpaidRooms: Array<{
    _id: string;
    roomId?: string;
    roomNumber?: string;
    roomTitle?: string;
    tenantName?: string;
    tenantEmail?: string;
    tenantPhone?: string;
    unpaidInvoicesCount?: number;
    totalDebtAmount?: number;
    invoices?: Array<{ invoiceId?: string }>;
  }>;
  monthlyRevenue: Array<{ month: string; amount?: number; total?: number }>;
  totalRevenueAllTime: number;
  totalUnpaidDebt: number;
}

interface InvoiceSliceState {
  invoices: InvoiceRecord[];
  loading: boolean;
  pagination: PaginationState;
  dashboardStats: DashboardStats;
}

export type RootState = ReturnType<typeof store.getState> & {
  rooms: RoomSliceState;
  invoices: InvoiceSliceState;
};
export type AppDispatch = typeof store.dispatch;
