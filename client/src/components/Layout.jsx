import { NavLink, Outlet } from 'react-router-dom';
import { ClipboardList, LayoutDashboard, Moon, Sun, User, FileBarChart2 } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'Tasks', icon: ClipboardList },
  { to: '/reports', label: 'Reports', icon: FileBarChart2 },
  { to: '/profile', label: 'Profile', icon: User }
];

export default function Layout() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const { user, logout } = useAuth();

  const toggleDark = () => {
    document.documentElement.classList.toggle('dark');
    setDark((d) => !d);
  };

  return (
    <div className="min-h-screen flex bg-slate-100 dark:bg-slate-900">
      <aside className="w-64 hidden md:flex flex-col p-4 border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <h1 className="text-xl font-bold mb-8">Timekeeper</h1>
        <nav className="space-y-2 flex-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-lg ${
                  isActive ? 'bg-blue-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-700'
                }`
              }
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <button className="btn bg-slate-200 dark:bg-slate-700 mb-2" onClick={toggleDark}>
          {dark ? <Sun className="inline mr-2" size={16} /> : <Moon className="inline mr-2" size={16} />} Dark mode
        </button>
        <button className="btn bg-red-500 text-white" onClick={logout}>Logout</button>
      </aside>
      <main className="flex-1 p-4 md:p-8">
        <div className="mb-4 text-sm text-slate-500">Welcome, {user?.name}</div>
        <Outlet />
      </main>
    </div>
  );
}
