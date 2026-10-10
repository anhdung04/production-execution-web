# 🌐 AGENTS.md — Repository Operational & Architecture Guidelines for MES Admin

> **Repository Root:** `E:\MES\mes-admin`  
> **Workspace Root:** `E:\MES` (Governed by `E:\MES\AGENTS.md`)  
> **Target Audience:** All AI Coding Agents (Gemini, Claude, Cursor, Copilot, etc.) & Engineers  
> **Domain Scope:** Strictly **MES (Manufacturing Execution System)** — NOT a WMS, e-commerce, or generic template.

---

## 1. Repository Identity & Tech Stack

`mes-admin` là giao diện web quản trị điều hành sản xuất (Manufacturing Execution System - MES Admin Portal). Toàn bộ kiến trúc, tổ chức thư mục, UI component, data-fetching, state management, routing, và quy ước coding được chuẩn hóa chuyên biệt cho nghiệp vụ MES.

### 🛠️ Technology Stack

| Tầng | Công nghệ / Thư viện | Vai trò |
|---|---|---|
| **Core Framework** | React 18 + TypeScript + Vite 7 + SWC | Nền tảng SPA hiệu năng cao |
| **UI Components** | Ant Design 5 + `@ant-design/pro-components` | Hệ thống component UI chuẩn doanh nghiệp |
| **Styling** | Ant Design Design Tokens + Tailwind CSS 3 + Less | Quản lý theme (Dark/Light), layout & responsive |
| **Global State** | Zustand 5 | Store cho auth, account, access/RBAC, tabs, preferences |
| **Server State / Fetching** | TanStack React Query 5 + Axios | Caching, deduplication, mutation, pagination |
| **Routing** | React Router 7 (`lazy()`, file-based glob) | Hệ thống route phân cấp, dynamic tabs & keep-alive |
| **Forms & Validation** | Ant Design Form + class-validator / DTO | Xử lý validation dữ liệu form |
| **Base Components** | `BaseTable`, `BaseFilter`, `BaseCard`, `BaseModal`, `StandardListLayout` | Bộ khung trang danh sách và form chuẩn hóa cho MES |
| **Dropdown Lazy-load** | `EnhancedSelect` + `useMasterData` hook pattern | Search debounce 300ms, infinite scroll, `PAGE_SIZE` |
| **URL State Sync** | `useListQuerySync` + `useListQueryInitialValues` | Đồng bộ 2 chiều giữa Filter/Pagination & URL Search Params |
| **Charts & Metrics** | ECharts 6 + `@ant-design/plots` | Dashboard OEE, năng suất ca, tỷ lệ lỗi, tiến độ sản xuất |
| **Realtime** | Socket.IO Client | Trạng thái máy, cảnh báo dừng chuyền (Andon), sensor SCADA |
| **Internationalization** | `i18next` + `react-i18next` (`$t()`) | Hỗ trợ đa ngôn ngữ (vi-VN, en-US, zh-CN/ja-JP) |
| **Unit Testing** | Vitest + React Testing Library (happy-dom) | Kiểm thử component và custom hooks |

---

## 2. Source-of-Truth Hierarchy & Governance Compliance

Tất cả AI Agents khi làm việc tại `mes-admin` phải tuân thủ nghiêm ngặt **4-tier Source-of-Truth** từ `E:\MES\AGENTS.md`:

```
┌─────────────────────────────────────────────────────────────┐
│ Tier 1: Approved Business Requirements                      │
│ (Explicit user instructions & confirmations in session)     │
├─────────────────────────────────────────────────────────────┤
│ Tier 2: Verified Shared Documentation (docs/)               │
├─────────────────────────────────────────────────────────────┤
│ Tier 3: Active Source Code (mes-api/src & mes-admin/src)    │
├─────────────────────────────────────────────────────────────┤
│ Tier 4: AI Inferences & Assumptions (NEVER treated as facts)│
└─────────────────────────────────────────────────────────────┘
```

### Quy tắc bất biến:
1. **Domain MES:** Tuyệt đối không nhầm lẫn thuật ngữ MES với WMS. (VD: Không dùng Warehouse/Inbound/Outbound thay cho Site/Factory/WorkCenter/ProductionOrder/Recipe).
2. **Khớp nối API Contract:** Mọi request payload, query params, response DTO phải map chính xác với controller và entity tại `mes-api` (`/api/client/...`).
3. **Không tự suy đoán logic nghiệp vụ:** Khi có mâu thuẫn giữa UI mockup và API hoặc thiếu spec trạng thái state machine, **phải dừng lại và hỏi người dùng**.

