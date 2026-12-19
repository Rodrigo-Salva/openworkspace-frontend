import { CollabDocument, CollabUpdatePayload } from '@/domain/entities/collab.entity';
import { ICollabRepository } from '@/domain/repositories/collab.repository';
import { apiClient } from '../http/api-client';
import { tokenStorage } from '../storage/token-storage';

export class HttpCollabRepository implements ICollabRepository {
  async getDocument(workspaceId: string, objectId: string): Promise<CollabDocument> {
    const data: any = await apiClient.get(
      `/api/workspace/v1/${workspaceId}/collab/${objectId}`,
    );

    return {
      objectId: data.object_id || objectId,
      workspaceId,
      docState: data.encode_collab?.doc_state || [],
      version: data.encode_collab?.version || 1,
    };
  }

  async sendWebUpdate(payload: CollabUpdatePayload): Promise<void> {
    await apiClient.post(
      `/api/workspace/v1/${payload.workspaceId}/collab/${payload.objectId}/web-update`,
      {
        collab_type: 0,
        doc_state: payload.docState,
      },
    );
  }

  connectWebSocket(
    objectId: string,
    workspaceId: string,
    onUpdate: (update: Uint8Array) => void,
  ): () => void {
    if (typeof window === 'undefined') return () => {};

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001/ws/v2';
    const token = tokenStorage.getAccessToken();
    const urlWithParams = `${wsUrl}?objectId=${objectId}&workspaceId=${workspaceId}${
      token ? `&token=${token}` : ''
    }`;

    let socket: WebSocket | null = null;
    let isClosed = false;

    try {
      socket = new WebSocket(urlWithParams);

      socket.binaryType = 'arraybuffer';

      socket.onopen = () => {
        // Send initial ping or subscribe
        socket?.send(JSON.stringify({ event: 'ping' }));
      };

      socket.onmessage = (event) => {
        if (event.data instanceof ArrayBuffer) {
          onUpdate(new Uint8Array(event.data));
        } else if (typeof event.data === 'string') {
          try {
            const parsed = JSON.parse(event.data);
            if (parsed.event === 'collab_update' && Array.isArray(parsed.data)) {
              onUpdate(new Uint8Array(parsed.data));
            }
          } catch {
            // Not JSON
          }
        }
      };

      socket.onerror = () => {
        // Handled silently
      };

      socket.onclose = () => {
        // Reconnection logic could go here
      };
    } catch {
      // WS fallback
    }

    return () => {
      isClosed = true;
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }
}
