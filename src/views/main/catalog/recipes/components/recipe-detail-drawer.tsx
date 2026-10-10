import {
  ApartmentOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DatabaseOutlined,
  FileTextOutlined,
  InboxOutlined,
  SafetyCertificateOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { Badge, Card, Descriptions, Drawer, Empty, Space, Table, Tabs, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import {
  EMaterialLineType,
  EOutputType,
  ERecipeStatus

} from '~/api/catalog/types';
import type { IRecipe, IRecipeMaterial, IRecipeOperation, IRecipeOutput, IRecipeResourceUsage } from '~/api/catalog/types';

const { Text, Paragraph } = Typography;

interface RecipeDetailDrawerProps {
  open: boolean;
  onClose: () => void;
  recipe: IRecipe | null;
}

export const RecipeDetailDrawer = ({ open, onClose, recipe }: RecipeDetailDrawerProps) => {
  const { t } = useTranslation();

  if (!recipe) return null;

  const getStatusTag = (status: ERecipeStatus) => {
    switch (status) {
      case ERecipeStatus.DRAFT:
        return <Tag color="default">{t('catalog.recipes.status.draft', 'Bản thảo (DRAFT)')}</Tag>;
      case ERecipeStatus.APPROVED:
        return <Tag color="processing">{t('catalog.recipes.status.approved', 'Đã duyệt (APPROVED)')}</Tag>;
      case ERecipeStatus.ACTIVE:
        return (
          <Tag color="success" icon={<CheckCircleOutlined />}>
            {t('catalog.recipes.status.active', 'Đang áp dụng (ACTIVE)')}
          </Tag>
        );
      case ERecipeStatus.OBSOLETE:
        return <Tag color="error">{t('catalog.recipes.status.obsolete', 'Hết hiệu lực (OBSOLETE)')}</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  const getLineTypeTag = (type?: EMaterialLineType) => {
    switch (type) {
      case EMaterialLineType.ING:
        return <Tag color="blue">{t('catalog.recipes.lineType.ing', 'Nguyên liệu (ING)')}</Tag>;
      case EMaterialLineType.PKG:
        return <Tag color="cyan">{t('catalog.recipes.lineType.pkg', 'Bao bì (PKG)')}</Tag>;
      case EMaterialLineType.CON:
        return <Tag color="purple">{t('catalog.recipes.lineType.con', 'Tiêu hao (CON)')}</Tag>;
      default:
        return <Tag>{type || 'ING'}</Tag>;
    }
  };

  const getOutputTypeTag = (type: EOutputType) => {
    switch (type) {
      case EOutputType.PRIMARY:
        return (
          <Tag color="gold" icon={<SafetyCertificateOutlined />}>
            {t('catalog.recipes.output.primary', 'Sản phẩm chính (PRIMARY)')}
          </Tag>
        );
      case EOutputType.BY_PRODUCT:
        return <Tag color="orange">{t('catalog.recipes.output.byProduct', 'Phụ phẩm (BY_PRODUCT)')}</Tag>;
      case EOutputType.CO_PRODUCT:
        return <Tag color="blue">{t('catalog.recipes.output.coProduct', 'Đồng sản phẩm (CO_PRODUCT)')}</Tag>;
      default:
        return <Tag>{type}</Tag>;
    }
  };

  // Extract flattened materials from operations if needed
  const materials: IRecipeMaterial[] = recipe.materials?.length
    ? recipe.materials
    : (recipe.operations || []).flatMap(op =>
        (op.materials || []).map(m => ({ ...m, operationCode: op.operationCode })),
      );

  // Extract flattened resources from operations if needed
  const resources: IRecipeResourceUsage[] = recipe.resources?.length
    ? recipe.resources
    : (recipe.operations || []).flatMap(op =>
        (op.resources || []).map(r => ({ ...r, operationCode: op.operationCode })),
      );

  return (
    <Drawer
      title={
        <Space>
          <FileTextOutlined style={{ color: '#1677ff' }} />
          <span>
            {t('catalog.recipes.detailTitle', 'Chi tiết Công thức & Quy trình')}
:
{recipe.code}
{' '}
(v
{recipe.versionNo}
)
          </span>
        </Space>
      }
      width={900}
      open={open}
      onClose={onClose}
    >
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Descriptions bordered size="small" column={2}>
          <Descriptions.Item label={t('catalog.recipes.code', 'Mã Recipe')}>
            <Text strong copyable>
              {recipe.code}
            </Text>
          </Descriptions.Item>
          <Descriptions.Item label={t('catalog.recipes.version', 'Phiên bản')}>
            <Tag color="geekblue">
v
{recipe.versionNo}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label={t('catalog.recipes.name', 'Tên quy trình')}>{recipe.name}</Descriptions.Item>
          <Descriptions.Item label={t('catalog.recipes.statusLabel', 'Trạng thái')}>
            {getStatusTag(recipe.status)}
          </Descriptions.Item>
          <Descriptions.Item label={t('catalog.recipes.effectiveFrom', 'Hiệu lực từ')}>
            {recipe.effectiveFrom
              ? dayjs(recipe.effectiveFrom).format('DD/MM/YYYY HH:mm')
              : t('common.unlimited', 'Không giới hạn')}
          </Descriptions.Item>
          <Descriptions.Item label={t('catalog.recipes.effectiveTo', 'Hiệu lực đến')}>
            {recipe.effectiveTo
              ? dayjs(recipe.effectiveTo).format('DD/MM/YYYY HH:mm')
              : t('common.unlimited', 'Không giới hạn')}
          </Descriptions.Item>
          <Descriptions.Item label={t('catalog.recipes.contentHash', 'Content Hash (Bất biến)')} span={2}>
            <Paragraph copyable code style={{ margin: 0, fontSize: 12 }}>
              {recipe.contentHash || 'Chưa phát sinh hash'}
            </Paragraph>
          </Descriptions.Item>
        </Descriptions>

        <Tabs
          defaultActiveKey="operations"
          items={[
            {
              key: 'operations',
              label: (
                <Space>
                  <ApartmentOutlined />
                  <span>{t('catalog.recipes.tab.operations', 'Công đoạn (Operations)')}</span>
                  <Badge count={recipe.operations?.length || 0} style={{ backgroundColor: '#1677ff' }} />
                </Space>
              ),
              children: (
                <Table<IRecipeOperation>
                  size="small"
                  rowKey={r => `${r.sequenceNo}-${r.operationCode}`}
                  pagination={false}
                  dataSource={recipe.operations || []}
                  columns={[
                    {
                      title: t('catalog.recipes.seq', 'Thứ tự'),
                      dataIndex: 'sequenceNo',
                      key: 'sequenceNo',
                      width: 80,
                      render: seq => <Tag color="blue">{seq}</Tag>,
                    },
                    {
                      title: t('catalog.recipes.opCode', 'Mã công đoạn'),
                      dataIndex: 'operationCode',
                      key: 'operationCode',
                      width: 140,
                      render: code => <Text strong>{code}</Text>,
                    },
                    {
                      title: t('catalog.recipes.opName', 'Tên công đoạn'),
                      dataIndex: 'name',
                      key: 'name',
                    },
                    {
                      title: t('catalog.recipes.workCenter', 'Work Center'),
                      dataIndex: 'workCenterCode',
                      key: 'workCenterCode',
                      render: (wc, r) => wc || r.workCenterId || <Text type="secondary">-</Text>,
                    },
                    {
                      title: t('catalog.recipes.setupMin', 'Setup (phút)'),
                      dataIndex: 'standardSetupMinutes',
                      key: 'standardSetupMinutes',
                      width: 110,
                      render: min => <span>
{min || 0}
{' '}
m
                                     </span>,
                    },
                    {
                      title: t('catalog.recipes.runMin', 'Run (phút)'),
                      dataIndex: 'standardRunMinutes',
                      key: 'standardRunMinutes',
                      width: 110,
                      render: min => <span>
{min || 0}
{' '}
m
                                     </span>,
                    },
                  ]}
                />
              ),
            },
            {
              key: 'materials',
              label: (
                <Space>
                  <InboxOutlined />
                  <span>{t('catalog.recipes.tab.materials', 'Định mức BOM (Materials)')}</span>
                  <Badge count={materials.length} style={{ backgroundColor: '#52c41a' }} />
                </Space>
              ),
              children: (
                <Table<IRecipeMaterial>
                  size="small"
                  rowKey={r => `${r.lineNo}-${r.itemId}`}
                  pagination={false}
                  dataSource={materials}
                  columns={[
                    {
                      title: t('catalog.recipes.lineNo', 'Line #'),
                      dataIndex: 'lineNo',
                      key: 'lineNo',
                      width: 80,
                      render: no => <Tag>{no}</Tag>,
                    },
                    {
                      title: t('catalog.recipes.itemCode', 'Mã vật tư'),
                      dataIndex: 'itemCode',
                      key: 'itemCode',
                      width: 160,
                      render: (code, r) => (
                        <Text strong copyable>
                          {code || r.itemId}
                        </Text>
                      ),
                    },
                    {
                      title: t('catalog.recipes.itemName', 'Tên vật tư'),
                      dataIndex: 'itemName',
                      key: 'itemName',
                      render: name => name || '-',
                    },
                    {
                      title: t('catalog.recipes.lineTypeLabel', 'Phân loại'),
                      dataIndex: 'lineType',
                      key: 'lineType',
                      width: 160,
                      render: type => getLineTypeTag(type),
                    },
                    {
                      title: t('catalog.recipes.qty', 'Định mức'),
                      dataIndex: 'qty',
                      key: 'qty',
                      width: 120,
                      render: (qty, r) => (
                        <Text strong style={{ color: '#1677ff' }}>
                          {qty}
{' '}
{r.uom}
                        </Text>
                      ),
                    },
                    {
                      title: t('catalog.recipes.scrapPercent', 'Phế hao (%)'),
                      dataIndex: 'scrapPercent',
                      key: 'scrapPercent',
                      width: 100,
                      render: pct => `${pct || 0}%`,
                    },
                  ]}
                />
              ),
            },
            {
              key: 'resources',
              label: (
                <Space>
                  <ToolOutlined />
                  <span>{t('catalog.recipes.tab.resources', 'Nguồn lực máy móc')}</span>
                  <Badge count={resources.length} style={{ backgroundColor: '#fa8c16' }} />
                </Space>
              ),
              children: (
                <Table<IRecipeResourceUsage>
                  size="small"
                  rowKey={r => `${r.lineNo}-${r.resourceId}`}
                  pagination={false}
                  dataSource={resources}
                  columns={[
                    {
                      title: t('catalog.recipes.lineNo', 'Line #'),
                      dataIndex: 'lineNo',
                      key: 'lineNo',
                      width: 80,
                      render: no => <Tag>{no}</Tag>,
                    },
                    {
                      title: t('catalog.recipes.resourceCode', 'Mã thiết bị / Nguồn lực'),
                      dataIndex: 'resourceCode',
                      key: 'resourceCode',
                      render: (code, r) => <Text strong>{code || r.resourceId}</Text>,
                    },
                    {
                      title: t('catalog.recipes.resourceName', 'Tên thiết bị'),
                      dataIndex: 'resourceName',
                      key: 'resourceName',
                      render: name => name || '-',
                    },
                    {
                      title: t('catalog.recipes.requiredQty', 'Số lượng cần'),
                      dataIndex: 'requiredQty',
                      key: 'requiredQty',
                      width: 120,
                      render: (qty, r) => `${qty} ${r.uom}`,
                    },
                    {
                      title: t('catalog.recipes.setupMin', 'Setup (m)'),
                      dataIndex: 'setupMinutes',
                      key: 'setupMinutes',
                      width: 100,
                    },
                    {
                      title: t('catalog.recipes.runMin', 'Run (m)'),
                      dataIndex: 'runMinutes',
                      key: 'runMinutes',
                      width: 100,
                    },
                  ]}
                />
              ),
            },
            {
              key: 'outputs',
              label: (
                <Space>
                  <DatabaseOutlined />
                  <span>{t('catalog.recipes.tab.outputs', 'Sản phẩm Đầu ra (Outputs)')}</span>
                  <Badge count={recipe.outputs?.length || 0} style={{ backgroundColor: '#722ed1' }} />
                </Space>
              ),
              children: (
                <Table<IRecipeOutput>
                  size="small"
                  rowKey={r => `${r.lineNo}-${r.itemId}`}
                  pagination={false}
                  dataSource={recipe.outputs || []}
                  columns={[
                    {
                      title: t('catalog.recipes.lineNo', 'Line #'),
                      dataIndex: 'lineNo',
                      key: 'lineNo',
                      width: 80,
                      render: no => <Tag>{no}</Tag>,
                    },
                    {
                      title: t('catalog.recipes.outputItemCode', 'Mã sản phẩm đầu ra'),
                      dataIndex: 'itemCode',
                      key: 'itemCode',
                      render: (code, r) => (
                        <Text strong copyable>
                          {code || r.itemId}
                        </Text>
                      ),
                    },
                    {
                      title: t('catalog.recipes.outputType', 'Phân loại đầu ra'),
                      dataIndex: 'type',
                      key: 'type',
                      width: 220,
                      render: type => getOutputTypeTag(type),
                    },
                    {
                      title: t('catalog.recipes.outputQty', 'Sản lượng định mức'),
                      dataIndex: 'qty',
                      key: 'qty',
                      width: 150,
                      render: (qty, r) => (
                        <Text strong style={{ color: '#52c41a' }}>
                          {qty}
{' '}
{r.uom}
                        </Text>
                      ),
                    },
                  ]}
                />
              ),
            },
          ]}
        />
      </Space>
    </Drawer>
  );
};
