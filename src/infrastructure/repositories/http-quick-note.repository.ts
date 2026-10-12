import { QuickNote } from '@/domain/entities/quick-note.entity';
import { IQuickNoteRepository } from '@/domain/repositories/quick-note.repository';
import { apiClient } from '../http/api-client';

export class HttpQuickNoteRepository implements IQuickNoteRepository {
  async listQuickNotes(workspaceId: string): Promise<QuickNote[]> {
    const list: any = await apiClient.get(`/api/workspace/${workspaceId}/quick-note`);
    return (list || []).map((n: any) => ({
      quickNoteId: n.quick_note_id || n.quickNoteId,
      workspaceId,
      data: n.data || { text: '' },
      createdAt: n.created_at || n.createdAt,
      updatedAt: n.updated_at || n.updatedAt,
    }));
  }

  async createQuickNote(workspaceId: string, text: string): Promise<QuickNote> {
    const n: any = await apiClient.post(`/api/workspace/${workspaceId}/quick-note`, {
      data: { text },
    });
    return {
      quickNoteId: n.quick_note_id || n.quickNoteId,
      workspaceId,
      data: n.data || { text },
      createdAt: n.created_at || new Date().toISOString(),
      updatedAt: n.updated_at || new Date().toISOString(),
    };
  }

  async updateQuickNote(
    workspaceId: string,
    quickNoteId: string,
    text: string,
  ): Promise<QuickNote> {
    const n: any = await apiClient.put(
      `/api/workspace/${workspaceId}/quick-note/${quickNoteId}`,
      {
        data: { text },
      },
    );
    return {
      quickNoteId: n.quick_note_id || quickNoteId,
      workspaceId,
      data: n.data || { text },
      createdAt: n.created_at,
      updatedAt: n.updated_at,
    };
  }

  async deleteQuickNote(workspaceId: string, quickNoteId: string): Promise<void> {
    await apiClient.delete(`/api/workspace/${workspaceId}/quick-note/${quickNoteId}`);
  }
}
