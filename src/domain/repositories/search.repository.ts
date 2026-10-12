export interface SearchResultItem {
  view_id: string;
  name: string;
  layout: number;
  snippet: string;
  score: number;
}

export interface ISearchRepository {
  searchDocuments(workspaceId: string, keyword: string): Promise<SearchResultItem[]>;
}
