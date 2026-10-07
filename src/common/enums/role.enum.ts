import { PERMISSION_CODES } from './permission.config';
import type { PermissionCode, ParentRoleCode } from './permission.config';

export { PERMISSION_CODES };
export type { ParentRoleCode, PermissionCode };

export const MES_ROLES = {
  OPERATOR: 'MES_OPERATOR',
  SUPERVISOR: 'MES_SUPERVISOR',
  QUALITY: 'MES_QUALITY',
  ADMIN: 'MES_ADMIN',
} as const;

export type MesRole = (typeof MES_ROLES)[keyof typeof MES_ROLES];

export const MES_SCOPES = {
  // Production
  PRODUCTION_READ: 'production:read',
  PRODUCTION_MANAGE: 'production:manage',

  // Material
  MATERIAL_READ: 'material:read',
  MATERIAL_MANAGE: 'material:manage',
  MATERIAL_APPROVE: 'material:approve',

  // Recipe
  RECIPE_READ: 'recipe:read',
  RECIPE_MANAGE: 'recipe:manage',
  RECIPE_APPROVE: 'recipe:approve',

  // Quality
  QUALITY_READ: 'quality:read',
  QUALITY_MANAGE: 'quality:manage',
  QUALITY_APPROVE: 'quality:approve',

  // Organization
  ORGANIZATION_READ: 'organization:read',
  ORGANIZATION_MANAGE: 'organization:manage',

  // Scheduling
  SCHEDULE_READ: 'schedule:read',
  SCHEDULE_MANAGE: 'schedule:manage',

  // Traceability
  TRACEABILITY_READ: 'traceability:read',

  // Approval
  APPROVAL_READ: 'approval:read',
  APPROVAL_DECIDE: 'approval:decide',

  // Audit
  AUDIT_READ: 'audit:read',

  // Outbox
  OUTBOX_READ: 'outbox:read',
  OUTBOX_MANAGE: 'outbox:manage',

  // Mock SCADA
  MOCK_SCADA_MANAGE: 'mock-scada:manage',
} as const;

export type MesScope = (typeof MES_SCOPES)[keyof typeof MES_SCOPES];

export const ROLE_METADATA: Record<
  MesRole,
  {
    label: string;
    description: string;
    color: string;
    badgeText: string;
    icon: string;
  }
> = {
  [MES_ROLES.OPERATOR]: {
    label: 'Công Nhân Vận Hành (Operator)',
    description: 'Thực hiện thao tác sản xuất trên chuyền, ghi nhận tiêu hao vật tư và xem tiến độ mẻ.',
    color: 'blue',
    badgeText: 'Operator',
    icon: 'UserOutlined',
  },
  [MES_ROLES.SUPERVISOR]: {
    label: 'Trưởng Ca / Giám Sát (Supervisor)',
    description: 'Điều hành kế hoạch, gán chuyền, kích hoạt mẻ, duyệt vật tư và kiểm tra nhật ký ca.',
    color: 'green',
    badgeText: 'Supervisor',
    icon: 'SafetyCertificateOutlined',
  },
  [MES_ROLES.QUALITY]: {
    label: 'Chuyên Viên Chất Lượng (QA/QC)',
    description: 'Kiểm tra chất lượng mẫu, xử lý sự không phù hợp (NC), duyệt thả xuất xưởng mẻ.',
    color: 'purple',
    badgeText: 'QA/QC Manager',
    icon: 'AuditOutlined',
  },
  [MES_ROLES.ADMIN]: {
    label: 'Quản Trị Viên Hệ Thống (System Admin)',
    description: 'Toàn quyền cấu hình hệ thống, phân quyền, cấu trúc xưởng, công thức và tích hợp ERP.',
    color: 'red',
    badgeText: 'System Admin',
    icon: 'CrownOutlined',
  },
};

export const DOMAIN_METADATA: Record<string, { label: string; color: string; icon: string }> = {
  production: { label: 'Sản Xuất & Vận Hành', color: 'blue', icon: 'PlayCircleOutlined' },
  material: { label: 'Vật Tư & Cấp Phát', color: 'orange', icon: 'InboxOutlined' },
  recipe: { label: 'Công Thức & Định Tuyến (BOM)', color: 'cyan', icon: 'ExperimentOutlined' },
  quality: { label: 'Quản Lý Chất Lượng (QA/QC)', color: 'purple', icon: 'CheckCircleOutlined' },
  organization: { label: 'Cơ Cấu Tổ Chức (ISA-95)', color: 'geekblue', icon: 'ApartmentOutlined' },
  schedule: { label: 'Kế Hoạch & Lịch Biểu', color: 'gold', icon: 'CalendarOutlined' },
  traceability: { label: 'Truy Xuất Nguồn Gốc', color: 'magenta', icon: 'BranchesOutlined' },
  approval: { label: 'Quy Trình Phê Duyệt', color: 'volcano', icon: 'FileDoneOutlined' },
  audit: { label: 'Kiểm Toán & Nhật Ký', color: 'lime', icon: 'HistoryOutlined' },
  outbox: { label: 'Tích Hợp & Đồng Bộ ERP', color: 'green', icon: 'SyncOutlined' },
  'mock-scada': { label: 'Mô Phỏng Tầng Xưởng (SCADA)', color: 'red', icon: 'DesktopOutlined' },
};
