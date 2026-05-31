import { useState, useEffect } from 'react';
import { Layout, Card, Tag, Button, Spin, Empty } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { Link, useParams } from 'react-router-dom';
import { getOrder, Order, OrderStatus } from '@/services/api';

const { Content, Header } = Layout;

const statusMap: Record<OrderStatus, { text: string; color: string }> = {
  pending: { text: '待接单', color: 'orange' },
  accepted: { text: '已接单', color: 'blue' },
  preparing: { text: '制作中', color: 'cyan' },
  delivering: { text: '配送中', color: 'purple' },
  completed: { text: '已完成', color: 'green' },
  cancelled: { text: '已取消', color: 'default' },
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      if (id) {
        const data = await getOrder(parseInt(id));
        setOrder(data);
      }
    } catch (error) {
      console.error('Failed to load order:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout className='min-h-screen bg-gray-50'>
        <Content className='flex items-center justify-center p-6'>
          <Spin size='large' />
        </Content>
      </Layout>
    );
  }

  if (!order) {
    return (
      <Layout className='min-h-screen bg-gray-50'>
        <Content className='flex items-center justify-center p-6'>
          <Empty description='订单不存在' />
        </Content>
      </Layout>
    );
  }

  return (
    <Layout className='min-h-screen bg-gray-50'>
      <Header className='bg-white shadow-sm px-6 flex items-center gap-4'>
        <Link to='/orders'>
          <Button icon={<ArrowLeftOutlined />} type='text'>
            返回
          </Button>
        </Link>
        <h1 className='text-xl font-bold m-0'>订单详情</h1>
      </Header>

      <Content className='p-6 max-w-2xl mx-auto w-full'>
        <Card>
          <div className='flex justify-between items-start mb-6'>
            <div>
              <div className='font-semibold text-lg'>订单号：{order.orderNo}</div>
              <div className='text-sm text-gray-500 mt-1'>
                创建时间：{new Date(order.createdAt).toLocaleString()}
              </div>
            </div>
            <Tag color={statusMap[order.status].color} className='text-lg'>
              {statusMap[order.status].text}
            </Tag>
          </div>

          <div className='mb-6'>
            <h3 className='font-semibold mb-3'>配送信息</h3>
            <div className='bg-gray-50 rounded-lg p-4'>
              <div className='text-sm text-gray-500 mb-1'>收货地址</div>
              <div className='font-medium'>{order.address}</div>
              <div className='text-sm text-gray-500 mt-2'>
                {order.contactName} {order.contactPhone}
              </div>
              {order.remark && (
                <div className='text-sm mt-2'>
                  <span className='text-gray-500'>备注：</span>
                  <span>{order.remark}</span>
                </div>
              )}
            </div>
          </div>

          <div className='mb-6'>
            <h3 className='font-semibold mb-3'>商品清单</h3>
            <div className='space-y-3'>
              {order.items.map((item) => (
                <div key={item.id} className='flex items-center gap-4 p-3 border rounded-lg'>
                  <img
                    src={item.dishImage}
                    alt={item.dishName}
                    className='w-20 h-20 rounded object-cover'
                  />
                  <div className='flex-1'>
                    <div className='font-medium'>{item.dishName}</div>
                    <div className='text-gray-500 text-sm'>单价：¥{item.price}</div>
                  </div>
                  <div className='text-right'>
                    <div className='text-gray-500 text-sm'>×{item.quantity}</div>
                    <div className='font-semibold'>¥{(item.price * item.quantity).toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className='border-t pt-4'>
            <div className='flex justify-between items-center'>
              <span className='text-gray-500'>订单总额</span>
              <span className='text-2xl font-bold text-red-500'>¥{order.totalAmount}</span>
            </div>
          </div>
        </Card>
      </Content>
    </Layout>
  );
}
