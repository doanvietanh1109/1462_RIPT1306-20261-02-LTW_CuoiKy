import type { AsyncThunk, Reducer } from "@reduxjs/toolkit";
import type { RoomQuery } from "./roomSlice";

export interface InvoiceRecord {
  _id: string;
  id?: string;
  status: string;
  invoiceCode?: string;
  roomId?: string | { roomNumber?: string; title?: string };
  tenantId?: string | { name?: string };
  contractId?: string | { tenantName?: string };
  roomPrice?: number;
  electricityCost?: number;
  electricityUsage?: number;
  waterCost?: number;
  waterUsage?: number;
  serviceFee?: number;
  month?: number;
  year?: number;
  amount?: number;
  totalAmount?: number;
  dueDate?: string;
  roomNumber?: string;
  roomTitle?: string;
  tenantName?: string;
  tenantEmail?: string;
  tenantPhone?: string;
  paymentConfirmationStatus?: string;
  paymentRejectionReason?: string;
  paymentSubmittedAt?: string;
  paidAt?: string;
  createdAt?: string;
}

export interface InvoicePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface InvoiceSliceState {
  invoices: InvoiceRecord[];
  pagination: InvoicePagination;
  meterSheet: { month: number; year: number; rows: Array<Record<string, unknown>> };
  dashboardStats: {
    roomStatusCounts: { available: number; rented: number; maintenance: number; total: number };
    availableRoomsList: Array<{ _id: string; title: string; roomNumber?: string; price?: number }>;
    unpaidRooms: Array<{ _id: string; roomId?: string; roomNumber?: string; roomTitle?: string; tenantName?: string; tenantEmail?: string; tenantPhone?: string; unpaidInvoicesCount?: number; totalDebtAmount?: number; invoices?: Array<{ invoiceId?: string }> }>;
    monthlyRevenue: Array<{ month: string; amount?: number; total?: number }>;
    totalRevenueAllTime: number;
    totalUnpaidDebt: number;
  };
  loading: boolean;
  error: string | null;
  serverRowErrors: Record<string, string>;
}

export const fetchDashboardAggregations: AsyncThunk<InvoiceSliceState["dashboardStats"], void, object>;
export const fetchMeterSheet: AsyncThunk<InvoiceSliceState["meterSheet"], { month: number; year: number }, object>;
export const saveBatchMetersThunk: AsyncThunk<Record<string, unknown>, object, object>;
export const fetchInvoices: AsyncThunk<{ invoices: InvoiceRecord[]; pagination?: InvoicePagination }, RoomQuery | void, object>;
export const markInvoicePaidThunk: AsyncThunk<InvoiceRecord, string, object>;
export const sendReminderThunk: AsyncThunk<{ id: string; message: string; data: unknown }, string, object>;
export const updateMeterRowField: (payload: { roomId: string; field: string; value: string | number }) => { type: string; payload: { roomId: string; field: string; value: string | number } };
export const clearInvoiceError: () => { type: string };
declare const invoiceReducer: Reducer<InvoiceSliceState>;
export default invoiceReducer;
