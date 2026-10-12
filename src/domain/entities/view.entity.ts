import { ViewLayout } from '../value-objects/view-layout.vo';

export interface View {
  viewId: string;
  workspaceId: string;
  parentViewId?: string | null;
  name: string;
  layout: ViewLayout;
  icon?: {
    type: 'emoji' | 'url';
    value: string;
  } | null;
  extra?: Record<string, any> | null;
  isFavorite: boolean;
  isPinned: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  children?: View[];
}
