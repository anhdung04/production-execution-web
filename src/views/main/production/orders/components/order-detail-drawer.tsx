import {
  ApartmentOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DatabaseOutlined,
  InboxOutlined,
  PlayCircleOutlined,
  ProfileOutlined,
  SafetyCertificateOutlined,
  StopOutlined,
  SyncOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { Badge, Descriptions, Drawer, Empty, Progress, Space, Table, Tabs, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import {
  EBatchStatus,
  EOrderStatus

} from '~/api/production/types';
import type { IBatch, IOrderMaterial, IOrderOperation, IOrderResource, IProductionOrder, IProductionSchedule } from '~/api/production/types';

const { Text, Paragraph } = Typography;

interface OrderDetailDrawerProps {
  open: boolean;
  onClose: () => void;
  order: IProductionOrder | null;
}

export const OrderDetailDrawer = ({ open, onClose, order }: OrderDetailDrawerProps) => {
  const { t } = useTranslation();

  if (!order) return null;

  const getOrderStatusTag = (status: EOrderStatus) => {
    switch (status) {
      case EOrderStatus.DRAFT:
        return <Tag color="default">{t('production.orders.status.draft', 'Bản thảo (DRAFT)')}</Tag>;
      case EOrderStatus.RELEASED:
        return (
          <Tag color="cyan" icon={<CheckCircleOutlined />}>
            {t('production.orders.status.released', 'Đã phát hành (RELEASED)')}
          </Tag>
        );
      case EOrderStatus.IN_PROGRESS:
        return (
          <Tag color="processing" icon={<PlayCircleOutlined />}>
            {t('production.orders.status.inProgress', 'Đang sản xuất (IN_PROGRESS)')}
          </Tag>
        );
      case EOrderStatus.COMPLETED:
        return (
          <Tag color="success" icon={<CheckCircleOutlined />}>
            {t('production.orders.status.completed', 'Hoàn thành (COMPLETED)')}
          </Tag>
        );
      case EOrderStatus.CANCELLED:
        return (
          <Tag color="error" icon={<StopOutlined />}>
            {t('production.orders.status.cancelled', 'Đã hủy (CANCELLED)')}
          </Tag>
        );
      default:
        return <Tag>{status}</Tag>;
    }
  };

  const getBatchStatusTag = (status: EBatchStatus) => {
    switch (status) {
      case EBatchStatus.PLANNED:
        return <Tag color="default">{status}</Tag>;
      case EBatchStatus.READY:
        return <Tag color="geekblue">{status}</Tag>;
      case EBatchStatus.DISPATCHED:
        return <Tag color="purple">{status}</Tag>;
      case EBatchStatus.RUNNING:
        return (
          <Tag color="processing" icon={<SyncOutlined spin />}>
            {status}
          </Tag>
        );
      case EBatchStatus.PAUSED:
        return <Tag color="warning">{status}</Tag>;
      case EBatchStatus.HOLD:
        return <Tag color="error">{status}</Tag>;
      case EBatchStatus.COMPLETED:
        return <Tag color="success">{status}</Tag>;
      case EBatchStatus.CLOSED:
        return <Tag color="default">{status}</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  return (
    <Drawer
      title={
        <Space>
          <ProfileOutlined style={{ color: '#1677ff' }} />
          <span>
            {t('production.orders.detailTitle', 'Chi tiết Lệnh sản xuất')}
:
{order.orderNo}
          </span>
        </Space>
      }
      width={950}
      open={open}
      onClose={onClose}
    >
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Descriptions bordered size="small" column={2}>
          <Descriptions.Item label={t('production.orders.orderNo', 'Mã Lệnh PO')}>
            <Text strong copyable>
              {order.orderNo}
            </Text>
          </Descriptions.Item>
          <Descriptions.Item label={t('production.orders.statusLabel', 'Trạng thái')}>
            {getOrderStatusTag(order.status)}
          </Descriptions.Item>
          <Descriptions.Item label={t('production.orders.recipe', 'Công thức Snapshot')}>
            <Text strong>{order.recipeCode}</Text>
{' '}
<Tag color="blue">
v
{order.recipeVersion}
</Tag>
          </Descriptions.Item>
          <Descriptions.Item label={t('production.orders.finishedLot', 'Lô thành phẩm')}>
            <Text code copyable>
              {order.finishedLotNumber}
            </Text>
          </Descriptions.Item>
          <Descriptions.Item label={t('production.orders.plannedQty', 'Sản lượng kế hoạch')}>
            <Text strong style={{ color: '#1677ff', fontSize: 15 }}>
              {order.plannedQty}
{' '}
{order.uom}
            </Text>
          </Descriptions.Item>
          <Descriptions.Item label={t('production.orders.frozenStatus', 'Đóng băng (Frozen)')}>
            {order.isFrozen ? (
              <Tag color="cyan">
                <SafetyCertificateOutlined />
{' '}
{t('common.yes', 'Đã đóng băng')}
              </Tag>
            ) : (
              <Tag color="default">{t('common.no', 'Chưa đóng băng')}</Tag>
            )}
          </Descriptions.Item>
          <Descriptions.Item label={t('production.orders.assignedHierarchy', 'Cơ cấu Tổ chức')} span={2}>
            {order.lineCode ? (
              <Space split={<Text type="secondary">→</Text>}>
                <Tag color="blue">{order.siteCode || 'Site'}</Tag>
                <Tag color="cyan">{order.factoryCode || 'Factory'}</Tag>
                <Tag color="geekblue">{order.lineCode}</Tag>
                <Tag color="purple">{order.workCenterCode}</Tag>
                <Tag color="orange">{order.shiftCode}</Tag>
              </Space>
            ) : (
              <Text type="warning">{t('production.orders.unassigned', 'Chưa gán tổ chức dây chuyền / ca')}</Text>
            )}
          </Descriptions.Item>
          <Descriptions.Item label={t('production.orders.releasedAt', 'Thời gian Release')}>
            {order.releasedAt ? dayjs(order.releasedAt).format('DD/MM/YYYY HH:mm') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label={t('production.orders.contentHash', 'Recipe Hash')}>
            <Paragraph copyable code style={{ margin: 0, fontSize: 11 }}>
              {order.recipeContentHash || '-'}
            </Paragraph>
          </Descriptions.Item>
        </Descriptions>

        <Tabs
          defaultActiveKey="batches"
          items={[
            {
              key: 'batches',
              label: (
                <Space>
                  <DatabaseOutlined />
                  <span>{t('production.orders.tab.batches', 'Danh sách Mẻ (Batches)')}</span>
                  <Badge count={order.batches?.length || 0} style={{ backgroundColor: '#1677ff' }} />
                </Space>
              ),
              children: (
                <Table<IBatch>
                  size="small"
                  rowKey="id"
                  pagination={false}
                  dataSource={order.batches || []}
                  columns={[
                    {
                      title: t('production.orders.batchNumber', 'Mã Mẻ (Batch No)'),
                      dataIndex: 'batchNumber',
                      key: 'batchNumber',
                      render: batchNo => (
                        <Text strong copyable>
                          {batchNo}
                        </Text>
                      ),
                    },
                    {
                      title: t('production.orders.batchStatus', 'Trạng thái Mẻ'),
                      dataIndex: 'status',
                      key: 'status',
                      render: status => getBatchStatusTag(status),
                    },
                    {
                      title: t('production.orders.qcStatus', 'Trạng thái QC'),
                      dataIndex: 'qcStatus',
                      key: 'qcStatus',
                      render: qc => (
                        <Tag color={qc === 'QC_PASSED' || qc === 'RELEASED' ? 'green' : 'default'}>{qc || 'NONE'}</Tag>
                      ),
                    },
                    {
                      title: t('production.orders.planQty', 'SL Kế hoạch'),
                      dataIndex: 'planQty',
                      key: 'planQty',
                      render: (qty, r) => `${qty} ${r.uom}`,
                    },
                    {
                      title: t('production.orders.actualQty', 'Đã làm (Good/Rej/Scrap)'),
                      key: 'actual',
                      render: (_, r) => (
                        <Space size="small">
                          <Text type="success">
✓
{r.goodQty || 0}
                          </Text>
                          <Text type="warning">
✗
{r.rejectQty || 0}
                          </Text>
                          <Text type="danger">
🗑
{r.scrapQty || 0}
                          </Text>
                        </Space>
                      ),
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
                  <span>{t('production.orders.tab.materials', 'Snapshot Định mức Vật tư (BOM)')}</span>
                  <Badge count={order.materials?.length || 0} style={{ backgroundColor: '#52c41a' }} />
                </Space>
              ),
              children: (
                <Table<IOrderMaterial>
                  size="small"
                  rowKey="id"
                  pagination={false}
                  dataSource={order.materials || []}
                  columns={[
                    {
                      title: t('production.orders.lineNo', 'Line #'),
                      dataIndex: 'lineNo',
                      key: 'lineNo',
                      width: 80,
                      render: no => <Tag>{no}</Tag>,
                    },
                    {
                      title: t('production.orders.itemCode', 'Mã vật tư'),
                      dataIndex: 'itemCode',
                      key: 'itemCode',
                      render: code => (
                        <Text strong copyable>
                          {code}
                        </Text>
                      ),
                    },
                    {
                      title: t('production.orders.itemName', 'Tên vật tư'),
                      dataIndex: 'itemName',
                      key: 'itemName',
                    },
                    {
                      title: t('production.orders.lineType', 'Phân loại'),
                      dataIndex: 'lineType',
                      key: 'lineType',
                      render: type => <Tag color="blue">{type}</Tag>,
                    },
                    {
                      title: t('production.orders.planQty', 'SL Định mức'),
                      dataIndex: 'planQty',
                      key: 'planQty',
                      render: (qty, r) => (
                        <Text strong>
                          {qty}
{' '}
{r.uom}
                        </Text>
                      ),
                    },
                    {
                      title: t('production.orders.actualQty', 'Đã tiêu hao'),
                      dataIndex: 'actualQty',
                      key: 'actualQty',
                      render: (qty, r) => (
                        <Text type={qty > 0 ? 'success' : 'secondary'}>
                          {qty || 0}
{' '}
{r.uom}
                        </Text>
                      ),
                    },
                    {
                      title: t('production.orders.scrapPercent', 'Phế hao'),
                      dataIndex: 'scrapPercent',
                      key: 'scrapPercent',
                      render: pct => `${pct || 0}%`,
                    },
                  ]}
                />
              ),
            },
            {
              key: 'operations',
              label: (
                <Space>
                  <ApartmentOutlined />
                  <span>{t('production.orders.tab.operations', 'Snapshot Công đoạn (Routing)')}</span>
                  <Badge count={order.operations?.length || 0} style={{ backgroundColor: '#fa8c16' }} />
                </Space>
              ),
              children: (
                <Table<IOrderOperation>
                  size="small"
                  rowKey="id"
                  pagination={false}
                  dataSource={order.operations || []}
                  columns={[
                    {
                      title: t('production.orders.seq', 'Thứ tự'),
                      dataIndex: 'sequenceNo',
                      key: 'sequenceNo',
                      width: 80,
                      render: seq => <Tag color="blue">{seq}</Tag>,
                    },
                    {
                      title: t('production.orders.opCode', 'Mã công đoạn'),
                      dataIndex: 'operationCode',
                      key: 'operationCode',
                      render: code => <Text strong>{code}</Text>,
                    },
                    {
                      title: t('production.orders.opName', 'Tên công đoạn'),
                      dataIndex: 'name',
                      key: 'name',
                    },
                    {
                      title: t('production.orders.workCenter', 'Work Center'),
                      dataIndex: 'workCenterCode',
                      key: 'workCenterCode',
                      render: wc => wc || '-',
                    },
                    {
                      title: t('production.orders.setupMin', 'Setup (m)'),
                      dataIndex: 'plannedSetupMinutes',
                      key: 'plannedSetupMinutes',
                    },
                    {
                      title: t('production.orders.runMin', 'Run (m)'),
                      dataIndex: 'plannedRunMinutes',
                      key: 'plannedRunMinutes',
                    },
                  ]}
                />
              ),
            },
            {
              key: 'schedules',
              label: (
                <Space>
                  <CalendarOutlined />
                  <span>{t('production.orders.tab.schedules', 'Lịch điều độ Ca')}</span>
                  <Badge count={order.schedules?.length || 0} style={{ backgroundColor: '#722ed1' }} />
                </Space>
              ),
              children: (
                <Table<IProductionSchedule>
                  size="small"
                  rowKey="id"
                  pagination={false}
                  dataSource={order.schedules || []}
                  columns={[
                    {
                      title: t('production.orders.batchId', 'Mã Mẻ (Batch ID)'),
                      dataIndex: 'batchId',
                      key: 'batchId',
                      render: id => {
                        const batch = order.batches?.find(b => b.id === id);
                        return <Text strong>{batch?.batchNumber || id}</Text>;
                      },
                    },
                    {
                      title: t('production.orders.statusLabel', 'Trạng thái Lịch'),
                      dataIndex: 'status',
                      key: 'status',
                      render: s => <Tag color="green">{s}</Tag>,
                    },
                    {
                      title: t('production.orders.plannedStart', 'Bắt đầu dự kiến'),
                      dataIndex: 'plannedStartAt',
                      key: 'plannedStartAt',
                      render: dt => dayjs(dt).format('DD/MM/YYYY HH:mm'),
                    },
                    {
                      title: t('production.orders.plannedEnd', 'Kết thúc dự kiến'),
                      dataIndex: 'plannedEndAt',
                      key: 'plannedEndAt',
                      render: dt => dayjs(dt).format('DD/MM/YYYY HH:mm'),
                    },
                    {
                      title: t('production.orders.plannedMinutes', 'Thời lượng (phút)'),
                      dataIndex: 'plannedMinutes',
                      key: 'plannedMinutes',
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
