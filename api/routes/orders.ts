import express from 'express';
import { Op, fn, col, literal, Transaction } from 'sequelize';
import { Order, OrderItem, Dish, sequelize } from '../models/index.js';
import { authMiddleware } from './auth.js';

const router = express.Router();

const generateOrderNo = () => {
  const now = new Date();
  const timestamp = now.getTime().toString().slice(-8);
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD${timestamp}${random}`;
};

router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const where: Record<string, unknown> = {};

    if (status) {
      where.status = status;
    }

    const orders = await Order.findAll({
      where,
      include: [{ model: OrderItem, as: 'items' }],
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch orders' });
  }
});

router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalResult, orderCount, pendingCount] = await Promise.all([
      Order.findOne({
        where: {
          createdAt: { [Op.gte]: today, [Op.lt]: tomorrow },
          status: { [Op.ne]: 'cancelled' },
        },
        attributes: [[fn('SUM', col('totalAmount')), 'total']],
        raw: true,
      }),
      Order.count({
        where: {
          createdAt: { [Op.gte]: today, [Op.lt]: tomorrow },
          status: { [Op.ne]: 'cancelled' },
        },
      }),
      Order.count({ where: { status: 'pending' } }),
    ]);

    const hotDishes = await OrderItem.findAll({
      attributes: [
        'dishId',
        'dishName',
        'dishImage',
        [fn('SUM', col('quantity')), 'totalQuantity'],
      ],
      include: [{
        model: Order,
        as: 'order',
        where: {
          createdAt: { [Op.gte]: today, [Op.lt]: tomorrow },
          status: { [Op.ne]: 'cancelled' },
        },
        attributes: [],
      }],
      group: ['dishId', 'dishName', 'dishImage'],
      order: [[literal('totalQuantity'), 'DESC']],
      limit: 10,
      raw: true,
    });

    res.json({
      success: true,
      data: {
        todayRevenue: parseFloat((totalResult as { total: number })?.total || '0'),
        todayOrders: orderCount,
        pendingOrders: pendingCount,
        hotDishes,
      },
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch statistics' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [{ model: OrderItem, as: 'items' }],
    });
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch order' });
  }
});

router.post('/', async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { items, address, contactName, contactPhone, remark } = req.body;

    if (!items || items.length === 0) {
      await t.rollback();
      return res.status(400).json({ success: false, error: 'Cart is empty' });
    }

    const dishIds = items.map((item: { dishId: number }) => item.dishId);
    const dishes = await Dish.findAll({
      where: { id: dishIds },
      transaction: t,
    });
    const dishMap = new Map(dishes.map((d) => [d.id, d]));

    for (const item of items) {
      const dish = dishMap.get(item.dishId);
      if (!dish) {
        await t.rollback();
        return res.status(400).json({ success: false, error: `菜品不存在: ${item.dishId}` });
      }
      if (dish.stock < item.quantity) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          error: `菜品"${dish.name}"库存不足（剩余${dish.stock}，需${item.quantity}）`,
        });
      }
    }

    const totalAmount = items.reduce(
      (sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity,
      0
    );

    const order = await Order.create(
      {
        orderNo: generateOrderNo(),
        totalAmount,
        status: 'pending',
        address,
        contactName,
        contactPhone,
        remark,
      },
      { transaction: t }
    );

    const orderItems = items.map(
      (item: { dishId: number; dishName: string; dishImage: string; price: number; quantity: number }) => ({
        orderId: order.id,
        dishId: item.dishId,
        dishName: item.dishName,
        dishImage: item.dishImage,
        price: item.price,
        quantity: item.quantity,
      })
    );

    await OrderItem.bulkCreate(orderItems, { transaction: t });

    for (const item of items) {
      await Dish.increment(
        { monthlySales: item.quantity, stock: -item.quantity },
        { where: { id: item.dishId }, transaction: t }
      );
    }

    await t.commit();

    const orderWithItems = await Order.findByPk(order.id, {
      include: [{ model: OrderItem, as: 'items' }],
    });

    res.json({ success: true, data: orderWithItems });
  } catch (error) {
    await t.rollback();
    console.error('Create order error:', error);
    res.status(500).json({ success: false, error: 'Failed to create order' });
  }
});

router.put('/:id/status', authMiddleware, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { status } = req.body;
    const order = await Order.findByPk(req.params.id, {
      include: [{ model: OrderItem, as: 'items' }],
      transaction: t,
    });

    if (!order) {
      await t.rollback();
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const validTransitions: Record<string, string[]> = {
      pending: ['accepted', 'cancelled'],
      accepted: ['preparing', 'cancelled'],
      preparing: ['delivering'],
      delivering: ['completed'],
    };

    const currentStatus = order.status as string;
    if (!validTransitions[currentStatus]?.includes(status)) {
      await t.rollback();
      return res.status(400).json({ success: false, error: 'Invalid status transition' });
    }

    if (status === 'cancelled' && currentStatus !== 'completed') {
      for (const item of order.items) {
        await Dish.increment(
          { monthlySales: -item.quantity, stock: item.quantity },
          { where: { id: item.dishId }, transaction: t }
        );
      }
    }

    await order.update({ status }, { transaction: t });
    await t.commit();
    
    res.json({ success: true, data: order });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ success: false, error: 'Failed to update order status' });
  }
});

router.put('/:id/cancel', async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [{ model: OrderItem, as: 'items' }],
      transaction: t,
    });
    if (!order) {
      await t.rollback();
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    if (order.status !== 'pending') {
      await t.rollback();
      return res.status(400).json({ success: false, error: 'Only pending orders can be cancelled' });
    }

    await order.update({ status: 'cancelled' }, { transaction: t });

    for (const item of order.items) {
      await Dish.increment(
        { monthlySales: -item.quantity, stock: item.quantity },
        { where: { id: item.dishId }, transaction: t }
      );
    }

    await t.commit();
    res.json({ success: true, data: order });
  } catch (error) {
    await t.rollback();
    console.error('Cancel order error:', error);
    res.status(500).json({ success: false, error: 'Failed to cancel order' });
  }
});

export default router;
