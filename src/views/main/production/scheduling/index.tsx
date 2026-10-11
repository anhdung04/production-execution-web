import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DeploymentUnitOutlined,
  PlusOutlined,
  ReloadOutlined,
  ScheduleOutlined,
} from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Badge,
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  message,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { productionLineApi, shiftApi, shiftCalendarApi } from '~/api/organization';
import { productionOrderApi, schedulingApi } from '~/api/production';
import { EScheduleStatus } from '~/api/production/types';
import type { CreateProductionScheduleDto, IProductionSchedule } from '~/api/production/types';
import { BasicTable } from '~/components/basic-table';

const { Text } = Typography;

export const SchedulingView = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [selectedLineId, setSelectedLineId] = useState<string | undefined>();
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().startOf('day'),
    dayjs().add(7, 'day').endOf('day'),
  ]);

  const [modalOpen, setModalOpen] = useState(false);
  const [scheduleForm] = Form.useForm<CreateProductionScheduleDto>();

  // Queries
  const { data: lines = [] } = useQuery({
    queryKey: ['organization', 'lines'],
    queryFn: () => productionLineApi.list({ isActive: true }),
  });

  const {
    data: schedules = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['production', 'schedules', selectedLineId, dateRange],
    queryFn: () => {
      if (!selectedLineId) return [];
      return schedulingApi.findLineSchedule(selectedLineId, {
        from: dateRange[0].toISOString(),
        to: dateRange[1].toISOString(),
      });
    },
    enabled: !!selectedLineId,
  });

  // Orders to find unscheduled batches
  const { data: orders = [] } = useQuery({
    queryKey: ['production', 'orders'],
    queryFn: () => productionOrderApi.findAll(),
  });

  const { data: shifts = [] } = useQuery({
    queryKey: ['organization', 'shifts'],
    queryFn: () => shiftApi.list({ isActive: true }),
  });

  const scheduleMutation = useMutation({
    mutationFn: (dto: CreateProductionScheduleDto) => schedulingApi.create(dto),
    onSuccess: () => {
      message.success(t('production.scheduling.message.success', 'Lập lịch điều độ cho mẻ thành công!'));
      setModalOpen(false);
      scheduleForm.resetFields();
      void queryClient.invalidateQueries({ queryKey: ['production', 'schedules'] });
      void queryClient.invalidateQueries({ queryKey: ['production', 'orders'] });
    },
    onError: (err: Error) => message.error(err?.message || t('common.fail')),
  });

  // Collect all unscheduled batches across DRAFT orders
  const unscheduledBatches = orders
    .filter(o => o.status === 'DRAFT')
    .flatMap(o =>
      (o.batches || [])
        .filter(b => b.status === 'PLANNED')
        .map(b => ({
          batchId: b.id,
          batchNumber: b.batchNumber,
          orderNo: o.orderNo,
          recipeCode: o.recipeCode,
          planQty: b.planQty,
          uom: b.uom,
        })),
    );

  const handleOpenScheduleModal = () => {
    scheduleForm.resetFields();
    scheduleForm.setFieldsValue({
      workingDate: dayjs().format('YYYY-MM-DD'),
    });
    setModalOpen(true);
  };

  const handleScheduleSubmit = async () => {
    const values = await scheduleForm.validateFields();
    const workingDate = values.workingDate;
    const timeRange = (values as any).timeRange;

    const plannedStartAt = dayjs(`${workingDate} ${timeRange[0].format('HH:mm:ss')}`).toISOString();
    const plannedEndAt = dayjs(`${workingDate} ${timeRange[1].format('HH:mm:ss')}`).toISOString();

    scheduleMutation.mutate({
      batchId: values.batchId,
      shiftId: values.shiftId,
      workingDate,
      plannedStartAt,
      plannedEndAt,
    });
  };

  const columns: ProColumns<IProductionSchedule>[] = [
    {
      title: t('production.scheduling.batchNo', 'Mã Mẻ (Batch No)'),
      dataIndex: 'batchId',
      key: 'batchId',
      width: 180,
      render: (batchId, record) => (
        <Space>
          <ScheduleOutlined style={{ color: '#1677ff' }} />
          <Text strong copyable>
            {record.batch?.batchNumber || batchId}
          </Text>
        </Space>
      ),
    },
    {
      title: t('production.scheduling.status', 'Trạng thái Lịch'),
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: status =>
        status === EScheduleStatus.RELEASED ? (
          <Tag color="cyan" icon={<CheckCircleOutlined />}>
            {status}
          </Tag>
        ) : (
          <Tag color="geekblue">{status}</Tag>
        ),
    },
    {
      title: t('production.scheduling.timeWindow', 'Khung giờ Kế hoạch'),
      key: 'timeWindow',
      render: (_, record) => (
        <Space>
          <ClockCircleOutlined style={{ color: '#fa8c16' }} />
          <Text>
            {dayjs(record.plannedStartAt).format('DD/MM/YYYY HH:mm')}
{' '}
➔
{dayjs(record.plannedEndAt).format('HH:mm')}
          </Text>
        </Space>
      ),
    },
    {
      title: t('production.scheduling.duration', 'Thời lượng'),
      dataIndex: 'plannedMinutes',
      key: 'plannedMinutes',
      width: 130,
      render: min => <Tag color="blue">
{min}
{' '}
phút
                     </Tag>,
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card
          title={
            <Space>
              <CalendarOutlined style={{ color: '#1677ff' }} />
              <span>{t('production.scheduling.title', 'Bảng Điều độ Sản xuất & Lịch ca (Production Scheduling)')}</span>
              <Tag color="blue">
                {schedules.length}
{' '}
{t('common.records', 'mục')}
              </Tag>
            </Space>
          }
          extra={
            <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenScheduleModal}>
              {t('production.scheduling.scheduleBtn', 'Xếp lịch cho Mẻ (Assign Batch)')}
            </Button>
          }
        >
          <Row gutter={[16, 16]} align="middle" style={{ marginBottom: 16 }}>
            <Col xs={24} sm={12} md={8}>
              <Text strong>{t('production.scheduling.selectLine', 'Chọn Dây chuyền sản xuất:')}</Text>
              <Select
                style={{ width: '100%', marginTop: 8 }}
                placeholder="Chọn Dây chuyền để xem lịch"
                value={selectedLineId}
                onChange={lineId => setSelectedLineId(lineId)}
                options={lines.map(l => ({ value: l.id, label: `${l.code} - ${l.name}` }))}
              />
            </Col>
            <Col xs={24} sm={12} md={10}>
              <Text strong>{t('production.scheduling.dateRange', 'Khoảng ngày tra cứu:')}</Text>
              <DatePicker.RangePicker
                style={{ width: '100%', marginTop: 8 }}
                value={dateRange}
                onChange={dates => {
                  if (dates?.[0] && dates?.[1]) {
                    setDateRange([dates[0], dates[1]]);
                  }
                }}
              />
            </Col>
            <Col xs={24} sm={24} md={6} style={{ display: 'flex', alignItems: 'flex-end' }}>
              <Button icon={<ReloadOutlined />} onClick={() => refetch()} loading={isLoading}>
                {t('common.refresh', 'Làm mới')}
              </Button>
            </Col>
          </Row>

          <BasicTable<IProductionSchedule>
            rowKey="id"
            columns={columns}
            dataSource={schedules}
            loading={isLoading}
            search={false}
            pagination={{ pageSize: 10 }}
            scroll={{ x: 800 }}
          />
        </Card>
      </Space>

      {/* Modal Schedule Batch */}
      <Modal
        title={
          <Space>
            <ScheduleOutlined />
            <span>{t('production.scheduling.modalTitle', 'Gán Mẻ vào Lịch Ca Sản Xuất')}</span>
          </Space>
        }
        width={600}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleScheduleSubmit}
        confirmLoading={scheduleMutation.isPending}
      >
        <Form form={scheduleForm} layout="vertical">
          <Form.Item
            name="batchId"
            label={t('production.scheduling.selectBatch', 'Chọn Mẻ cần xếp lịch (Batch)')}
            rules={[{ required: true, message: t('common.rules.required') }]}
          >
            <Select
              placeholder="Chọn Mẻ từ các PO đang ở trạng thái DRAFT"
              options={unscheduledBatches.map(b => ({
                value: b.batchId,
                label: `${b.batchNumber} (${b.orderNo} - ${b.recipeCode}: ${b.planQty} ${b.uom})`,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="shiftId"
            label={t('production.scheduling.selectShift', 'Ca làm việc (Shift)')}
            rules={[{ required: true }]}
          >
            <Select
              placeholder="Chọn Ca"
              options={shifts.map(s => ({
                value: s.id,
                label: `${s.code} - ${s.name} (${s.startTime} - ${s.endTime})`,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="workingDate"
            label={t('production.scheduling.workingDate', 'Ngày sản xuất (YYYY-MM-DD)')}
            rules={[{ required: true }]}
          >
            <Input placeholder="Ví dụ: 2026-10-08" />
          </Form.Item>

          <Form.Item
            name="timeRange"
            label={t('production.scheduling.timeRange', 'Khung giờ bắt đầu & kết thúc dự kiến')}
            rules={[{ required: true }]}
          >
            <DatePicker.RangePicker showTime format="HH:mm:ss" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SchedulingView;
