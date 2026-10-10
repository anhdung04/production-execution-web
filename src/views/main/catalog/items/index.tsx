import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeploymentUnitOutlined,
  InfoCircleOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { Badge, Button, Card, Descriptions, Drawer, Empty, Space, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { itemApi } from '~/api/catalog';
import { EItemType } from '~/api/catalog/types';
import type { IItem } from '~/api/catalog/types';
import { BasicTable } from '~/components/basic-table';

const { Text } = Typography;

export const ItemsView = () => {
  const { t } = useTranslation();
  const [selectedItem, setSelectedItem] = useState<IItem | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const {
    data: items = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['catalog', 'items'],
    queryFn: () => itemApi.findAll(),
  });

  const getItemTypeTag = (type: EItemType) => {
    switch (type) {
      case EItemType.RAW:
        return <Tag color="blue">{t('catalog.items.type.raw', 'Nguyên liệu thô (RAW)')}</Tag>;
      case EItemType.SEMI:
        return <Tag color="orange">{t('catalog.items.type.semi', 'Bán thành phẩm (SEMI)')}</Tag>;
      case EItemType.FG:
        return <Tag color="green">{t('catalog.items.type.fg', 'Thành phẩm (FG)')}</Tag>;
      case EItemType.CONSUMABLE:
        return <Tag color="purple">{t('catalog.items.type.consumable', 'Vật tư tiêu hao (CONSUMABLE)')}</Tag>;
      default:
        return <Tag>{type}</Tag>;
    }
  };

  const handleOpenDetail = (item: IItem) => {
    setSelectedItem(item);
    setDrawerOpen(true);
  };

  const columns: ProColumns<IItem>[] = [
    {
      title: t('catalog.items.code', 'Mã vật tư/SP'),
      dataIndex: 'code',
      key: 'code',
      width: 180,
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
      title: t('catalog.items.name', 'Tên vật tư/sản phẩm'),
      dataIndex: 'name',
      key: 'name',
      render: text => <Text>{text}</Text>,
    },
    {
      title: t('catalog.items.typeLabel', 'Phân loại'),
      dataIndex: 'type',
      key: 'type',
      width: 220,
      render: (_, record) => getItemTypeTag(record.type),
    },
    {
      title: t('catalog.items.baseUom', 'Đơn vị chuẩn'),
      dataIndex: 'baseUom',
      key: 'baseUom',
      width: 120,
      render: uom => <Tag color="geekblue">{uom}</Tag>,
    },
    {
      title: t('catalog.items.lotControlled', 'Quản lý theo Lô'),
      dataIndex: 'lotControlled',
      key: 'lotControlled',
      width: 160,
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
      width: 130,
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
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Button type="link" icon={<InfoCircleOutlined />} onClick={() => handleOpenDetail(record)}>
          {t('common.detail', 'Chi tiết')}
        </Button>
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
              {items.length}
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
        <BasicTable<IItem>
          rowKey="id"
          columns={columns}
          dataSource={items}
          loading={isLoading}
          pagination={{ pageSize: 10 }}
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

            <Card size="small" title={t('catalog.items.uomConversions', 'Bảng quy đổi đơn vị (UOM Conversions)')}>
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
{factor}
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
