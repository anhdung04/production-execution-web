# mes-admin

Cổng quản trị web điều hành sản xuất (MES Admin Portal). React 18 + Vite + Ant Design 5. Dành cho quản lý nhà máy, điều độ sản xuất, kỹ sư quy trình, QC và vận hành chuyền. Port `3001`.

> Env: `cp .env.example .env.local`. Tất cả biến môi trường client-side phải có tiền tố `VITE_`.

## Tech Stack

| Lớp | Công nghệ |
|---|---|
| Framework | React 18 + Vite 7 + SWC |
| UI | Ant Design 5 + `@ant-design/pro-components` + Tailwind CSS 3 + Less |
| State | Zustand 5 |
| Data fetching | TanStack React Query 5 + Axios |
| Routing | React Router 7 (`lazy()`, file-based glob `*.routes.ts`) |
| Base Layout | `StandardListLayout`, `BaseCard`, `BaseTable`, `BaseFilter`, `BaseModal` |
| Filter & Dropdowns | `BaseFilter` (`SELECT_LAZY`) + `EnhancedSelect` + `useMasterData` hook pattern |
| URL Sync | `useListQuerySync` + `useListQueryInitialValues` |
| Charts & Metrics | ECharts 6 + `@ant-design/plots` |
| Realtime | Socket.IO Client |
| I18n | i18next + react-i18next (`$t()`) (vi / en / zh) |
| Testing | Vitest (happy-dom) |

## Cấu trúc thư mục (`src/`)

```
src/
├── main.tsx
├── App.tsx                   # Theme (light/dark/auto), i18n, dayjs setup
├── @core/network/            # Axios instance + interceptors
├── api/                      # API connectors theo MES domain (1 thư mục / domain)
│   ├── @common/              # Shared API utils, pagination types
│   ├── catalog/              # Site, factory, work-center, production-line, resource, item
│   ├── scheduling/           # Shift, shift-calendar, production-schedule
│   ├── recipe/               # Recipe header, line, operation, material, output
│   ├── production/           # Production order, batch, batch-execution
│   ├── material-prep/        # Material request, allocation, transaction, inventory-lot
│   ├── quality/              # Quality plan, inspection, quality-hold, non-conformance
│   ├── traceability/         # Finished good lot, lot-genealogy, batch-material-lot
│   ├── approval/             # Approval request
│   └── audit/                # Audit event logs
├── components/               # Shared UI: BaseTable, BaseFilter, BaseCard, BaseModal...
├── connectors/               # rootApiConnector (kết nối mes-api)
├── hooks/                    # useAccess (RBAC), useMasterData, useScreenSize, useToast...
├── layout/                   # ContainerLayout, Sidebar, Header, TabBar, Breadcrumb
├── locales/                  # vi-VN, en-US, ja-JP
├── router/                   # React Router config & types
├── store/                    # Zustand stores (auth, account, access, tabs, preferences)
├── styles/                   # Less, Tailwind, theme token overrides
├── types/                    # Global TypeScript definitions
├── utils/                    # Helper utils, navigation abort signal
└── views/                    # Pages theo domain MES
    ├── @core/                # Auth pages (login, 404, 500)
    └── main/                 # Phân hệ MES chính (catalog, production, recipe, quality...)
```

## Biến môi trường

| Biến | Mô tả |
|---|---|
| `VITE_ROOT_API_BASE_URL` | Backend URL `mes-api` (vd: `http://localhost:4001`) |
| `VITE_BASE_HOME_PATH` | Home route (default: `/home`) |
| `VITE_GLOB_APP_TITLE` | App title (MES Admin Portal) |

## Scripts

```bash
bun dev          # Dev server :3001
bun build        # Build production bundle
bun lint         # ESLint check
bun lint:fix     # ESLint auto-fix
bun typecheck    # TypeScript (no emit)
bun test         # Vitest unit tests
bun format       # Prettier format code
```

## Quy tắc Phát Triển (Conventions)

### 1. API Connector Pattern
```typescript
// src/api/production/index.ts
import { rootApiConnector } from '~/connectors/api/root-api.connector';
import { PageResponse } from '~/api/@common/types';
import { IProductionOrder, FilterProductionOrderDto, CreateProductionOrderDto } from './types';

class ProductionOrderApi {
  private endpoint = '/api/client/production-orders';

  list = (params?: FilterProductionOrderDto) =>
    rootApiConnector.get<PageResponse<IProductionOrder>>(this.endpoint, params);

  create = (dto: CreateProductionOrderDto) =>
    rootApiConnector.post<IProductionOrder>(this.endpoint, dto);
}

export const productionOrderApi = new ProductionOrderApi();
```

### 2. View & Layout Pattern
- Sử dụng **`StandardListLayout`** làm wrapper cho trang danh sách.
- Sử dụng **`BaseFilter`** với `SELECT_LAZY` cho các dropdown danh mục lớn (chuyền, máy, vật tư) kết hợp `useMasterData` hook (debounce 300ms, infinite scroll).
- Sử dụng **`BaseTable`** với pagination (`PAGE_INDEX`, `PAGE_SIZE`), memoized columns, và action column (`Space` > `Tooltip` > small `Button` với icon).
- Đồng bộ bộ lọc và URL bằng **`useListQuerySync`** & **`useListQueryInitialValues`**.
- Modal / Drawer tách riêng trong `components/{Feature}Modals.tsx`, điều khiển qua `forwardRef` (`useImperativeHandle`).

### 3. Theme & Styling
- Luôn lấy token qua `theme.useToken()` từ Ant Design. **Không hardcode mã màu HEX/RGB cố định** để hỗ trợ hoàn hảo cả Dark Mode và Light Mode.
- Dùng Tailwind CSS 3 cho utilities căn chỉnh bố cục (flex, grid, margin, padding).

### 4. RBAC & Security
- Phân quyền theo mã code: `checkPermission(NSPermissionConfig.PERMISSION_CODES.XXX)` hoặc bọc component bằng `<AccessControl permission={...}>`.

### 5. Đa ngôn ngữ (i18n)
- Tất cả văn bản giao diện phải bọc qua `$t('mes.domain.key')` hoặc `useTranslation()`.

## PR / DoD Checklist

- [ ] `bun run typecheck` — không có lỗi kiểu dữ liệu
- [ ] `bun run lint` — không có lỗi ESLint
- [ ] Đúng nghiệp vụ MES — không dính nhãn/logic của WMS
- [ ] URL Sync hoạt động chuẩn với filter và pagination
- [ ] Không có `console.log` thừa
- [ ] Đầy đủ key đa ngôn ngữ trong `src/locales/`
