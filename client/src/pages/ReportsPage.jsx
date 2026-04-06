import { useEffect, useMemo, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import api from '../api/client';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function ReportsPage() {
  const [meta, setMeta] = useState({ clients: [], projects: [] });
  const [filters, setFilters] = useState({ from: '', to: '', clientId: '', projectId: '' });
  const [report, setReport] = useState({ totalHours: 0, tasks: [], breakdown: [] });

  const loadMeta = async () => {
    const { data } = await api.get('/meta/clients-projects');
    setMeta(data);
  };

  const runReport = async () => {
    const { data } = await api.get('/reports', { params: filters });
    setReport(data);
  };

  useEffect(() => {
    loadMeta();
    runReport();
  }, []);

  const projectOptions = useMemo(
    () => meta.projects.filter((p) => !filters.clientId || String(p.client_id) === String(filters.clientId)),
    [meta.projects, filters.clientId]
  );

  const chartData = {
    labels: report.breakdown.map((b) => b.label),
    datasets: [{ label: 'Hours', data: report.breakdown.map((b) => b.hours), backgroundColor: '#2563eb' }]
  };

  const exportCsv = async () => {
    const token = localStorage.getItem('tk_token');
    const query = new URLSearchParams({ from: filters.from, to: filters.to }).toString();
    const res = await fetch(`http://localhost:4000/api/reports/export.csv?${query}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'timekeeper-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="card grid md:grid-cols-6 gap-2">
        <input className="border rounded p-2 bg-transparent" type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} />
        <input className="border rounded p-2 bg-transparent" type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} />
        <select className="border rounded p-2 bg-transparent" value={filters.clientId} onChange={(e) => setFilters({ ...filters, clientId: e.target.value, projectId: '' })}>
          <option value="">All Clients</option>
          {meta.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="border rounded p-2 bg-transparent" value={filters.projectId} onChange={(e) => setFilters({ ...filters, projectId: e.target.value })}>
          <option value="">All Projects</option>
          {projectOptions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <button className="btn bg-blue-600 text-white" onClick={runReport}>Apply Filters</button>
        <button className="btn bg-emerald-600 text-white" onClick={exportCsv}>Export CSV</button>
      </div>

      <div className="card">
        <h3 className="font-bold text-lg mb-2">Total Hours: {report.totalHours}</h3>
        <div className="max-w-3xl">
          <Bar data={chartData} />
        </div>
      </div>

      <div className="card overflow-x-auto">
        <h3 className="font-bold text-lg mb-2">Task Breakdown</h3>
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b"><th>Date</th><th>Client</th><th>Project</th><th>Hours</th><th>Description</th></tr></thead>
          <tbody>
            {report.tasks.map((r, i) => (
              <tr key={i} className="border-b border-slate-100 dark:border-slate-700">
                <td>{r.date}</td><td>{r.client_name}</td><td>{r.project_name}</td><td>{r.hours}</td><td>{r.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
