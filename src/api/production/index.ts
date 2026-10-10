import { rootApiConnector } from '~/connectors/api/root-api.connector';
import type {
  AssignProductionOrderDto,
  CreateProductionOrderDto,
  CreateProductionScheduleDto,
  IProductionOrder,
  IProductionSchedule,
  ProductionLineScheduleQueryDto,
  ScheduleBatchDto,
} from './types';

export * from './types';

export const productionOrderApi = {
  findAll: () => {
    return rootApiConnector.get<IProductionOrder[]>('/api/client/production-orders');
  },
  findById: (id: string) => {
    return rootApiConnector.get<IProductionOrder>(`/api/client/production-orders/${id}`);
  },
  create: (dto: CreateProductionOrderDto) => {
    return rootApiConnector.post<IProductionOrder>('/api/client/production-orders', dto);
  },
  assignOrganization: (id: string, dto: AssignProductionOrderDto) => {
    return rootApiConnector.patch<IProductionOrder>(`/api/client/production-orders/${id}/assignment`, dto);
  },
  release: (id: string) => {
    return rootApiConnector.post<{
      id: string;
      orderNo: string;
      status: string;
      releasedAt: string;
      outboxMessageId: string;
    }>(`/api/client/production-orders/${id}/release`);
  },
};

export const schedulingApi = {
  create: (dto: CreateProductionScheduleDto) => {
    return rootApiConnector.post<IProductionSchedule>('/api/client/production-schedules', dto);
  },
  assignBatch: (batchId: string, dto: ScheduleBatchDto) => {
    return rootApiConnector.patch<IProductionSchedule>(`/api/client/batches/${batchId}/assign`, dto);
  },
  findLineSchedule: (lineId: string, query: ProductionLineScheduleQueryDto) => {
    return rootApiConnector.get<IProductionSchedule[]>(`/api/client/production-lines/${lineId}/schedule`, query);
  },
};
