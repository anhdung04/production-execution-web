import { ApartmentOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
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
  productionLineApi,
  workCenterApi,
} from '~/api/organization';
import type { CreateWorkCenterDto, IWorkCenter } from '~/api/organization';
import { BasicTable } from '~/components/basic-table';

const { Text } = Typography;

export const WorkCenterView = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm<CreateWorkCenterDto>();
  const [filterParams, setFilterParams] = useState<{
    code?: string;
    name?: string;
    productionLineId?: string;
    isActive?: string;
  }>({});

  const { data: lines = [] } = useQuery({
    queryKey: ['organization', 'production-lines'],
    queryFn: () => productionLineApi.list(),
  });

  const {
    data: workCenters = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['organization', 'work-centers', filterParams.productionLineId],
    queryFn: () =>
      workCenterApi.list(
        filterParams.productionLineId ? { productionLineId: filterParams.productionLineId } : undefined,
      ),
  });

  const filteredWorkCenters = useMemo(() => {
    return workCenters.filter((w) => {
      if (filterParams.code && !w.code.toLowerCase().includes(filterParams.code.trim().toLowerCase())) {
        return false;
      }
      if (filterParams.name && !w.name.toLowerCase().includes(filterParams.name.trim().toLowerCase())) {
        return false;
      }
      if (filterParams.productionLineId && w.productionLineId !== filterParams.productionLineId) {
        return false;
      }
      if (filterParams.isActive !== undefined && filterParams.isActive !== '') {
        const boolVal = filterParams.isActive === 'true';
        if (w.isActive !== boolVal) return false;
      }
      return true;
    });
  }, [workCenters, filterParams]);

  const createMutation = useMutation({
    mutationFn: (dto: CreateWorkCenterDto) => workCenterApi.create(dto),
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

  const lineOptions = useMemo(
    () =>
      lines.map((l) => ({
        value: l.id,
        label: `${l.code} - ${l.name}`,
        disabled: !l.isActive,
      })),
    [lines],
  );

  const handleOpenCreate = () => {
    form.resetFields();
    form.setFieldsValue({
      productionLineId: filterParams.productionLineId || (lines.find((l) => l.isActive)?.id ?? ''),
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

  const columns: ProColumns<IWorkCenter>[] = [
    {
      title: t('organization.workCenter.code', 'Mã Trạm máy'),
      dataIndex: 'code',
      key: 'code',
      width: 180,
      fieldProps: {
        placeholder: 'Ví dụ: WC-01...',
        allowClear: true,
      },
      render: (_, record) => (
        <Space size={6}>
          <ApartmentOutlined style={{ color: '#fa8c16' }} />
          <Text strong copyable>
            {record.code}
          </Text>
        </Space>
      ),
    },
    {
      title: t('organization.workCenter.name', 'Tên Trạm máy'),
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
      title: t('organization.workCenter.line', 'Thuộc Dây chuyền'),
      dataIndex: 'productionLineId',
      key: 'productionLineId',
      width: 260,
      valueType: 'select',
      fieldProps: {
        placeholder: 'Tất cả dây chuyền',
        options: lineOptions,
        allowClear: true,
        showSearch: true,
      },
      render: (_, record) => {
        const parentLine = lines.find((l) => l.id === record.productionLineId);
        return parentLine ? (
          <Tooltip title={`${parentLine.code} - ${parentLine.name}`}>
            <Space size={6} style={{ maxWidth: '100%', overflow: 'hidden' }}>
              <Tag color="purple" style={{ margin: 0, flexShrink: 0 }}>
                {parentLine.code}
              </Tag>
              <Text ellipsis style={{ maxWidth: 160 }}>
                {parentLine.name}
              </Text>
            </Space>
          </Tooltip>
        ) : (
          <Text type="secondary">-</Text>
        );
      },
    },
    {
      title: t('organization.workCenter.status', 'Trạng thái'),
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
            <ApartmentOutlined style={{ color: '#fa8c16' }} />
            <span>{t('organization.workCenter.title', 'Danh mục Trạm máy sản xuất (Work Center)')}</span>
            <Tag color="blue">
              {filteredWorkCenters.length === workCenters.length
                ? `${workCenters.length} ${t('common.records', 'mục')}`
                : `${filteredWorkCenters.length} / ${workCenters.length} ${t('common.records', 'mục')}`}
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
              {t('organization.workCenter.create', 'Thêm Trạm máy')}
            </Button>
          </Space>
        }
      >
        <BasicTable
          columns={columns}
          dataSource={filteredWorkCenters}
          loading={isLoading}
          rowKey="id"
          onSubmit={(params) => {
            setFilterParams({
              code: params.code,
              name: params.name,
              productionLineId: params.productionLineId,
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
        title={t('organization.workCenter.create', 'Thêm Trạm máy')}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="productionLineId"
            label={t('organization.workCenter.line', 'Thuộc Dây chuyền')}
            rules={[{ required: true, message: t('organization.validation.lineRequired', 'Vui lòng chọn dây chuyền!') }]}
          >
            <Select
              showSearch
              placeholder={t('organization.workCenter.line', 'Chọn dây chuyền')}
              options={lineOptions}
              filterOption={(input, option) =>
                String(option?.label ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())}
            />
          </Form.Item>

          <Form.Item
            name="code"
            label={t('organization.workCenter.code', 'Mã Trạm máy')}
            rules={[
              { required: true, message: t('organization.validation.codeRequired', 'Vui lòng nhập mã!') },
              {
                pattern: /^[A-Z0-9][\w-]*$/i,
                message: t('organization.validation.codePattern', 'Mã chỉ gồm chữ cái, số, gạch ngang'),
              },
            ]}
          >
            <Input
              placeholder={t('organization.workCenter.codePlaceholder', 'Ví dụ: WC-01')}
              maxLength={64}
            />
          </Form.Item>

          <Form.Item
            name="name"
            label={t('organization.workCenter.name', 'Tên Trạm máy')}
            rules={[{ required: true, message: t('organization.validation.nameRequired', 'Vui lòng nhập tên!') }]}
          >
            <Input
              placeholder={t('organization.workCenter.namePlaceholder', 'Ví dụ: Trạm Trộn Bột 01')}
              maxLength={255}
            />
          </Form.Item>

          <Form.Item
            name="isActive"
            label={t('organization.workCenter.status', 'Trạng thái')}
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

export default WorkCenterView;
