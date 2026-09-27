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
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  shiftApi,
  workCenterApi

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
  const [selectedWorkCenterId, setSelectedWorkCenterId] = useState<string | undefined>(undefined);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [watchStartTime, setWatchStartTime] = useState('06:00');
  const [watchEndTime, setWatchEndTime] = useState('14:00');

  const { data: workCenters = [] } = useQuery({
    queryKey: ['organization', 'work-centers'],
    queryFn: () => workCenterApi.list(),
  });

  const {
    data: shifts = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['organization', 'shifts', selectedWorkCenterId],
    queryFn: () =>
      shiftApi.list(
        selectedWorkCenterId ? { workCenterId: selectedWorkCenterId } : undefined,
      ),
  });

  const createMutation = useMutation({
    mutationFn: (dto: CreateShiftDto) => shiftApi.create(dto),
    onSuccess: () => {
      message.success(t('organization.message.createSuccess'));
      setModalOpen(false);
      form.resetFields();
      void queryClient.invalidateQueries({ queryKey: ['organization'] });
    },
    onError: (error: Error) => {
      message.error(error?.message || t('common.fail'));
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
        selectedWorkCenterId ||
        (workCenters.find((w) => w.isActive)?.id ?? ''),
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
      title: t('organization.shift.code'),
      dataIndex: 'code',
      key: 'code',
      width: 150,
      render: (_, record) => (
        <Space>
          <ClockCircleOutlined style={{ color: '#eb2f96' }} />
          <Text strong copyable>{record.code}</Text>
        </Space>
      ),
    },
    {
      title: t('organization.shift.name'),
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: t('organization.shift.workCenter'),
      key: 'workCenter',
      width: 220,
      render: (_, record) => {
        const parentWc = workCenters.find((w) => w.id === record.workCenterId);
        return parentWc ? (
          <Tag color="orange">
{parentWc.code}
{' '}
-
{' '}
{parentWc.name}
          </Tag>
        ) : (
          <Text type="secondary">-</Text>
        );
      },
    },
    {
      title: `${t('organization.shift.startTime')} - ${t('organization.shift.endTime')}`,
      key: 'timeWindow',
      width: 200,
      render: (_, record) => (
        <Space>
          <Tag color="cyan">{record.startTime}</Tag>
          <span>→</span>
          <Tag color="cyan">{record.endTime}</Tag>
        </Space>
      ),
    },
    {
      title: t('organization.shift.duration'),
      key: 'duration',
      width: 150,
      render: (_, record) => {
        const mins = getShiftDurationMinutes(record.startTime, record.endTime);
        const hours = (mins / 60).toFixed(1);
        return <span>
{mins}
{' '}
phút (
{hours}
h)
               </span>;
      },
    },
    {
      title: t('organization.shift.crossesMidnight'),
      dataIndex: 'crossesMidnight',
      key: 'crossesMidnight',
      width: 160,
      render: (_, record) => (
        <Tag color={record.crossesMidnight ? 'purple' : 'default'}>
          {record.crossesMidnight
            ? t('organization.shift.crossesMidnightTag')
            : t('organization.shift.sameDayTag')}
        </Tag>
      ),
    },
    {
      title: t('organization.shift.status'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 130,
      render: (_, record) => (
        <Tag color={record.isActive ? 'success' : 'error'}>
          {record.isActive
            ? t('organization.status.active')
            : t('organization.status.inactive')}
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
            <span>{t('organization.shift.title')}</span>
          </Space>
        }
        extra={
          <Space wrap>
            <Select
              allowClear
              placeholder={t('organization.shift.workCenter')}
              style={{ width: 300 }}
              value={selectedWorkCenterId}
              onChange={setSelectedWorkCenterId}
              options={workCenterOptions}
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
              onClick={handleOpenCreate}
            >
              {t('organization.shift.create')}
            </Button>
          </Space>
        }
      >
        <BasicTable
          columns={columns}
          dataSource={shifts}
          loading={isLoading}
          rowKey="id"
          search={false}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={t('organization.shift.create')}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="workCenterId"
            label={t('organization.shift.workCenter')}
            rules={[{ required: true, message: t('organization.validation.workCenterRequired') }]}
          >
            <Select
              showSearch
              placeholder={t('organization.shift.workCenter')}
              options={workCenterOptions}
              filterOption={(input, option) =>
                String(option?.label ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item
            name="code"
            label={t('organization.shift.code')}
            rules={[
              { required: true, message: t('organization.validation.codeRequired') },
              {
                pattern: /^[A-Z0-9][\w-]*$/i,
                message: t('organization.validation.codePattern'),
              },
            ]}
          >
            <Input
              placeholder={t('organization.shift.codePlaceholder')}
              maxLength={64}
            />
          </Form.Item>

          <Form.Item
            name="name"
            label={t('organization.shift.name')}
            rules={[{ required: true, message: t('organization.validation.nameRequired') }]}
          >
            <Input
              placeholder={t('organization.shift.namePlaceholder')}
              maxLength={255}
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="startTime"
              label={t('organization.shift.startTime')}
              rules={[{ required: true, message: t('organization.validation.timeRequired') }]}
            >
              <TimePicker
                format="HH:mm"
                className="w-full"
                onChange={(val) => {
                  if (val) setWatchStartTime(val.format('HH:mm'));
                }}
              />
            </Form.Item>

            <Form.Item
              name="endTime"
              label={t('organization.shift.endTime')}
              rules={[{ required: true, message: t('organization.validation.timeRequired') }]}
            >
              <TimePicker
                format="HH:mm"
                className="w-full"
                onChange={(val) => {
                  if (val) setWatchEndTime(val.format('HH:mm'));
                }}
              />
            </Form.Item>
          </div>

          <Alert
            type={isCrossMidnight ? 'warning' : 'info'}
            showIcon
            className="mb-4"
            message={
              <Space direction="vertical" size={2}>
                <div>
                  <strong>
{t('organization.shift.duration')}
:
                  </strong>
{' '}
{durationMinutes}
{' '}
phút (
{(durationMinutes / 60).toFixed(1)}
{' '}
tiếng)
                </div>
                <div>
                  <strong>
{t('organization.shift.crossesMidnight')}
:
                  </strong>
{' '}
                  {isCrossMidnight
                    ? t('organization.shift.crossesMidnightTag')
                    : t('organization.shift.sameDayTag')}
                </div>
              </Space>
            }
          />

          <Form.Item
            name="isActive"
            label={t('organization.shift.status')}
            valuePropName="checked"
          >
            <Switch
              checkedChildren={t('organization.status.active')}
              unCheckedChildren={t('organization.status.inactive')}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ShiftView;
