## Introduction

Source Front-End ReactJS Admin
Đang sử dụng cho Auth client, CRM admin

## Features

- Cutting-edge technology stack: [React Hooks](https://react.dev/)、[TypeScript](https://www.typescriptlang.org/)、[Vite](https://vitejs.dev/)、[ant design](https://ant.design/)、[React Router](https://reactrouter.com/)、[Tailwind CSS](https://tailwindcss.com/docs/installation)
- Intuitive state management library: [Zustand](https://zustand-demo.pmnd.rs/)
- Internationalization: [I18n](https://react.i18next.com/)
- Fetch requests: [Ky](https://github.com/sindresorhus/ky)、[@tanstack/react-query](https://tanstack.com/query/latest/docs/framework/react/overview)
- Code formatting: [ESLint Flat Config](https://eslint.org/docs/latest/use/configure/configuration-files-new/)
- Route-level component caching: [keepalive-for-react](https://github.com/irychen/keepalive-for-react)
- API Mocking: [vite-plugin-fake-server](https://github.com/condorheroblog/vite-plugin-fake-server)
- Permission Routing: Supports both frontend static routing and backend dynamic routing
- Theme Configuration: Built-in multiple theme configurations, supports dark theme, and unified color system for Ant Design and Tailwind CSS

## Usage

#### Khi tạo route mới trong thư mục /views/main -> Thêm file example.path.ts trong /views/main/newRoute để khai báo tên route và các route children -> Thêm file example.routes.ts trong /views/main/newRoute để khai báo vào app-layout

```
const Example = lazy(() => import('~/views/main/example'));
const routes: AppRouteRecordRaw[] = [
  {
    path: EXAMPLE_PATH,
    Component: ContainerLayout,
    handle: {
      order: MAIN_MENU_ORDER.EXAMPLE, // Thứ tự hiển thị trong menu từ cha -> con
      title: $t('common.menu.example'),
      icon: createElement(ExampleOutlined),
    },
    children: [
      {
        index: true,
        Component: Example,
        handle: {
          title: $t('common.menu.example'),
          icon: createElement(ExampleOutlined),
        },
      },
    ],
  },
];
export default routes;
```

#### Cách viết api:

- Tạo module api example mới trong thư mục /api
- Tạo file example.api.ts trong thư mục api/example
- Import rootApiConnector từ @/connectors/api/root-api.connector
- Tạo class ExampleApi và định nghĩa các method tương ứng với các api endpoint

```
const ENDPOINT = {
  LIST: 'api/example/list',
};
class ExampleApi {
  list(params: IPageRequest & { keyword?: string }) {
    return rootApiConnector.get<IPageResponse<ExampleItemDto>>(ENDPOINT.LIST, params);
  }
}
export const exampleApi = new ExampleApi();
```

- Sử dụng các method này trong component hoặc service cần gọi api

```
   const response = await exampleApi.list({ page: 1, pageSize: 10 });

```

### Install
https://bun.com/docs/installation
```bash
bun install
```

### Run

```bash
bun dev
```

Open your browser and enter [http://localhost:3001](http://localhost:3001) to see the page.

## Build

```bash
bun run build
```

The build output is by default in the build folder.

## Preview

```bash
bun run preview
```

# Hướng dẫn sử dụng cấu trúc thư mục src

## 1. @core

Thư mục chứa các thành phần cốt lõi của ứng dụng:

- dto : Chứa các Data Transfer Objects, định nghĩa cấu trúc các api exception cho các api

```
interface ApiException<T = any> {
  type: string = 'DEFAULT';
  httpCode?: HttpStatusCode;
  businessCode?: number = -1;
  message?: string;
  errors?: T;
}
```

- network : Chứa các thành phần liên quan đến mạng như HTTP client, định nghĩa media types và headers. Chứa các http method như GET, POST, PUT, DELETE, PATCH

## 2. api

Chứa các module giao tiếp với API:

- @common : Các helper và types dùng chung cho API
- example : Module API mẫu, có thể tham khảo để tạo các module API khác

```
const ENDPOINT = {
  LIST: 'api/example/list',
};
class ExampleApi {
  list(params: IPageRequest & { keyword?: string }) {
    return rootApiConnector.get<IPageResponse<ExampleItemDto>>(ENDPOINT.LIST, params);
  }
}
```

## 3. assets

Thư mục chứa các tài nguyên tĩnh:

- icons : Chứa các biểu tượng và icon
- svg : Lưu trữ các file SVG
- images : Nơi lưu trữ các file hình ảnh JPG, PNG. Có thể tạo thêm thư mục con để phân loại nếu có quá nhiều hình ảnh

## 4. common

Chứa các thành phần dùng chung:

- constants : Các hằng số, cấu hình, quy tắc và biểu thức chính quy
- enums : Các enum dùng chung
- helpers : Các hàm trợ giúp dùng chung

## 5. components

Chứa các component có thể tái sử dụng:

- antd-app : Cấu hình và thiết lập cho Ant Design
- basic-button, basic-content, basic-form, basic-table : Các component cơ bản đã được tùy chỉnh
- global-spin : Component hiển thị trạng thái loading
- iframe : Component nhúng iframe
- page-error : Component hiển thị lỗi trang
- scrollbar : Component thanh cuộn tùy chỉnh
- tanstack-query : Cấu hình cho TanStack Query

## 6. connectors

Chứa các connector kết nối với các dịch vụ bên ngoài:

- api : Các connector API, bao gồm rootApiConnector và optionApiConnector

```
export const rootApiConnector = createHttpClient({
  baseURL: import.meta.env.VITE_ROOT_API_BASE_URL,
  timeout: 2 * 60 * 1000,
  beforeRequest: config => {
    const accessToken = ''; // get access token from store or localstorage
    config.headers.set(AUTH_HEADER, `Bearer ${accessToken}`);
    // Language needs to be carried by all API interfaces
    config.headers.set(LANG_HEADER, usePreferencesStore.getState().language);
    return config;
  },
  handleError: err => {
    return handerError(err);
  },
  handleResponse: async res => {
    return res.data;
  },
});
```

- graphql.connector.ts : Connector cho GraphQL

## 7. hooks

Chứa các custom hooks dùng chung trong ứng dụng:

- useCurrentRoute : Hook lấy thông tin về route hiện tại
- useDeviceType : Hook phát hiện loại thiết bị
- useLanguage : Hook quản lý ngôn ngữ
- useLayoutMenu : Hook quản lý menu layout
- usePreferences : Hook quản lý tùy chọn người dùng
- useScrollToHash : Hook xử lý cuộn đến phần tử có hash trong URL
- useToast : Hook hiển thị thông báo

## 8. layout

Chứa các thành phần liên quan đến bố cục giao diện:

- layout-content, layout-footer, layout-header : Các thành phần chính của layout
- layout-menu, layout-sidebar : Các thành phần menu và sidebar
- layout-tabbar : Thanh tab cho navigation
- layout-root : Component gốc của layout
- widgets : Các widget dùng trong layout như logo, thông báo, tùy chọn

```
  <ErrorBoundary FallbackComponent={PageError}>
    <AuthGuard> // Khai báo route authentication để redirect login
      <Outlet />
    </AuthGuard>
    </ErrorBoundary>
```

## 9. locales

Chứa các file ngôn ngữ cho đa ngôn ngữ (i18n):

- en-US : Tiếng Anh
- vi-VN : Tiếng Việt
- Mỗi ngôn ngữ chứa các file JSON cho từng phần của ứng dụng (common, form, home, system...)
- Sử dụng react-i18next để quản lý đa ngôn ngữ

## 10. plugins

Chứa các plugin cho ứng dụng:

- loading.ts, loading2.ts : Các component loading khi ứng dụng khởi động
- hide-loading.ts : Plugin ẩn loading

## 11. router

Quản lý định tuyến trong ứng dụng:

- app.routes.ts : Định nghĩa các routes chính
- config : Cấu hình router
- utils : Các tiện ích cho router như sắp xếp, làm phẳng routes

## 12. store

Quản lý trạng thái toàn cục của ứng dụng:

- preferences : Lưu trữ và quản lý tùy chọn người dùng
- Các store khác cho các chức năng cụ thể

## 13. styles

Chứa các file CSS và cấu hình theme:

- animation.css : Các animation
- base.css, global.css : CSS cơ bản và toàn cục
- theme : Cấu hình theme cho Ant Design

## 14. types

Chứa các định nghĩa kiểu dữ liệu TypeScript:

- global.d.ts : Các kiểu dữ liệu toàn cục
- router.d.ts : Các kiểu dữ liệu cho router

## 15. utils

Chứa các tiện ích và hàm trợ giúp:

- cn : Tiện ích cho class names
- is : Các hàm kiểm tra điều kiện
- progress : Hiển thị tiến trình
- request : Các tiện ích cho request
- tree : Xử lý cấu trúc dữ liệu dạng cây

## 16. views

Chứa các component trang:

- @core : Các trang cốt lõi như auth, exception
- main : Các trang chính như home, personal-center, các chức năng chính nằm được verify route auth
- public : Các trang công khai không cần auth
