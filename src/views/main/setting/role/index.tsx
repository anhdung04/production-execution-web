import React, { useEffect, useState, useMemo } from 'react';
import {
  Card,
  Row,
  Col,
  Table,
  Tag,
  Button,
  Input,
  Select,
  Typography,
  Space,
  Badge,
  Tooltip,
  Modal,
  Alert,
  Progress,
  Form,
  Checkbox,
  Popconfirm,
  Tabs,
  Divider,
  theme,
  message,
} from 'antd';
import {
  SafetyCertificateOutlined,
  CrownOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  KeyOutlined,
  ReloadOutlined,
  SearchOutlined,
  ApartmentOutlined,
  PlayCircleOutlined,
  InboxOutlined,
  ExperimentOutlined,
  CalendarOutlined,
  BranchesOutlined,
  FileDoneOutlined,
  HistoryOutlined,
  SyncOutlined,
  DesktopOutlined,
  CopyOutlined,
  SwapOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckSquareOutlined,
  BorderOutlined,
  LockOutlined,
  UserSwitchOutlined,
} from '@ant-design/icons';
import { useAccess, usePreferences } from '~/hooks';
import {
  roleApi,
  IRoleDefinition,
  IRoleMatrixResponse,
  IScopeDefinition,
  ICreateRolePayload,
  IUpdateRolePayload,
} from '~/api/role';
import {
  MesRole,
  ROLE_METADATA,
  DOMAIN_METADATA,
} from '~/common/enums/role.enum';

const { Title, Text, Paragraph } = Typography;

const COLOR_OPTIONS = [
  { label: 'Xanh Dương (Blue)', value: 'blue', color: '#1677ff' },
  { label: 'Xanh Lá Cây (Green)', value: 'green', color: '#52c41a' },
  { label: 'Tím Quản Trị (Purple)', value: 'purple', color: '#722ed1' },
  { label: 'Đỏ Cảnh Báo (Red)', value: 'red', color: '#ff4d4f' },
  { label: 'Cam Năng Động (Orange)', value: 'orange', color: '#fa8c16' },
  { label: 'Xanh Lục Bảo (Cyan)', value: 'cyan', color: '#13c2c2' },
  { label: 'Vàng Kim (Gold)', value: 'gold', color: '#faad14' },
  { label: 'Hồng Sen (Magenta)', value: 'magenta', color: '#eb2f96' },
];

