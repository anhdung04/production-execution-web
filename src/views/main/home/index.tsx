import {
  AlertOutlined,
  ApartmentOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  FieldTimeOutlined,
  InboxOutlined,
  LineChartOutlined,
  PauseCircleOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  ShoppingOutlined,
  StopOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Empty,
  Progress,
  Row,
  Select,
  Skeleton,
  Space,
  Statistic,
  Table,
  Tag,
  Tooltip,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { dashboardApi } from '~/api/mes';
import type { IActiveBatch, IRecentProductionOrder } from '~/api/mes/types';
import { BasicContent } from '~/components';
import {
  ORGANIZATION_HIERARCHY_PATH,
  ORGANIZATION_PRODUCTION_LINE_PATH,
  ORGANIZATION_SHIFT_CALENDAR_PATH,
  ORGANIZATION_SITE_PATH,
} from '~/views/main/organization/organization.path';

const { Title, Text, Paragraph } = Typography;

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [refetchInterval, setRefetchInterval] = useState<number>(30000); // 30s auto-refresh by default

  const {
    data: summary,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ['mes-dashboard-summary'],
    queryFn: () => dashboardApi.getSummary(),
    refetchInterval: refetchInterval > 0 ? refetchInterval : false,
    staleTime: 10000,
  });

  // KPI Calculations
  const todayProd = summary?.todayProduction;
  const planOutput = todayProd?.plannedOutput || 0;
  const actOutput = todayProd?.actualOutput || 0;
  const goodOutput = todayProd?.goodOutput || 0;
  const rejectOutput = (todayProd?.rejectOutput || 0) + (todayProd?.scrapOutput || 0);
  const achievementPct = planOutput > 0 ? Math.min(100, Math.round((actOutput / planOutput) * 100)) : (actOutput > 0 ? 100 : 0);

  const poSummary = summary?.productionOrders;
  const batchSummary = summary?.batches;
  const alerts = summary?.alerts;
  const totalAlerts =
    (alerts?.pendingApprovalsCount || 0) +
    (alerts?.activeQualityHoldsCount || 0) +
    (alerts?.outboxErrorsCount || 0);

  // Status Colors and Badges
  const getOrderStatusTag = (status: string) => {
    switch (status) {
      case 'IN_PROGRESS':
        return <Tag color="processing" icon={<PlayCircleOutlined />}>{t('dashboard.orders.status.inProgress', 'Đang thực hiện')}</Tag>;
      case 'RELEASED':
        return <Tag color="cyan" icon={<CheckCircleOutlined />}>{t('dashboard.orders.status.released', 'Đã phát hành')}</Tag>;
      case 'COMPLETED':
        return <Tag color="success" icon={<CheckCircleOutlined />}>{t('dashboard.orders.status.completed', 'Hoàn thành')}</Tag>;
      case 'CANCELLED':
        return <Tag color="default" icon={<StopOutlined />}>{t('dashboard.orders.status.cancelled', 'Đã hủy')}</Tag>;
      case 'DRAFT':
      default:
        return <Tag color="warning" icon={<ClockCircleOutlined />}>{t('dashboard.orders.status.draft', 'Dự thảo')}</Tag>;
    }
  };

  const getBatchStatusTag = (status: string) => {
    switch (status) {
      case 'RUNNING':
        return <Tag color="green" icon={<PlayCircleOutlined />}>RUNNING</Tag>;
      case 'PAUSED':
        return <Tag color="orange" icon={<PauseCircleOutlined />}>PAUSED</Tag>;
      case 'HOLD':
        return <Tag color="red" icon={<WarningOutlined />}>HOLD</Tag>;
      case 'DISPATCHED':
        return <Tag color="blue">DISPATCHED</Tag>;
      case 'READY':
        return <Tag color="purple">READY</Tag>;
      case 'COMPLETED':
        return <Tag color="success">COMPLETED</Tag>;
      default:
        return <Tag color="default">{status}</Tag>;
    }
  };

  const getQcStatusTag = (qcStatus: string) => {
    switch (qcStatus) {
      case 'QC_PASSED':
      case 'RELEASED':
        return <Tag color="success" icon={<CheckCircleOutlined />}>Đạt QC</Tag>;
      case 'QC_FAILED':
        return <Tag color="error" icon={<CloseCircleOutlined />}>Không đạt</Tag>;
      case 'QC_PENDING':
        return <Tag color="warning" icon={<ClockCircleOutlined />}>Chờ QC</Tag>;
      default:
        return <Tag color="default">Chưa kiểm</Tag>;
    }
  };

  // Recent Orders Columns
  const orderColumns: ColumnsType<IRecentProductionOrder> = [
    {
      title: t('dashboard.orders.orderNo', 'Mã Lệnh'),
      dataIndex: 'orderNo',
      key: 'orderNo',
      render: (text) => <Text strong style={{ color: '#1677ff' }}>{text}</Text>,
    },
    {
      title: t('dashboard.orders.recipe', 'Công thức'),
      dataIndex: 'recipeCode',
      key: 'recipeCode',
      render: (text, r) => (
        <Space direction="vertical" size={0}>
          <Text>{text}</Text>
          {r.itemCode && <Text type="secondary" style={{ fontSize: 11 }}>
Item:
{r.itemCode}
                         </Text>}
        </Space>
      ),
    },
    {
      title: t('dashboard.orders.plannedQty', 'SL Kế hoạch'),
      dataIndex: 'plannedQty',
      key: 'plannedQty',
      render: (qty, r) => `${Number(qty).toLocaleString()} ${r.uom}`,
    },
    {
      title: t('dashboard.orders.line', 'Line / Trạm'),
      key: 'line',
      render: (_, r) => (
        <Space size={4}>
          {r.lineCode ? <Tag color="geekblue">{r.lineCode}</Tag> : <Text type="secondary">—</Text>}
          {r.workCenterCode && <Tag color="purple">{r.workCenterCode}</Tag>}
        </Space>
      ),
    },
    {
      title: t('dashboard.orders.status.title', 'Trạng thái'),
      dataIndex: 'status',
      key: 'status',
      render: (status) => getOrderStatusTag(status),
    },
    {
      title: t('dashboard.orders.startDate', 'Bắt đầu KH'),
      dataIndex: 'plannedStartAt',
      key: 'plannedStartAt',
      render: (date) => (date ? dayjs(date).format('DD/MM/YYYY HH:mm') : '—'),
    },
  ];

  // Active Batches Columns
  const batchColumns: ColumnsType<IActiveBatch> = [
    {
      title: t('dashboard.batches.batchNumber', 'Mã Mẻ'),
      dataIndex: 'batchNumber',
      key: 'batchNumber',
      render: (text) => <Text strong style={{ color: '#722ed1' }}>{text}</Text>,
    },
    {
      title: t('dashboard.batches.orderNo', 'Lệnh Sản Xuất'),
      dataIndex: 'orderNo',
      key: 'orderNo',
      render: (text) => text || '—',
    },
    {
      title: t('dashboard.batches.planQty', 'Kế hoạch'),
      dataIndex: 'planQty',
      key: 'planQty',
      render: (val, r) => `${Number(val).toLocaleString()} ${r.uom}`,
    },
    {
      title: t('dashboard.batches.actualQty', 'Thực tế'),
      dataIndex: 'actualQty',
      key: 'actualQty',
      render: (val, r) => (
        <Space size={6}>
          <Text strong style={{ color: '#52c41a' }}>{Number(val).toLocaleString()}</Text>
          <Text type="secondary">{r.uom}</Text>
        </Space>
      ),
    },
    {
      title: t('dashboard.batches.progress', 'Tiến độ'),
      key: 'progress',
      render: (_, r) => {
        const pct = r.planQty > 0 ? Math.min(100, Math.round((r.actualQty / r.planQty) * 100)) : 0;
        return <Progress percent={pct} size="small" status={r.status === 'HOLD' ? 'exception' : 'active'} style={{ width: 90 }} />;
      },
    },
    {
      title: t('dashboard.batches.status', 'Vận hành'),
      dataIndex: 'status',
      key: 'status',
      render: (st) => getBatchStatusTag(st),
    },
    {
      title: t('dashboard.batches.qcStatus', 'QC'),
      dataIndex: 'qcStatus',
      key: 'qcStatus',
      render: (qc) => getQcStatusTag(qc),
    },
  ];

  return (
    <BasicContent>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Top Operational Header */}
        <Card
          bordered={false}
          style={{
            background: 'linear-gradient(135deg, #001529 0%, #002766 50%, #0958d9 100%)',
            color: '#fff',
            borderRadius: 10,
            boxShadow: '0 4px 16px rgba(0, 39, 102, 0.2)',
          }}
          bodyStyle={{ padding: '16px 24px' }}
        >
          <Row gutter={[16, 12]} align="middle" justify="space-between">
            <Col xs={24} md={14}>
              <Space direction="vertical" size={4}>
                <Space wrap align="center">
                  <Tag color="cyan" style={{ fontWeight: 600 }}>ISA-95 LEVEL 3</Tag>
                  <Tag color="geekblue" style={{ fontWeight: 600 }}>OPERATIONAL DASHBOARD</Tag>
                  <Badge
                    status="processing"
                    color="#52c41a"
                    text={<span style={{ color: '#fff', fontWeight: 500, fontSize: 13 }}>{t('dashboard.live', 'LIVE SHOP FLOOR')}</span>}
                  />
                </Space>
                <Title level={3} style={{ color: '#fff', margin: '2px 0', fontWeight: 700 }}>
                  {t('dashboard.title', 'Bảng Điều Hành Sản Xuất MES')}
                </Title>
                <Text style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: 13 }}>
                  {t('dashboard.subtitle', 'Giám sát thời gian thực tiến độ sản xuất, tình trạng lệnh, mẻ, nguyên liệu và kiểm soát chất lượng')}
                </Text>
              </Space>
            </Col>

            <Col xs={24} md={10} style={{ textAlign: 'right' }}>
              <Space wrap size={10} align="center">
                <Text style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: 12 }}>
                  <FieldTimeOutlined />
{' '}
{summary?.serverTime ? dayjs(summary.serverTime).format('HH:mm:ss DD/MM/YYYY') : '—'}
                </Text>
                <Select
                  value={refetchInterval}
                  onChange={(val) => setRefetchInterval(val)}
                  size="small"
                  style={{ width: 135 }}
                  options={[
                    { value: 0, label: 'Tắt tự làm mới' },
                    { value: 15000, label: 'Làm mới: 15s' },
                    { value: 30000, label: 'Làm mới: 30s' },
                    { value: 60000, label: 'Làm mới: 60s' },
                  ]}
                />
                <Button
                  type="primary"
                  size="small"
                  icon={<ReloadOutlined spin={isFetching} />}
                  onClick={() => refetch()}
                  style={{ backgroundColor: '#1677ff', borderColor: '#1677ff' }}
                >
                  {t('dashboard.refreshNow', 'Làm mới')}
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        {/* Query Error Notice if any */}
        {error && (
          <Alert
            type="error"
            showIcon
            message="Không thể kết nối đến máy chủ MES"
            description="Lỗi khi tải dữ liệu thời gian thực từ mes-api. Vui lòng kiểm tra dịch vụ backend (:4001) và thử lại."
            action={
              <Button size="small" type="primary" danger onClick={() => refetch()}>
                Thử lại
              </Button>
            }
          />
        )}

        {/* Operational KPI Metric Row */}
        <Row gutter={[12, 12]}>
          {/* KPI 1: Today Output */}
          <Col xs={24} sm={12} lg={5}>
            <Card bordered={false} hoverable style={{ borderRadius: 8, height: '100%' }} bodyStyle={{ padding: 16 }}>
              <Skeleton loading={isLoading} active paragraph={{ rows: 2 }}>
                <Statistic
                  title={
                    <Space>
                      <LineChartOutlined style={{ color: '#1677ff' }} />
                      <Text strong style={{ fontSize: 13 }}>{t('dashboard.kpi.todayOutput', 'Sản Lượng Hôm Nay')}</Text>
                    </Space>
                  }
                  value={actOutput}
                  suffix={planOutput > 0 ? `/ ${planOutput.toLocaleString()}` : ''}
                  valueStyle={{ color: '#1677ff', fontWeight: 700, fontSize: 22 }}
                />
                <Progress percent={achievementPct} size="small" strokeColor="#1677ff" style={{ margin: '6px 0' }} />
                <div style={{ fontSize: 11, color: '#595959', display: 'flex', justifyContent: 'space-between' }}>
                  <span>
