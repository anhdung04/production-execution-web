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
import { useMemo, useState } from 'react';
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
  const [filterParams, setFilterParams] = useState<{
    code?: string;
    name?: string;
    timezone?: string;
    isActive?: string;
  }>({});

  const {
    data: sites = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['organization', 'sites'],
    queryFn: () => siteApi.list(),
  });

  const filteredSites = useMemo(() => {
    return sites.filter((s) => {
      if (filterParams.code && !s.code.toLowerCase().includes(filterParams.code.trim().toLowerCase())) {
        return false;
      }
      if (filterParams.name && !s.name.toLowerCase().includes(filterParams.name.trim().toLowerCase())) {
        return false;
      }
      if (filterParams.timezone && s.timezone !== filterParams.timezone) {
        return false;
      }
      if (filterParams.isActive !== undefined && filterParams.isActive !== '') {
        const boolVal = filterParams.isActive === 'true';
        if (s.isActive !== boolVal) return false;
      }
      return true;
    });
  }, [sites, filterParams]);

  const createMutation = useMutation({
    mutationFn: (dto: CreateSiteDto) => siteApi.create(dto),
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
      title: t('organization.site.code', 'Mã Địa điểm'),
      dataIndex: 'code',
      key: 'code',
      width: 180,
      fieldProps: {
        placeholder: 'Ví dụ: SITE-01...',
        allowClear: true,
      },
      render: (_, record) => (
        <Space size={6}>
          <BankOutlined style={{ color: '#1677ff' }} />
          <Text strong copyable>
            {record.code}
          </Text>
        </Space>
      ),
    },
    {
      title: t('organization.site.name', 'Tên Địa điểm'),
      dataIndex: 'name',
      key: 'name',
      width: 240,
      ellipsis: true,
      fieldProps: {
        placeholder: 'Tìm theo tên...',
        allowClear: true,
      },
      render: name => <Text strong>{name}</Text>,
    },
    {
      title: t('organization.site.timezone', 'Múi giờ'),
      dataIndex: 'timezone',
      key: 'timezone',
      width: 240,
      valueType: 'select',
      fieldProps: {
        placeholder: 'Tất cả múi giờ',
        options: COMMON_TIMEZONES,
        allowClear: true,
        showSearch: true,
      },
      render: (_, record) => <Tag color="geekblue">{record.timezone}</Tag>,
    },
    {
      title: t('organization.site.status', 'Trạng thái'),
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
            <BankOutlined style={{ color: '#1677ff' }} />
            <span>{t('organization.site.title', 'Danh mục Địa điểm (Site)')}</span>
            <Tag color="blue">
              {filteredSites.length === sites.length
                ? `${sites.length} ${t('common.records', 'mục')}`
                : `${filteredSites.length} / ${sites.length} ${t('common.records', 'mục')}`}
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
              {t('organization.site.create', 'Thêm Địa điểm')}
            </Button>
          </Space>
        }
      >
        <BasicTable
          columns={columns}
          dataSource={filteredSites}
          loading={isLoading}
          rowKey="id"
          onSubmit={(params) => {
            setFilterParams({
              code: params.code,
              name: params.name,
              timezone: params.timezone,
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
          scroll={{ x: 800 }}
        />
      </Card>

      <Modal
        title={t('organization.site.create', 'Thêm Địa điểm')}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="code"
            label={t('organization.site.code', 'Mã Địa điểm')}
            rules={[
              { required: true, message: t('organization.validation.codeRequired', 'Vui lòng nhập mã!') },
              {
                pattern: /^[A-Z0-9][\w-]*$/i,
                message: t('organization.validation.codePattern', 'Mã chỉ gồm chữ cái, số, gạch ngang'),
              },
            ]}
          >
            <Input
              placeholder={t('organization.site.codePlaceholder', 'Ví dụ: SITE-01')}
              maxLength={64}
            />
          </Form.Item>

          <Form.Item
            name="name"
            label={t('organization.site.name', 'Tên Địa điểm')}
            rules={[{ required: true, message: t('organization.validation.nameRequired', 'Vui lòng nhập tên!') }]}
          >
            <Input
              placeholder={t('organization.site.namePlaceholder', 'Ví dụ: Khu Công nghệ cao VSIP')}
              maxLength={255}
            />
          </Form.Item>

          <Form.Item
            name="timezone"
            label={t('organization.site.timezone', 'Múi giờ')}
            rules={[{ required: true, message: t('organization.validation.timezoneRequired', 'Vui lòng chọn múi giờ!') }]}
          >
            <Select
              showSearch
              placeholder={t('organization.site.timezonePlaceholder', 'Chọn múi giờ')}
              options={COMMON_TIMEZONES}
              filterOption={(input, option) =>
                String(option?.label ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())}
            />
          </Form.Item>

          <Form.Item
            name="isActive"
            label={t('organization.site.status', 'Trạng thái')}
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

export default SiteView;
