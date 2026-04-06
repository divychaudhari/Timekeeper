import express from 'express';
import { authRequired } from '../middleware/auth.js';

export default function taskRoutes(db) {
  const router = express.Router();
  router.use(authRequired);

  router.get('/', async (req, res) => {
    const tasks = await db.all(
      `SELECT t.*, c.name as client_name, p.name as project_name
       FROM tasks t
       JOIN clients c ON c.id = t.client_id
       JOIN projects p ON p.id = t.project_id
       WHERE t.user_id = ?
       ORDER BY t.date DESC, t.id DESC`,
      [req.user.id]
    );
    const totalHours = tasks.reduce((acc, t) => acc + Number(t.hours), 0);
    res.json({ tasks, totalHours: Number(totalHours.toFixed(2)) });
  });

  router.post('/', async (req, res) => {
    const { clientId, projectId, date, hours, description } = req.body;
    if (!clientId || !projectId || !date || !hours) {
      return res.status(400).json({ message: 'clientId, projectId, date, hours required' });
    }

    const result = await db.run(
      `INSERT INTO tasks(user_id, client_id, project_id, date, hours, description)
       VALUES(?,?,?,?,?,?)`,
      [req.user.id, clientId, projectId, date, Number(hours), description || '']
    );

    const task = await db.get('SELECT * FROM tasks WHERE id = ?', [result.lastID]);
    res.status(201).json(task);
  });

  router.put('/:id', async (req, res) => {
    const id = req.params.id;
    const { clientId, projectId, date, hours, description } = req.body;

    await db.run(
      `UPDATE tasks SET client_id=?, project_id=?, date=?, hours=?, description=?
       WHERE id=? AND user_id=?`,
      [clientId, projectId, date, Number(hours), description || '', id, req.user.id]
    );

    const task = await db.get('SELECT * FROM tasks WHERE id=? AND user_id=?', [id, req.user.id]);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  });

  router.delete('/:id', async (req, res) => {
    await db.run('DELETE FROM tasks WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ ok: true });
  });

  return router;
}
