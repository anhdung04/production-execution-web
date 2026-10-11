export enum EItemType {
  RAW = 'RAW',
  SEMI = 'SEMI',
  FG = 'FG',
  CONSUMABLE = 'CONSUMABLE',
}

export enum ERecipeStatus {
  DRAFT = 'DRAFT',
  APPROVED = 'APPROVED',
  ACTIVE = 'ACTIVE',
  OBSOLETE = 'OBSOLETE',
}

export enum EMaterialLineType {
  ING = 'ING',
  PKG = 'PKG',
  CON = 'CON',
}

export enum EResourceType {
  MACHINE = 'MACHINE',
  TOOL = 'TOOL',
  LABOR = 'LABOR',
}

export enum EOutputType {
  PRIMARY = 'PRIMARY',
  BY_PRODUCT = 'BY_PRODUCT',
  CO_PRODUCT = 'CO_PRODUCT',
}

export interface IUomConversion {
  id: string;
  itemId: string;
  fromUom: string;
  toUom: string;
  factor: number;
}

export interface IItem {
  id: string;
  code: string;
  name: string;
  type: EItemType;
  baseUom: string;
  lotControlled: boolean;
  isActive: boolean;
  createdDate?: string;
  uomConversions?: IUomConversion[];
}

export interface IResource {
  id: string;
  code: string;
  name: string;
  type: EResourceType;
  capacityUom: string;
  workCenterId?: string | null;
  isActive: boolean;
  createdDate?: string;
}

export interface IRecipeMaterial {
  id?: string;
  lineNo: number;
  itemId: string;
  itemCode?: string;
  itemName?: string;
  item?: {
    id: string;
    code: string;
    name: string;
    uom?: string;
  };
  operationCode?: string;
  operationName?: string;
  lineType?: EMaterialLineType;
  qty: number;
  uom: string;
  scrapPercent?: number;
}

export interface IRecipeResourceUsage {
  id?: string;
  lineNo: number;
  resourceId: string;
  resourceCode?: string;
  resourceName?: string;
  resource?: {
    id: string;
    code: string;
    name: string;
  };
  operationCode?: string;
  operationName?: string;
  requiredQty: number;
  uom: string;
  setupMinutes?: number;
  runMinutes?: number;
}

export interface IRecipeOperation {
  id?: string;
  sequenceNo: number;
  operationCode: string;
  name: string;
  workCenterId?: string | null;
  workCenterCode?: string | null;
  workCenter?: {
    id: string;
    code: string;
    name: string;
  } | null;
  standardSetupMinutes?: number;
  standardRunMinutes?: number;
  materials?: IRecipeMaterial[];
  resources?: IRecipeResourceUsage[];
}

export interface IRecipeOutput {
  id?: string;
  lineNo: number;
  itemId: string;
  itemCode?: string;
  itemName?: string;
  item?: {
    id: string;
    code: string;
    name: string;
  };
  recipeOperationId?: string | null;
  recipeOperation?: {
    id: string;
    operationCode: string;
    name: string;
  } | null;
  type: EOutputType;
  qty: number;
  uom: string;
  operationCode?: string | null;
}

export interface IRecipeLine {
  id?: string;
  lineNo: number;
  componentItemId: string;
  componentItem?: {
    id: string;
    code: string;
    name: string;
  };
  qty: number;
  uom: string;
  scrapPercent?: number;
  lineType?: EMaterialLineType;
}

export interface IRecipeHeader {
  id: string;
  code: string;
  name: string;
  description?: string | null;
}

export interface IRecipe {
  id: string;
  recipeHeaderId: string;
  code: string;
  name: string;
  versionNo: number;
  status: ERecipeStatus;
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
  contentHash?: string | null;
  header?: IRecipeHeader;
  lines?: IRecipeLine[];
  operations?: IRecipeOperation[];
  materials?: IRecipeMaterial[];
  resources?: IRecipeResourceUsage[];
  outputs?: IRecipeOutput[];
  createdDate?: string;
}

export interface ReplaceRecipeRoutingDto {
  name?: string;
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
  operations: Array<{
    sequenceNo: number;
    operationCode: string;
    name: string;
    workCenterId?: string;
    standardSetupMinutes?: number;
    standardRunMinutes?: number;
    materials?: Array<{
      lineNo: number;
      itemId: string;
      lineType?: EMaterialLineType;
      qty: number;
      uom: string;
      scrapPercent?: number;
    }>;
    resources?: Array<{
      lineNo: number;
      resourceId: string;
      requiredQty: number;
      uom: string;
      setupMinutes?: number;
      runMinutes?: number;
    }>;
  }>;
  outputs: Array<{
    lineNo: number;
    itemId: string;
    type: EOutputType;
    qty: number;
    uom: string;
    operationCode?: string;
  }>;
}

export interface CloneRecipeDto {
  versionNo?: number;
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
}

export interface CreateResourceDto {
  code: string;
  name: string;
  type: EResourceType;
  capacityUom: string;
  workCenterId?: string;
  isActive?: boolean;
}

export interface ListResourcesQueryDto {
  type?: EResourceType;
  workCenterId?: string;
  isActive?: boolean;
}
