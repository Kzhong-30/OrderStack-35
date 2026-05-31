import { Drawer, Button, Badge, Empty, Divider } from 'antd';
import { DeleteOutlined, ShoppingCartOutlined, MinusOutlined, PlusOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  selectCartItems,
  selectCartTotal,
  selectCartIsOpen,
  selectCartCount,
  addItem,
  removeItem,
  clearItem,
  closeCart,
} from '@/store/cartSlice';

export default function CartSidebar() {
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const isOpen = useSelector(selectCartIsOpen);
  const itemCount = useSelector(selectCartCount);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleCheckout = () => {
    dispatch(closeCart());
    navigate('/checkout');
  };

  return (
    <Drawer
      title={
        <div className='flex items-center gap-2'>
          <ShoppingCartOutlined />
          <span>购物车</span>
          <Badge count={itemCount} size='small' />
        </div>
      }
      placement='right'
      onClose={() => dispatch(closeCart())}
      open={isOpen}
      styles={{ wrapper: { width: 400 } }}
      footer={
        items.length > 0 ? (
          <div className='flex flex-col gap-3'>
            <Divider className='my-2' />
            <div className='flex justify-between items-center px-2'>
              <span className='text-lg'>合计：</span>
              <span className='text-2xl font-bold text-red-500'>¥{total.toFixed(2)}</span>
            </div>
            <Button
              type='primary'
              size='large'
              block
              onClick={handleCheckout}
              disabled={items.length === 0}
            >
              去结算
            </Button>
          </div>
        ) : null
      }
    >
      {items.length === 0 ? (
        <Empty description='购物车是空的' className='mt-20' />
      ) : (
        <div className='space-y-3'>
          {items.map((item) => (
            <div key={item.dishId} className='flex items-center gap-3 p-3 border rounded-lg'>
              <img
                src={item.dishImage}
                alt={item.dishName}
                className='w-14 h-14 rounded object-cover'
              />
              <div className='flex-1 min-w-0'>
                <div className='font-medium truncate'>{item.dishName}</div>
                <div className='flex flex-col gap-1'>
                  <span className='text-red-500 font-semibold'>¥{item.price}</span>
                  <span className='text-gray-400 text-xs'>小计：¥{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              </div>
              <div className='flex items-center gap-2'>
                <Button
                  size='small'
                  icon={<MinusOutlined />}
                  onClick={() => dispatch(removeItem(item.dishId))}
                />
                <span className='w-8 text-center'>{item.quantity}</span>
                <Button
                  size='small'
                  icon={<PlusOutlined />}
                  onClick={() =>
                    dispatch(
                      addItem({
                        dishId: item.dishId,
                        dishName: item.dishName,
                        dishImage: item.dishImage,
                        price: item.price,
                      })
                    )
                  }
                />
              </div>
              <Button
                type='text'
                danger
                icon={<DeleteOutlined />}
                onClick={() => dispatch(clearItem(item.dishId))}
              />
            </div>
          ))}
        </div>
      )}
    </Drawer>
  );
}
