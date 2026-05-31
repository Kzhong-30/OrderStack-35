import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, Tag, Button, Space, message, Badge, Modal } from 'antd';
import {
  CheckOutlined,
  CloseOutlined,
  ToolOutlined,
  TruckOutlined,
  CheckCircleOutlined,
  BellOutlined,
} from '@ant-design/icons';
import { getOrders, updateOrderStatus, Order, OrderStatus } from '@/services/api';

const statusMap: Record<OrderStatus, { text: string; color: string }> = {
  pending: { text: '待接单', color: 'orange' },
  accepted: { text: '已接单', color: 'blue' },
  preparing: { text: '制作中', color: 'cyan' },
  delivering: { text: '配送中', color: 'purple' },
  completed: { text: '已完成', color: 'green' },
  cancelled: { text: '已取消', color: 'default' },
};

const playNotificationSound = () => {
  try {
    const audioContext = new (window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    
    const playTone = (frequency: number, startTime: number, duration: number) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime + startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + startTime + duration);
      
      oscillator.start(audioContext.currentTime + startTime);
      oscillator.stop(audioContext.currentTime + startTime + duration);
    };
    
    playTone(880, 0, 0.15);
    playTone(1100, 0.15, 0.15);
    playTone(1320, 0.3, 0.2);
    
    setTimeout(() => {
      audioContext.close();
    }, 600);
  } catch (e) {
    console.log('Audio notification not available');
  }
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [newOrderNotification, setNewOrderNotification] = useState(false);
  const prevPendingCount = useRef(0);
  const initialized = useRef(false);

  const showNewOrderNotification = useCallback(() => {
    setNewOrderNotification(true);
    playNotificationSound();
    message.info('您有新的订单！');
    setTimeout(() => setNewOrderNotification(false), 5000);
  }, []);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getOrders();
      const newPendingCount = data.filter((o) => o.status === 'pending').length;
      
      if (initialized.current && newPendingCount > prevPendingCount.current) {
        showNewOrderNotification();
      }
      prevPendingCount.current = newPendingCount;
      initialized.current = true;
      
      setOrders(data);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  }, [showNewOrderNotification]);

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 5000);
    return () => clearInterval(interval);
  }, [loadOrders]);

  const handleUpdateStatus = async (id: number, status: OrderStatus) => {
    try {
      await updateOrderStatus(id, status);
      message.success('订单状态已更新');
      loadOrders();
    } catch (error) {
      message.error('更新失败');
    }
  };

  const handleConfirm = (order: Order) => {
    Modal.confirm({
      title: '确认接单',
      content: `确定要接单吗？订单号：${order.orderNo}`,
      onOk: () => handleUpdateStatus(order.id, 'accepted'),
    });
  };

  const handleReject = (order: Order) => {
    Modal.confirm({
      title: '拒单确认',
      content: '确定要拒绝此订单吗？库存将自动回滚。',
      okText: '确认拒单',
      okType: 'danger',
      onOk: () => handleUpdateStatus(order.id, 'cancelled'),
    });
  };

  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const activeOrders = orders.filter((o) => ['accepted', 'preparing', 'delivering'].includes(o.status));
  const historyOrders = orders.filter((o) => ['completed', 'cancelled'].includes(o.status));

  const renderActions = (order: Order) => {
    switch (order.status) {
      case 'pending':
        return (
          <Space>
            <Button type='primary' icon={<CheckOutlined />} onClick={() => handleConfirm(order)}>
              接单
            </Button>
            <Button danger icon={<CloseOutlined />} onClick={() => handleReject(order)}>
              拒单
            </Button>
          </Space>
        );
      case 'accepted':
        return (
          <Button type='primary' icon={<ToolOutlined />} onClick={() => handleUpdateStatus(order.id, 'preparing')}>
            开始制作
          </Button>
        );
      case 'preparing':
        return (
          <Button type='primary' icon={<TruckOutlined />} onClick={() => handleUpdateStatus(order.id, 'delivering')}>
            开始配送
          </Button>
        );
      case 'delivering':
        return (
          <Button type='primary' icon={<CheckCircleOutlined />} onClick={() => handleUpdateStatus(order.id, 'completed')}>
            配送完成
          </Button>
        );
      default:
        return null;
    }
  };

  return (
    <div className='space-y-6'>
      {newOrderNotification && (
        <div className='fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 animate-pulse'>
          <BellOutlined className='text-xl' />
          <div>
            <div className='font-bold'>🔔 新订单提醒</div>
            <div className='text-sm'>您有新的订单待处理，请及时查看！</div>
          </div>
        </div>
      )}

      <Card title={<Badge count={pendingOrders.length} color='red'><span>待接订单</span></Badge>} loading={loading}>
        {pendingOrders.length === 0 ? (
          <div className='text-center text-gray-500 py-8'>暂无待接订单</div>
        ) : (
          <div className='space-y-3'>
            {pendingOrders.map((order) => (
              <div key={order.id} className='border rounded-lg p-4 bg-orange-50'>
                <div className='flex justify-between items-start'>
                  <div>
                    <div className='flex items-center gap-2'>
                      <span className='font-semibold'>{order.orderNo}</span>
                      <Tag color={statusMap[order.status].color}>{statusMap[order.status].text}</Tag>
                    </div>
                    <div className='text-sm text-gray-600 mt-2'>
                      {order.contactName} {order.contactPhone} - {order.address}
                    </div>
                    <div className='flex flex-wrap gap-2 mt-2'>
                      {order.items.map((item) => (
                        <Tag key={item.id}>{item.dishName} × {item.quantity}</Tag>
                      ))}
                    </div>
                    {order.remark && <div className='text-sm text-gray-500 mt-2'>备注：{order.remark}</div>}
                  </div>
                  <div className='text-right'>
                    <div className='text-xl font-bold text-red-500'>¥{order.totalAmount}</div>
                    <div className='mt-2'>{renderActions(order)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title='进行中订单' loading={loading}>
        {activeOrders.length === 0 ? (
          <div className='text-center text-gray-500 py-8'>暂无进行中订单</div>
        ) : (
          <div className='space-y-3'>
            {activeOrders.map((order) => (
              <div key={order.id} className='border rounded-lg p-4'>
                <div className='flex justify-between items-start'>
                  <div>
                    <div className='flex items-center gap-2'>
                      <span className='font-semibold'>{order.orderNo}</span>
                      <Tag color={statusMap[order.status].color}>{statusMap[order.status].text}</Tag>
                    </div>
                    <div className='text-sm text-gray-600 mt-2'>
                      {order.contactName} {order.contactPhone} - {order.address}
                    </div>
                    <div className='flex flex-wrap gap-2 mt-2'>
                      {order.items.map((item) => (
                        <Tag key={item.id}>{item.dishName} × {item.quantity}</Tag>
                      ))}
                    </div>
                  </div>
                  <div className='text-right'>
                    <div className='text-xl font-bold text-red-500'>¥{order.totalAmount}</div>
                    <div className='mt-2'>{renderActions(order)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title='历史订单' loading={loading}>
        {historyOrders.length === 0 ? (
          <div className='text-center text-gray-500 py-8'>暂无历史订单</div>
        ) : (
          <div className='space-y-3'>
            {historyOrders.slice(0, 10).map((order) => (
              <div key={order.id} className='border rounded-lg p-4'>
                <div className='flex justify-between items-start'>
                  <div>
                    <div className='flex items-center gap-2'>
                      <span className='font-semibold'>{order.orderNo}</span>
                      <Tag color={statusMap[order.status].color}>{statusMap[order.status].text}</Tag>
                    </div>
                    <div className='text-sm text-gray-500 mt-1'>
                      {new Date(order.createdAt).toLocaleString()}
                    </div>
                    <div className='flex flex-wrap gap-2 mt-2'>
                      {order.items.map((item) => (
                        <Tag key={item.id}>{item.dishName} × {item.quantity}</Tag>
                      ))}
                    </div>
                  </div>
                  <div className='text-xl font-bold text-red-500'>¥{order.totalAmount}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