---

## 3. Cấu trúc thư mục chuẩn (`src/`)

```
src/
├── @core/                 # Network layer (Axios instance, interceptors, headers)
│   └── network/           # http-client.ts, EHttpHeaders.ts, EMediaType.ts
├── api/                   # API Connectors theo từng MES domain (1 thư mục / domain)
│   ├── @common/           # Base API helpers, pagination types, response wrappers
│   ├── catalog/           # Master data: site, factory, work-center, line, resource, item
│   ├── scheduling/        # Shift, shift-calendar, production-schedule
│   ├── recipe/            # Recipe header, line, operation, material, resource, output
│   ├── production/        # Production order, operation, resource, batch, batch-execution
│   ├── material-prep/     # Material request, allocation, transaction, inventory-lot
│   ├── quality/           # Quality plan, characteristic, inspection, result, hold, NCR
│   ├── traceability/      # Finished good lot, lot genealogy, batch material lot
│   ├── approval/          # Approval requests
│   └── audit/             # Audit events & activity logs
├── assets/                # SVG icons, logo, hình ảnh tĩnh
├── common/                # Constants, Enums, Helpers dùng chung
│   ├── constants/         # page.ts (PAGE_INDEX, PAGE_SIZE), options.ts
│   ├── enums/             # permission-config.enum.ts, enumData.ts, status enums
│   └── helpers/           # permission.helper.ts, helper.ts, validate.helper.ts
├── components/            # Shared UI Components
│   ├── access-control/    # Component & HOC kiểm soát quyền RBAC
│   ├── base-card/         # BaseCard bọc tiêu đề + nút tác vụ
│   ├── base-filter/       # BaseFilter hỗ trợ INPUT, SELECT, SELECT_LAZY, DATE_RANGE
│   ├── base-modal/        # BaseModal chuẩn hóa modal layout
│   ├── base-table/        # BaseTable phân trang, sorting, resize, export, column settings
│   ├── basic-button/      # BaseButton, BaseConfirmButton
│   ├── enhanced-select/   # Select hỗ trợ lazy-load khi scroll + search debounce 300ms
│   ├── standard-list-layout/ # StandardListLayout chuẩn hóa giao diện danh sách
│   └── {domain}-select/   # Các dropdown chọn nhanh master data (SiteSelect, LineSelect...)
├── connectors/            # API Connectors (rootApiConnector kết nối mes-api)
├── hooks/                 # Custom React hooks (useAccess, useMasterData, useScreenSize...)
├── layout/                # ContainerLayout, Header, Sidebar, TabBar, Breadcrumb
├── locales/               # Từ điển đa ngôn ngữ (vi-VN, en-US, ja-JP)
├── router/                # React Router v7 config & types (AppRouteRecordRaw)
├── store/                 # Zustand Stores (auth, account, access, tabs, preferences)
├── styles/                # Tailwind entry, Ant Design token overrides, Less files
├── types/                 # Định nghĩa TypeScript dùng chung
├── utils/                 # Utility functions (navigation-abort, request, formatting)
└── views/                 # Giao diện chính của ứng dụng
    ├── @core/             # Auth pages (login, 404, 500)
    └── main/              # Các phân hệ chức năng MES
        ├── main-menu.order.ts # Thứ tự sắp xếp Menu cha
        ├── main.routes.ts     # Tự động glob import các *.routes.ts
        ├── catalog/           # Quản lý Master Data xưởng & chuyền
        ├── scheduling/        # Lập lịch sản xuất & ca kíp
        ├── recipe/            # Quản lý công thức sản xuất (BOM / Routing)
        ├── production/        # Lệnh sản xuất & thực thi Batch
        ├── material-prep/     # Cấp phát & chuẩn bị nguyên vật liệu
        ├── quality/           # Kiểm soát chất lượng (QC, NCR, Hold)
        ├── traceability/      # Truy xuất nguồn gốc Lot/Batch
        ├── approval/          # Phê duyệt yêu cầu
        ├── report/            # Báo cáo & Dashboard OEE
        └── setting/           # Cấu hình hệ thống & phân quyền
```

