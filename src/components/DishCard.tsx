import { Card, Button, Tag } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import { message } from 'antd';
import { Dish } from '@/services/api';
import { addItem } from '@/store/cartSlice';

interface DishCardProps {
  dish: Dish;
  onAddToCart?: () => void;
}

export default function DishCard({ dish, onAddToCart }: DishCardProps) {
  const dispatch = useDispatch();

  const handleAddToCart = () => {
    if (dish.stock <= 0) {
      message.warning('该菜品已售罄');
      return;
    }
    dispatch(
      addItem({
        dishId: dish.id,
        dishName: dish.name,
        dishImage: dish.image,
        price: dish.price,
      })
    );
    message.success(`已将"${dish.name}"加入购物车`);
    onAddToCart?.();
  };

  return (
    <Card
      hoverable
      className={`h-full ${dish.stock <= 0 ? 'opacity-60' : ''}`}
      styles={{ body: { padding: 0, height: '100%', display: 'flex', flexDirection: 'column' } }}
      cover={
        <div className='relative h-40 overflow-hidden'>
          <img
            alt={dish.name}
            src={dish.image}
            className='w-full h-full object-cover transition-transform hover:scale-105'
          />
          {dish.stock <= 0 && (
            <div className='absolute inset-0 bg-black/50 flex items-center justify-center'>
              <span className='text-white font-bold text-lg'>已售罄</span>
            </div>
          )}
        </div>
      }
    >
      <div className='flex-1 p-4 flex flex-col'>
        <h3 className='text-lg font-semibold mb-1 truncate'>{dish.name}</h3>
        <p className='text-gray-500 text-sm mb-2 line-clamp-2 flex-1'>{dish.description}</p>
        <div className='flex items-center justify-between mt-auto'>
          <div className='flex items-baseline gap-1'>
            <span className='text-red-500 text-xl font-bold'>¥{dish.price}</span>
            {dish.stock <= 10 && dish.stock > 0 && (
              <Tag color='red' className='text-xs'>仅剩{dish.stock}</Tag>
            )}
          </div>
          <Tag color='orange'>月售 {dish.monthlySales}</Tag>
        </div>
        <Button
          type='primary'
          icon={<PlusOutlined />}
          onClick={handleAddToCart}
          className='w-full mt-3'
          size='large'
          disabled={dish.stock <= 0}
        >
          {dish.stock <= 0 ? '已售罄' : '加入购物车'}
        </Button>
      </div>
    </Card>
  );
}
