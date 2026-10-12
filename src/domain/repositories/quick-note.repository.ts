import { QuickNote } from '../entities/quick-note.entity';

export interface IQuickNoteRepository {
  listQuickNotes(workspaceId: string): Promise<QuickNote[]>;
  createQuickNote(workspaceId: string, text: string): Promise<QuickNote>;
  updateQuickNote(workspaceId: string, quickNoteId: string, text: string): Promise<QuickNote>;
  deleteQuickNote(workspaceId: string, quickNoteId: string): Promise<void>;
}
