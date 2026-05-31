import { useState, useEffect } from 'react';
import { Layout, Tabs, Row, Col, Spin, Empty, Badge, Button } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingCartOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getCategories, getDishes, getHotDishes, Category, Dish } from '@/services/api';
import DishCard from '@/components/DishCard';
import CartSidebar from '@/components/CartSidebar';
import { selectCartCount, openCart } from '@/store/cartSlice';

const { Content } = Layout;

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [hotDishes, setHotDishes] = useState<Dish[]>([]);
  const [allDishes, setAllDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeKey, setActiveKey] = useState<string>('hot');
  const cartCount = useSelector(selectCartCount);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [categoriesData, hotData, allDishesData] = await Promise.all([
        getCategories(),
        getHotDishes(),
        getDishes(),
      ]);
      setCategories(categoriesData);
      setHotDishes(hotData);
      setAllDishes(allDishesData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (dishId: number) => {
    setAllDishes(prev => prev.map(dish => 
      dish.id === dishId && dish.stock > 0 
        ? { ...dish, stock: dish.stock - 1, monthlySales: dish.monthlySales + 1 }
        : dish
    ));
    
    setHotDishes(prev => prev.map(dish => 
      dish.id === dishId && dish.stock > 0 
        ? { ...dish, stock: dish.stock - 1, monthlySales: dish.monthlySales + 1 }
        : dish
    ));
    
    setCategories(prev => prev.map(cat => ({
      ...cat,
      dishes: cat.dishes?.map(dish =>
        dish.id === dishId && dish.stock > 0
          ? { ...dish, stock: dish.stock - 1, monthlySales: dish.monthlySales + 1 }
          : dish
      )
    })));
  };

  const getCategoryDishes = (categoryId: number) => {
    return allDishes.filter(dish => dish.categoryId === categoryId && dish.isActive);
  };

  const tabItems = [
    {
      key: 'hot',
      label: <span className='text-lg px-2'>🔥 热销</span>,
      children: (
        <Row gutter={[24, 24]} className='mt-4'>
          {hotDishes.map((dish) => (
            <Col xs={24} sm={12} md={8} lg={6} key={dish.id}>
              <DishCard dish={dish} onAddToCart={() => handleAddToCart(dish.id)} />
            </Col>
          ))}
          {hotDishes.length === 0 && (
            <Col span={24}>
              <Empty description='暂无热销菜品' className='py-20' />
            </Col>
          )}
        </Row>
      ),
    },
    ...categories.map((category) => ({
      key: String(category.id),
      label: (
        <span className='text-lg px-2'>
          {category.icon} {category.name}
        </span>
      ),
      children: (
        <Row gutter={[24, 24]} className='mt-4'>
          {getCategoryDishes(category.id).map((dish: Dish) => (
            <Col xs={24} sm={12} md={8} lg={6} key={dish.id}>
              <DishCard dish={dish} onAddToCart={() => handleAddToCart(dish.id)} />
            </Col>
          ))}
          {getCategoryDishes(category.id).length === 0 && (
            <Col span={24}>
              <Empty description='暂无菜品' className='py-20' />
            </Col>
          )}
        </Row>
      ),
    })),
  ];

  return (
    <Layout className='min-h-screen bg-gray-50'>
      <header className='bg-white shadow-sm sticky top-0 z-40 px-6 py-4 flex items-center justify-between'>
        <h1 className='text-2xl font-bold text-gray-800'>🍽️ 美味餐厅</h1>
        <div className='flex items-center gap-4'>
          <Button type='link' onClick={() => navigate('/orders')}>
            我的订单
          </Button>
          <Button type='link' icon={<SettingOutlined />} onClick={() => navigate('/admin')}>
            商家后台
          </Button>
          <Badge count={cartCount} size='medium'>
            <Button
              type='primary'
              icon={<ShoppingCartOutlined />}
              onClick={() => dispatch(openCart())}
              size='large'
            >
              购物车
            </Button>
          </Badge>
        </div>
      </header>

      <Content className='p-6'>
        <Spin spinning={loading}>
          {tabItems.length > 0 ? (
            <Tabs activeKey={activeKey} onChange={setActiveKey} items={tabItems} />
          ) : (
            !loading && <Empty description='暂无分类' className='py-20' />
          )}
        </Spin>
      </Content>

      <CartSidebar />
    </Layout>
  );
}
