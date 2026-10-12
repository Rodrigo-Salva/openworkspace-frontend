import { ISearchRepository, SearchResultItem } from '@/domain/repositories/search.repository';
import { apiClient } from '../http/api-client';

export class HttpSearchRepository implements ISearchRepository {
  async searchDocuments(workspaceId: string, keyword: string): Promise<SearchResultItem[]> {
    const list: any = await apiClient.get(`/api/search/${workspaceId}`, {
      params: { keyword },
    });
    return list || [];
  }
}
