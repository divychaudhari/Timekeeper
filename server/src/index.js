import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initDb } from './db.js';
import authRoutes from './routes/auth.js';
import timeRoutes from './routes/time.js';
import taskRoutes from './routes/tasks.js';
import reportRoutes from './routes/reports.js';
import metaRoutes from './routes/meta.js';

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 4000;

const db = await initDb();

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes(db));
app.use('/api/time', timeRoutes(db));
app.use('/api/tasks', taskRoutes(db));
app.use('/api/reports', reportRoutes(db));
app.use('/api/meta', metaRoutes(db));

app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
