import type { SyntheticEvent } from "react";
import type { Room } from "../types/api";

export const DEFAULT_ROOM_IMAGE: string;
export function getRoomId(room: Room | string | number | null | undefined): string;
export function resolveRoomImageUrl(source: string | null | undefined): string;
export function isLegacyDemoRoomImage(source: string | null | undefined): boolean;
export function getDemoRoomImage(roomOrId: Room | string | number | null | undefined): string;
export function getDemoRoomImages(roomOrId: Room | string | number | null | undefined): string[];
export function getRoomGalleryImages(room: Room | null | undefined): string[];
export function getRoomCoverImage(room: Room | null | undefined): string;
export function getRoomImageFallback(room: Room | null | undefined): string;
export function handleRoomImageError(event: SyntheticEvent<HTMLImageElement>, room: Room | null | undefined): void;
