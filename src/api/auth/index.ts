import { rootApiConnector } from '~/connectors';

export interface IAuthUser {
  id: string;
  sub?: string;
  email: string;
  fullName: string;
  role: string;
  scopes: string[];
  factoryId?: string | null;
}

export interface ILoginPayload {
  email: string;
  password: string;
}

export interface ILoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: IAuthUser;
}

export interface IRefreshPayload {
  refreshToken: string;
}

export interface ILogoutPayload {
  refreshToken: string;
}

class AuthApi {
  private readonly BASE = 'api/client/auth';

  login = (payload: ILoginPayload) => {
    return rootApiConnector.post<ILoginResponse>(`${this.BASE}/login`, payload);
  };

  refresh = (payload: IRefreshPayload) => {
    return rootApiConnector.post<ILoginResponse>(`${this.BASE}/refresh`, payload);
  };

  logout = (payload: ILogoutPayload) => {
    return rootApiConnector.post<{ success: boolean; message: string }>(
      `${this.BASE}/logout`,
      payload,
    );
  };

  getMe = () => {
    return rootApiConnector.get<IAuthUser>(`${this.BASE}/me`);
  };
}

export const authApi = new AuthApi();
