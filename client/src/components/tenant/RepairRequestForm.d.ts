import type { ReactElement } from "react";

export interface RepairRequestPayload {
  roomId: string;
  title: string;
  description: string;
  priority: string;
  images: File[];
}

export function RepairRequestForm(props: {
  roomId: string;
  onSubmitted: (payload: RepairRequestPayload) => Promise<unknown>;
}): ReactElement;
