import { rootApiConnector } from '~/connectors';

export interface IRoleDefinition {
  id?: string;
  code: string;
  name: string;
  description?: string;
  scopes: string[];
  color: string;
  isSystem: boolean;
  isActive?: boolean;
  createdDate?: string;
}

export interface IScopeDefinition {
  scope: string;
  domain: string;
  domainLabel: string;
  name: string;
  description: string;
  action: 'read' | 'manage' | 'approve' | 'decide';
}

export interface IRoleDomainGroup {
  domain: string;
  label: string;
  scopes: IScopeDefinition[];
}

export interface IRoleMatrixResponse {
  roles: IRoleDefinition[];
  domains: IRoleDomainGroup[];
  totalScopesCount: number;
}

export interface ICurrentPrincipal {
  sub: string;
  email?: string;
  role?: string;
  scopes: string[];
}

export interface IDevTokenResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: string;
  user: ICurrentPrincipal;
}

export interface ICreateRolePayload {
  code: string;
  name: string;
  description?: string;
  scopes: string[];
  color?: string;
}

export interface IUpdateRolePayload {
  name?: string;
  description?: string;
  scopes?: string[];
  color?: string;
  isActive?: boolean;
}

export interface IQueryRoleParams {
  search?: string;
  isActive?: boolean;
}

class RoleApi {
  private readonly BASE = 'api/client/roles';

  getMatrix = () => {
    return rootApiConnector.get<IRoleMatrixResponse>(`${this.BASE}/matrix`);
  };

  getScopes = () => {
    return rootApiConnector.get<IScopeDefinition[]>(`${this.BASE}/scopes`);
  };

  getMe = () => {
    return rootApiConnector.get<ICurrentPrincipal>(`${this.BASE}/me`);
  };

  list = (params?: IQueryRoleParams) => {
    return rootApiConnector.get<IRoleDefinition[]>(this.BASE, { params });
  };

  getById = (id: string) => {
    return rootApiConnector.get<IRoleDefinition>(`${this.BASE}/${id}`);
  };

  create = (payload: ICreateRolePayload) => {
    return rootApiConnector.post<IRoleDefinition>(this.BASE, payload);
  };

  update = (id: string, payload: IUpdateRolePayload) => {
    return rootApiConnector.patch<IRoleDefinition>(`${this.BASE}/${id}`, payload);
  };

  delete = (id: string) => {
    return rootApiConnector.delete<{ success: boolean; message: string }>(`${this.BASE}/${id}`);
  };

  getDevToken = (role: string, sub?: string, email?: string) => {
    return rootApiConnector.post<IDevTokenResponse>(`${this.BASE}/dev-token`, {
      role,
      sub,
      email,
    });
  };
}

export const roleApi = new RoleApi();
