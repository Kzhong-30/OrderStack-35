import { useState, useEffect } from 'react';
import { Layout, Menu, Button } from 'antd';
import {
  MenuOutlined,
  ShoppingCartOutlined,
  BarChartOutlined,
  LogoutOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate } from 'react-router-dom';
import LoginPage from './LoginPage';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: 'orders', label: '订单管理', icon: <ShoppingCartOutlined /> },
  { key: 'dishes', label: '菜品管理', icon: <MenuOutlined /> },
  { key: 'stats', label: '数据统计', icon: <BarChartOutlined /> },
];

export default function AdminLayout() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    setIsLoggedIn(!!token);
  }, []);

  const handleLogin = () => {
    setIsLoggedIn(true);
    navigate('/admin/orders');
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_username');
    setIsLoggedIn(false);
    navigate('/admin');
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <Layout className='min-h-screen'>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        className='bg-gray-800'
      >
        <div className='flex items-center h-16 px-4 border-b border-gray-700'>
          <span className='text-white font-bold text-lg'>{collapsed ? '🍽️' : '商家后台'}</span>
        </div>
        <Menu
          mode='inline'
          defaultSelectedKeys={['orders']}
          className='bg-gray-800 text-white'
          items={menuItems}
          onClick={(item) => navigate(`/admin/${item.key}`)}
        />
      </Sider>
      <Layout>
        <Header className='bg-white shadow-sm flex items-center justify-between px-6'>
          <div className='flex items-center gap-4'>
            <Button type='link' onClick={() => navigate('/')}>
              <ArrowLeftOutlined /> 返回前台
            </Button>
            <h1 className='text-xl font-bold m-0'>商家管理后台</h1>
          </div>
          <div className='flex items-center gap-4'>
            <span className='text-gray-500'>
              欢迎，{localStorage.getItem('admin_username') || '管理员'}
            </span>
            <Button type='link' danger icon={<LogoutOutlined />} onClick={handleLogout}>
              退出登录
            </Button>
          </div>
        </Header>
        <Content className='p-6'>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
