import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export default function authRoutes(db) {
  const router = express.Router();

  router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email, password required' });
    }

    const existing = await db.get('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) return res.status(409).json({ message: 'Email already in use' });

    const hash = await bcrypt.hash(password, 10);
    const result = await db.run(
      'INSERT INTO users(name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, hash]
    );

    const user = { id: result.lastID, name, email };
    const token = jwt.sign(user, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '1d' });
    return res.status(201).json({ token, user });
  });

  router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const payload = { id: user.id, name: user.name, email: user.email };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '1d' });
    return res.json({ token, user: payload });
  });

  return router;
}
