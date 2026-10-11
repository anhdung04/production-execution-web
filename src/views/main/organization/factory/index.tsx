import { BuildOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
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
  Tooltip,
  Typography,
} from 'antd';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  factoryApi,
  siteApi,
} from '~/api/organization';
import type { CreateFactoryDto, IFactory } from '~/api/organization';
import { BasicTable } from '~/components/basic-table';

const { Text } = Typography;

export const FactoryView = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm<CreateFactoryDto>();
  const [filterParams, setFilterParams] = useState<{
    code?: string;
    name?: string;
    siteId?: string;
    isActive?: string;
  }>({});

  const { data: sites = [] } = useQuery({
    queryKey: ['organization', 'sites'],
    queryFn: () => siteApi.list(),
  });

  const {
    data: factories = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['organization', 'factories', filterParams.siteId],
    queryFn: () =>
      factoryApi.list(
        filterParams.siteId ? { siteId: filterParams.siteId } : undefined,
      ),
  });

  const filteredFactories = useMemo(() => {
    return factories.filter((f) => {
      if (filterParams.code && !f.code.toLowerCase().includes(filterParams.code.trim().toLowerCase())) {
        return false;
      }
      if (filterParams.name && !f.name.toLowerCase().includes(filterParams.name.trim().toLowerCase())) {
        return false;
      }
      if (filterParams.siteId && f.siteId !== filterParams.siteId) {
        return false;
      }
      if (filterParams.isActive !== undefined && filterParams.isActive !== '') {
        const boolVal = filterParams.isActive === 'true';
        if (f.isActive !== boolVal) return false;
      }
      return true;
    });
  }, [factories, filterParams]);

  const createMutation = useMutation({
    mutationFn: (dto: CreateFactoryDto) => factoryApi.create(dto),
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

  const siteOptions = useMemo(
    () =>
      sites.map((s) => ({
        value: s.id,
        label: `${s.code} - ${s.name}`,
        disabled: !s.isActive,
      })),
    [sites],
  );

  const handleOpenCreate = () => {
    form.resetFields();
    form.setFieldsValue({
      siteId: filterParams.siteId || (sites.find((s) => s.isActive)?.id ?? ''),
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

  const columns: ProColumns<IFactory>[] = [
    {
      title: t('organization.factory.code', 'Mã Nhà máy'),
      dataIndex: 'code',
      key: 'code',
      width: 180,
      fieldProps: {
        placeholder: 'Ví dụ: FACTORY-01...',
        allowClear: true,
      },
      render: (_, record) => (
        <Space size={6}>
          <BuildOutlined style={{ color: '#52c41a' }} />
          <Text strong copyable>
            {record.code}
          </Text>
        </Space>
      ),
    },
    {
      title: t('organization.factory.name', 'Tên Nhà máy'),
      dataIndex: 'name',
      key: 'name',
      width: 220,
      ellipsis: true,
      fieldProps: {
        placeholder: 'Tìm theo tên...',
        allowClear: true,
      },
      render: name => <Text strong>{name}</Text>,
    },
    {
      title: t('organization.factory.site', 'Thuộc Địa điểm (Site)'),
      dataIndex: 'siteId',
      key: 'siteId',
      width: 260,
      valueType: 'select',
      fieldProps: {
        placeholder: 'Tất cả địa điểm',
        options: siteOptions,
        allowClear: true,
        showSearch: true,
      },
      render: (_, record) => {
        const parentSite = sites.find((s) => s.id === record.siteId);
        return parentSite ? (
          <Tooltip title={`${parentSite.code} - ${parentSite.name}`}>
            <Space size={6} style={{ maxWidth: '100%', overflow: 'hidden' }}>
              <Tag color="blue" style={{ margin: 0, flexShrink: 0 }}>
                {parentSite.code}
              </Tag>
              <Text ellipsis style={{ maxWidth: 160 }}>
                {parentSite.name}
              </Text>
            </Space>
          </Tooltip>
        ) : (
          <Text type="secondary">-</Text>
        );
      },
    },
    {
      title: t('organization.factory.status', 'Trạng thái'),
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
            <BuildOutlined style={{ color: '#52c41a' }} />
            <span>{t('organization.factory.title', 'Danh mục Nhà máy (Factory)')}</span>
            <Tag color="blue">
              {filteredFactories.length === factories.length
                ? `${factories.length} ${t('common.records', 'mục')}`
                : `${filteredFactories.length} / ${factories.length} ${t('common.records', 'mục')}`}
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
              {t('organization.factory.create', 'Thêm Nhà máy')}
            </Button>
          </Space>
        }
      >
        <BasicTable
          columns={columns}
          dataSource={filteredFactories}
          loading={isLoading}
          rowKey="id"
          onSubmit={(params) => {
            setFilterParams({
              code: params.code,
              name: params.name,
              siteId: params.siteId,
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
          scroll={{ x: 900 }}
        />
      </Card>

      <Modal
        title={t('organization.factory.create', 'Thêm Nhà máy')}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="siteId"
            label={t('organization.factory.site', 'Thuộc Địa điểm (Site)')}
            rules={[{ required: true, message: t('organization.validation.siteRequired', 'Vui lòng chọn địa điểm!') }]}
          >
            <Select
              showSearch
              placeholder={t('organization.factory.site', 'Chọn địa điểm')}
              options={siteOptions}
              filterOption={(input, option) =>
                String(option?.label ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())}
            />
          </Form.Item>

          <Form.Item
            name="code"
            label={t('organization.factory.code', 'Mã Nhà máy')}
            rules={[
              { required: true, message: t('organization.validation.codeRequired', 'Vui lòng nhập mã!') },
              {
                pattern: /^[A-Z0-9][\w-]*$/i,
                message: t('organization.validation.codePattern', 'Mã chỉ gồm chữ cái, số, gạch ngang'),
              },
            ]}
          >
            <Input
              placeholder={t('organization.factory.codePlaceholder', 'Ví dụ: FACTORY-01')}
              maxLength={64}
            />
          </Form.Item>

          <Form.Item
            name="name"
            label={t('organization.factory.name', 'Tên Nhà máy')}
            rules={[{ required: true, message: t('organization.validation.nameRequired', 'Vui lòng nhập tên!') }]}
          >
            <Input
              placeholder={t('organization.factory.namePlaceholder', 'Ví dụ: Xưởng Chế biến Thực phẩm')}
              maxLength={255}
            />
          </Form.Item>

          <Form.Item
            name="isActive"
            label={t('organization.factory.status', 'Trạng thái')}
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

export default FactoryView;
