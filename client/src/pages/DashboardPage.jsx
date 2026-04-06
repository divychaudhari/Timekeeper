import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';

dayjs.extend(duration);

const actionButtons = [
  ['DAY_IN', 'Start Day', 'bg-green-600'],
  ['LUNCH_OUT', 'Start Lunch', 'bg-amber-500'],
  ['LUNCH_IN', 'End Lunch', 'bg-amber-600'],
  ['BREAK_OUT', 'Start Break', 'bg-indigo-500'],
  ['BREAK_IN', 'End Break', 'bg-indigo-600'],
  ['DAY_OUT', 'End Day', 'bg-red-600']
];

export default function DashboardPage() {
  const [today, setToday] = useState({});
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState('');

  const load = async () => {
    const { data } = await api.get('/time/today');
    setToday(data);
  };

  useEffect(() => {
    load();
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const activeDuration = useMemo(() => {
    if (!today.activeSince) return '00:00:00';
    const sec = dayjs(now).diff(dayjs(today.activeSince), 'second');
    const d = dayjs.duration(Math.max(sec, 0), 'seconds');
    return `${String(d.hours()).padStart(2, '0')}:${String(d.minutes()).padStart(2, '0')}:${String(d.seconds()).padStart(2, '0')}`;
  }, [now, today.activeSince]);

  const performAction = async (action) => {
    try {
      setError('');
      const { data } = await api.post('/time/action', { action });
      setToday(data);
    } catch (e) {
      setError(e.response?.data?.message || 'Action failed');
    }
  };

  const entries = [
    ['Day IN', today.dayIn],
    ['Lunch OUT', today.lunchOut],
    ['Lunch IN', today.lunchIn],
    ['Break OUT', today.breakOut],
    ['Break IN', today.breakIn],
    ['Day OUT', today.dayOut]
  ];

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-3 gap-4">
        {entries.map(([label, value]) => (
          <div key={label} className="card">
            <div className="text-slate-500 text-sm">{label}</div>
            <div className="text-lg font-semibold">{value ? dayjs(value).format('hh:mm:ss A') : '--:--:--'}</div>
          </div>
        ))}
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-slate-500 text-sm">Active Session Timer</div>
          <div className="text-3xl font-bold">{activeDuration}</div>
          <div className="text-sm text-slate-500">Active: {today.activeSession || 'none'}</div>
        </div>
        <div>
          <div className="text-slate-500 text-sm">Total Worked Hours</div>
          <div className="text-3xl font-bold">{today.totalHours || 0}h</div>
        </div>
      </div>

      <div className="card">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {actionButtons.map(([action, label, color]) => (
            <button key={action} className={`btn text-white ${color}`} onClick={() => performAction(action)}>
              {label}
            </button>
          ))}
        </div>
        {error && <p className="text-red-500 mt-3 text-sm">{error}</p>}
      </div>
    </div>
  );
}
