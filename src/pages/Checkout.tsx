import { useState } from 'react';
import { Layout, Form, Input, Button, Card, message } from 'antd';
import { ArrowLeftOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { selectCartItems, selectCartTotal, clearCart } from '@/store/cartSlice';
import { createOrder } from '@/services/api';

const { Content, Header } = Layout;
const { TextArea } = Input;

export default function CheckoutPage() {
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderNo, setOrderNo] = useState('');
  const [form] = Form.useForm();

  const handleSubmit = async (values: {
    address: string;
    contactName: string;
    contactPhone: string;
    remark?: string;
  }) => {
    if (items.length === 0) {
      message.error('购物车是空的');
      return;
    }

    try {
      setLoading(true);
      const order = await createOrder({
        items,
        ...values,
      });
      setOrderNo(order.orderNo);
      setOrderSuccess(true);
      dispatch(clearCart());
      localStorage.setItem('lastAddress', values.address);
      localStorage.setItem('lastContactName', values.contactName);
      localStorage.setItem('lastContactPhone', values.contactPhone);
      message.success('订单提交成功！');
    } catch (error) {
      message.error('订单提交失败');
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <Layout className='min-h-screen bg-gray-50'>
        <Content className='flex items-center justify-center p-6'>
          <Card className='w-full max-w-md text-center'>
            <CheckCircleOutlined className='text-6xl text-green-500 mb-4' />
            <h2 className='text-2xl font-bold mb-2'>下单成功！</h2>
            <p className='text-gray-500 mb-4'>订单号：{orderNo}</p>
            <p className='text-gray-500 mb-6'>商家正在准备您的订单，请耐心等待...</p>
            <div className='flex gap-4 justify-center'>
              <Button onClick={() => navigate('/')}>继续点餐</Button>
              <Button type='primary' onClick={() => navigate('/orders')}>
                查看订单
              </Button>
            </div>
          </Card>
        </Content>
      </Layout>
    );
  }

  return (
    <Layout className='min-h-screen bg-gray-50'>
      <Header className='bg-white shadow-sm px-6 flex items-center gap-4'>
        <Link to='/'>
          <Button icon={<ArrowLeftOutlined />} type='text'>
            返回
          </Button>
        </Link>
        <h1 className='text-xl font-bold m-0'>确认订单</h1>
      </Header>

      <Content className='p-6 max-w-4xl mx-auto w-full'>
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          <div className='lg:col-span-2 space-y-6'>
            <Card title='配送信息'>
              <Form
                form={form}
                layout='vertical'
                onFinish={handleSubmit}
                initialValues={{
                  address: localStorage.getItem('lastAddress') || '',
                  contactName: localStorage.getItem('lastContactName') || '',
                  contactPhone: localStorage.getItem('lastContactPhone') || '',
                }}
              >
                <Form.Item
                  name='address'
                  label='收货地址'
                  rules={[{ required: true, message: '请输入收货地址' }]}
                >
                  <Input placeholder='请输入详细地址' size='large' />
                </Form.Item>
                <div className='grid grid-cols-2 gap-4'>
                  <Form.Item
                    name='contactName'
                    label='联系人'
                    rules={[{ required: true, message: '请输入联系人' }]}
                  >
                    <Input placeholder='请输入姓名' size='large' />
                  </Form.Item>
                  <Form.Item
                    name='contactPhone'
                    label='联系电话'
                    rules={[
                      { required: true, message: '请输入联系电话' },
                      { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' },
                    ]}
                  >
                    <Input placeholder='请输入手机号' size='large' />
                  </Form.Item>
                </div>
                <Form.Item name='remark' label='备注'>
                  <TextArea rows={3} placeholder='如有特殊要求请备注' />
                </Form.Item>
              </Form>
            </Card>

            <Card title='已选商品'>
              <div className='space-y-3'>
                {items.map((item) => (
                  <div key={item.dishId} className='flex items-center gap-3'>
                    <img
                      src={item.dishImage}
                      alt={item.dishName}
                      className='w-16 h-16 rounded object-cover'
                    />
                    <div className='flex-1'>
                      <div className='font-medium'>{item.dishName}</div>
                      <div className='text-gray-500 text-sm'>¥{item.price} × {item.quantity}</div>
                    </div>
                    <div className='font-semibold'>¥{(item.price * item.quantity).toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div>
            <Card className='sticky top-6'>
              <h3 className='text-lg font-bold mb-4'>订单摘要</h3>
              <div className='space-y-3 text-sm'>
                <div className='flex justify-between'>
                  <span className='text-gray-500'>商品数量</span>
                  <span>{items.length} 种</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-gray-500'>商品总价</span>
                  <span>¥{total.toFixed(2)}</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-gray-500'>配送费</span>
                  <span className='text-green-500'>免费</span>
                </div>
                <div className='border-t pt-3 mt-3'>
                  <div className='flex justify-between items-baseline'>
                    <span className='font-semibold'>应付金额</span>
                    <span className='text-2xl font-bold text-red-500'>¥{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <Button
                type='primary'
                size='large'
                block
                className='mt-6'
                loading={loading}
                disabled={items.length === 0}
                onClick={() => form.submit()}
              >
                提交订单
              </Button>
            </Card>
          </div>
        </div>
      </Content>
    </Layout>
  );
}
