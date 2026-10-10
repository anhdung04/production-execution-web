import { rootApiConnector } from '~/connectors/api/root-api.connector';
import type {
  CloneRecipeDto,
  CreateResourceDto,
  IItem,
  IRecipe,
  IResource,
  ListResourcesQueryDto,
  ReplaceRecipeRoutingDto,
} from './types';

export * from './types';

export const itemApi = {
  findAll: () => {
    return rootApiConnector.get<IItem[]>('/api/client/items');
  },
  findById: (id: string) => {
    return rootApiConnector.get<IItem>(`/api/client/items/${id}`);
  },
};

export const recipeApi = {
  findAll: () => {
    return rootApiConnector.get<IRecipe[]>('/api/client/recipes');
  },
  findById: (id: string) => {
    return rootApiConnector.get<IRecipe>(`/api/client/recipes/${id}`);
  },
  replaceRouting: (id: string, dto: ReplaceRecipeRoutingDto) => {
    return rootApiConnector.put<IRecipe>(`/api/client/recipes/${id}/routing`, dto);
  },
  approve: (id: string) => {
    return rootApiConnector.post<IRecipe>(`/api/client/recipes/${id}/approve`);
  },
  activate: (id: string) => {
    return rootApiConnector.post<IRecipe>(`/api/client/recipes/${id}/activate`);
  },
  obsolete: (id: string) => {
    return rootApiConnector.post<IRecipe>(`/api/client/recipes/${id}/obsolete`);
  },
  clone: (id: string, dto: CloneRecipeDto) => {
    return rootApiConnector.post<IRecipe>(`/api/client/recipes/${id}/clone`, dto);
  },
};

export const resourceApi = {
  findAll: (query?: ListResourcesQueryDto) => {
    return rootApiConnector.get<IResource[]>('/api/client/resources', query);
  },
  create: (dto: CreateResourceDto) => {
    return rootApiConnector.post<IResource>('/api/client/resources', dto);
  },
};
