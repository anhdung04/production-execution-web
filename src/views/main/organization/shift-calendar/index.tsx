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
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  shiftApi,
  shiftCalendarApi

} from '~/api/organization';
import type { IShiftCalendar, UpsertShiftCalendarDto } from '~/api/organization';
import { BasicTable } from '~/components/basic-table';

const { Text } = Typography;
const { RangePicker } = DatePicker;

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
  const [selectedShiftId, setSelectedShiftId] = useState<string | undefined>(undefined);
  const [dateRange, setDateRange] = useState<[string, string] | undefined>(undefined);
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
      ...(selectedShiftId ? { shiftId: selectedShiftId } : {}),
      ...(dateRange ? { fromDate: dateRange[0], toDate: dateRange[1] } : {}),
    };
  }, [selectedShiftId, dateRange]);

  const {
    data: calendars = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['organization', 'shift-calendars', queryParams],
    queryFn: () => shiftCalendarApi.list(queryParams),
  });

  const upsertMutation = useMutation({
    mutationFn: (data: {
      params: { shiftId: string; workingDate: string };
      dto: UpsertShiftCalendarDto;
    }) => shiftCalendarApi.upsert(data.params, data.dto),
    onSuccess: () => {
      message.success(t('organization.message.upsertCalendarSuccess'));
      setModalOpen(false);
      form.resetFields();
      void queryClient.invalidateQueries({ queryKey: ['organization', 'shift-calendars'] });
    },
    onError: (error: Error) => {
      message.error(error?.message || t('common.fail'));
    },
  });

  const shiftOptions = useMemo(
    () =>
      shifts.map((s) => {
        const duration = getShiftDurationMinutes(s.startTime, s.endTime);
        return {
          value: s.id,
          label: `${s.code} - ${s.name} (${s.startTime} → ${s.endTime}, ${duration}m)`,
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
    const initialShiftId = selectedShiftId || defaultShift?.id;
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
      title: t('organization.shiftCalendar.workingDate'),
      dataIndex: 'workingDate',
      key: 'workingDate',
      width: 150,
      render: (_, record) => (
        <Space>
          <CalendarOutlined style={{ color: '#13c2c2' }} />
          <Text strong>{record.workingDate}</Text>
        </Space>
      ),
    },
    {
      title: t('organization.shiftCalendar.shift'),
      key: 'shift',
      width: 250,
      render: (_, record) => {
        const s = shifts.find((item) => item.id === record.shiftId);
        return s ? (
          <Space>
            <Tag color="magenta">{s.code}</Tag>
            <span>
{s.name}
{' '}
(
{s.startTime}
{' '}
→
{' '}
{s.endTime}
)
            </span>
          </Space>
        ) : (
          <Text type="secondary">-</Text>
        );
      },
    },
    {
      title: t('organization.shiftCalendar.capacityMinutes'),
      dataIndex: 'capacityMinutes',
      key: 'capacityMinutes',
      width: 180,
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
      title: t('organization.shiftCalendar.note'),
      dataIndex: 'note',
      key: 'note',
      ellipsis: true,
      render: (val) => (val ? <span>{String(val)}</span> : <Text type="secondary">-</Text>),
    },
  ];

  return (
    <div className="p-4 flex flex-col gap-4">
      <Card
        title={
          <Space>
            <CalendarOutlined style={{ color: '#13c2c2' }} />
            <span>{t('organization.shiftCalendar.title')}</span>
          </Space>
        }
        extra={
          <Space wrap>
            <Select
              allowClear
              placeholder={t('organization.shiftCalendar.shift')}
              style={{ width: 280 }}
              value={selectedShiftId}
              onChange={setSelectedShiftId}
              options={shiftOptions}
            />
            <RangePicker
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) {
                  setDateRange([
                    dates[0].format('YYYY-MM-DD'),
                    dates[1].format('YYYY-MM-DD'),
                  ]);
                } else {
                  setDateRange(undefined);
                }
              }}
            />
            <Button
              icon={<ReloadOutlined />}
              onClick={() => { void refetch(); }}
              loading={isLoading}
            >
              {t('common.refresh', 'Làm mới')}
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleOpenUpsert}
            >
              {t('organization.shiftCalendar.upsert')}
            </Button>
          </Space>
        }
      >
        <BasicTable
          columns={columns}
          dataSource={calendars}
          loading={isLoading}
          rowKey="id"
          search={false}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={t('organization.shiftCalendar.upsert')}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={upsertMutation.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="shiftId"
            label={t('organization.shiftCalendar.shift')}
            rules={[{ required: true, message: t('organization.validation.shiftRequired') }]}
          >
            <Select
              showSearch
              placeholder={t('organization.shiftCalendar.shift')}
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
                  .includes(input.toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item
            name="workingDate"
            label={t('organization.shiftCalendar.workingDate')}
            rules={[{ required: true, message: t('organization.validation.workingDateRequired') }]}
          >
            <DatePicker format="YYYY-MM-DD" className="w-full" />
          </Form.Item>

          <Form.Item
            name="capacityMinutes"
            label={`${t('organization.shiftCalendar.capacityMinutes')} (Max: ${maxDuration} phút)`}
            rules={[
              { required: true, message: t('organization.validation.capacityRequired') },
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
            label={t('organization.shiftCalendar.note')}
          >
            <Input.TextArea
              rows={3}
              placeholder={t('organization.shiftCalendar.notePlaceholder')}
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