---

## 4. Cấu trúc Module Feature chuẩn (`views/main/{domain}/`)

Mỗi phân hệ MES trong `src/views/main/{domain}/` phải được tổ chức theo cấu trúc sau:

```
src/views/main/{domain}/
├── {domain}.path.ts       # Định nghĩa hằng số Route Paths
├── {domain}.routes.ts     # Khai báo cấu hình Routes, Menu Title, Icon, KeepAlive
└── {feature}/             # Một màn hình cụ thể (VD: production-order)
    ├── index.tsx          # Component màn hình chính (dùng StandardListLayout)
    ├── components/        # Modals, Drawers, Sub-tables, Detail cards
    │   ├── index.ts
    │   ├── {Feature}Modal.tsx
    │   └── {Feature}DetailDrawer.tsx
    ├── hooks/             # Custom hooks cho feature
    │   ├── index.ts
    │   ├── use{Feature}.ts              # Data fetching, mutations, pagination
    │   └── use{Feature}FilterConfig.ts  # Cấu hình các trường lọc của BaseFilter
    ├── constants/         # Columns table, Status tags, Options
    │   ├── index.ts
    │   └── columns.tsx
    └── types.ts           # Types & DTOs cục bộ của màn hình
```

---

## 5. Các Mẫu Thiết Kế UI/UX & Coding Patterns Bắt Buộc (MES Admin Standards)

### 1️⃣ Standard List View Pattern (`index.tsx`)

Tất cả màn hình danh sách CRUD phải sử dụng `StandardListLayout` kết hợp `BaseFilter`, `BaseTable` và hook đồng bộ URL:

```tsx
// src/views/main/production/production-order/index.tsx
import { PlusOutlined, EditOutlined, EyeOutlined, DeleteOutlined } from '@ant-design/icons';
import { Button, Form, Space, Tooltip, theme, Tag, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { StandardListLayout } from '~/components/standard-list-layout';
import BaseTable from '~/components/base-table';
import BaseFilter from '~/components/base-filter/BaseFilter';
import { useListQuerySync, useListQueryInitialValues } from '~/components/standard-list-layout/use-list-query-sync';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';
import { checkPermission } from '~/common/helpers/permission.helper';
import { NSPermissionConfig } from '~/common/enums';
import { IProductionOrder } from '~/api/production/types';
import { useProductionOrder, useProductionOrderFilterConfig } from './hooks';
import { ProductionOrderModals, type ProductionOrderModalsRef } from './components';

const QUERY_FIELDS = [
  { key: 'pageIndex', type: 'number' as const },
  { key: 'pageSize', type: 'number' as const },
  { key: 'code', type: 'string' as const },
  { key: 'status', type: 'string' as const },
  { key: 'workCenterId', type: 'string' as const },
];

export const ProductionOrderView = () => {
  const { t } = useTranslation();
  const { token } = theme.useToken();
  const modalRef = useRef<ProductionOrderModalsRef>(null);

  const isCreate = checkPermission(NSPermissionConfig.PERMISSION_CODES.PRODUCTION_ORDER.CREATE);
  const isEdit = checkPermission(NSPermissionConfig.PERMISSION_CODES.PRODUCTION_ORDER.UPDATE);
  const isDelete = checkPermission(NSPermissionConfig.PERMISSION_CODES.PRODUCTION_ORDER.DELETE);

  const initialQuery = useListQueryInitialValues<{
    pageIndex?: number;
    pageSize?: number;
    code?: string;
    status?: string;
    workCenterId?: string;
  }>(QUERY_FIELDS);

  const [filterForm] = Form.useForm();

  const { filterFields, filterData } = useProductionOrderFilterConfig({
    onFilterChange: () => setPage(prev => ({ ...prev, pageIndex: 1 })),
    initialFilterData: {
      code: initialQuery.code,
      status: initialQuery.status,
      workCenterId: initialQuery.workCenterId,
    },
  });

  const {
    data,
    isLoading,
    total,
    page,
    loadData,
    setPage,
    deleteOrder,
  } = useProductionOrder(filterData, {
    initialPage: {
      pageIndex: initialQuery.pageIndex ?? PAGE_INDEX,
      pageSize: initialQuery.pageSize ?? PAGE_SIZE,
    },
  });

  useListQuerySync({
    fields: QUERY_FIELDS,
    values: {
      pageIndex: page.pageIndex,
      pageSize: page.pageSize,
      ...filterData,
    },
    onHydrate: (v) => filterForm.setFieldsValue(v),
  });

  const columns: ColumnsType<IProductionOrder> = [
    {
      title: t('mes.productionOrder.code'),
      dataIndex: 'code',
      key: 'code',
      width: 160,
    },
    {
      title: t('mes.productionOrder.item'),
      dataIndex: ['item', 'name'],
      key: 'itemName',
      render: (val, record) => `${record.item?.code} - ${val}`,
    },
    {
      title: t('mes.productionOrder.plannedQty'),
      dataIndex: 'plannedQuantity',
      key: 'plannedQuantity',
      align: 'right',
      width: 130,
    },
    {
      title: t('mes.productionOrder.status'),
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status: string) => <Tag color={status === 'RELEASED' ? 'blue' : 'default'}>{status}</Tag>,
    },
    {
      title: t('common.table.action'),
      key: 'action',
      fixed: 'right',
      width: 140,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title={t('common.button.detail')}>
            <Button size="small" type="primary" icon={<EyeOutlined />} onClick={() => modalRef.current?.openDetail(record)} />
          </Tooltip>
          {isEdit && (
            <Tooltip title={t('common.button.edit')}>
              <Button size="small" icon={<EditOutlined />} onClick={() => modalRef.current?.openEdit(record)} />
            </Tooltip>
          )}
          {isDelete && (
            <Popconfirm title={t('common.message.confirmDelete')} onConfirm={() => deleteOrder(record.id)}>
              <Tooltip title={t('common.button.delete')}>
                <Button size="small" danger icon={<DeleteOutlined />} />
              </Tooltip>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <StandardListLayout
      title={t('mes.productionOrder.title')}
      buttons={[
        {
          text: t('mes.productionOrder.create'),
          icon: <PlusOutlined />,
          type: 'primary',
          hidden: !isCreate,
          onClick: () => modalRef.current?.openCreate(),
        },
      ]}
      advancedFilters={
        <BaseFilter
          form={filterForm}
          filters={filterFields}
          isLoading={isLoading}
        />
      }
      table={
        <BaseTable
          columns={columns}
          dataSource={data}
          loading={isLoading}
          rowKey="id"
          pagination={{
            current: page.pageIndex,
            pageSize: page.pageSize,
            total,
            onChange: (pageIndex, pageSize) => setPage({ pageIndex, pageSize }),
          }}
        />
      }
    />
  );
};

export default ProductionOrderView;
```

