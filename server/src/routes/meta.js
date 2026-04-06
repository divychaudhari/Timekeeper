import express from 'express';

export default function metaRoutes(db) {
  const router = express.Router();

  router.get('/clients-projects', async (_req, res) => {
    const clients = await db.all('SELECT * FROM clients ORDER BY name');
    const projects = await db.all('SELECT * FROM projects ORDER BY name');
    res.json({ clients, projects });
  });

  return router;
}
