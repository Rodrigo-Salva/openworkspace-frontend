export interface CollabDocument {
  objectId: string;
  workspaceId: string;
  docState: number[]; // Uint8Array serialized as array
  version: number;
}

export interface CollabUpdatePayload {
  objectId: string;
  workspaceId: string;
  docState: number[];
}
