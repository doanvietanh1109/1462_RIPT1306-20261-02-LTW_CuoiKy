import type { AsyncThunk, Reducer } from "@reduxjs/toolkit";
import type { Room } from "../../types/api";

export interface RoomQuery {
  [key: string]: string | number | boolean | undefined;
}

export interface MotelBlockRecord {
  _id: string;
  name: string;
  address?: string;
  description?: string;
  ownerId?: string;
}

export interface RoomPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface RoomSliceState {
  blocks: MotelBlockRecord[];
  rooms: Room[];
  items: Room[];
  contracts: Array<Record<string, unknown>>;
  contractsLoading: boolean;
  contractsError: string | null;
  pagination: RoomPagination;
  filters: {
    search: string;
    minPrice: string;
    maxPrice: string;
    minArea: string;
    maxArea: string;
    blockId: string;
    status: string;
    category: string;
  };
  loading: boolean;
  error: string | null;
}

export const fetchMotelBlocks: AsyncThunk<MotelBlockRecord[], RoomQuery | void, object>;
export const createMotelBlockThunk: AsyncThunk<MotelBlockRecord, object, object>;
export const updateMotelBlockThunk: AsyncThunk<MotelBlockRecord, { id: string; payload: object }, object>;
export const deleteMotelBlockThunk: AsyncThunk<string, string, object>;
export const fetchRooms: AsyncThunk<{ rooms: Room[]; pagination: RoomPagination }, RoomQuery | void, object>;
export const fetchRoomsThunk: typeof fetchRooms;
export const createRoomThunk: AsyncThunk<Room, object, object>;
export const updateRoomThunk: AsyncThunk<Room, { id: string; payload?: object; roomData?: object }, object>;
export const deleteRoomThunk: AsyncThunk<string, string, object>;
export const fetchContracts: AsyncThunk<Array<Record<string, unknown>>, RoomQuery | void, object>;
export const createContractThunk: AsyncThunk<Record<string, unknown>, object, object>;
export const terminateContractThunk: AsyncThunk<Record<string, unknown>, string, object>;

export const setRoomFilters: (filters: Partial<RoomSliceState["filters"]>) => { type: string; payload: Partial<RoomSliceState["filters"]> };
export const resetRoomFilters: () => { type: string };
export const clearRoomError: () => { type: string };
declare const roomReducer: Reducer<RoomSliceState>;
export default roomReducer;
