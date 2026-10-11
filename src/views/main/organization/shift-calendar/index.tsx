import { CalendarOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Progress,
  Select,
  Space,
  Tag,
  Tooltip,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  shiftApi,
  shiftCalendarApi,
} from '~/api/organization';
import type { IShiftCalendar, UpsertShiftCalendarDto } from '~/api/organization';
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

export const ShiftCalendarView = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [filterParams, setFilterParams] = useState<{
    shiftId?: string;
    workingDateRange?: [string, string];
    note?: string;
  }>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [watchShiftId, setWatchShiftId] = useState<string | undefined>(undefined);
  const [watchCapacity, setWatchCapacity] = useState<number>(480);

  const { data: shifts = [] } = useQuery({
    queryKey: ['organization', 'shifts'],
    queryFn: () => shiftApi.list(),
  });

  const queryParams = useMemo(() => {
    return {
      ...(filterParams.shiftId ? { shiftId: filterParams.shiftId } : {}),
      ...(filterParams.workingDateRange
        ? { fromDate: filterParams.workingDateRange[0], toDate: filterParams.workingDateRange[1] }
        : {}),
    };
  }, [filterParams]);

  const {
    data: calendars = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['organization', 'shift-calendars', queryParams],
    queryFn: () => shiftCalendarApi.list(queryParams),
  });

  const filteredCalendars = useMemo(() => {
    if (!filterParams.note) return calendars;
    const noteQuery = filterParams.note.toLowerCase().trim();
    return calendars.filter(c => {
      const noteStr = typeof c.note === 'object' ? JSON.stringify(c.note) : String(c.note || '');
      return noteStr.toLowerCase().includes(noteQuery);
    });
  }, [calendars, filterParams.note]);

  const upsertMutation = useMutation({
    mutationFn: (data: {
      params: { shiftId: string; workingDate: string };
      dto: UpsertShiftCalendarDto;
    }) => shiftCalendarApi.upsert(data.params, data.dto),
    onSuccess: () => {
      message.success(t('organization.message.upsertCalendarSuccess', 'Lưu cấu hình lịch ca thành công!'));
      setModalOpen(false);
      form.resetFields();
      void queryClient.invalidateQueries({ queryKey: ['organization', 'shift-calendars'] });
    },
    onError: (error: Error) => {
      message.error(error?.message || t('common.fail', 'Thao tác thất bại'));
    },
  });

  const shiftOptions = useMemo(
    () =>
      shifts.map((s) => {
        const duration = getShiftDurationMinutes(s.startTime, s.endTime);
        return {
          value: s.id,
          label: `${s.code} - ${s.name} (${s.startTime} → ${s.endTime})`,
          duration,
          disabled: !s.isActive,
        };
      }),
    [shifts],
  );

  const currentShift = useMemo(
    () => shifts.find((s) => s.id === watchShiftId),
    [shifts, watchShiftId],
  );

  const maxDuration = useMemo(() => {
    if (!currentShift) return 480;
    return getShiftDurationMinutes(currentShift.startTime, currentShift.endTime);
  }, [currentShift]);

  const handleOpenUpsert = () => {
    form.resetFields();
    const defaultShift = shifts.find((s) => s.isActive);
    const initialShiftId = filterParams.shiftId || defaultShift?.id;
    setWatchShiftId(initialShiftId);
    const initialDuration = defaultShift
      ? getShiftDurationMinutes(defaultShift.startTime, defaultShift.endTime)
      : 480;
    setWatchCapacity(initialDuration);
    form.setFieldsValue({
      shiftId: initialShiftId,
      workingDate: dayjs(),
      capacityMinutes: initialDuration,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    const values = await form.validateFields();
    const workingDate = dayjs(values.workingDate).format('YYYY-MM-DD');
    upsertMutation.mutate({
      params: {
        shiftId: values.shiftId,
        workingDate,
      },
      dto: {
        capacityMinutes: values.capacityMinutes,
        note: values.note?.trim() || undefined,
      },
    });
  };

  const columns: ProColumns<IShiftCalendar>[] = [
    {
      title: t('organization.shiftCalendar.workingDate', 'Ngày làm việc'),
      dataIndex: 'workingDate',
      key: 'workingDate',
      width: 170,
      valueType: 'dateRange',
      render: (_, record) => (
        <Space size={6}>
          <CalendarOutlined style={{ color: '#13c2c2' }} />
          <Text strong>{record.workingDate}</Text>
        </Space>
      ),
    },
    {
      title: t('organization.shiftCalendar.shift', 'Ca làm việc'),
      dataIndex: 'shiftId',
      key: 'shiftId',
      width: 320,
      valueType: 'select',
      fieldProps: {
        placeholder: 'Tất cả ca làm việc',
        options: shiftOptions,
        allowClear: true,
        showSearch: true,
      },
      render: (_, record) => {
        const s = shifts.find((item) => item.id === record.shiftId) || record.shift;
        if (!s) return <Text type="secondary">-</Text>;
        return (
          <Tooltip title={`${s.code} - ${s.name} (${s.startTime} → ${s.endTime})`}>
            <Space size={6} style={{ maxWidth: '100%', overflow: 'hidden' }}>
              <Tag color="magenta" style={{ margin: 0, flexShrink: 0 }}>
                {s.code}
              </Tag>
              <Text ellipsis style={{ maxWidth: 220 }}>
                {s.name}
              </Text>
            </Space>
          </Tooltip>
        );
      },
    },
    {
      title: t('organization.shiftCalendar.capacityMinutes', 'Năng lực khả dụng (Phút)'),
      dataIndex: 'capacityMinutes',
      key: 'capacityMinutes',
      width: 220,
      search: false,
      render: (_, record) => {
        const hours = (record.capacityMinutes / 60).toFixed(1);
        return (
          <Space>
            <Tag color="green">
              {record.capacityMinutes}
              {' '}
              phút
            </Tag>
            <Text type="secondary">
              (
              {hours}
              {' '}
              giờ)
            </Text>
          </Space>
        );
      },
    },
    {
      title: t('organization.shiftCalendar.note', 'Ghi chú'),
      dataIndex: 'note',
      key: 'note',
      ellipsis: true,
      fieldProps: {
        placeholder: 'Tìm ghi chú...',
        allowClear: true,
      },
      render: (_, record) => {
        if (!record.note) return <Text type="secondary">-</Text>;
        const noteStr = typeof record.note === 'object' ? JSON.stringify(record.note) : String(record.note);
        return (
          <Text ellipsis={{ tooltip: noteStr }}>
            {noteStr}
          </Text>
        );
      },
    },
  ];

  return (
    <div className="p-4 flex flex-col gap-4">
      <Card
        title={
          <Space>
            <CalendarOutlined style={{ color: '#13c2c2' }} />
            <span>{t('organization.shiftCalendar.title', 'Lịch Ca & Năng lực Sản xuất (Shift Calendar)')}</span>
            <Tag color="blue">
              {filteredCalendars.length === calendars.length
                ? `${calendars.length} ${t('common.records', 'mục')}`
                : `${filteredCalendars.length} / ${calendars.length} ${t('common.records', 'mục')}`}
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
              onClick={handleOpenUpsert}
            >
              {t('organization.shiftCalendar.upsert', 'Cấu hình Lịch Ca')}
            </Button>
          </Space>
        }
      >
        <BasicTable
          columns={columns}
          dataSource={filteredCalendars}
          loading={isLoading}
          rowKey="id"
          onSubmit={(params) => {
            let dateRange: [string, string] | undefined;
            if (params.workingDate && Array.isArray(params.workingDate) && params.workingDate.length === 2) {
              dateRange = [
                dayjs(params.workingDate[0]).format('YYYY-MM-DD'),
                dayjs(params.workingDate[1]).format('YYYY-MM-DD'),
              ];
            }
            setFilterParams({
              shiftId: params.shiftId,
              workingDateRange: dateRange,
              note: params.note,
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
          scroll={{ x: 1000 }}
        />
      </Card>

      <Modal
        title={t('organization.shiftCalendar.upsert', 'Cấu hình Lịch Ca')}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={upsertMutation.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="shiftId"
            label={t('organization.shiftCalendar.shift', 'Ca làm việc')}
            rules={[{ required: true, message: t('organization.validation.shiftRequired', 'Vui lòng chọn ca làm việc!') }]}
          >
            <Select
              showSearch
              placeholder={t('organization.shiftCalendar.shift', 'Chọn ca làm việc')}
              options={shiftOptions}
              onChange={(val) => {
                setWatchShiftId(val);
                const s = shifts.find((item) => item.id === val);
                if (s) {
                  const duration = getShiftDurationMinutes(s.startTime, s.endTime);
                  form.setFieldValue('capacityMinutes', duration);
                  setWatchCapacity(duration);
                }
              }}
              filterOption={(input, option) =>
                String(option?.label ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())}
            />
          </Form.Item>

          <Form.Item
            name="workingDate"
            label={t('organization.shiftCalendar.workingDate', 'Ngày làm việc')}
            rules={[{ required: true, message: t('organization.validation.workingDateRequired', 'Vui lòng chọn ngày làm việc!') }]}
          >
            <DatePicker format="YYYY-MM-DD" className="w-full" />
          </Form.Item>

          <Form.Item
            name="capacityMinutes"
            label={`${t('organization.shiftCalendar.capacityMinutes', 'Năng lực (phút)')} (Max: ${maxDuration} phút)`}
            rules={[
              { required: true, message: t('organization.validation.capacityRequired', 'Vui lòng nhập năng lực!') },
              {
                type: 'number',
                min: 1,
                max: maxDuration,
                message: t('organization.shiftCalendar.maxDurationAlert', { max: maxDuration }),
              },
            ]}
          >
            <InputNumber
              className="w-full"
              min={1}
              max={maxDuration}
              onChange={(val) => {
                if (val) setWatchCapacity(val);
              }}
            />
          </Form.Item>

          <div className="mb-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Hiệu suất thời lượng ca</span>
              <span>
                {watchCapacity}
                {' '}
                /
                {maxDuration}
                {' '}
                phút (
                {((watchCapacity / maxDuration) * 100).toFixed(0)}
                %)
              </span>
            </div>
            <Progress
              percent={Number(((watchCapacity / maxDuration) * 100).toFixed(0))}
              status={watchCapacity > maxDuration ? 'exception' : 'active'}
            />
          </div>

          <Form.Item
            name="note"
            label={t('organization.shiftCalendar.note', 'Ghi chú')}
          >
            <Input.TextArea
              rows={3}
              placeholder={t('organization.shiftCalendar.notePlaceholder', 'Nhập ghi chú...')}
              maxLength={500}
            />
          </Form.Item>

          {watchCapacity > maxDuration && (
            <Alert
              type="error"
              showIcon
              message={t('organization.shiftCalendar.maxDurationAlert', { max: maxDuration })}
            />
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default ShiftCalendarView;
