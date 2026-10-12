import { CollabUpdatePayload } from '@/domain/entities/collab.entity';
import { ICollabRepository } from '@/domain/repositories/collab.repository';

export class CollabUseCases {
  constructor(private readonly collabRepo: ICollabRepository) {}

  async loadDocument(workspaceId: string, objectId: string) {
    return this.collabRepo.getDocument(workspaceId, objectId);
  }

  async sendUpdate(payload: CollabUpdatePayload) {
    return this.collabRepo.sendWebUpdate(payload);
  }

  connectRealtime(
    objectId: string,
    workspaceId: string,
    onUpdate: (update: Uint8Array) => void,
  ) {
    return this.collabRepo.connectWebSocket(objectId, workspaceId, onUpdate);
  }
}
