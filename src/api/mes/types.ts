export interface IRecentProductionOrder {
  id: string;
  orderNo: string;
  itemCode?: string | null;
  recipeCode: string;
  status: string;
  plannedQty: number;
  uom: string;
  lineCode?: string | null;
  workCenterCode?: string | null;
  plannedStartAt?: string | null;
  releasedAt?: string | null;
}

export interface IProductionOrderSummary {
  total: number;
  draft: number;
  released: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  recentOrders: IRecentProductionOrder[];
}

export interface IActiveBatch {
  id: string;
  batchNumber: string;
  productionOrderId: string;
  orderNo?: string | null;
  status: string;
  qcStatus: string;
  planQty: number;
  actualQty: number;
  goodQty: number;
  rejectQty: number;
  scrapQty: number;
  uom: string;
  updatedDate?: string | null;
}

export interface IBatchSummary {
  total: number;
  planned: number;
  ready: number;
  dispatched: number;
  running: number;
  paused: number;
  hold: number;
  completed: number;
  closed: number;
  cancelled: number;
  activeBatches: IActiveBatch[];
}

export interface IProductionTodaySummary {
  plannedOutput: number;
  actualOutput: number;
  goodOutput: number;
  rejectOutput: number;
  scrapOutput: number;
  activeBatchCount: number;
  completedBatchCountToday: number;
}

export interface IMaterialStatusSummary {
  requestSummary: {
    total: number;
    draft: number;
    submitted: number;
    approved: number;
    closed: number;
    cancelled: number;
  };
  inventoryLotSummary: {
    total: number;
    available: number;
    hold: number;
    expired: number;
    blocked: number;
  };
}

export interface IActiveQualityHold {
  id: string;
  batchId: string;
  batchNumber?: string | null;
  reason: string;
  status: string;
  createdDate: string;
}

export interface IQualityStatusSummary {
  inspectionSummary: {
    total: number;
    draft: number;
    inProgress: number;
    completed: number;
    passed: number;
    failed: number;
    conditional: number;
  };
  activeHoldCount: number;
  pendingNcCount: number;
  activeHolds: IActiveQualityHold[];
}

export interface IPlantCapacitySummary {
  siteCount: number;
  factoryCount: number;
  lineCount: number;
  workCenterCount: number;
  todayCapacityMinutes: number;
}

export interface IPendingApprovalItem {
  id: string;
  requestNo: string;
  approvalType: string;
  subjectType: string;
  requestedBy: string;
  requestedAt: string;
}

export interface IOutboxErrorItem {
  id: string;
  eventType: string;
  aggregateType: string;
  attempts: number;
  lastError?: string | null;
  status: string;
  createdDate: string;
}

export interface IAlertsExceptionsSummary {
  pendingApprovalsCount: number;
  activeQualityHoldsCount: number;
  outboxErrorsCount: number;
  pendingApprovals: IPendingApprovalItem[];
  outboxErrors: IOutboxErrorItem[];
}

export interface IDashboardSummary {
  productionOrders: IProductionOrderSummary;
  batches: IBatchSummary;
  todayProduction: IProductionTodaySummary;
  materials: IMaterialStatusSummary;
  quality: IQualityStatusSummary;
  plantCapacity: IPlantCapacitySummary;
  alerts: IAlertsExceptionsSummary;
  serverTime: string;
}
