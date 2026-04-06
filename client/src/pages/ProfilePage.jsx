import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();
  return (
    <div className="card max-w-xl">
      <h2 className="text-xl font-bold mb-3">Profile</h2>
      <p><strong>Name:</strong> {user?.name}</p>
      <p><strong>Email:</strong> {user?.email}</p>
      <p className="text-sm text-slate-500 mt-4">JWT session-based authentication enabled.</p>
    </div>
  );
}