---

### 2️⃣ BaseFilter & Lazy-Loading Master Data Pattern

Để tối ưu hiệu năng cho hệ thống MES có số lượng máy/chuyền/vật tư lớn, các dropdown chọn dữ liệu master data phải dùng `SELECT_LAZY` với hook `useMasterData`:

```typescript
// src/views/main/production/production-order/hooks/useProductionOrderFilterConfig.ts
import { enumData } from '~/common/enums/enumData';
import { useWorkCenterMasterData } from '~/hooks/use-master-data/useWorkCenterMasterData';
import { $t } from '~/locales';

export const useProductionOrderFilterConfig = ({ onFilterChange, initialFilterData }: any) => {
  const workCenterHook = useWorkCenterMasterData();

  const filterFields = [
    {
      key: 'code',
      name: $t('mes.productionOrder.code'),
      type: enumData.FILTER_TYPE.INPUT.key,
      placeholder: $t('common.placeholder.input'),
    },
    {
      key: 'workCenterId',
      name: $t('mes.productionOrder.workCenter'),
      type: enumData.FILTER_TYPE.SELECT_LAZY.key,
      lazyData: {
        data: workCenterHook.data,
        isLoading: workCenterHook.isLoading,
        hasMore: workCenterHook.hasMore,
        onSearch: workCenterHook.searchData, // Debounce 300ms
        onLoadMore: workCenterHook.loadMore,
        displayField: 'name',
        valueField: 'id',
      },
    },
    {
      key: 'status',
      name: $t('mes.productionOrder.status'),
      type: enumData.FILTER_TYPE.SELECT.key,
      selectOptions: [
        { value: 'PLANNED', name: $t('mes.status.planned') },
        { value: 'RELEASED', name: $t('mes.status.released') },
        { value: 'IN_PROGRESS', name: $t('mes.status.inProgress') },
        { value: 'COMPLETED', name: $t('mes.status.completed') },
        { value: 'CLOSED', name: $t('mes.status.closed') },
      ],
    },
  ];

  return { filterFields, filterData: initialFilterData };
};
```

