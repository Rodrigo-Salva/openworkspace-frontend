export interface QuickNote {
  quickNoteId: string;
  workspaceId: string;
  data: {
    text?: string;
    blocks?: any[];
  };
  createdAt: string;
  updatedAt: string;
}
