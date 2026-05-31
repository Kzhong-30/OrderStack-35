import { useState, useEffect } from 'react';
import { Layout, Card, Tag, Button, Empty, Spin, message, Tabs } from 'antd';
import { ArrowLeftOutlined, CloseOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { getOrders, cancelOrder, Order, OrderStatus } from '@/services/api';

const { Content, Header } = Layout;

const statusMap: Record<OrderStatus, { text: string; color: string }> = {
  pending: { text: '待接单', color: 'orange' },
  accepted: { text: '已接单', color: 'blue' },
  preparing: { text: '制作中', color: 'cyan' },
  delivering: { text: '配送中', color: 'purple' },
  completed: { text: '已完成', color: 'green' },
  cancelled: { text: '已取消', color: 'default' },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const navigate = useNavigate();

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await getOrders();
      setOrders(data);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await cancelOrder(id);
      message.success('订单已取消');
      loadOrders();
    } catch (error) {
      message.error('取消订单失败');
    }
  };

  const filteredOrders =
    activeTab === 'all' ? orders : orders.filter((o) => o.status === activeTab);

  return (
    <Layout className='min-h-screen bg-gray-50'>
      <Header className='bg-white shadow-sm px-6 flex items-center gap-4'>
        <Link to='/'>
          <Button icon={<ArrowLeftOutlined />} type='text'>
            返回
          </Button>
        </Link>
        <h1 className='text-xl font-bold m-0'>我的订单</h1>
      </Header>

      <Content className='p-6 max-w-4xl mx-auto w-full'>
        <Spin spinning={loading}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              { key: 'all', label: '全部' },
              { key: 'pending', label: '待接单' },
              { key: 'preparing', label: '制作中' },
              { key: 'delivering', label: '配送中' },
              { key: 'completed', label: '已完成' },
            ]}
          />

          {filteredOrders.length === 0 ? (
            <Empty description='暂无订单' className='py-20' />
          ) : (
            <div className='space-y-4'>
              {filteredOrders.map((order) => (
                <Card
                  key={order.id}
                  hoverable
                  onClick={() => navigate(`/orders/${order.id}`)}
                  className='cursor-pointer'
                >
                  <div className='flex justify-between items-start mb-4'>
                    <div>
                      <div className='font-semibold'>订单号：{order.orderNo}</div>
                      <div className='text-sm text-gray-500'>
                        {new Date(order.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <Tag color={statusMap[order.status].color} className='text-base px-3 py-1'>
                      {statusMap[order.status].text}
                    </Tag>
                  </div>

                  <div className='space-y-2 mb-4'>
                    {order.items.slice(0, 3).map((item) => (
                      <div key={item.id} className='flex items-center gap-3'>
                        <img
                          src={item.dishImage}
                          alt={item.dishName}
                          className='w-12 h-12 rounded object-cover'
                        />
                        <div className='flex-1'>
                          <div>{item.dishName}</div>
                          <div className='text-gray-500 text-sm'>¥{item.price} × {item.quantity}</div>
                        </div>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div className='text-sm text-gray-500'>...等{order.items.length}种商品</div>
                    )}
                  </div>

                  <div className='border-t pt-4 mt-4 flex justify-between items-center'>
                    <div>
                      <div className='text-sm text-gray-600'>{order.address}</div>
                      <div className='text-sm text-gray-500'>
                        {order.contactName} {order.contactPhone}
                      </div>
                    </div>
                    <div className='text-right'>
                      <div className='text-lg font-bold text-red-500'>¥{order.totalAmount}</div>
                      {order.status === 'pending' && (
                        <Button
                          danger
                          size='small'
                          icon={<CloseOutlined />}
                          onClick={(e) => handleCancel(order.id, e)}
                          className='mt-2'
                        >
                          取消订单
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Spin>
      </Content>
    </Layout>
  );
}
