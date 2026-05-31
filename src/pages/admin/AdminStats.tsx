import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, List, Avatar, Spin } from 'antd';
import { DollarOutlined, ShoppingOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { getStats, Stats } from '@/services/api';

export default function AdminStatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await getStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Spin spinning={loading}>
      <div className='space-y-6'>
        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title='今日营业额'
                value={stats?.todayRevenue || 0}
                precision={2}
                prefix={<DollarOutlined />}
                suffix='元'
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title='今日订单量'
                value={stats?.todayOrders || 0}
                prefix={<ShoppingOutlined />}
                suffix='单'
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title='待处理订单'
                value={stats?.pendingOrders || 0}
                prefix={<ClockCircleOutlined />}
                suffix='单'
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
        </Row>

        <Card title='今日热销排行'>
          {stats?.hotDishes && stats.hotDishes.length > 0 ? (
            <List
              dataSource={stats.hotDishes}
              renderItem={(item, index) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                          index === 0
                            ? 'bg-yellow-500'
                            : index === 1
                            ? 'bg-gray-400'
                            : index === 2
                            ? 'bg-orange-400'
                            : 'bg-gray-300'
                        }`}
                      >
                        {index + 1}
                      </div>
                    }
                    title={
                      <div className='flex items-center gap-3'>
                        <Avatar src={item.dishImage} size={48} />
                        <span>{item.dishName}</span>
                      </div>
                    }
                  />
                  <div className='font-semibold text-orange-500'>
                    售出 {item.totalQuantity} 份
                  </div>
                </List.Item>
              )}
            />
          ) : (
            <div className='text-center text-gray-500 py-8'>暂无销售数据</div>
          )}
        </Card>
      </div>
    </Spin>
  );
}