---

### 3️⃣ Modal Ref Pattern (`BaseModal`)

Tách biệt hoàn toàn modal logic khỏi màn hình chính, sử dụng `forwardRef` và `useImperativeHandle`:

```tsx
// src/views/main/production/production-order/components/ProductionOrderModals.tsx
import { forwardRef, useImperativeHandle, useState } from 'react';
import { Form, Input, InputNumber, message } from 'antd';
import BaseModal from '~/components/base-modal';
import { useTranslation } from 'react-i18next';
import { productionOrderApi } from '~/api/production';
import { IProductionOrder } from '~/api/production/types';

export interface ProductionOrderModalsRef {
  openCreate: () => void;
  openEdit: (record: IProductionOrder) => void;
  openDetail: (record: IProductionOrder) => void;
}

export const ProductionOrderModals = forwardRef<ProductionOrderModalsRef, { onSuccess: () => void }>(
  ({ onSuccess }, ref) => {
    const { t } = useTranslation();
    const [form] = Form.useForm();
    const [visible, setVisible] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    useImperativeHandle(ref, () => ({
      openCreate: () => {
        setEditingId(null);
        form.resetFields();
        setVisible(true);
      },
      openEdit: (record) => {
        setEditingId(record.id);
        form.setFieldsValue(record);
        setVisible(true);
      },
      openDetail: (record) => {
        // Open Detail Drawer or Modal
      },
    }));

    const handleSubmit = async () => {
      try {
        const values = await form.validateFields();
        setSubmitting(true);
        if (editingId) {
          await productionOrderApi.update(editingId, values);
          message.success(t('common.message.updateSuccess'));
        } else {
          await productionOrderApi.create(values);
          message.success(t('common.message.createSuccess'));
        }
        setVisible(false);
        onSuccess();
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <BaseModal
        open={visible}
        title={editingId ? t('mes.productionOrder.edit') : t('mes.productionOrder.create')}
        onClose={() => setVisible(false)}
        childrenBody={
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            {/* Form Fields */}
          </Form>
        }
      />
    );
  }
);
```

---

### 4️⃣ API Connector Pattern (`src/api/{domain}/`)

API connector bọc `rootApiConnector` kết nối trực tiếp backend `mes-api`:

```typescript
// src/api/production/index.ts
import { rootApiConnector } from '~/connectors/api/root-api.connector';
import { PageResponse } from '~/api/@common/types';
import {
  IProductionOrder,
  CreateProductionOrderDto,
  UpdateProductionOrderDto,
  FilterProductionOrderDto,
} from './types';

class ProductionOrderApi {
  private endpoint = '/api/client/production-orders';

  list = (params?: FilterProductionOrderDto) => {
    return rootApiConnector.get<PageResponse<IProductionOrder>>(this.endpoint, params);
  };

  getById = (id: string) => {
    return rootApiConnector.get<IProductionOrder>(`${this.endpoint}/${id}`);
  };

  create = (dto: CreateProductionOrderDto) => {
    return rootApiConnector.post<IProductionOrder>(this.endpoint, dto);
  };

  update = (id: string, dto: UpdateProductionOrderDto) => {
    return rootApiConnector.put<IProductionOrder>(`${this.endpoint}/${id}`, dto);
  };

  delete = (id: string) => {
    return rootApiConnector.deleteMethod(`${this.endpoint}/${id}`);
  };

  release = (id: string) => {
    return rootApiConnector.post<IProductionOrder>(`${this.endpoint}/${id}/release`);
  };
}

export const productionOrderApi = new ProductionOrderApi();
```

---

### 5️⃣ Routing & Menu Order Standard

- **`{domain}.path.ts`**:
```typescript
export const PRODUCTION_PATH = '/production';
export const PRODUCTION_ORDER_PATH = `${PRODUCTION_PATH}/orders`;
export const BATCH_EXECUTION_PATH = `${PRODUCTION_PATH}/batches`;
```

