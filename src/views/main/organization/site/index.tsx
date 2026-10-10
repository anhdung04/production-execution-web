import { BankOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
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
  Typography,
} from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { siteApi } from '~/api/organization';
import type { CreateSiteDto, ISite } from '~/api/organization';
import { BasicTable } from '~/components/basic-table';

const { Text } = Typography;

const COMMON_TIMEZONES = [
  { value: 'Asia/Ho_Chi_Minh', label: 'Asia/Ho_Chi_Minh (UTC+7 - Vietnam)' },
  { value: 'Asia/Bangkok', label: 'Asia/Bangkok (UTC+7 - Thailand)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (UTC+8 - Singapore)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (UTC+9 - Japan)' },
  { value: 'Asia/Seoul', label: 'Asia/Seoul (UTC+9 - South Korea)' },
  { value: 'Asia/Shanghai', label: 'Asia/Shanghai (UTC+8 - China)' },
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'Europe/London', label: 'Europe/London (UTC+0 / BST)' },
  { value: 'Europe/Berlin', label: 'Europe/Berlin (UTC+1 / CEST)' },
  { value: 'America/New_York', label: 'America/New_York (UTC-5 / EDT)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (UTC-8 / PDT)' },
];

export const SiteView = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm<CreateSiteDto>();

  const {
    data: sites = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['organization', 'sites'],
    queryFn: () => siteApi.list(),
  });

  const createMutation = useMutation({
    mutationFn: (dto: CreateSiteDto) => siteApi.create(dto),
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

  const handleOpenCreate = () => {
    form.resetFields();
    form.setFieldsValue({
      timezone: 'Asia/Ho_Chi_Minh',
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    const values = await form.validateFields();
    createMutation.mutate({
      ...values,
      code: values.code?.trim().toUpperCase(),
      name: values.name?.trim(),
      isActive: values.isActive ?? true,
    });
  };

  const columns: ProColumns<ISite>[] = [
    {
      title: t('organization.site.code'),
      dataIndex: 'code',
      key: 'code',
      width: 180,
      render: (_, record) => (
        <Space>
          <BankOutlined style={{ color: '#1677ff' }} />
          <Text strong copyable>{record.code}</Text>
        </Space>
      ),
    },
    {
      title: t('organization.site.name'),
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: t('organization.site.timezone'),
      dataIndex: 'timezone',
      key: 'timezone',
      width: 220,
      render: (_, record) => <Tag color="geekblue">{record.timezone}</Tag>,
    },
    {
      title: t('organization.site.status'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 150,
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
            <BankOutlined style={{ color: '#1677ff' }} />
            <span>{t('organization.site.title')}</span>
          </Space>
        }
        extra={
          <Space>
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
              {t('organization.site.create')}
            </Button>
          </Space>
        }
      >
        <BasicTable
          columns={columns}
          dataSource={sites}
          loading={isLoading}
          rowKey="id"
          search={false}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={t('organization.site.create')}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="code"
            label={t('organization.site.code')}
            rules={[
              { required: true, message: t('organization.validation.codeRequired') },
              {
                pattern: /^[A-Z0-9][\w-]*$/i,
                message: t('organization.validation.codePattern'),
              },
            ]}
          >
            <Input
              placeholder={t('organization.site.codePlaceholder')}
              maxLength={64}
            />
          </Form.Item>

          <Form.Item
            name="name"
            label={t('organization.site.name')}
            rules={[{ required: true, message: t('organization.validation.nameRequired') }]}
          >
            <Input
              placeholder={t('organization.site.namePlaceholder')}
              maxLength={255}
            />
          </Form.Item>

          <Form.Item
            name="timezone"
            label={t('organization.site.timezone')}
            rules={[{ required: true, message: t('organization.validation.timezoneRequired') }]}
          >
            <Select
              showSearch
              placeholder={t('organization.site.timezonePlaceholder')}
              options={COMMON_TIMEZONES}
              filterOption={(input, option) =>
                String(option?.label ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item
            name="isActive"
            label={t('organization.site.status')}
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

export default SiteView;