Đạt:
<Text type="success" strong>{goodOutput.toLocaleString()}</Text>
                  </span>
                  <span>
Lỗi/Phế:
<Text type="danger" strong>{rejectOutput.toLocaleString()}</Text>
                  </span>
                </div>
              </Skeleton>
            </Card>
          </Col>

          {/* KPI 2: Production Orders */}
          <Col xs={24} sm={12} lg={5}>
            <Card bordered={false} hoverable style={{ borderRadius: 8, height: '100%' }} bodyStyle={{ padding: 16 }}>
              <Skeleton loading={isLoading} active paragraph={{ rows: 2 }}>
                <Statistic
                  title={
                    <Space>
                      <ShoppingOutlined style={{ color: '#52c41a' }} />
                      <Text strong style={{ fontSize: 13 }}>{t('dashboard.kpi.productionOrders', 'Lệnh Sản Xuất')}</Text>
                    </Space>
                  }
                  value={poSummary?.total || 0}
                  suffix="lệnh"
                  valueStyle={{ color: '#52c41a', fontWeight: 700, fontSize: 22 }}
                />
                <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  <Tag color="processing" style={{ margin: 0, fontSize: 11 }}>
Chạy:
{poSummary?.inProgress || 0}
                  </Tag>
                  <Tag color="cyan" style={{ margin: 0, fontSize: 11 }}>
