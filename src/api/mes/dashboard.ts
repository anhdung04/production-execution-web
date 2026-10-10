import { rootApiConnector } from '~/connectors/api/root-api.connector';
import type { IDashboardSummary } from './types';

export const dashboardApi = {
  getSummary: () => {
    return rootApiConnector.get<IDashboardSummary>('/api/client/dashboard/summary');
  },
};
