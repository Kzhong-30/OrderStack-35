import { useState } from 'react';
import { Card, Form, Input, Button, message } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { login } from '@/services/api';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const handleSubmit = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      const data = await login(values.username, values.password);
      localStorage.setItem('admin_token', data.token);
      localStorage.setItem('admin_username', data.username);
      message.success('登录成功');
      navigate('/admin/orders');
    } catch (error) {
      message.error((error as Error).message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-50 p-4'>
      <Card className='w-full max-w-md'>
        <div className='text-center mb-6'>
          <h2 className='text-2xl font-bold text-gray-800'>商家后台登录</h2>
          <p className='text-gray-500 mt-1'>请输入管理员账号密码</p>
        </div>
        
        <Form
          form={form}
          layout='vertical'
          onFinish={handleSubmit}
          initialValues={{ username: 'admin' }}
        >
          <Form.Item
            name='username'
            label='用户名'
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder='请输入用户名'
              size='large'
            />
          </Form.Item>
          
          <Form.Item
            name='password'
            label='密码'
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder='请输入密码'
              size='large'
            />
          </Form.Item>
          
          <Form.Item>
            <Button type='primary' htmlType='submit' size='large' block loading={loading}>
              登录
            </Button>
          </Form.Item>
        </Form>
        
        <div className='text-center text-gray-400 text-sm mt-4'>
          默认账号：admin / 123456
        </div>
      </Card>
    </div>
  );
}
