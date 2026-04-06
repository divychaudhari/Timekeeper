import express from 'express';
import dayjs from 'dayjs';
import { authRequired } from '../middleware/auth.js';
import { summarizeDay, validateAction } from '../services/timeService.js';

const ACTIONS = ['DAY_IN', 'LUNCH_OUT', 'LUNCH_IN', 'BREAK_OUT', 'BREAK_IN', 'DAY_OUT'];

export default function timeRoutes(db) {
  const router = express.Router();
  router.use(authRequired);

  router.get('/today', async (req, res) => {
    const today = dayjs().format('YYYY-MM-DD');
    const events = await db.all(
      'SELECT event_type, timestamp FROM time_logs WHERE user_id = ? AND date(timestamp) = ? ORDER BY timestamp ASC',
      [req.user.id, today]
    );
    res.json(summarizeDay(events));
  });

  router.post('/action', async (req, res) => {
    const { action } = req.body;
    if (!ACTIONS.includes(action)) return res.status(400).json({ message: 'Invalid action' });

    const today = dayjs().format('YYYY-MM-DD');
    const events = await db.all(
      'SELECT event_type, timestamp FROM time_logs WHERE user_id = ? AND date(timestamp) = ? ORDER BY timestamp ASC',
      [req.user.id, today]
    );
    const map = Object.fromEntries(events.map((e) => [e.event_type, e.timestamp]));

    const error = validateAction(map, action);
    if (error) return res.status(400).json({ message: error });

    const now = dayjs().toISOString();
    await db.run(
      'INSERT INTO time_logs(user_id, event_type, timestamp) VALUES(?,?,?)',
      [req.user.id, action, now]
    );

    const updated = await db.all(
      'SELECT event_type, timestamp FROM time_logs WHERE user_id = ? AND date(timestamp) = ? ORDER BY timestamp ASC',
      [req.user.id, today]
    );
    res.json(summarizeDay(updated));
  });

  return router;
}
