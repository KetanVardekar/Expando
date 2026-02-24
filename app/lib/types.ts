export interface HistoryItem {
  id: string;
  prompt: string;
  expanded: string;
  createdAt: number;
}

export interface ExpandResponse {
  result: string;
  error?: string;
}
