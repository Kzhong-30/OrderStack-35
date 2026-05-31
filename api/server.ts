import app from './app.js';
import { sequelize, Category } from './models/index.js';
import seedData from './config/seed.js';

const PORT = process.env.PORT || 3002;

const initDatabase = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('Database synchronized');

    const categoryCount = await Category.count();
    if (categoryCount === 0) {
      await seedData();
      console.log('Database seeded');
    }
  } catch (error) {
    console.error('Database initialization error:', error);
  }
};

let server: Awaited<ReturnType<typeof app.listen>> | null = null;

initDatabase().then(() => {
  server = app.listen(PORT, () => {
    console.log(`Server ready on port ${PORT}`);
  });
});

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received');
  if (server) {
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received');
  if (server) {
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
});

export default app;