- **`{domain}.routes.ts`**:
```typescript
import { DatabaseOutlined, PlayCircleOutlined, ScheduleOutlined } from '@ant-design/icons';
import { createElement, lazy } from 'react';
import { ContainerLayout } from '~/layout';
import { $t } from '~/locales';
import type { AppRouteRecordRaw } from '~/router/types';
import { MAIN_MENU_ORDER } from '../main-menu.order';
import { PRODUCTION_PATH, PRODUCTION_ORDER_PATH, BATCH_EXECUTION_PATH } from './production.path';

const ProductionOrderView = lazy(() => import('~/views/main/production/production-order'));
const BatchExecutionView = lazy(() => import('~/views/main/production/batch-execution'));

const routes: AppRouteRecordRaw[] = [
  {
    path: PRODUCTION_PATH,
    Component: ContainerLayout,
    handle: {
      order: MAIN_MENU_ORDER.PRODUCTION,
      title: $t('common.menu.production'),
      icon: createElement(ScheduleOutlined),
    },
    children: [
      {
        path: PRODUCTION_ORDER_PATH,
        Component: ProductionOrderView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.productionOrder'),
          icon: createElement(DatabaseOutlined),
        },
      },
      {
        path: BATCH_EXECUTION_PATH,
        Component: BatchExecutionView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.batchExecution'),
          icon: createElement(PlayCircleOutlined),
        },
      },
    ],
  },
];

export default routes;
```

---

## 6. Danh Mục Phân Hệ MES (Domain Matrix)

AI Agent khi tạo màn hình mới cho `mes-admin` phải phân loại đúng vào các nhóm chức năng sau:

| STT | Phân hệ (Module) | Thư mục `views/main/` | Endpoints `mes-api` | Mô tả nghiệp vụ |
|---|---|---|---|---|
| 1 | **Catalog (Master Data)** | `catalog/` | `/api/client/catalog/*` | Quản lý Site, Factory, Work Center, Production Line, Resource, Item, UOM Conversion |
| 2 | **Scheduling** | `scheduling/` | `/api/client/scheduling/*` | Ca kíp (Shift), Lịch ca (Shift Calendar), Kế hoạch sản xuất (Production Schedule) |
| 3 | **Recipe Management** | `recipe/` | `/api/client/production/recipes/*` | Công thức sản xuất: Recipe Header, Lines, Operations, Nguyên liệu & Thiết bị theo công đoạn |
| 4 | **Production Execution** | `production/` | `/api/client/production/*` | Lệnh sản xuất (Production Order), Điều độ công đoạn, Thực thi mẻ (Batch & Batch Execution) |
| 5 | **Material Prep** | `material-prep/` | `/api/client/material-prep/*` | Yêu cầu cấp liệu (Material Request), Cấp phát (Allocation), Xuất liệu vào mẻ (Transaction, Lot) |
| 6 | **Quality Control (QC)** | `quality/` | `/api/client/quality/*` | Tiêu chuẩn kiểm tra (Quality Plan), Biên bản kiểm nghiệm (Inspection/Result), Khóa chất lượng (Hold), Không phù hợp (NCR) |
| 7 | **Traceability** | `traceability/` | `/api/client/traceability/*` | Truy xuất nguồn gốc 2 chiều (Cây phả hệ Lot Genealogy, Batch Material Lot, Finished Good Lot) |
| 8 | **Approval & Workflow** | `approval/` | `/api/client/approval/*` | Phê duyệt lệnh, chuyển trạng thái mẻ, phê duyệt NCR |
| 9 | **Audit & Logs** | `audit/` | `/api/client/audit/*` | Lịch sử tác động dữ liệu (Audit Event Trail) |
| 10 | **OEE & Dashboard** | `report/` | `/api/client/dashboard/*` | Dashboard năng suất, tiến độ sản xuất, OEE thiết bị |

---

## 7. Quy Tắc Giao Diện & Thẩm Mỹ (Aesthetics & Design System)

1. **Theme Tokens First:** Luôn trích xuất token qua `theme.useToken()` (`colorPrimary`, `colorBgContainer`, `colorBorderSecondary`, `borderRadiusLG`, v.v.). **Tuyệt đối không hardcode mã màu HEX/RGB cố định** (như `#fff`, `#1890ff`, `#000`) để đảm bảo hệ thống chuyển đổi mượt mà giữa Dark Mode và Light Mode.
2. **Action Buttons trong Table:**
   - Luôn đặt trong `<Space size="small">`.
   - Bọc từng nút bằng `<Tooltip title="...">`.
   - Kích thước: `size="small"`.
   - Kiểm tra quyền tương ứng qua `checkPermission()`.
