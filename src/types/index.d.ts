interface ApiListResponse<T> {
  list: T[];
  total: number;
  current: number;
}

interface ApiTableRequest extends Record<string, any> {
  cqs?: string;
  pageSize?: number;
  current?: number;
}

type Recordable<T = any> = Record<string, T>;