export default function RoleManagementView() {
  const { token: antdToken } = theme.useToken();
  const { isDark } = usePreferences();

  const {
    user,
    token,
    activeRole,
    scopes: activeScopes,
    switchRole,
    isLoading: isAccountLoading,
    initAuth,
  } = useAccess();

  const [matrixData, setMatrixData] = useState<IRoleMatrixResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('roles');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [selectedAction, setSelectedAction] = useState<string>('all');

  // Token Inspector Modal
  const [isTokenModalVisible, setIsTokenModalVisible] = useState<boolean>(false);
  const [switchingRole, setSwitchingRole] = useState<string | null>(null);

  // Form Drawer / Modal State
  const [isRoleModalVisible, setIsRoleModalVisible] = useState<boolean>(false);
  const [editingRole, setEditingRole] = useState<IRoleDefinition | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await roleApi.getMatrix();
      setMatrixData(data);
    } catch (error) {
      console.error('Failed to load role matrix:', error);
      message.error('Không thể tải ma trận phân quyền từ máy chủ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initAuth();
    fetchData();
  }, []);

  const handleSwitchRole = async (targetRole: string) => {
    if (targetRole === activeRole) return;
    setSwitchingRole(targetRole);
    try {
      await switchRole(targetRole as MesRole);
      const roleName =
        matrixData?.roles.find((r) => r.code === targetRole)?.name ||
        ROLE_METADATA[targetRole as MesRole]?.label ||
        targetRole;
      message.success(`Đã chuyển sang vai trò: ${roleName}`);
    } catch (error) {
      message.error('Không thể chuyển đổi vai trò');
    } finally {
      setSwitchingRole(null);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingRole(null);
    setSelectedScopes([]);
    form.resetFields();
    form.setFieldsValue({
      color: 'blue',
      scopes: [],
    });
    setIsRoleModalVisible(true);
  };

  const handleOpenEditModal = (role: IRoleDefinition) => {
    setEditingRole(role);
    setSelectedScopes(role.scopes || []);
    form.resetFields();
    form.setFieldsValue({
      code: role.code,
      name: role.name,
      description: role.description,
      color: role.color || 'blue',
      scopes: role.scopes || [],
    });
    setIsRoleModalVisible(true);
  };

  const handleDeleteRole = async (role: IRoleDefinition) => {
    if (role.isSystem || !role.id) {
      message.warning('Không thể xóa vai trò mặc định của hệ thống');
      return;
    }

    try {
      await roleApi.delete(role.id);
      message.success(`Đã xóa thành công vai trò: ${role.name}`);
      fetchData();
    } catch (error: any) {
      message.error(error?.response?.data?.message || 'Không thể xóa vai trò');
    }
  };

  const handleScopeToggle = (scopeCode: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scopeCode)
        ? prev.filter((s) => s !== scopeCode)
        : [...prev, scopeCode],
    );
  };

  const handleSelectAllInDomain = (domainScopes: IScopeDefinition[]) => {
    const domainScopeCodes = domainScopes.map((s) => s.scope);
    const allSelected = domainScopeCodes.every((s) => selectedScopes.includes(s));

    if (allSelected) {
      setSelectedScopes((prev) =>
        prev.filter((s) => !domainScopeCodes.includes(s)),
      );
    } else {
      setSelectedScopes((prev) =>
        Array.from(new Set([...prev, ...domainScopeCodes])),
      );
    }
  };

  const handleSelectAllScopes = () => {
    if (!matrixData?.domains) return;
    const allCodes = matrixData.domains.flatMap((d) => d.scopes.map((s) => s.scope));
    setSelectedScopes(allCodes);
  };

  const handleClearAllScopes = () => {
    setSelectedScopes([]);
  };

  const handleSaveRole = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      if (editingRole && editingRole.id) {
        const payload: IUpdateRolePayload = {
          name: values.name,
          description: values.description,
          color: values.color,
          scopes: selectedScopes,
        };
        await roleApi.update(editingRole.id, payload);
        message.success(`Đã cập nhật vai trò "${values.name}"`);
      } else {
        const payload: ICreateRolePayload = {
          code: values.code.trim().toUpperCase(),
          name: values.name.trim(),
          description: values.description?.trim(),
          color: values.color || 'blue',
          scopes: selectedScopes,
        };
        await roleApi.create(payload);
        message.success(`Đã tạo thành công vai trò "${values.name}"`);
      }

      setIsRoleModalVisible(false);
      fetchData();
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error(error?.response?.data?.message || 'Có lỗi xảy ra khi lưu vai trò');
    } finally {
      setSubmitting(false);
    }
  };

  // Flatten and filter all scopes for matrix table
  const filteredScopes = useMemo(() => {
    if (!matrixData?.domains) return [];

    const all: IScopeDefinition[] = [];
    for (const group of matrixData.domains) {
      for (const scope of group.scopes) {
        all.push(scope);
      }
    }

    return all.filter((item) => {
      const matchesDomain =
        selectedDomain === 'all' || item.domain === selectedDomain;
      const matchesAction =
        selectedAction === 'all' || item.action === selectedAction;
      const matchesKeyword =
        !searchKeyword ||
        item.scope.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        item.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        item.description.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        item.domainLabel.toLowerCase().includes(searchKeyword.toLowerCase());

      return matchesDomain && matchesAction && matchesKeyword;
    });
  }, [matrixData, selectedDomain, selectedAction, searchKeyword]);

  const getDomainIcon = (domain: string) => {
    switch (domain) {
      case 'production':
        return <PlayCircleOutlined />;
      case 'material':
        return <InboxOutlined />;
      case 'recipe':
        return <ExperimentOutlined />;
      case 'quality':
        return <CheckCircleOutlined />;
      case 'organization':
        return <ApartmentOutlined />;
      case 'schedule':
        return <CalendarOutlined />;
      case 'traceability':
        return <BranchesOutlined />;
      case 'approval':
        return <FileDoneOutlined />;
      case 'audit':
        return <HistoryOutlined />;
      case 'outbox':
        return <SyncOutlined />;
      case 'mock-scada':
        return <DesktopOutlined />;
      default:
        return <SafetyCertificateOutlined />;
    }
  };

  const getActionTag = (action: string) => {
    switch (action) {
      case 'read':
        return <Tag color="blue">READ (Đọc/Xem)</Tag>;
      case 'manage':
        return <Tag color="orange">MANAGE (Tác Vụ)</Tag>;
      case 'approve':
        return <Tag color="green">APPROVE (Duyệt)</Tag>;
      case 'decide':
        return <Tag color="purple">DECIDE (Quyết Định)</Tag>;
      default:
        return <Tag>{action}</Tag>;
    }
  };

  const roleColumns = useMemo(() => {
    if (!matrixData?.roles) return [];

    return matrixData.roles.map((role) => ({
      title: (
        <div style={{ textAlign: 'center' }}>
          <Space direction="vertical" size={2}>
            <Tag color={role.color} style={{ margin: 0, fontWeight: 'bold' }}>
              {role.name.split(' (')[0]}
            </Tag>
            <Text type="secondary" style={{ fontSize: 11 }}>
              {role.scopes.length}
{' '}
Scopes
            </Text>
          </Space>
        </div>
      ),
      key: role.code,
      align: 'center' as const,
      width: 140,
      render: (_: any, record: IScopeDefinition) => {
        const has = role.scopes.includes(record.scope);
        const isCurrentRolePossessing =
          activeRole === role.code && activeScopes.includes(record.scope);

        return has ? (
          <Tooltip title={`${role.name} có quyền này`}>
            <Tag
              color={isCurrentRolePossessing ? 'success' : 'processing'}
              style={{
                borderRadius: 12,
                padding: '2px 10px',
                fontWeight: 600,
                border: isCurrentRolePossessing
                  ? '1px solid #52c41a'
                  : undefined,
              }}
            >
              <CheckCircleOutlined style={{ marginRight: 4 }} />
              Bật
            </Tag>
          </Tooltip>
        ) : (
          <Text type="secondary" style={{ opacity: 0.35 }}>
            <CloseCircleOutlined style={{ fontSize: 13 }} />
          </Text>
        );
      },
    }));
  }, [matrixData, activeRole, activeScopes]);

  const matrixColumns = [
    {
      title: 'Phân Hệ Nghiệp Vụ & Quyền Hạn',
      key: 'scope_info',
      width: 380,
      render: (_: any, record: IScopeDefinition) => {
        const domainInfo = DOMAIN_METADATA[record.domain] || {
          color: 'default',
          label: record.domainLabel,
        };
        const isGrantedToCurrentUser = activeScopes.includes(record.scope);

        return (
          <Space direction="vertical" size={2} style={{ width: '100%' }}>
            <Space size={6} wrap>
              <Tag
                color={domainInfo.color}
                icon={getDomainIcon(record.domain)}
                style={{ fontWeight: 500 }}
              >
                {domainInfo.label}
              </Tag>
              {getActionTag(record.action)}
              {isGrantedToCurrentUser && (
                <Tag color="cyan" style={{ fontSize: 11 }}>
                  Đang Kích Hoạt
                </Tag>
              )}
            </Space>
            <Text strong style={{ fontSize: 14, marginTop: 2 }}>
              {record.name}
            </Text>
            <Paragraph
              type="secondary"
              ellipsis={{ rows: 2 }}
              style={{ margin: 0, fontSize: 12 }}
            >
              {record.description}
            </Paragraph>
            <Text code style={{ fontSize: 11 }}>
              {record.scope}
            </Text>
          </Space>
        );
      },
    },
    ...roleColumns,
  ];

  return (
    <div
      style={{
        padding: '20px 24px',
        minHeight: '100%',
        background: 'transparent',
      }}
    >
      {/* Top Banner & Header */}
      <Card
        style={{
          borderRadius: 12,
          marginBottom: 20,
          border: `1px solid ${antdToken.colorBorderSecondary}`,
          background: antdToken.colorBgContainer,
        }}
        bodyStyle={{ padding: '20px 24px' }}
      >
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col xs={24} lg={14}>
            <Space direction="vertical" size={4}>
              <Space align="center" wrap>
                <CrownOutlined style={{ fontSize: 24, color: antdToken.colorPrimary }} />
                <Title level={4} style={{ margin: 0, color: antdToken.colorText }}>
                  Quản Lý Vai Trò & Phân Quyền Hệ Thống
                </Title>
                <Tag color="blue" style={{ borderRadius: 10 }}>
                  Database-Driven 100%
                </Tag>
              </Space>
              <Text type="secondary">
                Hệ thống phân quyền hạt nhân động theo chuẩn
{' '}
                <b>OAuth 2.0 / OpenID Connect & ISA-95</b>
. Quản lý linh hoạt
                vai trò và gán quyền chi tiết theo từng phân hệ.
              </Text>
            </Space>
          </Col>

          <Col xs={24} lg={10} style={{ textAlign: 'right' }}>
            <Space wrap>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleOpenCreateModal}
              >
                Thêm Vai Trò Mới
              </Button>
              <Button
                icon={<KeyOutlined />}
                onClick={() => setIsTokenModalVisible(true)}
              >
                Xem Bearer Token
              </Button>
              <Button
                icon={<ReloadOutlined />}
                loading={loading}
                onClick={() => {
                  fetchData();
                  initAuth();
                }}
              >
                Làm Mới
              </Button>
            </Space>
          </Col>
        </Row>

        {/* Current Active Account Bar */}
        <Alert
          style={{
            marginTop: 16,
            borderRadius: 8,
            border: `1px solid ${isDark ? 'rgba(22, 119, 255, 0.3)' : antdToken.colorBorderSecondary}`,
          }}
          type="info"
          showIcon
          icon={<SafetyCertificateOutlined style={{ fontSize: 18 }} />}
          message={
            <Row justify="space-between" align="middle" gutter={[12, 12]}>
              <Col xs={24} md={12}>
                <Space align="center" size={8} wrap>
                  <Text strong>Tài Khoản Đang Đăng Nhập:</Text>
                  <Tag
                    color={
                      ROLE_METADATA[activeRole as MesRole]?.color || 'blue'
                    }
                  >
                    {matrixData?.roles.find((r) => r.code === activeRole)
                      ?.name ||
                      ROLE_METADATA[activeRole as MesRole]?.label ||
                      activeRole}
                  </Tag>
                  <Text type="secondary">
                    (
{user?.email || 'dev@mes.factory'}
)
                  </Text>
                  <Badge
                    count={`${activeScopes.length} Scopes`}
                    style={{ backgroundColor: '#52c41a' }}
                  />
                </Space>
              </Col>
              <Col xs={24} md={12} style={{ textAlign: 'right' }}>
                <Space align="center" wrap>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Chuyển Vai Trò Giả Lập:
                  </Text>
                  <Select
                    size="small"
                    style={{ minWidth: 200, textAlign: 'left' }}
                    value={activeRole}
                    onChange={(val) => handleSwitchRole(val)}
                    disabled={isAccountLoading || !!switchingRole}
                    options={matrixData?.roles.map((r) => ({
                      label: (
                        <Space size={4}>
                          <Tag
                            color={r.color}
                            style={{ margin: 0, padding: '0 4px', fontSize: 10 }}
                          >
                            {r.code}
                          </Tag>
                          <span>{r.name}</span>
                        </Space>
                      ),
                      value: r.code,
                    }))}
                  />
                </Space>
              </Col>
            </Row>
          }
        />
      </Card>

      {/* Main Tabs Container */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        type="card"
        style={{ marginBottom: 20 }}
        items={[
          {
            key: 'roles',
            label: (
              <Space>
                <UserSwitchOutlined />
                <span>
Danh Sách Vai Trò (
{matrixData?.roles.length || 0}
)
                </span>
              </Space>
            ),
            children: (
              <Row gutter={[16, 16]}>
                {matrixData?.roles.map((role) => {
                  const isCurrent = activeRole === role.code;
                  const totalScopes = matrixData.totalScopesCount || 22;
                  const percentage = Math.round(
                    ((role.scopes?.length || 0) / totalScopes) * 100,
                  );

                  return (
                    <Col xs={24} sm={12} lg={6} key={role.code}>
                      <Card
                        hoverable
                        style={{
                          borderRadius: 12,
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          border: isCurrent
                            ? `2px solid ${role.color === 'red' ? '#ff4d4f' : role.color === 'green' ? '#52c41a' : role.color === 'purple' ? '#722ed1' : '#1677ff'}`
                            : `1px solid ${antdToken.colorBorderSecondary}`,
                          background: isCurrent
                            ? isDark
                              ? 'rgba(22, 119, 255, 0.12)'
                              : '#f0f7ff'
                            : antdToken.colorBgContainer,
                          boxShadow: isCurrent
                            ? isDark
                              ? '0 4px 16px rgba(22, 119, 255, 0.25)'
                              : '0 4px 16px rgba(22, 119, 255, 0.12)'
                            : '0 2px 6px rgba(0,0,0,0.04)',
                        }}
                        bodyStyle={{
                          padding: '18px 20px',
                          display: 'flex',
                          flexDirection: 'column',
                          height: '100%',
                        }}
                      >
                        <div>
                          <Row
                            justify="space-between"
                            align="middle"
                            style={{ marginBottom: 10 }}
                          >
                            <Space size={4}>
                              <Tag
                                color={role.color || 'blue'}
                                style={{
                                  fontSize: 12,
                                  fontWeight: 'bold',
                                  padding: '2px 8px',
                                }}
                              >
                                {role.code}
                              </Tag>
                              {role.isSystem ? (
                                <Tooltip title="Vai trò hệ thống mặc định (Không thể xóa)">
                                  <Tag
                                    icon={<LockOutlined />}
                                    color="default"
                                    style={{ fontSize: 10 }}
                                  >
                                    Hệ thống
                                  </Tag>
                                </Tooltip>
                              ) : (
                                <Tag color="cyan" style={{ fontSize: 10 }}>
                                  Tùy biến
                                </Tag>
                              )}
                            </Space>

                            {isCurrent && (
                              <Badge
                                status="processing"
                                text={
                                  <Text
                                    strong
                                    style={{ color: '#1677ff', fontSize: 12 }}
                                  >
                                    Đang Dùng
                                  </Text>
                                }
                              />
                            )}
                          </Row>

                          <Title
                            level={5}
                            style={{ margin: '4px 0 8px', fontSize: 15, color: antdToken.colorText }}
                          >
                            {role.name}
                          </Title>

                          <Paragraph
                            type="secondary"
                            ellipsis={{ rows: 2 }}
                            style={{
                              fontSize: 12,
                              minHeight: 36,
                              marginBottom: 12,
                              color: antdToken.colorTextSecondary,
                            }}
                          >
                            {role.description || 'Chưa có mô tả vai trò.'}
                          </Paragraph>
                        </div>

                        <div>
                          <div style={{ marginBottom: 14 }}>
                            <Row
                              justify="space-between"
                              align="middle"
                              style={{ marginBottom: 4 }}
                            >
                              <Text type="secondary" style={{ fontSize: 12, color: antdToken.colorTextSecondary }}>
                                Phạm Vi Quyền Hạn
                              </Text>
                              <Text strong style={{ fontSize: 12, color: antdToken.colorText }}>
                                {role.scopes?.length || 0}
/
{totalScopes}
{' '}
Scopes (
{percentage}
%)
                              </Text>
                            </Row>
                            <Progress
                              percent={percentage}
                              size="small"
                              strokeColor={
                                role.color === 'red'
                                  ? '#ff4d4f'
                                  : role.color === 'green'
                                  ? '#52c41a'
                                  : role.color === 'purple'
                                  ? '#722ed1'
                                  : '#1677ff'
                              }
                              showInfo={false}
                            />
                          </div>

                          <Space
                            direction="vertical"
                            size={8}
                            style={{ width: '100%' }}
                          >
                            <Button
                              block
                              type={isCurrent ? 'primary' : 'default'}
                              icon={<SwapOutlined />}
                              loading={switchingRole === role.code}
                              disabled={isCurrent}
                              onClick={() => handleSwitchRole(role.code)}
                            >
                              {isCurrent
                                ? 'Đang Hoạt Động'
                                : 'Chuyển Sang Vai Trò Này'}
                            </Button>

                            <Row gutter={8}>
                              <Col span={role.isSystem ? 24 : 12}>
                                <Button
                                  block
                                  size="small"
                                  icon={<EditOutlined />}
                                  onClick={() => handleOpenEditModal(role)}
                                >
                                  Cấu Hình
                                </Button>
                              </Col>
                              {!role.isSystem && (
                                <Col span={12}>
                                  <Popconfirm
                                    title="Xác nhận xóa vai trò"
                                    description={`Bạn có chắc muốn xóa vai trò "${role.name}" không?`}
                                    okText="Xóa"
                                    cancelText="Hủy"
                                    okButtonProps={{ danger: true }}
                                    onConfirm={() => handleDeleteRole(role)}
                                  >
                                    <Button
                                      block
                                      danger
                                      size="small"
                                      icon={<DeleteOutlined />}
                                    >
                                      Xóa
                                    </Button>
                                  </Popconfirm>
                                </Col>
                              )}
                            </Row>
                          </Space>
                        </div>
                      </Card>
                    </Col>
                  );
                })}
              </Row>
            ),
          },
          {
            key: 'matrix',
            label: (
              <Space>
                <SafetyCertificateOutlined />
                <span>
                  Ma Trận Phân Quyền Hạt Nhân (
{filteredScopes.length}
{' '}
Scopes)
                </span>
              </Space>
            ),
            children: (
              <Card
                style={{
                  borderRadius: 12,
                  border: `1px solid ${antdToken.colorBorderSecondary}`,
                  background: antdToken.colorBgContainer,
                }}
                bodyStyle={{ padding: '20px 24px' }}
              >
                <Row
                  justify="space-between"
                  align="middle"
                  gutter={[16, 16]}
                  style={{ marginBottom: 16 }}
                >
                  <Col xs={24} md={10}>
                    <Title level={5} style={{ margin: 0, color: antdToken.colorText }}>
                      Bảng Ma Trận Scopes & Quyền Hạn
                    </Title>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Các quyền được bảo vệ bởi
{' '}
<code>@RequireScopes(...)</code>
{' '}
                      và
{' '}
<code>ScopesGuard</code>
{' '}
trên từng API.
                    </Text>
                  </Col>

                  <Col xs={24} md={14}>
                    <Row gutter={[8, 8]} justify="end">
                      <Col xs={24} sm={10}>
                        <Input
                          placeholder="Tìm kiếm theo mã scope hoặc tên..."
                          prefix={<SearchOutlined />}
                          value={searchKeyword}
                          onChange={(e) => setSearchKeyword(e.target.value)}
                          allowClear
                        />
                      </Col>
                      <Col xs={12} sm={7}>
                        <Select
                          style={{ width: '100%' }}
                          value={selectedDomain}
                          onChange={setSelectedDomain}
                          options={[
                            { label: 'Tất cả phân hệ', value: 'all' },
                            ...(matrixData?.domains.map((d) => ({
                              label: d.label,
                              value: d.domain,
                            })) || []),
                          ]}
                        />
                      </Col>
                      <Col xs={12} sm={7}>
                        <Select
                          style={{ width: '100%' }}
                          value={selectedAction}
                          onChange={setSelectedAction}
                          options={[
                            { label: 'Tất cả hành động', value: 'all' },
                            { label: 'READ (Đọc/Xem)', value: 'read' },
                            { label: 'MANAGE (Tác vụ)', value: 'manage' },
                            { label: 'APPROVE (Phê duyệt)', value: 'approve' },
                            { label: 'DECIDE (Quyết định)', value: 'decide' },
                          ]}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>

                <Table
                  dataSource={filteredScopes}
                  columns={matrixColumns}
                  rowKey="scope"
                  loading={loading}
                  pagination={false}
                  bordered
                  size="middle"
                  scroll={{ x: 1000 }}
                />
              </Card>
            ),
          },
        ]}
      />

      {/* Modal Cấu Hình / Tạo Mới Vai Trò */}
      <Modal
        title={
          <Space>
            <CrownOutlined style={{ color: antdToken.colorPrimary }} />
            <span>
              {editingRole
                ? `Cấu Hình Vai Trò: ${editingRole.name}`
                : 'Thêm Vai Trò Tùy Biến Mới'}
            </span>
          </Space>
        }
        open={isRoleModalVisible}
        onCancel={() => setIsRoleModalVisible(false)}
        onOk={handleSaveRole}
        confirmLoading={submitting}
        okText="Lưu Vai Trò"
        cancelText="Hủy Bỏ"
        width={850}
        style={{ top: 20 }}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Mã Định Danh Vai Trò (Code)"
                name="code"
                rules={[
                  { required: true, message: 'Vui lòng nhập mã vai trò' },
                  {
                    pattern: /^[A-Z0-9_-]+$/,
                    message:
                      'Chỉ bao gồm chữ in hoa, số và dấu gạch dưới (VD: PACKING_LEAD)',
                  },
                ]}
                extra={
                  editingRole?.isSystem
                    ? 'Vai trò hệ thống không được đổi mã định danh'
                    : 'Viết hoa không dấu, ví dụ: PACKING_LEAD, QC_SHIFT_1'
                }
              >
                <Input
                  placeholder="VD: PACKING_LEAD"
                  disabled={!!editingRole}
                  style={{ textTransform: 'uppercase' }}
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="Tên Hiển Thị Vai Trò"
                name="name"
                rules={[
                  { required: true, message: 'Vui lòng nhập tên vai trò' },
                ]}
              >
                <Input placeholder="VD: Trưởng Ca Đóng Gói" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Màu Đại Diện (Badge Color)"
                name="color"
                rules={[{ required: true }]}
              >
                <Select
                  options={COLOR_OPTIONS.map((c) => ({
                    label: (
                      <Space>
                        <Tag color={c.value} style={{ margin: 0 }}>
                          {c.value}
                        </Tag>
                        <span>{c.label}</span>
                      </Space>
                    ),
                    value: c.value,
                  }))}
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item label="Mô Tả Chức Năng" name="description">
                <Input placeholder="Mô tả phạm vi trách nhiệm và công việc..." />
              </Form.Item>
            </Col>
          </Row>

          <Divider style={{ margin: '12px 0 16px' }} />

          {/* Scopes Assignment Area */}
          <div>
            <Row
              justify="space-between"
              align="middle"
              style={{ marginBottom: 12 }}
            >
              <Col>
                <Space>
                  <Text strong style={{ fontSize: 14, color: antdToken.colorText }}>
                    Gán Quyền Hạn Hạt Nhân (
{selectedScopes.length}
/
{matrixData?.totalScopesCount || 22}
{' '}
Scopes)
                  </Text>
                </Space>
              </Col>
              <Col>
                <Space>
                  <Button
                    size="small"
                    icon={<CheckSquareOutlined />}
                    onClick={handleSelectAllScopes}
                  >
                    Chọn Tất Cả
                  </Button>
                  <Button
                    size="small"
                    icon={<BorderOutlined />}
                    onClick={handleClearAllScopes}
                  >
                    Bỏ Chọn Tất Cả
                  </Button>
                </Space>
              </Col>
            </Row>

            <div
              style={{
                maxHeight: 400,
                overflowY: 'auto',
                paddingRight: 8,
              }}
            >
              {matrixData?.domains.map((group) => {
                const domainScopeCodes = group.scopes.map((s) => s.scope);
                const allDomainSelected = domainScopeCodes.every((s) =>
                  selectedScopes.includes(s),
                );
                const someDomainSelected =
                  !allDomainSelected &&
                  domainScopeCodes.some((s) => selectedScopes.includes(s));
                const domainInfo = DOMAIN_METADATA[group.domain] || {
                  color: 'default',
                  label: group.label,
                };

                return (
                  <Card
                    key={group.domain}
                    size="small"
                    style={{
                      marginBottom: 12,
                      borderRadius: 8,
                      border: `1px solid ${antdToken.colorBorderSecondary}`,
                      background: isDark ? 'rgba(255, 255, 255, 0.02)' : antdToken.colorBgContainer,
                    }}
                    title={
                      <Row justify="space-between" align="middle">
                        <Col>
                          <Space>
                            <Tag
                              color={domainInfo.color}
                              icon={getDomainIcon(group.domain)}
                            >
                              {domainInfo.label}
                            </Tag>
                          </Space>
                        </Col>
                        <Col>
                          <Checkbox
                            indeterminate={someDomainSelected}
                            checked={allDomainSelected}
                            onChange={() => handleSelectAllInDomain(group.scopes)}
                          >
                            <Text style={{ fontSize: 12 }}>
                              {allDomainSelected
                                ? 'Bỏ chọn nhóm'
                                : 'Chọn toàn bộ nhóm'}
                            </Text>
                          </Checkbox>
                        </Col>
                      </Row>
                    }
                  >
                    <Row gutter={[12, 10]}>
                      {group.scopes.map((item) => {
                        const isChecked = selectedScopes.includes(item.scope);

                        return (
                          <Col span={12} key={item.scope}>
                            <div
                              onClick={() => handleScopeToggle(item.scope)}
                              style={{
                                cursor: 'pointer',
                                borderRadius: 8,
                                padding: '10px 12px',
                                border: isChecked
                                  ? `1px solid ${antdToken.colorPrimary}`
                                  : `1px solid ${antdToken.colorBorderSecondary}`,
                                background: isChecked
                                  ? isDark
                                    ? 'rgba(22, 119, 255, 0.16)'
                                    : '#f0f7ff'
                                  : isDark
                                  ? 'rgba(255, 255, 255, 0.04)'
                                  : antdToken.colorBgContainer,
                                transition: 'all 0.2s ease',
                              }}
                            >
                              <Row align="middle" justify="space-between">
                                <Col span={21}>
                                  <Space direction="vertical" size={2}>
                                    <Space size={4} wrap>
                                      {getActionTag(item.action)}
                                      <Text
                                        strong
                                        style={{
                                          fontSize: 13,
                                          color: isChecked
                                            ? antdToken.colorPrimary
                                            : antdToken.colorText,
                                        }}
                                      >
                                        {item.name}
                                      </Text>
                                    </Space>
                                    <Text
                                      type="secondary"
                                      style={{
                                        fontSize: 11,
                                        color: antdToken.colorTextSecondary,
                                      }}
                                    >
                                      {item.description}
                                    </Text>
                                    <Text code style={{ fontSize: 10 }}>
                                      {item.scope}
                                    </Text>
                                  </Space>
                                </Col>
                                <Col span={3} style={{ textAlign: 'right' }}>
                                  <Checkbox
                                    checked={isChecked}
                                    onChange={() =>
                                      handleScopeToggle(item.scope)
                                    }
                                  />
                                </Col>
                              </Row>
                            </div>
                          </Col>
                        );
                      })}
                    </Row>
                  </Card>
                );
              })}
            </div>
          </div>
        </Form>
      </Modal>

      {/* JWT Bearer Token Inspector Modal */}
      <Modal
        title={
          <Space>
            <KeyOutlined style={{ color: antdToken.colorPrimary }} />
            <span>Thông Tin JWT Bearer Token Hiện Tại</span>
          </Space>
        }
        open={isTokenModalVisible}
        onCancel={() => setIsTokenModalVisible(false)}
        footer={[
          <Button
            key="copy"
            icon={<CopyOutlined />}
            onClick={() => {
              if (token) {
                navigator.clipboard.writeText(token);
                message.success('Đã sao chép Bearer Token vào bộ nhớ tạm');
              }
            }}
          >
            Sao Chép Token
          </Button>,
          <Button
            key="close"
            type="primary"
            onClick={() => setIsTokenModalVisible(false)}
          >
            Đóng
          </Button>,
        ]}
        width={700}
      >
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          <div>
            <Text strong>Tài khoản & Vai Trò:</Text>
            <div style={{ marginTop: 4 }}>
              <Tag color="blue">{user?.fullName || user?.sub || 'N/A'}</Tag>
              <Tag color="purple">{user?.email || 'N/A'}</Tag>
              <Tag color="red">{user?.role || activeRole}</Tag>
            </div>
          </div>

          <div>
            <Text strong>
Danh sách Scopes Được Cấp (
{activeScopes.length}
):
            </Text>
            <div
              style={{
                marginTop: 6,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 4,
              }}
            >
              {activeScopes.map((scope) => (
                <Tag key={scope} color="geekblue" style={{ fontSize: 11 }}>
                  {scope}
                </Tag>
              ))}
            </div>
          </div>

          <div>
            <Text strong>Raw Bearer Token (Authorization Header):</Text>
            <Paragraph
              copyable
              style={{
                background: isDark ? 'rgba(255, 255, 255, 0.05)' : '#f5f5f5',
                border: `1px solid ${antdToken.colorBorderSecondary}`,
                padding: '10px 12px',
                borderRadius: 6,
                fontFamily: 'monospace',
                fontSize: 11,
                wordBreak: 'break-all',
                marginTop: 6,
              }}
            >
              {token || 'Chưa có token. Vui lòng nhấn Làm Mới.'}
            </Paragraph>
          </div>
        </Space>
      </Modal>
    </div>
  );
}
