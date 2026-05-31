import express from 'express';
import { Op } from 'sequelize';
import { Dish, Category } from '../models/index.js';
import { authMiddleware } from './auth.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { categoryId, isActive } = req.query;
    const where: Record<string, unknown> = {};

    if (categoryId) {
      where.categoryId = categoryId;
    }
    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const dishes = await Dish.findAll({
      where,
      include: [{ model: Category, as: 'category' }],
      order: [['monthlySales', 'DESC']],
    });
    res.json({ success: true, data: dishes });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch dishes' });
  }
});

router.get('/hot', async (req, res) => {
  try {
    const dishes = await Dish.findAll({
      where: { isActive: true },
      order: [['monthlySales', 'DESC']],
      limit: 10,
      include: [{ model: Category, as: 'category' }],
    });
    res.json({ success: true, data: dishes });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch hot dishes' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const dish = await Dish.findByPk(req.params.id, {
      include: [{ model: Category, as: 'category' }],
    });
    if (!dish) {
      return res.status(404).json({ success: false, error: 'Dish not found' });
    }
    res.json({ success: true, data: dish });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch dish' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, price, categoryId } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ success: false, error: '菜品名称不能为空' });
    }
    if (price === undefined || price === null || typeof price !== 'number' || price < 0) {
      return res.status(400).json({ success: false, error: '价格必须为非负数字' });
    }
    if (!categoryId || typeof categoryId !== 'number') {
      return res.status(400).json({ success: false, error: '分类ID不能为空' });
    }

    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(400).json({ success: false, error: '分类不存在' });
    }

    const dish = await Dish.create(req.body);
    res.json({ success: true, data: dish });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to create dish' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const dish = await Dish.findByPk(req.params.id);
    if (!dish) {
      return res.status(404).json({ success: false, error: 'Dish not found' });
    }
    await dish.update(req.body);
    res.json({ success: true, data: dish });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update dish' });
  }
});

router.patch('/:id/toggle', authMiddleware, async (req, res) => {
  try {
    const dish = await Dish.findByPk(req.params.id);
    if (!dish) {
      return res.status(404).json({ success: false, error: 'Dish not found' });
    }
    await dish.update({ isActive: !dish.isActive });
    res.json({ success: true, data: dish });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to toggle dish status' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const dish = await Dish.findByPk(req.params.id);
    if (!dish) {
      return res.status(404).json({ success: false, error: 'Dish not found' });
    }
    await dish.destroy();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete dish' });
  }
});

export default router;
