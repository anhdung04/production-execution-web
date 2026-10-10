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
  Typography,
} from 'antd';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  factoryApi,
  siteApi

} from '~/api/organization';
import type { CreateFactoryDto, IFactory } from '~/api/organization';
import { BasicTable } from '~/components/basic-table';

const { Text } = Typography;

export const FactoryView = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [selectedSiteId, setSelectedSiteId] = useState<string | undefined>(undefined);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm<CreateFactoryDto>();

  const { data: sites = [] } = useQuery({
    queryKey: ['organization', 'sites'],
    queryFn: () => siteApi.list(),
  });

  const {
    data: factories = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['organization', 'factories', selectedSiteId],
    queryFn: () =>
      factoryApi.list(
        selectedSiteId ? { siteId: selectedSiteId } : undefined,
      ),
  });

  const createMutation = useMutation({
    mutationFn: (dto: CreateFactoryDto) => factoryApi.create(dto),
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
      siteId: selectedSiteId || (sites.find((s) => s.isActive)?.id ?? ''),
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
      title: t('organization.factory.code'),
      dataIndex: 'code',
      key: 'code',
      width: 180,
      render: (_, record) => (
        <Space>
          <BuildOutlined style={{ color: '#52c41a' }} />
          <Text strong copyable>{record.code}</Text>
        </Space>
      ),
    },
    {
      title: t('organization.factory.name'),
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: t('organization.factory.site'),
      key: 'site',
      width: 220,
      render: (_, record) => {
        const parentSite = sites.find((s) => s.id === record.siteId);
        return parentSite ? (
          <Tag color="blue">
{parentSite.code}
{' '}
-
{' '}
{parentSite.name}
          </Tag>
        ) : (
          <Text type="secondary">-</Text>
        );
      },
    },
    {
      title: t('organization.factory.status'),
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
            <BuildOutlined style={{ color: '#52c41a' }} />
            <span>{t('organization.factory.title')}</span>
          </Space>
        }
        extra={
          <Space wrap>
            <Select
              allowClear
              placeholder={t('organization.factory.site')}
              style={{ width: 260 }}
              value={selectedSiteId}
              onChange={setSelectedSiteId}
              options={siteOptions}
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
              {t('organization.factory.create')}
            </Button>
          </Space>
        }
      >
        <BasicTable
          columns={columns}
          dataSource={factories}
          loading={isLoading}
          rowKey="id"
          search={false}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={t('organization.factory.create')}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="siteId"
            label={t('organization.factory.site')}
            rules={[{ required: true, message: t('organization.validation.siteRequired') }]}
          >
            <Select
              showSearch
              placeholder={t('organization.factory.site')}
              options={siteOptions}
              filterOption={(input, option) =>
                String(option?.label ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item
            name="code"
            label={t('organization.factory.code')}
            rules={[
              { required: true, message: t('organization.validation.codeRequired') },
              {
                pattern: /^[A-Z0-9][\w-]*$/i,
                message: t('organization.validation.codePattern'),
              },
            ]}
          >
            <Input
              placeholder={t('organization.factory.codePlaceholder')}
              maxLength={64}
            />
          </Form.Item>

          <Form.Item
            name="name"
            label={t('organization.factory.name')}
            rules={[{ required: true, message: t('organization.validation.nameRequired') }]}
          >
            <Input
              placeholder={t('organization.factory.namePlaceholder')}
              maxLength={255}
            />
          </Form.Item>

          <Form.Item
            name="isActive"
            label={t('organization.factory.status')}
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

export default FactoryView;
