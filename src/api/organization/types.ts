export interface ISite {
  id: string;
  code: string;
  name: string;
  timezone: string;
  isActive: boolean;
  createdDate?: string;
  updatedDate?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface IFactory {
  id: string;
  siteId: string;
  code: string;
  name: string;
  isActive: boolean;
  site?: ISite;
  createdDate?: string;
  updatedDate?: string;
}

export interface IProductionLine {
  id: string;
  factoryId: string;
  code: string;
  name: string;
  isActive: boolean;
  factory?: IFactory;
  createdDate?: string;
  updatedDate?: string;
}

export interface IWorkCenter {
  id: string;
  productionLineId: string;
  code: string;
  name: string;
  isActive: boolean;
  productionLine?: IProductionLine;
  createdDate?: string;
  updatedDate?: string;
}

export interface IShift {
  id: string;
  workCenterId: string;
  code: string;
  name: string;
  startTime: string;
  endTime: string;
  crossesMidnight: boolean;
  isActive: boolean;
  workCenter?: IWorkCenter;
  createdDate?: string;
  updatedDate?: string;
}

export interface IShiftCalendar {
  id: string;
  shiftId: string;
  workingDate: string;
  capacityMinutes: number;
  note?: string | null;
  shift?: IShift;
  createdDate?: string;
  updatedDate?: string;
}

export interface CreateSiteDto {
  code: string;
  name: string;
  timezone: string;
  isActive?: boolean;
}

export interface ListSitesQueryDto {
  isActive?: boolean;
}

export interface CreateFactoryDto {
  siteId: string;
  code: string;
  name: string;
  isActive?: boolean;
}

export interface ListFactoriesQueryDto extends ListSitesQueryDto {
  siteId?: string;
}

export interface CreateProductionLineDto {
  factoryId: string;
  code: string;
  name: string;
  isActive?: boolean;
}

export interface ListProductionLinesQueryDto extends ListSitesQueryDto {
  factoryId?: string;
}

export interface CreateWorkCenterDto {
  productionLineId: string;
  code: string;
  name: string;
  isActive?: boolean;
}

export interface ListWorkCentersQueryDto extends ListSitesQueryDto {
  productionLineId?: string;
}

export interface CreateShiftDto {
  workCenterId: string;
  code: string;
  name: string;
  startTime: string;
  endTime: string;
  isActive?: boolean;
}

export interface ListShiftsQueryDto extends ListSitesQueryDto {
  workCenterId?: string;
}

export interface ShiftCalendarParamDto {
  shiftId: string;
  workingDate: string;
}

export interface UpsertShiftCalendarDto {
  capacityMinutes: number;
  note?: string;
}

export interface ListShiftCalendarsQueryDto {
  shiftId?: string;
  fromDate?: string;
  toDate?: string;
}
