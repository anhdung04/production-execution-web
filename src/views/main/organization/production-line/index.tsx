import { NodeIndexOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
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
import {
  factoryApi,
  productionLineApi

} from '~/api/organization';
import type { CreateProductionLineDto, IProductionLine } from '~/api/organization';
import { BasicTable } from '~/components/basic-table';

const { Text } = Typography;

export const ProductionLineView = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [selectedFactoryId, setSelectedFactoryId] = useState<string | undefined>(undefined);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm<CreateProductionLineDto>();

  const { data: factories = [] } = useQuery({
    queryKey: ['organization', 'factories'],
    queryFn: () => factoryApi.list(),
  });

  const {
    data: lines = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['organization', 'production-lines', selectedFactoryId],
    queryFn: () =>
      productionLineApi.list(
        selectedFactoryId ? { factoryId: selectedFactoryId } : undefined,
      ),
  });

  const createMutation = useMutation({
    mutationFn: (dto: CreateProductionLineDto) => productionLineApi.create(dto),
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

  const factoryOptions = useMemo(
    () =>
      factories.map((f) => ({
        value: f.id,
        label: `${f.code} - ${f.name} (${f.site?.code || 'Site'})`,
        disabled: !f.isActive,
      })),
    [factories],
  );

  const handleOpenCreate = () => {
    form.resetFields();
    form.setFieldsValue({
      factoryId:
        selectedFactoryId || (factories.find((f) => f.isActive)?.id ?? ''),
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

  const columns: ProColumns<IProductionLine>[] = [
    {
      title: t('organization.line.code'),
      dataIndex: 'code',
      key: 'code',
      width: 180,
      render: (_, record) => (
        <Space>
          <NodeIndexOutlined style={{ color: '#722ed1' }} />
          <Text strong copyable>{record.code}</Text>
        </Space>
      ),
    },
    {
      title: t('organization.line.name'),
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: t('organization.line.factory'),
      key: 'factory',
      width: 260,
      render: (_, record) => {
        const parentFactory = factories.find((f) => f.id === record.factoryId);
        return parentFactory ? (
          <Space>
            <Tag color="green">{parentFactory.code}</Tag>
            <span>{parentFactory.name}</span>
          </Space>
        ) : (
          <Text type="secondary">-</Text>
        );
      },
    },
    {
      title: t('organization.line.status'),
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
            <NodeIndexOutlined style={{ color: '#722ed1' }} />
            <span>{t('organization.line.title')}</span>
          </Space>
        }
        extra={
          <Space wrap>
            <Select
              allowClear
              placeholder={t('organization.line.factory')}
              style={{ width: 300 }}
              value={selectedFactoryId}
              onChange={setSelectedFactoryId}
              options={factoryOptions}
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
              {t('organization.line.create')}
            </Button>
          </Space>
        }
      >
        <BasicTable
          columns={columns}
          dataSource={lines}
          loading={isLoading}
          rowKey="id"
          search={false}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={t('organization.line.create')}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="factoryId"
            label={t('organization.line.factory')}
            rules={[{ required: true, message: t('organization.validation.factoryRequired') }]}
          >
            <Select
              showSearch
              placeholder={t('organization.line.factory')}
              options={factoryOptions}
              filterOption={(input, option) =>
                String(option?.label ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item
            name="code"
            label={t('organization.line.code')}
            rules={[
              { required: true, message: t('organization.validation.codeRequired') },
              {
                pattern: /^[A-Z0-9][\w-]*$/i,
                message: t('organization.validation.codePattern'),
              },
            ]}
          >
            <Input
              placeholder={t('organization.line.codePlaceholder')}
              maxLength={64}
            />
          </Form.Item>

          <Form.Item
            name="name"
            label={t('organization.line.name')}
            rules={[{ required: true, message: t('organization.validation.nameRequired') }]}
          >
            <Input
              placeholder={t('organization.line.namePlaceholder')}
              maxLength={255}
            />
          </Form.Item>

          <Form.Item
            name="isActive"
            label={t('organization.line.status')}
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

export default ProductionLineView;
