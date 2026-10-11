import {
  ApartmentOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeploymentUnitOutlined,
  InboxOutlined,
  InfoCircleOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { Badge, Button, Card, Descriptions, Drawer, Empty, Space, Table, Tag, Tooltip, Typography } from 'antd';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { itemApi } from '~/api/catalog';
import { EItemType } from '~/api/catalog/types';
import type { IItem } from '~/api/catalog/types';
import { BasicTable } from '~/components/basic-table';
import { usePreferences } from '~/hooks';

const { Text } = Typography;

export const ItemsView = () => {
  const { t } = useTranslation();
  const { isDark } = usePreferences();
  const [selectedItem, setSelectedItem] = useState<IItem | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [filterParams, setFilterParams] = useState<{
    code?: string;
    name?: string;
    type?: string;
  }>({});

  const {
    data: items = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['catalog', 'items'],
    queryFn: () => itemApi.findAll(),
  });

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      if (filterParams.code && !item.code.toLowerCase().includes(filterParams.code.trim().toLowerCase())) {
        return false;
      }
      if (filterParams.name && !item.name.toLowerCase().includes(filterParams.name.trim().toLowerCase())) {
        return false;
      }
      if (filterParams.type && item.type !== filterParams.type) {
        return false;
      }
      return true;
    });
  }, [items, filterParams]);

  const getItemTypeConfig = (type: EItemType) => {
    switch (type) {
      case EItemType.RAW:
        return {
          label: t('catalog.items.type.raw', 'Nguyên liệu thô (RAW)'),
          icon: <InboxOutlined />,
          color: isDark ? '#91caff' : '#0958d9',
          bg: isDark ? 'rgba(22, 119, 255, 0.2)' : '#e6f4ff',
          border: isDark ? 'rgba(22, 119, 255, 0.45)' : '#91caff',
        };
      case EItemType.SEMI:
        return {
          label: t('catalog.items.type.semi', 'Bán thành phẩm (SEMI)'),
          icon: <ApartmentOutlined />,
          color: isDark ? '#ffbb96' : '#d46b08',
          bg: isDark ? 'rgba(250, 140, 22, 0.2)' : '#fff7e6',
          border: isDark ? 'rgba(250, 140, 22, 0.45)' : '#ffd591',
        };
      case EItemType.FG:
        return {
          label: t('catalog.items.type.fg', 'Thành phẩm (FG)'),
          icon: <CheckCircleOutlined />,
          color: isDark ? '#95de64' : '#389e0d',
          bg: isDark ? 'rgba(82, 196, 26, 0.2)' : '#f6ffed',
          border: isDark ? 'rgba(82, 196, 26, 0.45)' : '#b7eb8f',
        };
      case EItemType.CONSUMABLE:
        return {
          label: t('catalog.items.type.consumable', 'Vật tư tiêu hao (CONSUMABLE)'),
          icon: <ToolOutlined />,
          color: isDark ? '#d3adf7' : '#722ed1',
          bg: isDark ? 'rgba(146, 84, 222, 0.22)' : '#f9f0ff',
          border: isDark ? 'rgba(146, 84, 222, 0.5)' : '#d3adf7',
        };
      default:
        return {
          label: String(type),
          icon: null,
          color: isDark ? '#d9d9d9' : '#595959',
          bg: isDark ? 'rgba(255, 255, 255, 0.08)' : '#f5f5f5',
          border: isDark ? 'rgba(255, 255, 255, 0.2)' : '#d9d9d9',
        };
    }
  };

  const getItemTypeTag = (type: EItemType) => {
    const cfg = getItemTypeConfig(type);
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '3px 10px',
          borderRadius: 6,
          fontSize: 12,
          fontWeight: 500,
          background: cfg.bg,
          border: `1px solid ${cfg.border}`,
          color: cfg.color,
          whiteSpace: 'nowrap',
          lineHeight: '18px',
        }}
      >
        {cfg.icon}
        <span>{cfg.label}</span>
      </span>
    );
  };

  const handleOpenDetail = async (item: IItem) => {
    setSelectedItem(item);
    setDrawerOpen(true);
    setDetailLoading(true);
    try {
      const detail = await itemApi.findById(item.id);
      if (detail) {
        setSelectedItem(detail);
      }
    } catch (err) {
      console.error('Failed to fetch item detail:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const columns: ProColumns<IItem>[] = [
    {
      title: t('catalog.items.code', 'Mã vật tư / SP'),
      dataIndex: 'code',
      key: 'code',
      width: 160,
      fieldProps: {
        placeholder: 'Ví dụ: RM-FLOUR...',
        allowClear: true,
      },
      render: (_, record) => (
        <Space>
          <DeploymentUnitOutlined style={{ color: '#1677ff' }} />
          <Text strong copyable>
            {record.code}
          </Text>
        </Space>
      ),
    },
    {
      title: t('catalog.items.name', 'Tên vật tư / sản phẩm'),
      dataIndex: 'name',
      key: 'name',
      width: 250,
      ellipsis: true,
      fieldProps: {
        placeholder: 'Tìm theo tên vật tư...',
        allowClear: true,
      },
      render: text => <Text>{text}</Text>,
    },
    {
      title: t('catalog.items.typeLabel', 'Phân loại'),
      dataIndex: 'type',
      key: 'type',
      width: 230,
      valueType: 'select',
      valueEnum: {
        [EItemType.RAW]: { text: t('catalog.items.type.raw', 'Nguyên liệu thô (RAW)') },
        [EItemType.SEMI]: { text: t('catalog.items.type.semi', 'Bán thành phẩm (SEMI)') },
        [EItemType.FG]: { text: t('catalog.items.type.fg', 'Thành phẩm (FG)') },
        [EItemType.CONSUMABLE]: { text: t('catalog.items.type.consumable', 'Vật tư tiêu hao (CONSUMABLE)') },
      },
      fieldProps: {
        placeholder: 'Tất cả phân loại',
        allowClear: true,
      },
      render: (_, record) => getItemTypeTag(record.type),
    },
    {
      title: t('catalog.items.baseUom', 'Đơn vị chuẩn'),
      dataIndex: 'baseUom',
      key: 'baseUom',
      width: 110,
      search: false,
      render: uom => <Tag color="geekblue">{uom}</Tag>,
    },
    {
      title: t('catalog.items.conversions', 'Đơn vị quy đổi'),
      key: 'uomConversions',
      width: 200,
      search: false,
      render: (_, record) => {
        const convs = record.uomConversions || [];
        if (convs.length === 0) {
          return <Text type="secondary">-</Text>;
        }
        return (
          <Space wrap size={[0, 4]}>
            {convs.map(c => (
              <Tag key={c.id || `${c.fromUom}-${c.toUom}`} color="cyan">
                {`1 ${c.fromUom} = ${Number(c.factor)} ${c.toUom}`}
              </Tag>
            ))}
          </Space>
        );
      },
    },
    {
      title: t('catalog.items.lotControlled', 'Quản lý theo Lô'),
      dataIndex: 'lotControlled',
      key: 'lotControlled',
      width: 150,
      search: false,
      render: lotControlled =>
        lotControlled ? (
          <Badge
            status="processing"
            text={
              <Text type="success">
                <SafetyCertificateOutlined />
                {' '}
                {t('common.yes', 'Có kiểm soát')}
              </Text>
            }
          />
        ) : (
          <Badge status="default" text={<Text type="secondary">{t('common.no', 'Không')}</Text>} />
        ),
    },
    {
      title: t('catalog.items.status', 'Trạng thái'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 110,
      search: false,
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
    {
      title: t('common.action', 'Thao tác'),
      key: 'action',
      width: 80,
      fixed: 'right',
      search: false,
      render: (_, record) => (
        <Tooltip title={t('common.detail', 'Chi tiết')}>
          <Button
            type="text"
            size="small"
            icon={<InfoCircleOutlined style={{ color: '#1677ff' }} />}
            onClick={() => handleOpenDetail(record)}
          />
        </Tooltip>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card
        title={
          <Space>
            <DeploymentUnitOutlined style={{ color: '#1677ff' }} />
            <span>{t('catalog.items.title', 'Danh mục Vật tư & Thành phẩm')}</span>
            <Tag color="blue">
              {filteredItems.length === items.length
                ? `${items.length} ${t('common.records', 'mục')}`
                : `${filteredItems.length} / ${items.length} ${t('common.records', 'mục')}`}
            </Tag>
          </Space>
        }
        extra={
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
        }
      >
        <BasicTable<IItem>
          rowKey="id"
          columns={columns}
          dataSource={filteredItems}
          loading={isLoading}
          onSubmit={params => {
            setFilterParams({
              code: params.code,
              name: params.name,
              type: params.type,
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
          scroll={{ x: 1300 }}
        />
      </Card>

      {/* Drawer Item Detail & UOM Conversions */}
      <Drawer
        title={
          <Space>
            <DeploymentUnitOutlined />
            <span>
              {t('catalog.items.detailTitle', 'Chi tiết Vật tư')}
:
{selectedItem?.code}
            </span>
          </Space>
        }
        width={600}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        {selectedItem && (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label={t('catalog.items.code', 'Mã')}>
                <Text copyable strong>
                  {selectedItem.code}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label={t('catalog.items.name', 'Tên')}>{selectedItem.name}</Descriptions.Item>
              <Descriptions.Item label={t('catalog.items.typeLabel', 'Loại')}>
                {getItemTypeTag(selectedItem.type)}
              </Descriptions.Item>
              <Descriptions.Item label={t('catalog.items.baseUom', 'Đơn vị cơ sở')}>
                <Tag color="geekblue">{selectedItem.baseUom}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('catalog.items.lotControlled', 'Quản lý theo Lô')}>
                {selectedItem.lotControlled ? t('common.yes', 'Có') : t('common.no', 'Không')}
              </Descriptions.Item>
              <Descriptions.Item label={t('catalog.items.status', 'Trạng thái')}>
                {selectedItem.isActive ? t('common.active', 'Hoạt động') : t('common.inactive', 'Ngừng')}
              </Descriptions.Item>
            </Descriptions>

            <Card
              size="small"
              title={t('catalog.items.uomConversions', 'Bảng quy đổi đơn vị (UOM Conversions)')}
              loading={detailLoading}
            >
              {selectedItem.uomConversions && selectedItem.uomConversions.length > 0 ? (
                <Table
                  size="small"
                  rowKey="id"
                  pagination={false}
                  dataSource={selectedItem.uomConversions}
                  columns={[
                    {
                      title: t('catalog.items.fromUom', 'Từ ĐVT'),
                      dataIndex: 'fromUom',
                      key: 'fromUom',
                    },
                    {
                      title: t('catalog.items.toUom', 'Sang ĐVT'),
                      dataIndex: 'toUom',
                      key: 'toUom',
                    },
                    {
                      title: t('catalog.items.factor', 'Tỷ lệ quy đổi'),
                      dataIndex: 'factor',
                      key: 'factor',
                      render: (factor, record) => (
                        <Text strong>
                          1
{' '}
{record.fromUom}
{' '}
=
{' '}
{Number(factor)}
{' '}
{record.toUom}
                        </Text>
                      ),
                    },
                  ]}
                />
              ) : (
                <Empty description={t('catalog.items.noConversions', 'Chưa có bảng quy đổi đơn vị')} />
              )}
            </Card>
          </Space>
        )}
      </Drawer>
    </div>
  );
};

export default ItemsView;