Phát hành:
{poSummary?.released || 0}
                  </Tag>
                  <Tag color="warning" style={{ margin: 0, fontSize: 11 }}>
Dự thảo:
{poSummary?.draft || 0}
                  </Tag>
                </div>
              </Skeleton>
            </Card>
          </Col>

          {/* KPI 3: Active Batches */}
          <Col xs={24} sm={12} lg={5}>
            <Card bordered={false} hoverable style={{ borderRadius: 8, height: '100%' }} bodyStyle={{ padding: 16 }}>
              <Skeleton loading={isLoading} active paragraph={{ rows: 2 }}>
                <Statistic
                  title={
                    <Space>
                      <PlayCircleOutlined style={{ color: '#722ed1' }} />
                      <Text strong style={{ fontSize: 13 }}>{t('dashboard.kpi.activeBatches', 'Mẻ Đang Hoạt Động')}</Text>
                    </Space>
                  }
                  value={(batchSummary?.running || 0) + (batchSummary?.paused || 0) + (batchSummary?.hold || 0)}
                  suffix={`/ ${batchSummary?.total || 0} mẻ`}
                  valueStyle={{ color: '#722ed1', fontWeight: 700, fontSize: 22 }}
                />
                <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  <Tag color="green" style={{ margin: 0, fontSize: 11 }}>
