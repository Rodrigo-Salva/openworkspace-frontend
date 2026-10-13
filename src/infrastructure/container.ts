import { AuthUseCases } from '@/application/use-cases/auth.use-cases';
import { ChatUseCases } from '@/application/use-cases/chat.use-cases';
import { CollabUseCases } from '@/application/use-cases/collab.use-cases';
import { QuickNoteUseCases } from '@/application/use-cases/quick-note.use-cases';
import { SearchUseCases } from '@/application/use-cases/search.use-cases';
import { ViewUseCases } from '@/application/use-cases/view.use-cases';
import { WorkspaceUseCases } from '@/application/use-cases/workspace.use-cases';

import { HttpAuthRepository } from './repositories/http-auth.repository';
import { HttpChatRepository } from './repositories/http-chat.repository';
import { HttpCollabRepository } from './repositories/http-collab.repository';
import { HttpQuickNoteRepository } from './repositories/http-quick-note.repository';
import { HttpSearchRepository } from './repositories/http-search.repository';
import { HttpViewRepository } from './repositories/http-view.repository';
import { HttpWorkspaceRepository } from './repositories/http-workspace.repository';

import { AdminUseCases } from '@/application/use-cases/admin.use-cases';
import { HttpAdminRepository } from './repositories/http-admin.repository';

// Repositories
const authRepo = new HttpAuthRepository();
const workspaceRepo = new HttpWorkspaceRepository();
const viewRepo = new HttpViewRepository();
const collabRepo = new HttpCollabRepository();
const chatRepo = new HttpChatRepository();
const searchRepo = new HttpSearchRepository();
const quickNoteRepo = new HttpQuickNoteRepository();
const adminRepo = new HttpAdminRepository();

// Use Cases Container
export const container = {
  auth: new AuthUseCases(authRepo),
  workspace: new WorkspaceUseCases(workspaceRepo),
  view: new ViewUseCases(viewRepo),
  collab: new CollabUseCases(collabRepo),
  chat: new ChatUseCases(chatRepo),
  search: new SearchUseCases(searchRepo),
  quickNote: new QuickNoteUseCases(quickNoteRepo),
  admin: new AdminUseCases(adminRepo),
};
