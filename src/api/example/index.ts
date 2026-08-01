import { rootApiConnector } from '~/connectors';
import { IPageRequest, IPageResponse } from '../@common';
import { ExampleItemDto } from './types';

const ENDPOINT = {
  LIST: 'api/example/list',
};
class ExampleApi {
  list(params: IPageRequest & { keyword?: string }) {
    return rootApiConnector.get<IPageResponse<ExampleItemDto>>(ENDPOINT.LIST, params);
  }
}
export const exampleApi = new ExampleApi();
