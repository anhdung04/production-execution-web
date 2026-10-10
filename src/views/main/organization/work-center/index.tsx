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
  Typography,
} from 'antd';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  productionLineApi,
  workCenterApi

} from '~/api/organization';
import type { CreateWorkCenterDto, IWorkCenter } from '~/api/organization';
import { BasicTable } from '~/components/basic-table';

const { Text } = Typography;

export const WorkCenterView = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [selectedLineId, setSelectedLineId] = useState<string | undefined>(undefined);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm<CreateWorkCenterDto>();

  const { data: lines = [] } = useQuery({
    queryKey: ['organization', 'production-lines'],
    queryFn: () => productionLineApi.list(),
  });

  const {
    data: workCenters = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['organization', 'work-centers', selectedLineId],
    queryFn: () =>
      workCenterApi.list(
        selectedLineId ? { productionLineId: selectedLineId } : undefined,
      ),
  });

  const createMutation = useMutation({
    mutationFn: (dto: CreateWorkCenterDto) => workCenterApi.create(dto),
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
      productionLineId:
        selectedLineId || (lines.find((l) => l.isActive)?.id ?? ''),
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
      title: t('organization.workCenter.code'),
      dataIndex: 'code',
      key: 'code',
      width: 180,
      render: (_, record) => (
        <Space>
          <ApartmentOutlined style={{ color: '#fa8c16' }} />
          <Text strong copyable>{record.code}</Text>
        </Space>
      ),
    },
    {
      title: t('organization.workCenter.name'),
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: t('organization.workCenter.line'),
      key: 'line',
      width: 260,
      render: (_, record) => {
        const parentLine = lines.find((l) => l.id === record.productionLineId);
        return parentLine ? (
          <Space>
            <Tag color="purple">{parentLine.code}</Tag>
            <span>{parentLine.name}</span>
          </Space>
        ) : (
          <Text type="secondary">-</Text>
        );
      },
    },
    {
      title: t('organization.workCenter.status'),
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
            <ApartmentOutlined style={{ color: '#fa8c16' }} />
            <span>{t('organization.workCenter.title')}</span>
          </Space>
        }
        extra={
          <Space wrap>
            <Select
              allowClear
              placeholder={t('organization.workCenter.line')}
              style={{ width: 300 }}
              value={selectedLineId}
              onChange={setSelectedLineId}
              options={lineOptions}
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
              {t('organization.workCenter.create')}
            </Button>
          </Space>
        }
      >
        <BasicTable
          columns={columns}
          dataSource={workCenters}
          loading={isLoading}
          rowKey="id"
          search={false}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={t('organization.workCenter.create')}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="productionLineId"
            label={t('organization.workCenter.line')}
            rules={[{ required: true, message: t('organization.validation.lineRequired') }]}
          >
            <Select
              showSearch
              placeholder={t('organization.workCenter.line')}
              options={lineOptions}
              filterOption={(input, option) =>
                String(option?.label ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item
            name="code"
            label={t('organization.workCenter.code')}
            rules={[
              { required: true, message: t('organization.validation.codeRequired') },
              {
                pattern: /^[A-Z0-9][\w-]*$/i,
                message: t('organization.validation.codePattern'),
              },
            ]}
          >
            <Input
              placeholder={t('organization.workCenter.codePlaceholder')}
              maxLength={64}
            />
          </Form.Item>

          <Form.Item
            name="name"
            label={t('organization.workCenter.name')}
            rules={[{ required: true, message: t('organization.validation.nameRequired') }]}
          >
            <Input
              placeholder={t('organization.workCenter.namePlaceholder')}
              maxLength={255}
            />
          </Form.Item>

          <Form.Item
            name="isActive"
            label={t('organization.workCenter.status')}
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

export default WorkCenterView;
