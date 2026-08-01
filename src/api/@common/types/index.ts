export interface IPageResponse<T> {
  data: T[];
  total: number;
}
export interface IPageRequest {
  pageIndex: number;
  pageSize: number;
}

export interface IPrimaryBaseEntity {
  id: string;
  createdDate: string;
  updatedDate: string;
  createdBy: string | null;
  updatedBy: string | null;
}
