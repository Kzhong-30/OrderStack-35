import express from 'express';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'treaproject-secret-key-2024';
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = '123456';

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, error: '请输入用户名和密码' });
  }

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = jwt.sign(
      { username, role: 'admin' },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    return res.json({
      success: true,
      data: { token, username, expiresIn: 86400 }
    });
  }

  return res.status(401).json({ success: false, error: '用户名或密码错误' });
});

router.post('/verify', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ success: false, error: '未登录' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { username: string; role: string };
    return res.json({ success: true, data: { username: decoded.username, role: decoded.role } });
  } catch {
    return res.status(401).json({ success: false, error: 'Token 已过期' });
  }
});

router.post('/logout', (req, res) => {
  res.json({ success: true, data: { message: '已退出登录' } });
});

export const authMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ success: false, error: '未登录，请先登录' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { username: string; role: string };
    (req as express.Request & { user: { username: string; role: string } }).user = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, error: 'Token 已过期，请重新登录' });
  }
};

export default router;