3. **Status Tags:** Dùng màu Semantic của Ant Design:
   - `success` / `green`: Hoàn thành, Đã duyệt, Hợp lệ.
   - `processing` / `blue`: Đang thực hiện, In-Progress, Released.
   - `warning` / `gold`: Chờ duyệt, Tạm dừng, Quality Hold.
   - `error` / `red`: Hủy, Lỗi, Không đạt (NCR Reject).
   - `default`: Bản nháp (Draft), Đã đóng (Closed).
4. **Number & Date Formatting:**
   - Số lượng: dùng `formatNumber()` từ `~/common/helpers/helper`.
   - Ngày giờ: dùng `dayjs(val).format('YYYY-MM-DD HH:mm:ss')`.
5. **Đa ngôn ngữ (i18n):**
   - Không ghi cứng chuỗi văn bản tiếng Việt/Anh trong JSX.
   - Luôn sử dụng `$t('mes.feature.key')` hoặc hook `useTranslation()`.
   - Thêm key tương ứng vào `src/locales/vi-VN/*.json` và `en-US/*.json`.

---

## 8. Quy Trình AI Agent Triển Khai Tính Năng Mới (Step-by-Step Playbook)

Khi được yêu cầu xây dựng một màn hình/tính năng mới trên `mes-admin`:

```
1. Khảo sát API Contract (mes-api)
   └── Xem DTO, Controller, Route tại E:\MES\mes-api\src\modules\client\{domain}

2. Khai báo API Layer (mes-admin)
   ├── Tạo src/api/{domain}/types.ts (DTO, Entity interfaces)
   └── Tạo src/api/{domain}/index.ts (Class API bọc rootApiConnector)

3. Tạo Dropdown Select Component (Nếu là Master Data)
   └── Tạo src/components/{entity}-select/ (Lazy loading select nếu cần)

4. Định nghĩa Route & Menu
   ├── Thêm path vào src/views/main/{domain}/{domain}.path.ts
   ├── Thêm route vào src/views/main/{domain}/{domain}.routes.ts
   └── Đặt thứ tự hiển thị tại src/views/main/main-menu.order.ts

5. Xây dựng Giao diện Feature (src/views/main/{domain}/{feature}/)
   ├── index.tsx (StandardListLayout + BaseFilter + BaseTable)
   ├── hooks/use{Feature}.ts (Data fetching, pagination)
   ├── hooks/use{Feature}FilterConfig.ts (Filter fields)
   └── components/{Feature}Modals.tsx (Modal / Drawer)

6. Cập nhật Đa Ngôn Ngữ
   └── Bổ sung keys vào src/locales/vi-VN/ và en-US/

7. Kiểm tra & Bàn giao
   ├── Chạy `bun run typecheck` (tsc --noEmit)
   └── Chạy `bun run lint` (eslint fix)
```

---

## 9. Definition of Done (DoD) Checklist Cho AI Agent

Trước khi hoàn thành và báo cáo cho người dùng, AI Agent phải kiểm tra:

- [ ] **Đúng nghiệp vụ MES:** Khái niệm, nhãn và luồng dữ liệu đúng chuẩn MES (không dính nhãn WMS).
- [ ] **URL Sync:** Bộ lọc và phân trang đồng bộ với URL query params qua `useListQuerySync`.
- [ ] **Lazy Select:** Các dropdown master data lớn đã dùng `SELECT_LAZY` / `useMasterData`.
- [ ] **Action Permission:** Nút Thêm / Sửa / Xóa / Phê duyệt được bảo vệ bởi `checkPermission()`.
- [ ] **Theme Token:** Không hardcode màu hex; giao diện hỗ trợ chuẩn Dark & Light mode.
- [ ] **i18n:** Toàn bộ text hiển thị đã qua `$t()` hoặc `useTranslation()`.
- [ ] **Type Safety:** `bun run typecheck` vượt qua không có lỗi.
- [ ] **Git Safety:** `git diff` sạch sẽ, không chỉnh sửa file ngoài phạm vi yêu cầu.
