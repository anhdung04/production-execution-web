import {
  ApartmentOutlined,
  CheckCircleOutlined,
  FileDoneOutlined,
  InfoCircleOutlined,
  PlayCircleOutlined,
  PlusOutlined,
  ProfileOutlined,
  ReloadOutlined,
  SendOutlined,
  StopOutlined,
} from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Popconfirm,
  Select,
  Space,
  Tag,
  Tooltip,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { itemApi, recipeApi } from '~/api/catalog';
import { ERecipeStatus } from '~/api/catalog/types';
import { factoryApi, productionLineApi, shiftApi, siteApi, workCenterApi } from '~/api/organization';
import { productionOrderApi } from '~/api/production';
import {
  EOrderStatus

} from '~/api/production/types';
import type { AssignProductionOrderDto, CreateProductionOrderDto, IProductionOrder } from '~/api/production/types';
import { BasicTable } from '~/components/basic-table';
import { OrderDetailDrawer } from './components/order-detail-drawer';

const { Text } = Typography;

export const OrdersView = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [selectedOrder, setSelectedOrder] = useState<IProductionOrder | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filterParams, setFilterParams] = useState<{
    orderNo?: string;
    status?: string;
    recipeCode?: string;
    finishedLotNumber?: string;
  }>({});

  // Modal Create PO
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createForm] = Form.useForm<CreateProductionOrderDto>();

  // Modal Assign Org
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [orderToAssign, setOrderToAssign] = useState<IProductionOrder | null>(null);
  const [assignForm] = Form.useForm<AssignProductionOrderDto>();

  // State cascade for Org assignment
  const [selectedSiteId, setSelectedSiteId] = useState<string | undefined>();
  const [selectedFactoryId, setSelectedFactoryId] = useState<string | undefined>();
  const [selectedLineId, setSelectedLineId] = useState<string | undefined>();
  const [selectedWorkCenterId, setSelectedWorkCenterId] = useState<string | undefined>();

  // Queries
  const {
    data: orders = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['production', 'orders'],
    queryFn: () => productionOrderApi.findAll(),
  });

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      if (filterParams.orderNo && !order.orderNo.toLowerCase().includes(filterParams.orderNo.trim().toLowerCase())) {
        return false;
      }
      if (filterParams.status && order.status !== filterParams.status) {
        return false;
      }
      if (filterParams.recipeCode && !order.recipeCode.toLowerCase().includes(filterParams.recipeCode.trim().toLowerCase())) {
        return false;
      }
      if (
        filterParams.finishedLotNumber &&
        !order.finishedLotNumber?.toLowerCase().includes(filterParams.finishedLotNumber.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [orders, filterParams]);

  const { data: items = [] } = useQuery({
    queryKey: ['catalog', 'items'],
    queryFn: () => itemApi.findAll(),
  });

  const { data: recipes = [] } = useQuery({
    queryKey: ['catalog', 'recipes'],
    queryFn: () => recipeApi.findAll(),
  });

  // Org Queries
  const { data: sites = [] } = useQuery({
    queryKey: ['organization', 'sites'],
    queryFn: () => siteApi.list({ isActive: true }),
  });
  const { data: factories = [] } = useQuery({
    queryKey: ['organization', 'factories', selectedSiteId],
    queryFn: () => factoryApi.list({ siteId: selectedSiteId, isActive: true }),
    enabled: !!selectedSiteId,
  });
  const { data: lines = [] } = useQuery({
    queryKey: ['organization', 'lines', selectedFactoryId],
    queryFn: () => productionLineApi.list({ factoryId: selectedFactoryId, isActive: true }),
    enabled: !!selectedFactoryId,
  });
  const { data: workCenters = [] } = useQuery({
    queryKey: ['organization', 'work-centers', selectedLineId],
    queryFn: () => workCenterApi.list({ productionLineId: selectedLineId, isActive: true }),
    enabled: !!selectedLineId,
  });
  const { data: shifts = [] } = useQuery({
    queryKey: ['organization', 'shifts', selectedWorkCenterId],
    queryFn: () => shiftApi.list({ workCenterId: selectedWorkCenterId, isActive: true }),
    enabled: !!selectedWorkCenterId,
  });

  const invalidateOrders = () => {
    void queryClient.invalidateQueries({ queryKey: ['production', 'orders'] });
  };

  // Mutations
  const createMutation = useMutation({
    mutationFn: (dto: CreateProductionOrderDto) => productionOrderApi.create(dto),
    onSuccess: res => {
      message.success(t('production.orders.message.createSuccess', 'Tạo Lệnh sản xuất thành công!'));
      setCreateModalOpen(false);
      createForm.resetFields();
      invalidateOrders();
    },
    onError: (err: Error) => message.error(err?.message || t('common.fail')),
  });

  const assignMutation = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AssignProductionOrderDto }) =>
      productionOrderApi.assignOrganization(id, dto),
    onSuccess: () => {
      message.success(t('production.orders.message.assignSuccess', 'Gán cơ cấu tổ chức thành công!'));
      setAssignModalOpen(false);
      assignForm.resetFields();
      invalidateOrders();
    },
    onError: (err: Error) => message.error(err?.message || t('common.fail')),
  });

  const releaseMutation = useMutation({
    mutationFn: (id: string) => productionOrderApi.release(id),
    onSuccess: res => {
      message.success(
        `${t('production.orders.message.releaseSuccess', 'Release PO thành công!')} Outbox ID: ${res.outboxMessageId}`,
      );
      invalidateOrders();
    },
    onError: (err: Error) => message.error(err?.message || t('common.fail')),
  });

  const handleOpenDetail = async (order: IProductionOrder) => {
    try {
      const fullDetail = await productionOrderApi.findById(order.id);
      setSelectedOrder(fullDetail);
    } catch {
      setSelectedOrder(order);
    }
    setDrawerOpen(true);
  };

  const handleOpenCreate = () => {
    createForm.resetFields();
    createForm.setFieldsValue({
      uom: 'PCS',
      plannedQty: 100,
      batchSize: 50,
    });
    setCreateModalOpen(true);
  };

  const handleCreateSubmit = async () => {
    const values = await createForm.validateFields();
    createMutation.mutate({
      ...values,
      plannedStartAt: values.plannedStartAt ? (values.plannedStartAt as any).toISOString() : undefined,
      plannedEndAt: values.plannedEndAt ? (values.plannedEndAt as any).toISOString() : undefined,
    });
  };

  const handleOpenAssign = (order: IProductionOrder) => {
    setOrderToAssign(order);
    assignForm.resetFields();
    setSelectedSiteId(order.siteId || undefined);
    setSelectedFactoryId(order.factoryId || undefined);
    setSelectedLineId(order.productionLineId || undefined);
    setSelectedWorkCenterId(order.workCenterId || undefined);
    assignForm.setFieldsValue({
      siteId: order.siteId || undefined,
      factoryId: order.factoryId || undefined,
      productionLineId: order.productionLineId || undefined,
      workCenterId: order.workCenterId || undefined,
      shiftId: order.shiftId || undefined,
    });
    setAssignModalOpen(true);
  };

  const handleAssignSubmit = async () => {
    if (!orderToAssign) return;
    const values = await assignForm.validateFields();
    assignMutation.mutate({
      id: orderToAssign.id,
      dto: values,
    });
  };

  const activeRecipes = recipes.filter(r => r.status === ERecipeStatus.ACTIVE);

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

  const columns: ProColumns<IProductionOrder>[] = [
    {
      title: t('production.orders.orderNo', 'Mã Lệnh PO'),
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 180,
      fieldProps: {
        placeholder: 'Ví dụ: PO-2026...',
        allowClear: true,
      },
      render: (_, record) => (
        <Space>
          <ProfileOutlined style={{ color: '#1677ff' }} />
          <Text strong copyable>
            {record.orderNo}
          </Text>
        </Space>
      ),
    },
    {
      title: t('production.orders.statusLabel', 'Trạng thái'),
      dataIndex: 'status',
      key: 'status',
      width: 180,
      valueType: 'select',
      valueEnum: {
        [EOrderStatus.DRAFT]: { text: t('production.orders.status.draft', 'Bản thảo (DRAFT)') },
        [EOrderStatus.RELEASED]: { text: t('production.orders.status.released', 'Đã phát hành (RELEASED)') },
        [EOrderStatus.IN_PROGRESS]: { text: t('production.orders.status.inProgress', 'Đang sản xuất (IN_PROGRESS)') },
        [EOrderStatus.COMPLETED]: { text: t('production.orders.status.completed', 'Hoàn thành (COMPLETED)') },
        [EOrderStatus.CANCELLED]: { text: t('production.orders.status.cancelled', 'Đã hủy (CANCELLED)') },
      },
      fieldProps: {
        placeholder: 'Tất cả trạng thái',
        allowClear: true,
      },
      render: (_, record) => getOrderStatusTag(record.status),
    },
    {
      title: t('production.orders.recipe', 'Công thức (Recipe)'),
      dataIndex: 'recipeCode',
      key: 'recipeCode',
      width: 160,
      fieldProps: {
        placeholder: 'Mã công thức...',
        allowClear: true,
      },
      render: (_, record) => (
        <Space>
          <Text strong>{record.recipeCode}</Text>
          <Tag color="geekblue">
v
{record.recipeVersion}
          </Tag>
        </Space>
      ),
    },
    {
      title: t('production.orders.plannedQty', 'Sản lượng KH'),
      dataIndex: 'plannedQty',
      key: 'plannedQty',
      width: 140,
      search: false,
      render: (qty, record) => (
        <Text strong style={{ color: '#1677ff' }}>
          {qty}
{' '}
{record.uom}
        </Text>
      ),
    },
    {
      title: t('production.orders.organization', 'Dây chuyền / Ca'),
      key: 'org',
      width: 200,
      search: false,
      render: (_, record) =>
        record.lineCode ? (
          <Space size="small">
            <Tag color="cyan">{record.lineCode}</Tag>
            <Tag color="orange">{record.shiftCode}</Tag>
          </Space>
        ) : (
          <Text type="secondary">{t('production.orders.unassigned', 'Chưa gán')}</Text>
        ),
    },
    {
      title: t('production.orders.finishedLot', 'Lô thành phẩm'),
      dataIndex: 'finishedLotNumber',
      key: 'finishedLotNumber',
      width: 160,
      fieldProps: {
        placeholder: 'Số lô thành phẩm...',
        allowClear: true,
      },
      render: lot => (
        <Text code copyable>
          {lot}
        </Text>
      ),
    },
    {
      title: t('common.action', 'Thao tác'),
      key: 'action',
      width: 120,
      fixed: 'right',
      search: false,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title={t('common.detail', 'Chi tiết')}>
            <Button
              type="text"
              size="small"
              icon={<InfoCircleOutlined style={{ color: '#1677ff' }} />}
              onClick={() => handleOpenDetail(record)}
            />
          </Tooltip>

          {record.status === EOrderStatus.DRAFT && !record.isFrozen && (
            <>
              <Tooltip title={t('production.orders.action.assign', 'Gán Tổ chức')}>
                <Button
                  type="text"
                  size="small"
                  icon={<ApartmentOutlined style={{ color: '#fa8c16' }} />}
                  onClick={() => handleOpenAssign(record)}
                />
              </Tooltip>

              <Popconfirm
                title={t(
                  'production.orders.confirmRelease',
                  'Phát hành lệnh sản xuất này tới SCADA? (Yêu cầu 100% Batches đã xếp lịch)',
                )}
                onConfirm={() => releaseMutation.mutate(record.id)}
              >
                <Tooltip title={t('production.orders.action.release', 'Phát hành tới SCADA')}>
                  <Button
                    type="text"
                    size="small"
                    icon={<SendOutlined style={{ color: '#52c41a' }} />}
                  />
                </Tooltip>
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card
        title={
          <Space>
            <ProfileOutlined style={{ color: '#1677ff' }} />
            <span>{t('production.orders.title', 'Quản lý Lệnh sản xuất (Production Orders)')}</span>
            <Tag color="blue">
              {filteredOrders.length === orders.length
                ? `${orders.length} ${t('common.records', 'mục')}`
                : `${filteredOrders.length} / ${orders.length} ${t('common.records', 'mục')}`}
            </Tag>
          </Space>
        }
        extra={
          <Space>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenCreate}>
              {t('production.orders.createBtn', 'Tạo Lệnh sản xuất (PO)')}
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                setFilterParams({});
                void refetch();
              }}
              loading={isLoading}
            >
              {t('common.refresh', 'Làm mới')}
            </Button>
          </Space>
        }
      >
        <BasicTable<IProductionOrder>
          rowKey="id"
          columns={columns}
          dataSource={filteredOrders}
          loading={isLoading}
          onSubmit={params => {
            setFilterParams({
              orderNo: params.orderNo,
              status: params.status,
              recipeCode: params.recipeCode,
              finishedLotNumber: params.finishedLotNumber,
            });
          }}
          onReset={() => {
            setFilterParams({});
          }}
          search={{
            labelWidth: 'auto',
            defaultCollapsed: false,
            collapseRender: false,
            span: {
              xs: 24,
              sm: 12,
              md: 8,
              lg: 6,
              xl: 6,
              xxl: 6,
            },
            searchText: t('common.search', 'Tìm kiếm'),
            resetText: t('common.reset', 'Làm lại'),
          }}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1300 }}
        />
      </Card>

      {/* Drawer Detail */}
      <OrderDetailDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} order={selectedOrder} />

      {/* Modal Create PO */}
      <Modal
        title={
          <Space>
            <PlusOutlined />
            <span>{t('production.orders.createTitle', 'Tạo mới Lệnh sản xuất (Production Order)')}</span>
          </Space>
        }
        width={650}
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        onOk={handleCreateSubmit}
        confirmLoading={createMutation.isPending}
      >
        <Form form={createForm} layout="vertical">
          <Form.Item
            name="itemCode"
            label={t('production.orders.itemCode', 'Sản phẩm đầu ra (Item)')}
            rules={[{ required: true, message: t('common.rules.required') }]}
          >
            <Select
              placeholder="Chọn sản phẩm"
              options={items
                .filter(i => i.type === 'FG' || i.type === 'SEMI')
                .map(i => ({
                  value: i.code,
                  label: `${i.code} - ${i.name} (${i.type})`,
                }))}
            />
          </Form.Item>

          <Form.Item
            name="recipeCode"
            label={t('production.orders.recipe', 'Công thức áp dụng (ACTIVE Recipe)')}
            rules={[{ required: true, message: t('common.rules.required') }]}
          >
            <Select
              placeholder="Chọn công thức đã ACTIVE"
              options={activeRecipes.map(r => ({
                value: r.code,
                label: `${r.code} (v${r.versionNo}) - ${r.name}`,
              }))}
              onChange={recipeCode => {
                const matched = activeRecipes.find(r => r.code === recipeCode);
                if (matched) {
                  createForm.setFieldsValue({ recipeVersion: matched.versionNo });
                }
              }}
            />
          </Form.Item>

          <Form.Item
            name="recipeVersion"
            label={t('production.orders.recipeVersion', 'Phiên bản Recipe')}
            rules={[{ required: true }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>

          <Space size="middle" style={{ width: '100%' }}>
            <Form.Item
              name="plannedQty"
              label={t('production.orders.plannedQty', 'Sản lượng Kế hoạch')}
              rules={[{ required: true }]}
              style={{ flex: 1 }}
            >
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item
              name="uom"
              label={t('production.orders.uom', 'Đơn vị tính')}
              rules={[{ required: true }]}
              style={{ width: 140 }}
            >
              <Input placeholder="PCS, KG..." />
            </Form.Item>
          </Space>

          <Form.Item
            name="batchSize"
            label={t('production.orders.batchSize', 'Kích thước Mẻ (Batch Size) - Tự động chia mẻ')}
          >
            <InputNumber min={1} placeholder="Ví dụ: 50" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="finishedLotNumber"
            label={t('production.orders.finishedLot', 'Số Lô Thành phẩm (Tùy chọn - để trống tự sinh)')}
          >
            <Input placeholder="Ví dụ: LOT-BREAD-202610-001" />
          </Form.Item>

          <Form.Item name="plannedStartAt" label={t('production.orders.plannedStart', 'Thời gian bắt đầu dự kiến')}>
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Assign Org */}
      <Modal
        title={
          <Space>
            <ApartmentOutlined />
            <span>
              {t('production.orders.assignTitle', 'Gán Cơ cấu Nhà máy cho Lệnh')}
:
{orderToAssign?.orderNo}
            </span>
          </Space>
        }
        width={600}
        open={assignModalOpen}
        onCancel={() => setAssignModalOpen(false)}
        onOk={handleAssignSubmit}
        confirmLoading={assignMutation.isPending}
      >
        <Form form={assignForm} layout="vertical">
          <Form.Item
            name="siteId"
            label={t('organization.site.title', '1. Địa điểm (Site)')}
            rules={[{ required: true }]}
          >
            <Select
              placeholder="Chọn Site"
              options={sites.map(s => ({ value: s.id, label: `${s.code} - ${s.name}` }))}
              onChange={siteId => {
                setSelectedSiteId(siteId);
                setSelectedFactoryId(undefined);
                setSelectedLineId(undefined);
                setSelectedWorkCenterId(undefined);
                assignForm.setFieldsValue({
                  factoryId: undefined,
                  productionLineId: undefined,
                  workCenterId: undefined,
                  shiftId: undefined,
                });
              }}
            />
          </Form.Item>

          <Form.Item
            name="factoryId"
            label={t('organization.factory.title', '2. Nhà máy (Factory)')}
            rules={[{ required: true }]}
          >
            <Select
              placeholder="Chọn Factory"
              disabled={!selectedSiteId}
              options={factories.map(f => ({ value: f.id, label: `${f.code} - ${f.name}` }))}
              onChange={factoryId => {
                setSelectedFactoryId(factoryId);
                setSelectedLineId(undefined);
                setSelectedWorkCenterId(undefined);
                assignForm.setFieldsValue({
                  productionLineId: undefined,
                  workCenterId: undefined,
                  shiftId: undefined,
                });
              }}
            />
          </Form.Item>

          <Form.Item
            name="productionLineId"
            label={t('organization.line.title', '3. Dây chuyền (Production Line)')}
            rules={[{ required: true }]}
          >
            <Select
              placeholder="Chọn Dây chuyền"
              disabled={!selectedFactoryId}
              options={lines.map(l => ({ value: l.id, label: `${l.code} - ${l.name}` }))}
              onChange={lineId => {
                setSelectedLineId(lineId);
                setSelectedWorkCenterId(undefined);
                assignForm.setFieldsValue({
                  workCenterId: undefined,
                  shiftId: undefined,
                });
              }}
            />
          </Form.Item>

          <Form.Item
            name="workCenterId"
            label={t('organization.workCenter.title', '4. Trung tâm Công đoạn (Work Center)')}
            rules={[{ required: true }]}
          >
            <Select
              placeholder="Chọn Work Center"
              disabled={!selectedLineId}
              options={workCenters.map(wc => ({ value: wc.id, label: `${wc.code} - ${wc.name}` }))}
              onChange={wcId => {
                setSelectedWorkCenterId(wcId);
                assignForm.setFieldsValue({ shiftId: undefined });
              }}
            />
          </Form.Item>

          <Form.Item
            name="shiftId"
            label={t('organization.shift.title', '5. Ca làm việc (Shift)')}
            rules={[{ required: true }]}
          >
            <Select
              placeholder="Chọn Ca"
              disabled={!selectedWorkCenterId}
              options={shifts.map(s => ({
                value: s.id,
                label: `${s.code} - ${s.name} (${s.startTime} - ${s.endTime})`,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default OrdersView;
