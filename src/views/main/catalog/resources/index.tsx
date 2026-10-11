import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  PlusOutlined,
  ReloadOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Form, Input, message, Modal, Select, Space, Switch, Tag, Typography } from 'antd';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { resourceApi } from '~/api/catalog';
import { EResourceType } from '~/api/catalog/types';
import type { CreateResourceDto, IResource } from '~/api/catalog/types';
import { workCenterApi } from '~/api/organization';
import { BasicTable } from '~/components/basic-table';

const { Text } = Typography;

export const ResourcesView = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm<CreateResourceDto>();
  const [filterParams, setFilterParams] = useState<{
    code?: string;
    name?: string;
    type?: string;
    isActive?: string;
  }>({});

  const {
    data: resources = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['catalog', 'resources'],
    queryFn: () => resourceApi.findAll(),
  });

  const filteredResources = useMemo(() => {
    return resources.filter(res => {
      if (filterParams.code && !res.code.toLowerCase().includes(filterParams.code.trim().toLowerCase())) {
        return false;
      }
      if (filterParams.name && !res.name.toLowerCase().includes(filterParams.name.trim().toLowerCase())) {
        return false;
      }
      if (filterParams.type && res.type !== filterParams.type) {
        return false;
      }
      if (filterParams.isActive !== undefined && filterParams.isActive !== '') {
        const isActiveBool = filterParams.isActive === 'true';
        if (res.isActive !== isActiveBool) {
          return false;
        }
      }
      return true;
    });
  }, [resources, filterParams]);

  const { data: workCenters = [] } = useQuery({
    queryKey: ['organization', 'work-centers'],
    queryFn: () => workCenterApi.list({ isActive: true }),
  });

  const createMutation = useMutation({
    mutationFn: (dto: CreateResourceDto) => resourceApi.create(dto),
    onSuccess: () => {
      message.success(t('catalog.resources.message.createSuccess', 'Tạo nguồn lực/thiết bị thành công!'));
      setModalOpen(false);
      form.resetFields();
      void queryClient.invalidateQueries({ queryKey: ['catalog', 'resources'] });
    },
    onError: (err: Error) => message.error(err?.message || t('common.fail')),
  });

  const handleOpenCreate = () => {
    form.resetFields();
    form.setFieldsValue({
      type: EResourceType.MACHINE,
      capacityUom: 'HRS',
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
    });
  };

  const getResourceTypeTag = (type: EResourceType) => {
    switch (type) {
      case EResourceType.MACHINE:
        return <Tag color="blue">{t('catalog.resources.type.machine', 'Máy móc thiết bị (MACHINE)')}</Tag>;
      case EResourceType.TOOL:
        return <Tag color="orange">{t('catalog.resources.type.tool', 'Khuôn gá / Dụng cụ (TOOL)')}</Tag>;
      case EResourceType.LABOR:
        return <Tag color="green">{t('catalog.resources.type.labor', 'Nhân công vận hành (LABOR)')}</Tag>;
      default:
        return <Tag>{type}</Tag>;
    }
  };

  const columns: ProColumns<IResource>[] = [
    {
      title: t('catalog.resources.code', 'Mã thiết bị / Nguồn lực'),
      dataIndex: 'code',
      key: 'code',
      width: 170,
      fieldProps: {
        placeholder: 'Ví dụ: EQ-OVEN...',
        allowClear: true,
      },
      render: (_, record) => (
        <Space>
          <ToolOutlined style={{ color: '#1677ff' }} />
          <Text strong copyable>
            {record.code}
          </Text>
        </Space>
      ),
    },
    {
      title: t('catalog.resources.name', 'Tên thiết bị / nguồn lực'),
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      fieldProps: {
        placeholder: 'Tìm theo tên thiết bị...',
        allowClear: true,
      },
      render: name => <Text>{name}</Text>,
    },
    {
      title: t('catalog.resources.typeLabel', 'Phân loại'),
      dataIndex: 'type',
      key: 'type',
      width: 220,
      valueType: 'select',
      valueEnum: {
        [EResourceType.MACHINE]: { text: t('catalog.resources.type.machine', 'Máy móc thiết bị (MACHINE)') },
        [EResourceType.TOOL]: { text: t('catalog.resources.type.tool', 'Khuôn gá / Dụng cụ (TOOL)') },
        [EResourceType.LABOR]: { text: t('catalog.resources.type.labor', 'Nhân công vận hành (LABOR)') },
      },
      fieldProps: {
        placeholder: 'Tất cả phân loại',
        allowClear: true,
      },
      render: (_, record) => getResourceTypeTag(record.type),
    },
    {
      title: t('catalog.resources.capacityUom', 'Đơn vị năng lực'),
      dataIndex: 'capacityUom',
      key: 'capacityUom',
      width: 140,
      search: false,
      render: uom => <Tag color="geekblue">{uom}</Tag>,
    },
    {
      title: t('catalog.resources.status', 'Trạng thái'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 140,
      valueType: 'select',
      valueEnum: {
        true: { text: t('common.active', 'Hoạt động'), status: 'Success' },
        false: { text: t('common.inactive', 'Ngừng'), status: 'Error' },
      },
      fieldProps: {
        placeholder: 'Tất cả trạng thái',
        allowClear: true,
      },
      render: isActive =>
        isActive ? (
          <Tag icon={<CheckCircleOutlined />} color="success">
            {t('common.active', 'Hoạt động')}
          </Tag>
        ) : (
          <Tag icon={<CloseCircleOutlined />} color="error">
            {t('common.inactive', 'Ngừng')}
          </Tag>
        ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card
        title={
          <Space>
            <ToolOutlined style={{ color: '#1677ff' }} />
            <span>{t('catalog.resources.title', 'Danh mục Nguồn lực & Thiết bị sản xuất')}</span>
            <Tag color="blue">
              {filteredResources.length === resources.length
                ? `${resources.length} ${t('common.records', 'mục')}`
                : `${filteredResources.length} / ${resources.length} ${t('common.records', 'mục')}`}
            </Tag>
          </Space>
        }
        extra={
          <Space>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenCreate}>
              {t('common.create', 'Thêm mới')}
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
        <BasicTable<IResource>
          rowKey="id"
          columns={columns}
          dataSource={filteredResources}
          loading={isLoading}
          onSubmit={params => {
            setFilterParams({
              code: params.code,
              name: params.name,
              type: params.type,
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
          scroll={{ x: 1000 }}
        />
      </Card>

      {/* Modal Create Resource */}
      <Modal
        title={
          <Space>
            <ToolOutlined />
            <span>{t('catalog.resources.createTitle', 'Thêm mới Thiết bị / Nguồn lực')}</span>
          </Space>
        }
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSave}
        confirmLoading={createMutation.isPending}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="code"
            label={t('catalog.resources.code', 'Mã nguồn lực')}
            rules={[{ required: true, message: t('common.rules.required') }]}
          >
            <Input placeholder="Ví dụ: EQ-OVEN-01" />
          </Form.Item>
          <Form.Item
            name="name"
            label={t('catalog.resources.name', 'Tên nguồn lực')}
            rules={[{ required: true, message: t('common.rules.required') }]}
          >
            <Input placeholder="Ví dụ: Lò nướng bánh mì tự động" />
          </Form.Item>
          <Form.Item name="type" label={t('catalog.resources.typeLabel', 'Phân loại')} rules={[{ required: true }]}>
            <Select
              options={[
                { value: EResourceType.MACHINE, label: 'MACHINE (Máy móc thiết bị)' },
                { value: EResourceType.TOOL, label: 'TOOL (Dụng cụ/Khuôn gá)' },
                { value: EResourceType.LABOR, label: 'LABOR (Nhân sự vận hành)' },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="capacityUom"
            label={t('catalog.resources.capacityUom', 'Đơn vị đo công suất')}
            rules={[{ required: true }]}
          >
            <Input placeholder="HRS, PCS/HR, MIN..." />
          </Form.Item>
          <Form.Item name="workCenterId" label={t('catalog.resources.workCenter', 'Gán Work Center (Tùy chọn)')}>
            <Select
              allowClear
              placeholder="Chọn trung tâm công đoạn"
              options={workCenters.map(wc => ({
                value: wc.id,
                label: `${wc.code} - ${wc.name}`,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="isActive"
            label={t('catalog.resources.status', 'Trạng thái hoạt động')}
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ResourcesView;
