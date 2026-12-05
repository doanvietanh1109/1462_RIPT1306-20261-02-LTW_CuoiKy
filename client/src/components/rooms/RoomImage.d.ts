import type { ImgHTMLAttributes, ReactElement, SyntheticEvent } from "react";
import type { Room } from "../../types/api";

export interface RoomImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "onError"> {
  room: Room;
  src?: string;
  onError?: (event: SyntheticEvent<HTMLImageElement>) => void;
}

export function RoomImage(props: RoomImageProps): ReactElement;
