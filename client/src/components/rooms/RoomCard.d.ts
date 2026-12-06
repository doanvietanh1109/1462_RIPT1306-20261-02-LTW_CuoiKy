import type { ReactElement } from "react";
import type { Room } from "../../types/api";

export interface RoomCardProps {
  room: Room;
  initialBookmarked?: boolean;
  onBookmarkChange?: (roomId: string, bookmarked: boolean) => void;
}

export function RoomCard(props: RoomCardProps): ReactElement;
export function getSavedRoomsFromStorage(userEmail?: string): string[];
export function setSavedRoomsToStorage(userEmail: string | undefined, list: string[]): void;
export { resolveRoomImageUrl } from "../../utils/roomImages";
