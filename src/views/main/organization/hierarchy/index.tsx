import {
  ApartmentOutlined,
  BankOutlined,
  BuildOutlined,
  ClusterOutlined,
  NodeIndexOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import {
  Badge,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Row,
  Space,
  Spin,
  Statistic,
  Tag,
  Tree,
  Typography,
} from 'antd';
import type { DataNode } from 'antd/es/tree';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import {
  factoryApi,
  productionLineApi,
  shiftApi,
  siteApi,
  workCenterApi

} from '~/api/organization';
import type { IFactory, IProductionLine, ISite, IWorkCenter } from '~/api/organization';
import {
  ORGANIZATION_FACTORY_PATH,
  ORGANIZATION_PRODUCTION_LINE_PATH,
  ORGANIZATION_WORK_CENTER_PATH,
} from '../organization.path';

const { Text, Paragraph } = Typography;

interface SelectedHierarchyNode {
  type: 'site' | 'factory' | 'line' | 'workCenter';
  data: ISite | IFactory | IProductionLine | IWorkCenter;
  parentPath?: string[];
}

export const OrganizationHierarchyView = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedNode, setSelectedNode] = useState<SelectedHierarchyNode | null>(null);

  const {
    data: sites = [],
    isLoading: loadingSites,
    refetch: refetchSites,
  } = useQuery({
    queryKey: ['organization', 'sites'],
    queryFn: () => siteApi.list(),
  });

  const {
    data: factories = [],
    isLoading: loadingFactories,
    refetch: refetchFactories,
  } = useQuery({
    queryKey: ['organization', 'factories'],
    queryFn: () => factoryApi.list(),
  });

  const {
    data: lines = [],
    isLoading: loadingLines,
    refetch: refetchLines,
  } = useQuery({
    queryKey: ['organization', 'production-lines'],
    queryFn: () => productionLineApi.list(),
  });

  const {
    data: workCenters = [],
    isLoading: loadingWorkCenters,
    refetch: refetchWorkCenters,
  } = useQuery({
    queryKey: ['organization', 'work-centers'],
    queryFn: () => workCenterApi.list(),
  });

  const {
    data: shifts = [],
    isLoading: loadingShifts,
    refetch: refetchShifts,
  } = useQuery({
    queryKey: ['organization', 'shifts'],
    queryFn: () => shiftApi.list(),
  });

  const isLoading =
    loadingSites ||
    loadingFactories ||
    loadingLines ||
    loadingWorkCenters ||
    loadingShifts;

  const handleRefetchAll = () => {
    void refetchSites();
    void refetchFactories();
    void refetchLines();
    void refetchWorkCenters();
    void refetchShifts();
  };

  const treeData = useMemo<DataNode[]>(() => {
    return sites.map((site) => {
      const siteFactories = factories.filter((f) => f.siteId === site.id);
      return {
        key: `site_${site.id}`,
        title: (
          <Space>
            <BankOutlined style={{ color: '#1677ff' }} />
            <Text strong>{site.code}</Text>
            <Text type="secondary">
-
{site.name}
            </Text>
            {!site.isActive && <Tag color="error">{t('organization.status.inactive')}</Tag>}
          </Space>
        ),
        children: siteFactories.map((factory) => {
          const factoryLines = lines.filter((l) => l.factoryId === factory.id);
          return {
            key: `factory_${factory.id}`,
            title: (
              <Space>
                <BuildOutlined style={{ color: '#52c41a' }} />
                <Text strong>{factory.code}</Text>
                <Text type="secondary">
-
{factory.name}
                </Text>
                {!factory.isActive && <Tag color="error">{t('organization.status.inactive')}</Tag>}
              </Space>
            ),
            children: factoryLines.map((line) => {
              const lineWorkCenters = workCenters.filter(
                (wc) => wc.productionLineId === line.id,
              );
              return {
                key: `line_${line.id}`,
                title: (
                  <Space>
                    <NodeIndexOutlined style={{ color: '#722ed1' }} />
                    <Text strong>{line.code}</Text>
                    <Text type="secondary">
-
{line.name}
                    </Text>
                    {!line.isActive && <Tag color="error">{t('organization.status.inactive')}</Tag>}
                  </Space>
                ),
                children: lineWorkCenters.map((wc) => ({
                  key: `wc_${wc.id}`,
                  title: (
                    <Space>
                      <ApartmentOutlined style={{ color: '#fa8c16' }} />
                      <Text strong>{wc.code}</Text>
                      <Text type="secondary">
-
{wc.name}
                      </Text>
                      {!wc.isActive && <Tag color="error">{t('organization.status.inactive')}</Tag>}
                    </Space>
                  ),
                })),
              };
            }),
          };
        }),
      };
    });
  }, [sites, factories, lines, workCenters, t]);

  const handleSelect = (selectedKeys: React.Key[]) => {
    if (selectedKeys.length === 0) {
      setSelectedNode(null);
      return;
    }
    const key = String(selectedKeys[0]);
    if (key.startsWith('site_')) {
      const id = key.replace('site_', '');
      const site = sites.find((s) => s.id === id);
      if (site) setSelectedNode({ type: 'site', data: site, parentPath: [site.name] });
    } else if (key.startsWith('factory_')) {
      const id = key.replace('factory_', '');
      const factory = factories.find((f) => f.id === id);
      if (factory) {
        const site = sites.find((s) => s.id === factory.siteId);
        setSelectedNode({
          type: 'factory',
          data: factory,
          parentPath: [site?.name || 'Site', factory.name],
        });
      }
    } else if (key.startsWith('line_')) {
      const id = key.replace('line_', '');
      const line = lines.find((l) => l.id === id);
      if (line) {
        const factory = factories.find((f) => f.id === line.factoryId);
        const site = sites.find((s) => s.id === factory?.siteId);
        setSelectedNode({
          type: 'line',
          data: line,
          parentPath: [site?.name || 'Site', factory?.name || 'Factory', line.name],
        });
      }
    } else if (key.startsWith('wc_')) {
      const id = key.replace('wc_', '');
      const wc = workCenters.find((w) => w.id === id);
      if (wc) {
        const line = lines.find((l) => l.id === wc.productionLineId);
        const factory = factories.find((f) => f.id === line?.factoryId);
        const site = sites.find((s) => s.id === factory?.siteId);
        setSelectedNode({
          type: 'workCenter',
          data: wc,
          parentPath: [
            site?.name || 'Site',
            factory?.name || 'Factory',
            line?.name || 'Line',
            wc.name,
          ],
        });
      }
    }
  };

  return (
    <div className="p-4 flex flex-col gap-4">
      {/* Top Statistics Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card bordered size="small">
            <Statistic
              title={t('organization.hierarchy.siteCount')}
              value={sites.length}
              prefix={<BankOutlined style={{ color: '#1677ff' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={5}>
          <Card bordered size="small">
            <Statistic
              title={t('organization.hierarchy.factoryCount')}
              value={factories.length}
              prefix={<BuildOutlined style={{ color: '#52c41a' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={5}>
          <Card bordered size="small">
            <Statistic
              title={t('organization.hierarchy.lineCount')}
              value={lines.length}
              prefix={<NodeIndexOutlined style={{ color: '#722ed1' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={5}>
          <Card bordered size="small">
            <Statistic
              title={t('organization.hierarchy.workCenterCount')}
              value={workCenters.length}
              prefix={<ApartmentOutlined style={{ color: '#fa8c16' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={5}>
          <Card bordered size="small">
            <Statistic
              title={t('organization.hierarchy.shiftCount')}
              value={shifts.length}
              prefix={<ClusterOutlined style={{ color: '#eb2f96' }} />}
            />
          </Card>
        </Col>
      </Row>

      {/* Main Hierarchy Explorer */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <ClusterOutlined style={{ color: '#1677ff' }} />
                <span>{t('organization.hierarchy.title')}</span>
              </Space>
            }
            extra={
              <Button
                icon={<ReloadOutlined />}
                onClick={handleRefetchAll}
                loading={isLoading}
              >
                {t('common.refresh', 'Làm mới')}
              </Button>
            }
          >
            <Paragraph type="secondary">
              {t('organization.hierarchy.subtitle')}
            </Paragraph>
            {isLoading ? (
              <div className="py-12 flex justify-center">
                <Spin tip="Đang tải dữ liệu cấu trúc..." />
              </div>
            ) : treeData.length === 0 ? (
              <Empty description={t('organization.hierarchy.noData')} />
            ) : (
              <Tree
                showLine={{ showLeafIcon: false }}
                defaultExpandAll
                treeData={treeData}
                onSelect={handleSelect}
                className="bg-transparent"
              />
            )}
          </Card>
        </Col>

        {/* Selected Node Details Card */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <ApartmentOutlined />
                <span>Chi tiết Đơn vị được chọn</span>
              </Space>
            }
          >
            {selectedNode ? (
              <div className="flex flex-col gap-4">
                <div>
                  <Text type="secondary">Đường dẫn cấu trúc:</Text>
                  <div className="mt-1">
                    {selectedNode.parentPath?.map((p, idx) => (
                      <span key={idx}>
                        <Tag color="blue">{p}</Tag>
                        {idx < (selectedNode.parentPath?.length || 0) - 1 && (
                          <span className="mx-1 text-gray-400">→</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>

                <Descriptions bordered column={1} size="small">
                  <Descriptions.Item label="Cấp độ">
                    <Tag color="purple">
                      {t(`organization.hierarchy.nodeType.${selectedNode.type}`)}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Mã định danh (Code)">
                    <Text strong copyable>
                      {selectedNode.data.code}
                    </Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Tên đơn vị">
                    {selectedNode.data.name}
                  </Descriptions.Item>
                  {'timezone' in selectedNode.data && (
                    <Descriptions.Item label="Múi giờ">
                      <Tag color="geekblue">{selectedNode.data.timezone}</Tag>
                    </Descriptions.Item>
                  )}
                  <Descriptions.Item label="Trạng thái">
                    <Badge
                      status={selectedNode.data.isActive ? 'success' : 'error'}
                      text={
                        selectedNode.data.isActive
                          ? t('organization.status.active')
                          : t('organization.status.inactive')
                      }
                    />
                  </Descriptions.Item>
                </Descriptions>

                <div className="mt-2 flex gap-2">
                  {selectedNode.type === 'site' && (
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => navigate(ORGANIZATION_FACTORY_PATH)}
                    >
                      Thêm Nhà máy (Factory)
                    </Button>
                  )}
                  {selectedNode.type === 'factory' && (
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => navigate(ORGANIZATION_PRODUCTION_LINE_PATH)}
                    >
                      Thêm Dây chuyền (Line)
                    </Button>
                  )}
                  {selectedNode.type === 'line' && (
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => navigate(ORGANIZATION_WORK_CENTER_PATH)}
                    >
                      Thêm Trạm máy (Work Center)
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <Empty description={t('organization.hierarchy.selectNode')} />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default OrganizationHierarchyView;
