import { CollabDocument, CollabUpdatePayload } from '../entities/collab.entity';

export interface ICollabRepository {
  getDocument(workspaceId: string, objectId: string): Promise<CollabDocument>;
  sendWebUpdate(payload: CollabUpdatePayload): Promise<void>;
  connectWebSocket(
    objectId: string,
    workspaceId: string,
    onUpdate: (update: Uint8Array) => void,
  ): () => void; // Returns unsubscribe / close function
}
