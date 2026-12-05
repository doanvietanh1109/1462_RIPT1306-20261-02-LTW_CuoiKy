import type { Room } from "../types/api";

interface BookingUser {
  _id?: string;
  phone?: string;
}

interface BookingResult {
  contract: Record<string, unknown>;
  fromApi: true;
}

export function createContractFromBooking(input: {
  room: Room;
  user: BookingUser | null | undefined;
  tenantPhone?: string;
  identityCard?: string;
  startDate?: string;
  durationMonths?: number;
  finalPrice?: number;
  couponCode?: string;
}): Promise<BookingResult>;
