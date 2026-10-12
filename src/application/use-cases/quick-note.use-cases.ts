import { IQuickNoteRepository } from '@/domain/repositories/quick-note.repository';

export class QuickNoteUseCases {
  constructor(private readonly quickNoteRepo: IQuickNoteRepository) {}

  async list(workspaceId: string) {
    return this.quickNoteRepo.listQuickNotes(workspaceId);
  }

  async create(workspaceId: string, text: string) {
    return this.quickNoteRepo.createQuickNote(workspaceId, text);
  }

  async update(workspaceId: string, quickNoteId: string, text: string) {
    return this.quickNoteRepo.updateQuickNote(workspaceId, quickNoteId, text);
  }

  async delete(workspaceId: string, quickNoteId: string) {
    return this.quickNoteRepo.deleteQuickNote(workspaceId, quickNoteId);
  }
}
