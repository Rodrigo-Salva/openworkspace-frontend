import { ISearchRepository } from '@/domain/repositories/search.repository';

export class SearchUseCases {
  constructor(private readonly searchRepo: ISearchRepository) {}

  async search(workspaceId: string, keyword: string) {
    if (!keyword.trim()) return [];
    return this.searchRepo.searchDocuments(workspaceId, keyword);
  }
}
