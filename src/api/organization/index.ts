import { rootApiConnector } from '~/connectors/api/root-api.connector';
import type {
  CreateFactoryDto,
  CreateProductionLineDto,
  CreateShiftDto,
  CreateSiteDto,
  CreateWorkCenterDto,
  IFactory,
  IProductionLine,
  IShift,
  IShiftCalendar,
  ISite,
  IWorkCenter,
  ListFactoriesQueryDto,
  ListProductionLinesQueryDto,
  ListShiftCalendarsQueryDto,
  ListShiftsQueryDto,
  ListSitesQueryDto,
  ListWorkCentersQueryDto,
  ShiftCalendarParamDto,
  UpsertShiftCalendarDto,
} from './types';

export * from './types';

export const siteApi = {
  list: (params?: ListSitesQueryDto) => {
    return rootApiConnector.get<ISite[]>('/api/client/sites', params);
  },
  create: (dto: CreateSiteDto) => {
    return rootApiConnector.post<ISite>('/api/client/sites', dto);
  },
};

export const factoryApi = {
  list: (params?: ListFactoriesQueryDto) => {
    return rootApiConnector.get<IFactory[]>('/api/client/factories', params);
  },
  create: (dto: CreateFactoryDto) => {
    return rootApiConnector.post<IFactory>('/api/client/factories', dto);
  },
};

export const productionLineApi = {
  list: (params?: ListProductionLinesQueryDto) => {
    return rootApiConnector.get<IProductionLine[]>('/api/client/production-lines', params);
  },
  create: (dto: CreateProductionLineDto) => {
    return rootApiConnector.post<IProductionLine>('/api/client/production-lines', dto);
  },
};

export const workCenterApi = {
  list: (params?: ListWorkCentersQueryDto) => {
    return rootApiConnector.get<IWorkCenter[]>('/api/client/work-centers', params);
  },
  create: (dto: CreateWorkCenterDto) => {
    return rootApiConnector.post<IWorkCenter>('/api/client/work-centers', dto);
  },
};

export const shiftApi = {
  list: (params?: ListShiftsQueryDto) => {
    return rootApiConnector.get<IShift[]>('/api/client/shifts', params);
  },
  create: (dto: CreateShiftDto) => {
    return rootApiConnector.post<IShift>('/api/client/shifts', dto);
  },
};

export const shiftCalendarApi = {
  list: (params?: ListShiftCalendarsQueryDto) => {
    return rootApiConnector.get<IShiftCalendar[]>('/api/client/shift-calendars', params);
  },
  upsert: (params: ShiftCalendarParamDto, dto: UpsertShiftCalendarDto) => {
    return rootApiConnector.put<IShiftCalendar>(
      `/api/client/shift-calendars/${params.shiftId}/${params.workingDate}`,
      dto,
    );
  },
};
