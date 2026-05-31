import { Category, Dish } from '../models/index.js';

const seedData = async () => {
  const categoryNames = ['主食', '小吃', '饮品'];
  const categoryIcons = ['🍚', '🍟', '🥤'];

  const categoryMap: Record<string, number> = {};
  for (let i = 0; i < categoryNames.length; i++) {
    const cat = await Category.create({
      name: categoryNames[i],
      icon: categoryIcons[i],
      sort: i + 1,
    });
    const catData = cat.toJSON();
    categoryMap[categoryNames[i]] = catData.id;
  }

  const dishes = [
    { name: '招牌红烧肉', price: 38, image: 'https://images.unsplash.com/photo-1623653387945-2fd25214f8fc?w=400&h=300&fit=crop', description: '精选五花肉，肥而不腻', monthlySales: 856, stock: 50, category: '主食' },
    { name: '糖醋排骨', price: 42, image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=300&fit=crop', description: '酸甜可口，外酥里嫩', monthlySales: 789, stock: 40, category: '主食' },
    { name: '宫保鸡丁', price: 32, image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400&h=300&fit=crop', description: '经典川菜，麻辣鲜香', monthlySales: 912, stock: 60, category: '主食' },
    { name: '蛋炒饭', price: 16, image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&h=300&fit=crop', description: '粒粒分明，香气四溢', monthlySales: 1045, stock: 100, category: '主食' },
    { name: '扬州炒饭', price: 22, image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400&h=300&fit=crop', description: '配料丰富，色香味俱全', monthlySales: 678, stock: 80, category: '主食' },
    { name: '牛肉面', price: 28, image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop', description: '大块牛肉，汤浓味美', monthlySales: 598, stock: 50, category: '主食' },
    { name: '炸鸡腿', price: 12, image: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=400&h=300&fit=crop', description: '外酥里嫩，金黄诱人', monthlySales: 1267, stock: 100, category: '小吃' },
    { name: '薯条', price: 8, image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=300&fit=crop', description: '香脆可口，现炸现卖', monthlySales: 1523, stock: 150, category: '小吃' },
    { name: '鸡米花', price: 15, image: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400&h=300&fit=crop', description: '小巧精致，一口一个', monthlySales: 945, stock: 80, category: '小吃' },
    { name: '可乐', price: 5, image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&h=300&fit=crop', description: '冰爽解渴', monthlySales: 1892, stock: 200, category: '饮品' },
    { name: '柠檬茶', price: 8, image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop', description: '清新柠檬，酸甜可口', monthlySales: 1454, stock: 150, category: '饮品' },
    { name: '奶茶', price: 12, image: 'https://images.unsplash.com/photo-1558857563-b371033873b8?w=400&h=300&fit=crop', description: '香浓丝滑，经典味道', monthlySales: 1789, stock: 120, category: '饮品' },
  ];

  for (const dish of dishes) {
    await Dish.create({
      name: dish.name,
      price: dish.price,
      image: dish.image,
      description: dish.description,
      monthlySales: dish.monthlySales,
      stock: dish.stock,
      isActive: true,
      categoryId: categoryMap[dish.category],
    });
  }

  console.log('Seed data inserted successfully');
};

export default seedData;