Running:
{batchSummary?.running || 0}
                  </Tag>
                  <Tag color="orange" style={{ margin: 0, fontSize: 11 }}>
Paused:
{batchSummary?.paused || 0}
                  </Tag>
                  <Tag color="red" style={{ margin: 0, fontSize: 11 }}>
Hold:
{batchSummary?.hold || 0}
                  </Tag>
                </div>
              </Skeleton>
            </Card>
          </Col>

          {/* KPI 4: Alerts & Exceptions */}
          <Col xs={24} sm={12} lg={4}>
            <Card bordered={false} hoverable style={{ borderRadius: 8, height: '100%' }} bodyStyle={{ padding: 16 }}>
              <Skeleton loading={isLoading} active paragraph={{ rows: 2 }}>
                <Statistic
                  title={
                    <Space>
                      <AlertOutlined style={{ color: totalAlerts > 0 ? '#ff4d4f' : '#52c41a' }} />
                      <Text strong style={{ fontSize: 13 }}>{t('dashboard.kpi.alerts', 'Cảnh Báo & Ngoại Lệ')}</Text>
                    </Space>
                  }
                  value={totalAlerts}
                  suffix="vấn đề"
                  valueStyle={{ color: totalAlerts > 0 ? '#ff4d4f' : '#52c41a', fontWeight: 700, fontSize: 22 }}
                />
                <div style={{ marginTop: 8, fontSize: 11, color: '#595959' }}>
                  {totalAlerts === 0 ? (
                    <Text type="success">
<CheckCircleOutlined />
{' '}
Hệ thống ổn định
                    </Text>
                  ) : (
                    <span>
Duyệt:
<Text type="warning" strong>{alerts?.pendingApprovalsCount || 0}</Text>
{' '}
| QC Hold:
<Text type="danger" strong>{alerts?.activeQualityHoldsCount || 0}</Text>
                    </span>
                  )}
                </div>
              </Skeleton>
            </Card>
          </Col>

          {/* KPI 5: OEE Indicator */}
          <Col xs={24} sm={12} lg={5}>
            <Card
              bordered={false}
              style={{
                borderRadius: 8,
                height: '100%',
                backgroundColor: '#f5f5f5',
                border: '1px dashed #d9d9d9',
              }}
              bodyStyle={{ padding: 16 }}
            >
              <Space direction="vertical" size={4} style={{ width: '100%' }}>
                <Space>
                  <FieldTimeOutlined style={{ color: '#8c8c8c' }} />
                  <Text strong style={{ fontSize: 13, color: '#595959' }}>{t('dashboard.kpi.oee', 'Chỉ Số OEE Toàn Nhà Máy')}</Text>
                </Space>
                <div style={{ margin: '4px 0', fontSize: 13, fontWeight: 600, color: '#8c8c8c' }}>
                  A x P x Q Telemetry
                </div>
                <Text type="secondary" style={{ fontSize: 11, lineHeight: 1.3, display: 'block' }}>
                  {t('dashboard.kpi.oeeStatus', 'Cần kết nối luồng sự kiện SCADA liên tục để tính toán thời gian thực')}
                </Text>
              </Space>
            </Card>
          </Col>
        </Row>

        {/* Main Content 2-Column Grid */}
        <Row gutter={[16, 16]}>
          {/* Left Column: Orders & Batches (14 cols) */}
          <Col xs={24} xl={14}>
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              {/* Active Batches Shop Floor Monitor */}
              <Card
                title={
                  <Space>
                    <PlayCircleOutlined style={{ color: '#722ed1' }} />
                    <span style={{ fontWeight: 600 }}>{t('dashboard.batches.title', 'Mẻ Sản Xuất Đang Chạy (Shop Floor)')}</span>
                    <Badge count={batchSummary?.activeBatches?.length || 0} overflowCount={99} style={{ backgroundColor: '#722ed1' }} />
                  </Space>
                }
                bordered={false}
                style={{ borderRadius: 8 }}
                bodyStyle={{ padding: 0 }}
              >
                <Table
                  dataSource={batchSummary?.activeBatches || []}
                  columns={batchColumns}
                  rowKey="id"
                  loading={isLoading}
                  pagination={false}
                  size="small"
                  locale={{
                    emptyText: (
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={t('dashboard.batches.noActive', 'Hiện tại không có mẻ nào đang chạy trên xưởng')}
                      />
                    ),
                  }}
                />
              </Card>

              {/* Recent Production Orders */}
              <Card
                title={
                  <Space>
                    <ShoppingOutlined style={{ color: '#1677ff' }} />
                    <span style={{ fontWeight: 600 }}>{t('dashboard.orders.recent', 'Lệnh Sản Xuất Gần Đây')}</span>
                    <Badge count={poSummary?.total || 0} overflowCount={999} style={{ backgroundColor: '#1677ff' }} />
                  </Space>
                }
                bordered={false}
                style={{ borderRadius: 8 }}
                bodyStyle={{ padding: 0 }}
              >
                <Table
                  dataSource={poSummary?.recentOrders || []}
                  columns={orderColumns}
                  rowKey="id"
                  loading={isLoading}
                  pagination={false}
                  size="small"
                  locale={{
                    emptyText: (
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={t('dashboard.orders.noOrders', 'Không có lệnh sản xuất nào')}
                      />
                    ),
                  }}
                />
              </Card>
            </Space>
          </Col>

          {/* Right Column: Material, Quality, Alerts, Plant (10 cols) */}
          <Col xs={24} xl={10}>
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              {/* Material Preparation Status */}
              <Card
                title={
                  <Space>
                    <InboxOutlined style={{ color: '#fa8c16' }} />
                    <span style={{ fontWeight: 600 }}>{t('dashboard.materials.title', 'Chuẩn Bị Nguyên Vật Liệu')}</span>
                  </Space>
                }
                bordered={false}
                style={{ borderRadius: 8 }}
                bodyStyle={{ padding: 16 }}
              >
                <Row gutter={[12, 12]}>
                  <Col span={12}>
                    <Card size="small" style={{ backgroundColor: '#fff7e6', borderColor: '#ffd591', borderRadius: 6 }}>
                      <Statistic
                        title={<span style={{ fontSize: 12, color: '#d46b08' }}>Yêu Cầu Cấp Liệu (MR)</span>}
                        value={summary?.materials?.requestSummary?.total || 0}
                        valueStyle={{ fontSize: 18, color: '#d46b08', fontWeight: 700 }}
                      />
                      <div style={{ marginTop: 4, fontSize: 11, color: '#8c8c8c' }}>
                        Chờ duyệt:
{' '}
<Text strong style={{ color: '#fa8c16' }}>{summary?.materials?.requestSummary?.submitted || 0}</Text>
{' '}
| Sẵn sàng:
{' '}
<Text strong style={{ color: '#52c41a' }}>{summary?.materials?.requestSummary?.approved || 0}</Text>
                      </div>
                    </Card>
                  </Col>

                  <Col span={12}>
                    <Card size="small" style={{ backgroundColor: '#f6ffed', borderColor: '#b7eb8f', borderRadius: 6 }}>
                      <Statistic
                        title={<span style={{ fontSize: 12, color: '#389e0d' }}>Lô Tồn Kho (Lots)</span>}
                        value={summary?.materials?.inventoryLotSummary?.total || 0}
                        valueStyle={{ fontSize: 18, color: '#389e0d', fontWeight: 700 }}
                      />
                      <div style={{ marginTop: 4, fontSize: 11, color: '#8c8c8c' }}>
                        Khả dụng:
{' '}
<Text strong style={{ color: '#52c41a' }}>{summary?.materials?.inventoryLotSummary?.available || 0}</Text>
{' '}
| Tạm giữ:
{' '}
<Text strong style={{ color: '#ff4d4f' }}>{summary?.materials?.inventoryLotSummary?.hold || 0}</Text>
                      </div>
                    </Card>
                  </Col>
                </Row>
              </Card>

              {/* Quality & Compliance Status */}
              <Card
                title={
                  <Space>
                    <SafetyCertificateOutlined style={{ color: '#52c41a' }} />
                    <span style={{ fontWeight: 600 }}>{t('dashboard.quality.title', 'Kiểm Soát Chất Lượng (Quality & QC)')}</span>
                  </Space>
                }
                bordered={false}
                style={{ borderRadius: 8 }}
                bodyStyle={{ padding: 16 }}
              >
                <Row gutter={[12, 12]}>
                  <Col span={8}>
                    <Statistic
                      title={<span style={{ fontSize: 12 }}>Đạt chuẩn (Pass)</span>}
                      value={summary?.quality?.inspectionSummary?.passed || 0}
                      valueStyle={{ color: '#52c41a', fontWeight: 700, fontSize: 18 }}
                      prefix={<CheckCircleOutlined />}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title={<span style={{ fontSize: 12 }}>Không đạt (Fail)</span>}
                      value={summary?.quality?.inspectionSummary?.failed || 0}
                      valueStyle={{ color: '#ff4d4f', fontWeight: 700, fontSize: 18 }}
                      prefix={<CloseCircleOutlined />}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title={<span style={{ fontSize: 12 }}>QC Holds</span>}
                      value={summary?.quality?.activeHoldCount || 0}
                      valueStyle={{ color: (summary?.quality?.activeHoldCount || 0) > 0 ? '#faad14' : '#8c8c8c', fontWeight: 700, fontSize: 18 }}
                      prefix={<WarningOutlined />}
                    />
                  </Col>
                </Row>
              </Card>

              {/* Alerts & Pending Approvals */}
              <Card
                title={
                  <Space>
                    <AlertOutlined style={{ color: totalAlerts > 0 ? '#ff4d4f' : '#52c41a' }} />
                    <span style={{ fontWeight: 600 }}>{t('dashboard.alertsSection.title', 'Ngoại Lệ & Hành Động Khẩn')}</span>
                    {totalAlerts > 0 && <Badge count={totalAlerts} style={{ backgroundColor: '#ff4d4f' }} />}
                  </Space>
                }
                bordered={false}
                style={{ borderRadius: 8 }}
                bodyStyle={{ padding: 16 }}
              >
                {totalAlerts === 0 ? (
                  <Alert
                    type="success"
                    showIcon
                    message={t('dashboard.alertsSection.noAlerts', 'Hệ thống vận hành ổn định, không có cảnh báo nào cần xử lý')}
                  />
                ) : (
                  <Space direction="vertical" size={10} style={{ width: '100%' }}>
                    {/* Pending Approvals */}
                    {(alerts?.pendingApprovals || []).map((appr) => (
                      <Alert
                        key={appr.id}
                        type="warning"
                        showIcon
                        icon={<ExclamationCircleOutlined />}
                        message={
                          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                            <span>
<strong>{appr.requestNo}</strong>
: Chờ duyệt
{' '}
{appr.approvalType}
                            </span>
                            <Text type="secondary" style={{ fontSize: 11 }}>{dayjs(appr.requestedAt).format('DD/MM HH:mm')}</Text>
                          </div>
                        }
                        description={`Người gửi: ${appr.requestedBy} | Đối tượng: ${appr.subjectType}`}
                      />
                    ))}

                    {/* Active Holds */}
                    {(summary?.quality?.activeHolds || []).map((h) => (
                      <Alert
                        key={h.id}
                        type="error"
                        showIcon
                        icon={<WarningOutlined />}
                        message={`Tạm giữ chất lượng: Mẻ ${h.batchNumber || h.batchId.slice(0, 8)}`}
                        description={`Lý do: ${h.reason}`}
                      />
                    ))}

                    {/* Outbox Errors */}
                    {(alerts?.outboxErrors || []).map((err) => (
                      <Alert
                        key={err.id}
                        type="error"
                        showIcon
                        message={`Lỗi Outbox Event: ${err.eventType} (${err.status})`}
                        description={err.lastError ? `Lỗi: ${err.lastError.slice(0, 100)}` : `Số lần thử: ${err.attempts}`}
                      />
                    ))}
                  </Space>
                )}
              </Card>

              {/* Plant Hierarchy & Available Shift Capacity */}
              <Card
                title={
                  <Space>
                    <ApartmentOutlined style={{ color: '#13c2c2' }} />
                    <span style={{ fontWeight: 600 }}>{t('dashboard.capacity.title', 'Năng Lực & Phân Cấp Nhà Xưởng')}</span>
                  </Space>
                }
                bordered={false}
                style={{ borderRadius: 8 }}
                bodyStyle={{ padding: 16 }}
              >
                <Row gutter={[8, 8]}>
                  <Col span={6}>
                    <Tooltip title="Xem danh sách Sites">
                      <div
                        onClick={() => navigate(ORGANIZATION_SITE_PATH)}
                        style={{ cursor: 'pointer', textAlign: 'center', padding: '8px 4px', background: '#fafafa', borderRadius: 6 }}
                      >
                        <Text type="secondary" style={{ fontSize: 11 }}>Sites</Text>
                        <div style={{ fontSize: 16, fontWeight: 700, color: '#1677ff' }}>{summary?.plantCapacity?.siteCount || 0}</div>
                      </div>
                    </Tooltip>
                  </Col>
                  <Col span={6}>
                    <Tooltip title="Xem sơ đồ phân cấp">
                      <div
                        onClick={() => navigate(ORGANIZATION_HIERARCHY_PATH)}
                        style={{ cursor: 'pointer', textAlign: 'center', padding: '8px 4px', background: '#fafafa', borderRadius: 6 }}
                      >
                        <Text type="secondary" style={{ fontSize: 11 }}>Xưởng</Text>
                        <div style={{ fontSize: 16, fontWeight: 700, color: '#52c41a' }}>{summary?.plantCapacity?.factoryCount || 0}</div>
                      </div>
                    </Tooltip>
                  </Col>
                  <Col span={6}>
                    <Tooltip title="Xem danh sách Dây chuyền">
                      <div
                        onClick={() => navigate(ORGANIZATION_PRODUCTION_LINE_PATH)}
                        style={{ cursor: 'pointer', textAlign: 'center', padding: '8px 4px', background: '#fafafa', borderRadius: 6 }}
                      >
                        <Text type="secondary" style={{ fontSize: 11 }}>Lines</Text>
                        <div style={{ fontSize: 16, fontWeight: 700, color: '#fa8c16' }}>{summary?.plantCapacity?.lineCount || 0}</div>
                      </div>
                    </Tooltip>
                  </Col>
                  <Col span={6}>
                    <Tooltip title="Xem Lịch ca sản xuất">
                      <div
                        onClick={() => navigate(ORGANIZATION_SHIFT_CALENDAR_PATH)}
                        style={{ cursor: 'pointer', textAlign: 'center', padding: '8px 4px', background: '#fafafa', borderRadius: 6 }}
                      >
                        <Text type="secondary" style={{ fontSize: 11 }}>Trạm</Text>
                        <div style={{ fontSize: 16, fontWeight: 700, color: '#722ed1' }}>{summary?.plantCapacity?.workCenterCount || 0}</div>
                      </div>
                    </Tooltip>
                  </Col>
                </Row>
                <div style={{ marginTop: 12, padding: '8px 12px', background: '#e6f4ff', borderRadius: 6, fontSize: 12, color: '#0958d9' }}>
                  <ClockCircleOutlined style={{ marginRight: 6 }} />
                  {t('dashboard.capacity.todayCapacity', 'Công suất ca khả dụng hôm nay')}
:
<strong>
{(summary?.plantCapacity?.todayCapacityMinutes || 0).toLocaleString()}
{' '}
phút
</strong>
                </div>
              </Card>
            </Space>
          </Col>
        </Row>
      </div>
    </BasicContent>
  );
}
