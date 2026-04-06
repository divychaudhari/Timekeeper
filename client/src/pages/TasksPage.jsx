import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';

const emptyForm = { clientId: '', projectId: '', date: '', hours: '', description: '' };

export default function TasksPage() {
  const [meta, setMeta] = useState({ clients: [], projects: [] });
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const loadAll = async () => {
    const [metaRes, taskRes] = await Promise.all([api.get('/meta/clients-projects'), api.get('/tasks')]);
    setMeta(metaRes.data);
    setTasks(taskRes.data.tasks);
    setTotal(taskRes.data.totalHours);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const projectOptions = useMemo(
    () => meta.projects.filter((p) => String(p.client_id) === String(form.clientId)),
    [meta.projects, form.clientId]
  );

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      clientId: Number(form.clientId),
      projectId: Number(form.projectId),
      date: form.date,
      hours: Number(form.hours),
      description: form.description
    };
    if (editingId) await api.put(`/tasks/${editingId}`, payload);
    else await api.post('/tasks', payload);

    setForm(emptyForm);
    setEditingId(null);
    await loadAll();
  };

  const onEdit = (t) => {
    setEditingId(t.id);
    setForm({
      clientId: String(t.client_id),
      projectId: String(t.project_id),
      date: t.date,
      hours: t.hours,
      description: t.description
    });
  };

  return (
    <div className="grid lg:grid-cols-3 gap-4">
      <form onSubmit={submit} className="card lg:col-span-1 space-y-2">
        <h3 className="font-bold text-lg">{editingId ? 'Edit Task' : 'Add Task'}</h3>
        <select className="w-full border rounded p-2 bg-transparent" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value, projectId: '' })} required>
          <option value="">Select Client</option>
          {meta.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="w-full border rounded p-2 bg-transparent" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })} required>
          <option value="">Select Project</option>
          {projectOptions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <input className="w-full border rounded p-2 bg-transparent" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
        <input className="w-full border rounded p-2 bg-transparent" type="number" min="0" step="0.25" value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} placeholder="Hours" required />
        <textarea className="w-full border rounded p-2 bg-transparent" rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" />
        <button className="btn bg-blue-600 text-white w-full">{editingId ? 'Update Task' : 'Add Task'}</button>
      </form>

      <div className="card lg:col-span-2 overflow-x-auto">
        <div className="flex justify-between mb-3">
          <h3 className="font-bold text-lg">Task List</h3>
          <div className="font-semibold">Total: {total}h</div>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th>Date</th><th>Client</th><th>Project</th><th>Hours</th><th>Description</th><th></th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id} className="border-b border-slate-100 dark:border-slate-700">
                <td>{t.date}</td>
                <td>{t.client_name}</td>
                <td>{t.project_name}</td>
                <td>{t.hours}</td>
                <td>{t.description}</td>
                <td className="space-x-2">
                  <button className="text-blue-600" onClick={() => onEdit(t)}>Edit</button>
                  <button className="text-red-600" onClick={async () => { await api.delete(`/tasks/${t.id}`); await loadAll(); }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
