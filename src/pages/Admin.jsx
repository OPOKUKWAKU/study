import { useEffect, useMemo, useState } from "react";
import { Users, ListChecks, Clock, Activity, Search, ShieldCheck, Shield, Trash2 } from "lucide-react";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";

export default function Admin() {
  const { token, user: currentUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);

  const apiFetch = async (url, options = {}) => {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });
    if (res.status === 204) return null;
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  };

  async function loadAll() {
    try {
      setLoading(true);
      setError("");
      const [statsData, usersData] = await Promise.all([
        apiFetch("/api/admin/stats"),
        apiFetch("/api/admin/users"),
      ]);
      setStats(statsData);
      setUsers(usersData);
    } catch (err) {
      setError(err.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function toggleRole(u) {
    const nextRole = u.role === "admin" ? "user" : "admin";
    setBusyId(u.id);
    setError("");
    try {
      const updated = await apiFetch(`/api/admin/users/${u.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: nextRole }),
      });
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, role: updated.role } : x)));
    } catch (err) {
      setError(err.message || "Failed to update role.");
    } finally {
      setBusyId(null);
    }
  }

  async function removeUser(u) {
    if (!window.confirm(`Delete "${u.name}"? This removes all of their habits and sessions too.`)) {
      return;
    }
    setBusyId(u.id);
    setError("");
    try {
      await apiFetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
    } catch (err) {
      setError(err.message || "Failed to delete user.");
    } finally {
      setBusyId(null);
    }
  }

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  return (
    <Layout title="Admin">
      {error && (
        <div className="mb-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg px-4 py-2.5">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        <StatCard icon={Users} iconColor="#3b5a96" label="Total Users" value={stats?.userCount ?? "—"} sublabel="All accounts" />
        <StatCard icon={ListChecks} iconColor="#22c55e" label="Total Habits" value={stats?.habitCount ?? "—"} sublabel="Across all users" />
        <StatCard icon={Clock} iconColor="#8b5cf6" label="Total Sessions" value={stats?.sessionCount ?? "—"} sublabel="Logged all-time" />
        <StatCard icon={Activity} iconColor="#f59e0b" label="Study Hours" value={stats?.totalHours ?? "—"} sublabel="Across the platform" />
        <StatCard icon={ShieldCheck} iconColor="#ec4899" label="Active Today" value={stats?.activeToday ?? "—"} sublabel="Logged a session today" />
      </div>

      <div className="bg-white rounded-xl shadow-card border border-slate-100 overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-4 border-b border-slate-100">
          <div className="text-sm font-semibold text-slate-700">Users</div>
          <div className="relative w-full max-w-xs">
            <Search className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email"
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green/50"
            />
          </div>
        </div>

        {loading ? (
          <div className="px-5 py-10 text-center text-sm text-slate-400">Loading users…</div>
        ) : filteredUsers.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-400">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400 uppercase tracking-wide border-b border-slate-100">
                  <th className="px-4 sm:px-5 py-2.5 font-medium">Name</th>
                  <th className="px-4 sm:px-5 py-2.5 font-medium">Email</th>
                  <th className="px-4 sm:px-5 py-2.5 font-medium">Role</th>
                  <th className="px-4 sm:px-5 py-2.5 font-medium">Habits</th>
                  <th className="px-4 sm:px-5 py-2.5 font-medium">Sessions</th>
                  <th className="px-4 sm:px-5 py-2.5 font-medium">Hours</th>
                  <th className="px-4 sm:px-5 py-2.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 sm:px-5 py-3 font-medium text-slate-700 whitespace-nowrap">
                      {u.name}
                      {u.id === currentUser?.id && (
                        <span className="ml-1.5 text-xs font-normal text-slate-400">(you)</span>
                      )}
                    </td>
                    <td className="px-4 sm:px-5 py-3 text-slate-500 whitespace-nowrap">{u.email}</td>
                    <td className="px-4 sm:px-5 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                          u.role === "admin"
                            ? "bg-navy-900/10 text-navy-900"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {u.role === "admin" ? <ShieldCheck className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 sm:px-5 py-3 text-slate-500">{u.habitCount}</td>
                    <td className="px-4 sm:px-5 py-3 text-slate-500">{u.sessionCount}</td>
                    <td className="px-4 sm:px-5 py-3 text-slate-500">{u.totalHours}</td>
                    <td className="px-4 sm:px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          disabled={busyId === u.id || u.id === currentUser?.id}
                          onClick={() => toggleRole(u)}
                          className="text-xs font-medium text-navy-900 border border-slate-200 rounded-md px-2.5 py-1.5 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          {u.role === "admin" ? "Demote" : "Promote"}
                        </button>
                        <button
                          disabled={busyId === u.id || u.id === currentUser?.id}
                          onClick={() => removeUser(u)}
                          className="text-slate-400 hover:text-red-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                          aria-label={`Delete ${u.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
