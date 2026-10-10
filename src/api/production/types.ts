export enum EOrderStatus {
  DRAFT = 'DRAFT',
  RELEASED = 'RELEASED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum EBatchStatus {
  PLANNED = 'PLANNED',
  READY = 'READY',
  DISPATCHED = 'DISPATCHED',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED',
  HOLD = 'HOLD',
  COMPLETED = 'COMPLETED',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

export enum EScheduleStatus {
  CONFIRMED = 'CONFIRMED',
  RELEASED = 'RELEASED',
  CANCELLED = 'CANCELLED',
}

export enum EDispatchStatus {
  PENDING = 'PENDING',
  DISPATCHED = 'DISPATCHED',
  FAILED = 'FAILED',
}

export interface IOrderOperation {
  id: string;
  productionOrderId: string;
  sequenceNo: number;
  operationCode: string;
  name: string;
  workCenterId?: string | null;
  workCenterCode?: string | null;
  plannedSetupMinutes: number;
  plannedRunMinutes: number;
  actualSetupMinutes?: number;
  actualRunMinutes?: number;
}

export interface IOrderMaterial {
  id: string;
  productionOrderId: string;
  productionOrderOperationId?: string | null;
  operationCode?: string | null;
  lineNo: number;
  itemId: string;
  itemCode: string;
  itemName: string;
  lineType: string;
  planQty: number;
  actualQty: number;
  uom: string;
  scrapPercent: number;
  requestedQty?: number;
  allocatedQty?: number;
  issuedQty?: number;
  returnedQty?: number;
}

export interface IOrderResource {
  id: string;
  productionOrderId: string;
  productionOrderOperationId: string;
  lineNo: number;
  resourceId: string;
  resourceCode: string;
  resourceName: string;
  resourceType: string;
  planQty: number;
  actualQty: number;
  uom: string;
  plannedSetupMinutes: number;
  plannedRunMinutes: number;
}

export interface IBatch {
  id: string;
  productionOrderId: string;
  batchNumber: string;
  status: EBatchStatus;
  qcStatus: string;
  planQty: number;
  actualQty: number;
  goodQty: number;
  rejectQty: number;
  scrapQty: number;
  uom: string;
  reconciledAt?: string | null;
  reconcileNote?: string | null;
  closedAt?: string | null;
}

export interface IProductionSchedule {
  id: string;
  batchId: string;
  productionOrderId: string;
  productionLineId: string;
  shiftId: string;
  shiftCalendarId: string;
  status: EScheduleStatus;
  plannedStartAt: string;
  plannedEndAt: string;
  plannedMinutes: number;
  batch?: IBatch;
}

export interface IProductionOrder {
  id: string;
  orderNo: string;
  status: EOrderStatus;
  itemId: string;
  itemCode?: string;
  recipeId: string;
  recipeCode: string;
  recipeVersion: number;
  recipeContentHash?: string | null;
  plannedQty: number;
  actualQty?: number;
  uom: string;
  siteId?: string | null;
  siteCode?: string | null;
  factoryId?: string | null;
  factoryCode?: string | null;
  productionLineId?: string | null;
  lineCode?: string | null;
  workCenterId?: string | null;
  workCenterCode?: string | null;
  shiftId?: string | null;
  shiftCode?: string | null;
  finishedLotNumber: string;
  plannedStartAt?: string | null;
  plannedEndAt?: string | null;
  releasedAt?: string | null;
  isFrozen: boolean;
  scadaDispatchStatus: EDispatchStatus;
  createdDate?: string;
  operations?: IOrderOperation[];
  materials?: IOrderMaterial[];
  resources?: IOrderResource[];
  batches?: IBatch[];
  schedules?: IProductionSchedule[];
}

export interface CreateProductionOrderDto {
  itemCode: string;
  recipeCode: string;
  recipeVersion: number;
  plannedQty: number;
  uom: string;
  batchSize?: number;
  lineCode?: string;
  finishedLotNumber?: string;
  plannedStartAt?: string;
  plannedEndAt?: string;
}

export interface AssignProductionOrderDto {
  siteId: string;
  factoryId: string;
  productionLineId: string;
  workCenterId: string;
  shiftId: string;
}

export interface CreateProductionScheduleDto {
  batchId: string;
  shiftId: string;
  workingDate: string;
  plannedStartAt: string;
  plannedEndAt: string;
}

export interface ScheduleBatchDto {
  shiftId: string;
  workingDate: string;
  plannedStartAt: string;
  plannedEndAt: string;
}

export interface ProductionLineScheduleQueryDto {
  from: string;
  to: string;
}
