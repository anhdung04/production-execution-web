import { ClockCircleOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Card,
  Form,
  Input,
  message,
  Modal,
  Select,
  Space,
  Switch,
  Tag,
  TimePicker,
  Tooltip,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  shiftApi,
  workCenterApi,
} from '~/api/organization';
import type { CreateShiftDto, IShift } from '~/api/organization';
import { BasicTable } from '~/components/basic-table';

const { Text } = Typography;

const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
};

const getShiftDurationMinutes = (startTime: string, endTime: string): number => {
  const start = toMinutes(startTime);
  const end = toMinutes(endTime);
  return end > start ? end - start : 24 * 60 - start + end;
};

const doesShiftCrossMidnight = (startTime: string, endTime: string): boolean => {
  return toMinutes(endTime) <= toMinutes(startTime);
};

export const ShiftView = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [watchStartTime, setWatchStartTime] = useState('06:00');
  const [watchEndTime, setWatchEndTime] = useState('14:00');
  const [filterParams, setFilterParams] = useState<{
    code?: string;
    name?: string;
    workCenterId?: string;
    isActive?: string;
  }>({});

  const { data: workCenters = [] } = useQuery({
    queryKey: ['organization', 'work-centers'],
    queryFn: () => workCenterApi.list(),
  });

  const {
    data: shifts = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['organization', 'shifts', filterParams.workCenterId],
    queryFn: () =>
      shiftApi.list(
        filterParams.workCenterId ? { workCenterId: filterParams.workCenterId } : undefined,
      ),
  });

  const filteredShifts = useMemo(() => {
    return shifts.filter((s) => {
      if (filterParams.code && !s.code.toLowerCase().includes(filterParams.code.trim().toLowerCase())) {
        return false;
      }
      if (filterParams.name && !s.name.toLowerCase().includes(filterParams.name.trim().toLowerCase())) {
        return false;
      }
      if (filterParams.workCenterId && s.workCenterId !== filterParams.workCenterId) {
        return false;
      }
      if (filterParams.isActive !== undefined && filterParams.isActive !== '') {
        const boolVal = filterParams.isActive === 'true';
        if (s.isActive !== boolVal) return false;
      }
      return true;
    });
  }, [shifts, filterParams]);

  const createMutation = useMutation({
    mutationFn: (dto: CreateShiftDto) => shiftApi.create(dto),
    onSuccess: () => {
      message.success(t('organization.message.createSuccess', 'Thêm mới thành công!'));
      setModalOpen(false);
      form.resetFields();
      void queryClient.invalidateQueries({ queryKey: ['organization'] });
    },
    onError: (error: Error) => {
      message.error(error?.message || t('common.fail', 'Thao tác thất bại'));
    },
  });

  const workCenterOptions = useMemo(
    () =>
      workCenters.map((w) => ({
        value: w.id,
        label: `${w.code} - ${w.name}`,
        disabled: !w.isActive,
      })),
    [workCenters],
  );

  const durationMinutes = useMemo(
    () => getShiftDurationMinutes(watchStartTime, watchEndTime),
    [watchStartTime, watchEndTime],
  );

  const isCrossMidnight = useMemo(
    () => doesShiftCrossMidnight(watchStartTime, watchEndTime),
    [watchStartTime, watchEndTime],
  );

  const handleOpenCreate = () => {
    form.resetFields();
    setWatchStartTime('06:00');
    setWatchEndTime('14:00');
    form.setFieldsValue({
      workCenterId:
        filterParams.workCenterId
        || (workCenters.find((w) => w.isActive)?.id ?? ''),
      startTime: dayjs('06:00', 'HH:mm'),
      endTime: dayjs('14:00', 'HH:mm'),
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    const values = await form.validateFields();
    createMutation.mutate({
      workCenterId: values.workCenterId,
      code: values.code?.trim().toUpperCase(),
      name: values.name?.trim(),
      startTime: dayjs(values.startTime).format('HH:mm'),
      endTime: dayjs(values.endTime).format('HH:mm'),
      isActive: values.isActive ?? true,
    });
  };

  const columns: ProColumns<IShift>[] = [
    {
      title: t('organization.shift.code', 'Mã Ca'),
      dataIndex: 'code',
      key: 'code',
      width: 220,
      fieldProps: {
        placeholder: 'Ví dụ: SHIFT-01...',
        allowClear: true,
      },
      render: (_, record) => (
        <Space size={6}>
          <ClockCircleOutlined style={{ color: '#eb2f96' }} />
          <Text strong copyable>
            {record.code}
          </Text>
        </Space>
      ),
    },
    {
      title: t('organization.shift.name', 'Tên Ca'),
      dataIndex: 'name',
      key: 'name',
      width: 220,
      ellipsis: true,
      fieldProps: {
        placeholder: 'Tìm theo tên ca...',
        allowClear: true,
      },
      render: name => <Text strong>{name}</Text>,
    },
    {
      title: t('organization.shift.workCenter', 'Thuộc Trạm máy'),
      dataIndex: 'workCenterId',
      key: 'workCenterId',
      width: 280,
      valueType: 'select',
      fieldProps: {
        placeholder: 'Tất cả trạm máy',
        options: workCenterOptions,
        allowClear: true,
        showSearch: true,
      },
      render: (_, record) => {
        const parentWc = workCenters.find((w) => w.id === record.workCenterId);
        return parentWc ? (
          <Tooltip title={`${parentWc.code} - ${parentWc.name}`}>
            <Space size={6} style={{ maxWidth: '100%', overflow: 'hidden' }}>
              <Tag color="orange" style={{ margin: 0, flexShrink: 0 }}>
                {parentWc.code}
              </Tag>
              <Text ellipsis style={{ maxWidth: 180 }}>
                {parentWc.name}
              </Text>
            </Space>
          </Tooltip>
        ) : (
          <Text type="secondary">-</Text>
        );
      },
    },
    {
      title: `${t('organization.shift.startTime', 'Bắt đầu')} - ${t('organization.shift.endTime', 'Kết thúc')}`,
      key: 'timeWindow',
      width: 200,
      search: false,
      render: (_, record) => (
        <Space size={4}>
          <Tag color="cyan">{record.startTime}</Tag>
          <span style={{ color: '#8c8c8c' }}>→</span>
          <Tag color="cyan">{record.endTime}</Tag>
        </Space>
      ),
    },
    {
      title: t('organization.shift.duration', 'Thời lượng'),
      key: 'duration',
      width: 160,
      search: false,
      render: (_, record) => {
        const mins = getShiftDurationMinutes(record.startTime, record.endTime);
        const hours = (mins / 60).toFixed(1);
        return (
          <Text>
            {mins}
            {' '}
            phút (
            {hours}
            h)
          </Text>
        );
      },
    },
    {
      title: t('organization.shift.crossesMidnight', 'Ca qua đêm'),
      dataIndex: 'crossesMidnight',
      key: 'crossesMidnight',
      width: 140,
      search: false,
      render: (_, record) => (
        <Tag color={record.crossesMidnight ? 'purple' : 'default'}>
          {record.crossesMidnight
            ? t('organization.shift.crossesMidnightTag', 'Qua đêm')
            : t('organization.shift.sameDayTag', 'Trong ngày')}
        </Tag>
      ),
    },
    {
      title: t('organization.shift.status', 'Trạng thái'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 140,
      valueType: 'select',
      valueEnum: {
        true: { text: t('organization.status.active', 'Hoạt động') },
        false: { text: t('organization.status.inactive', 'Ngừng') },
      },
      fieldProps: {
        placeholder: 'Tất cả trạng thái',
        allowClear: true,
      },
      render: (_, record) => (
        <Tag color={record.isActive ? 'success' : 'error'}>
          {record.isActive
            ? t('organization.status.active', 'Hoạt động')
            : t('organization.status.inactive', 'Ngừng')}
        </Tag>
      ),
    },
  ];

  return (
    <div className="p-4 flex flex-col gap-4">
      <Card
        title={
          <Space>
            <ClockCircleOutlined style={{ color: '#eb2f96' }} />
            <span>{t('organization.shift.title', 'Quản lý Ca làm việc (Shift)')}</span>
            <Tag color="blue">
              {filteredShifts.length === shifts.length
                ? `${shifts.length} ${t('common.records', 'mục')}`
                : `${filteredShifts.length} / ${shifts.length} ${t('common.records', 'mục')}`}
            </Tag>
          </Space>
        }
        extra={
          <Space>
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
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleOpenCreate}
            >
              {t('organization.shift.create', 'Thêm Ca làm việc')}
            </Button>
          </Space>
        }
      >
        <BasicTable
          columns={columns}
          dataSource={filteredShifts}
          loading={isLoading}
          rowKey="id"
          onSubmit={(params) => {
            setFilterParams({
              code: params.code,
              name: params.name,
              workCenterId: params.workCenterId,
              isActive: params.isActive,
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

      <Modal
        title={t('organization.shift.create', 'Thêm Ca làm việc')}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="workCenterId"
            label={t('organization.shift.workCenter', 'Thuộc Trạm máy')}
            rules={[{ required: true, message: t('organization.validation.workCenterRequired', 'Vui lòng chọn trạm máy!') }]}
          >
            <Select
              showSearch
              placeholder={t('organization.shift.workCenter', 'Chọn Trạm máy')}
              options={workCenterOptions}
              filterOption={(input, option) =>
                String(option?.label ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())}
            />
          </Form.Item>

          <Form.Item
            name="code"
            label={t('organization.shift.code', 'Mã Ca')}
            rules={[
              { required: true, message: t('organization.validation.codeRequired', 'Vui lòng nhập mã!') },
              {
                pattern: /^[A-Z0-9][\w-]*$/i,
                message: t('organization.validation.codePattern', 'Mã chỉ gồm chữ cái, số, gạch ngang'),
              },
            ]}
          >
            <Input
              placeholder={t('organization.shift.codePlaceholder', 'Ví dụ: SHIFT-01')}
              maxLength={64}
            />
          </Form.Item>

          <Form.Item
            name="name"
            label={t('organization.shift.name', 'Tên Ca')}
            rules={[{ required: true, message: t('organization.validation.nameRequired', 'Vui lòng nhập tên!') }]}
          >
            <Input
              placeholder={t('organization.shift.namePlaceholder', 'Ví dụ: Ca Sáng (06:00 - 14:00)')}
              maxLength={255}
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="startTime"
              label={t('organization.shift.startTime', 'Giờ bắt đầu')}
              rules={[{ required: true, message: t('organization.validation.startTimeRequired', 'Vui lòng chọn giờ bắt đầu!') }]}
            >
              <TimePicker
                format="HH:mm"
                minuteStep={15}
                className="w-full"
                onChange={(val) => {
                  if (val) setWatchStartTime(val.format('HH:mm'));
                }}
              />
            </Form.Item>

            <Form.Item
              name="endTime"
              label={t('organization.shift.endTime', 'Giờ kết thúc')}
              rules={[{ required: true, message: t('organization.validation.endTimeRequired', 'Vui lòng chọn giờ kết thúc!') }]}
            >
              <TimePicker
                format="HH:mm"
                minuteStep={15}
                className="w-full"
                onChange={(val) => {
                  if (val) setWatchEndTime(val.format('HH:mm'));
                }}
              />
            </Form.Item>
          </div>

          <Alert
            className="mb-4"
            type={isCrossMidnight ? 'warning' : 'info'}
            showIcon
            message={(
              <div>
                <div>
                  <strong>
                    {t('organization.shift.duration', 'Thời lượng')}
                    :
                    {' '}
                  </strong>
                  <span>
                    {durationMinutes}
                    {' '}
                    phút (
                    {(durationMinutes / 60).toFixed(1)}
                    h)
                  </span>
                </div>
                <div>
                  <strong>
                    {t('organization.shift.type', 'Phân loại')}
                    :
                    {' '}
                  </strong>
                  <span>
                    {isCrossMidnight
                      ? t('organization.shift.crossesMidnightTag', 'Ca qua đêm (vượt mốc 00:00)')
                      : t('organization.shift.sameDayTag', 'Ca làm việc cùng ngày')}
                  </span>
                </div>
              </div>
            )}
          />

          <Form.Item
            name="isActive"
            label={t('organization.shift.status', 'Trạng thái')}
            valuePropName="checked"
          >
            <Switch
              checkedChildren={t('organization.status.active', 'Hoạt động')}
              unCheckedChildren={t('organization.status.inactive', 'Ngừng')}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ShiftView;
