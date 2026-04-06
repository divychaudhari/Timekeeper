import express from 'express';
import { stringify } from 'csv-stringify/sync';
import { authRequired } from '../middleware/auth.js';

export default function reportRoutes(db) {
  const router = express.Router();
  router.use(authRequired);

  router.get('/', async (req, res) => {
    const { from, to, clientId, projectId } = req.query;
    const filters = ['t.user_id = ?'];
    const params = [req.user.id];

    if (from) {
      filters.push('t.date >= ?');
      params.push(from);
    }
    if (to) {
      filters.push('t.date <= ?');
      params.push(to);
    }
    if (clientId) {
      filters.push('t.client_id = ?');
      params.push(clientId);
    }
    if (projectId) {
      filters.push('t.project_id = ?');
      params.push(projectId);
    }

    const where = filters.join(' AND ');

    const rows = await db.all(
      `SELECT t.date, t.hours, t.description, c.name as client_name, p.name as project_name
       FROM tasks t
       JOIN clients c ON c.id=t.client_id
       JOIN projects p ON p.id=t.project_id
       WHERE ${where}
       ORDER BY t.date ASC`,
      params
    );

    const totalHours = rows.reduce((acc, row) => acc + Number(row.hours), 0);

    const breakdown = rows.reduce((acc, row) => {
      const key = `${row.client_name} • ${row.project_name}`;
      acc[key] = (acc[key] || 0) + Number(row.hours);
      return acc;
    }, {});

    res.json({
      totalHours: Number(totalHours.toFixed(2)),
      tasks: rows,
      breakdown: Object.entries(breakdown).map(([label, value]) => ({ label, hours: Number(value.toFixed(2)) }))
    });
  });

  router.get('/export.csv', async (req, res) => {
    const { from, to } = req.query;
    const rows = await db.all(
      `SELECT t.date, c.name as client, p.name as project, t.hours, t.description
       FROM tasks t
       JOIN clients c ON c.id=t.client_id
       JOIN projects p ON p.id=t.project_id
       WHERE t.user_id = ?
       AND (? IS NULL OR t.date >= ?)
       AND (? IS NULL OR t.date <= ?)
       ORDER BY t.date ASC`,
      [req.user.id, from || null, from || null, to || null, to || null]
    );

    const csv = stringify(rows, { header: true });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="timekeeper-report.csv"');
    res.send(csv);
  });

  return router;
}
