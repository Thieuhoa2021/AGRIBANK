import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Layout, Menu, Avatar, Dropdown, Typography, Badge, Space, Button } from 'antd';
import {
  DashboardOutlined, TeamOutlined, CalendarOutlined,
  FileTextOutlined, DollarOutlined, LogoutOutlined,
  UserOutlined, MenuFoldOutlined, MenuUnfoldOutlined,
  BellOutlined, SettingOutlined,
} from '@ant-design/icons';
import { logout } from '../../store/authSlice';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const menuItems = [
  { key: '/dashboard',   icon: <DashboardOutlined />, label: 'Tổng quan' },
  { key: '/employees',   icon: <TeamOutlined />,      label: 'Nhân viên' },
  { key: '/attendance',  icon: <CalendarOutlined />,  label: 'Chấm công' },
  { key: '/leaves',      icon: <FileTextOutlined />,  label: 'Nghỉ phép' },
  { key: '/salary',      icon: <DollarOutlined />,    label: 'Bảng lương' },
];

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate  = useNavigate();
  const location  = useLocation();
  const dispatch  = useDispatch();
  const user      = useSelector(s => s.auth.user);

  const selectedKey = '/' + location.pathname.split('/')[1];

  const userMenu = {
    items: [
      { key: 'profile', icon: <UserOutlined />, label: 'Thông tin cá nhân' },
      { key: 'settings', icon: <SettingOutlined />, label: 'Cài đặt' },
      { type: 'divider' },
      { key: 'logout', icon: <LogoutOutlined />, label: 'Đăng xuất', danger: true },
    ],
    onClick: ({ key }) => {
      if (key === 'logout') dispatch(logout());
    },
  };

  const roleLabel = { admin: 'Quản trị viên', hr: 'Nhân sự', employee: 'Nhân viên' };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible collapsed={collapsed} onCollapse={setCollapsed}
        trigger={null}
        style={{ background: '#001529', overflow: 'auto', height: '100vh', position: 'sticky', top: 0, left: 0 }}
        width={220}
      >
        <div style={{
          height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(255,255,255,0.06)', cursor: 'pointer', overflow: 'hidden',
        }} onClick={() => navigate('/dashboard')}>
          <span style={{ fontSize: 22 }}>🌾</span>
          {!collapsed && (
            <span style={{ color: '#fff', fontWeight: 700, marginLeft: 8, fontSize: 15, whiteSpace: 'nowrap' }}>
              AGRIBANK HRM
            </span>
          )}
        </div>

        <Menu
          theme="dark" mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ marginTop: 8, borderRight: 0 }}
        />

        {!collapsed && (
          <div style={{ position: 'absolute', bottom: 60, left: 0, right: 0, padding: '12px 16px',
            borderTop: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)' }}>
            <Text style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11, display: 'block' }}>
              Đăng nhập với quyền:
            </Text>
            <Text style={{ color: '#52c41a', fontWeight: 600, fontSize: 12 }}>
              {roleLabel[user?.role] || user?.role}
            </Text>
          </div>
        )}
      </Sider>

      <Layout>
        <Header style={{
          background: 'linear-gradient(135deg, #003d7a 0%, #006b3c 100%)',
          padding: '0 16px 0 0', height: 64,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, zIndex: 100,
        }}>
          <Button
            type="text" onClick={() => setCollapsed(!collapsed)}
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            style={{ color: 'white', fontSize: 18, height: 64, width: 64 }}
          />

          <Space size={16}>
            <Badge count={3} size="small">
              <Button type="text" icon={<BellOutlined />} style={{ color: 'white', fontSize: 16 }} />
            </Badge>

            <Dropdown menu={userMenu} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar style={{ background: '#f5a623', fontWeight: 700 }}>
                  {user?.hoTen?.[0] || 'A'}
                </Avatar>
                <div style={{ color: 'white', lineHeight: 1.3 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{user?.hoTen}</div>
                  <div style={{ fontSize: 11, opacity: 0.7 }}>{roleLabel[user?.role]}</div>
                </div>
              </Space>
            </Dropdown>
          </Space>
        </Header>

        <Content style={{ padding: 20, overflow: 'initial' }}>
          <Outlet />
        </Content>

        <div style={{
          textAlign: 'center', padding: '12px 24px', color: '#999', fontSize: 12,
          background: '#fff', borderTop: '1px solid #f0f0f0',
        }}>
          © 2024 Agribank - Hệ thống Quản lý Nhân sự | Phiên bản 1.0.0
        </div>
      </Layout>
    </Layout>
  );
}
