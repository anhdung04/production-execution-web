import {
  CheckCircleOutlined,
  CopyOutlined,
  FileDoneOutlined,
  FileTextOutlined,
  InfoCircleOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  StopOutlined,
} from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, DatePicker, Form, InputNumber, message, Modal, Popconfirm, Space, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { recipeApi } from '~/api/catalog';
import { ERecipeStatus } from '~/api/catalog/types';
import type { IRecipe } from '~/api/catalog/types';
import { BasicTable } from '~/components/basic-table';
import { RecipeDetailDrawer } from './components/recipe-detail-drawer';

const { Text } = Typography;

export const RecipesView = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [selectedRecipe, setSelectedRecipe] = useState<IRecipe | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cloneModalOpen, setCloneModalOpen] = useState(false);
  const [recipeToClone, setRecipeToClone] = useState<IRecipe | null>(null);
  const [cloneForm] = Form.useForm();

  const {
    data: recipes = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['catalog', 'recipes'],
    queryFn: () => recipeApi.findAll(),
  });

  const invalidateRecipes = () => {
    void queryClient.invalidateQueries({ queryKey: ['catalog', 'recipes'] });
  };

  const approveMutation = useMutation({
    mutationFn: (id: string) => recipeApi.approve(id),
    onSuccess: () => {
      message.success(t('catalog.recipes.message.approveSuccess', 'Phê duyệt Recipe thành công!'));
      invalidateRecipes();
    },
    onError: (err: Error) => message.error(err?.message || t('common.fail')),
  });

  const activateMutation = useMutation({
    mutationFn: (id: string) => recipeApi.activate(id),
    onSuccess: () => {
      message.success(t('catalog.recipes.message.activateSuccess', 'Kích hoạt Recipe thành công!'));
      invalidateRecipes();
    },
    onError: (err: Error) => message.error(err?.message || t('common.fail')),
  });

  const obsoleteMutation = useMutation({
    mutationFn: (id: string) => recipeApi.obsolete(id),
    onSuccess: () => {
      message.success(t('catalog.recipes.message.obsoleteSuccess', 'Chuyển Recipe sang Obsolete thành công!'));
      invalidateRecipes();
    },
    onError: (err: Error) => message.error(err?.message || t('common.fail')),
  });

  const cloneMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: any }) => recipeApi.clone(id, values),
    onSuccess: () => {
      message.success(t('catalog.recipes.message.cloneSuccess', 'Nhân bản phiên bản Recipe mới thành công!'));
      setCloneModalOpen(false);
      cloneForm.resetFields();
      invalidateRecipes();
    },
    onError: (err: Error) => message.error(err?.message || t('common.fail')),
  });

  const handleOpenDetail = (recipe: IRecipe) => {
    setSelectedRecipe(recipe);
    setDrawerOpen(true);
  };

  const handleOpenClone = (recipe: IRecipe) => {
    setRecipeToClone(recipe);
    cloneForm.resetFields();
    cloneForm.setFieldsValue({
      versionNo: recipe.versionNo + 1,
    });
    setCloneModalOpen(true);
  };

  const handleCloneSubmit = async () => {
    if (!recipeToClone) return;
    const values = await cloneForm.validateFields();
    cloneMutation.mutate({
      id: recipeToClone.id,
      values: {
        versionNo: values.versionNo,
        effectiveFrom: values.effectiveRange?.[0] ? values.effectiveRange[0].toISOString() : null,
        effectiveTo: values.effectiveRange?.[1] ? values.effectiveRange[1].toISOString() : null,
      },
    });
  };

  const getStatusTag = (status: ERecipeStatus) => {
    switch (status) {
      case ERecipeStatus.DRAFT:
        return <Tag color="default">{t('catalog.recipes.status.draft', 'Bản thảo (DRAFT)')}</Tag>;
      case ERecipeStatus.APPROVED:
        return <Tag color="processing">{t('catalog.recipes.status.approved', 'Đã duyệt (APPROVED)')}</Tag>;
      case ERecipeStatus.ACTIVE:
        return (
          <Tag color="success" icon={<CheckCircleOutlined />}>
            {t('catalog.recipes.status.active', 'Đang áp dụng (ACTIVE)')}
          </Tag>
        );
      case ERecipeStatus.OBSOLETE:
        return <Tag color="error">{t('catalog.recipes.status.obsolete', 'Hết hiệu lực (OBSOLETE)')}</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  const columns: ProColumns<IRecipe>[] = [
    {
      title: t('catalog.recipes.code', 'Mã Recipe'),
      dataIndex: 'code',
      key: 'code',
      width: 180,
      render: (_, record) => (
        <Space>
          <FileTextOutlined style={{ color: '#1677ff' }} />
          <Text strong copyable>
            {record.code}
          </Text>
        </Space>
      ),
    },
    {
      title: t('catalog.recipes.version', 'Version'),
      dataIndex: 'versionNo',
      key: 'versionNo',
      width: 100,
      render: v => <Tag color="geekblue">
v
{v}
                   </Tag>,
    },
    {
      title: t('catalog.recipes.name', 'Tên công thức / quy trình'),
      dataIndex: 'name',
      key: 'name',
      render: name => <Text strong>{name}</Text>,
    },
    {
      title: t('catalog.recipes.statusLabel', 'Trạng thái'),
      dataIndex: 'status',
      key: 'status',
      width: 170,
      render: (_, record) => getStatusTag(record.status),
    },
    {
      title: t('catalog.recipes.effectivePeriod', 'Thời gian hiệu lực'),
      key: 'effective',
      width: 220,
      render: (_, record) => {
        const from = record.effectiveFrom ? dayjs(record.effectiveFrom).format('DD/MM/YYYY') : '∞';
        const to = record.effectiveTo ? dayjs(record.effectiveTo).format('DD/MM/YYYY') : '∞';
        return (
          <Text type="secondary">
            {from}
{' '}
➔
{to}
          </Text>
        );
      },
    },
    {
      title: t('common.action', 'Thao tác'),
      key: 'action',
      width: 280,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<InfoCircleOutlined />} onClick={() => handleOpenDetail(record)}>
            {t('common.detail', 'Chi tiết')}
          </Button>

          {record.status === ERecipeStatus.DRAFT && (
            <Popconfirm
              title={t('catalog.recipes.confirmApprove', 'Phê duyệt phiên bản công thức này?')}
              onConfirm={() => approveMutation.mutate(record.id)}
            >
              <Button type="link" size="small" icon={<FileDoneOutlined />} style={{ color: '#1677ff' }}>
                {t('catalog.recipes.action.approve', 'Phê duyệt')}
              </Button>
            </Popconfirm>
          )}

          {record.status === ERecipeStatus.APPROVED && (
            <Popconfirm
              title={t('catalog.recipes.confirmActivate', 'Kích hoạt phiên bản này để đưa vào sản xuất?')}
              onConfirm={() => activateMutation.mutate(record.id)}
            >
              <Button type="link" size="small" icon={<PlayCircleOutlined />} style={{ color: '#52c41a' }}>
                {t('catalog.recipes.action.activate', 'Kích hoạt')}
              </Button>
            </Popconfirm>
          )}

          {record.status === ERecipeStatus.ACTIVE && (
            <Popconfirm
              title={t('catalog.recipes.confirmObsolete', 'Chuyển phiên bản này sang hết hiệu lực?')}
              onConfirm={() => obsoleteMutation.mutate(record.id)}
            >
              <Button type="link" size="small" danger icon={<StopOutlined />}>
                {t('catalog.recipes.action.obsolete', 'Ngừng áp dụng')}
              </Button>
            </Popconfirm>
          )}

          <Button type="link" size="small" icon={<CopyOutlined />} onClick={() => handleOpenClone(record)}>
            {t('catalog.recipes.action.clone', 'Nhân bản')}
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card
        title={
          <Space>
            <FileTextOutlined style={{ color: '#1677ff' }} />
            <span>{t('catalog.recipes.title', 'Danh mục Công thức & Định mức Quy trình (Recipes & Routings)')}</span>
            <Tag color="blue">
              {recipes.length}
{' '}
{t('common.records', 'mục')}
            </Tag>
          </Space>
        }
        extra={
          <Button icon={<ReloadOutlined />} onClick={() => refetch()} loading={isLoading}>
            {t('common.refresh', 'Làm mới')}
          </Button>
        }
      >
        <BasicTable<IRecipe>
          rowKey="id"
          columns={columns}
          dataSource={recipes}
          loading={isLoading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* Drawer Detail */}
      <RecipeDetailDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} recipe={selectedRecipe} />

      {/* Clone Recipe Modal */}
      <Modal
        title={
          <Space>
            <CopyOutlined />
            <span>{t('catalog.recipes.cloneTitle', 'Nhân bản phiên bản Recipe mới')}</span>
          </Space>
        }
        open={cloneModalOpen}
        onCancel={() => setCloneModalOpen(false)}
        onOk={handleCloneSubmit}
        confirmLoading={cloneMutation.isPending}
      >
        <Form form={cloneForm} layout="vertical">
          <Form.Item label={t('catalog.recipes.sourceCode', 'Recipe gốc')}>
            <Text strong>
              {recipeToClone?.code}
{' '}
(v
{recipeToClone?.versionNo}
)
            </Text>
          </Form.Item>
          <Form.Item
            name="versionNo"
            label={t('catalog.recipes.newVersionNo', 'Số phiên bản mới (versionNo)')}
            rules={[{ required: true }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="effectiveRange" label={t('catalog.recipes.effectivePeriod', 'Khoảng thời gian hiệu lực')}>
            <DatePicker.RangePicker showTime style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RecipesView;
