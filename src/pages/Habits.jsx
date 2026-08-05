import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import Layout from "../components/Layout";
import { useData } from "../context/DataContext";
import { calculateStreaks, daysLoggedThisWeek } from "../lib/streaks";
import { COURSES } from "../lib/courses";

const EMPTY_FORM = { title: "", category: COURSES[0], targetPerWeek: 3 };

export default function Habits() {
  const { habits, addHabit, updateHabit, deleteHabit, sessionsForHabit } = useData();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowForm(true);
  }

  function openEdit(habit) {
    setEditingId(habit.id);
    setForm({
      title: habit.title,
      category: habit.category,
      targetPerWeek: habit.targetPerWeek || 3,
    });
    setError("");
    setShowForm(true);
  }

  // Same title + category counts as a duplicate; the same title under a
  // different category is allowed (e.g. "Practice problems" for both Math and Physics).
  function isDuplicate(title, category) {
    return habits.some(
      (h) =>
        h.id !== editingId &&
        h.title.trim().toLowerCase() === title.trim().toLowerCase() &&
        h.category === category
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.title.trim()) return;

    if (isDuplicate(form.title, form.category)) {
      setError(`You already have a "${form.category}" habit named "${form.title.trim()}".`);
      return;
    }

    if (editingId) {
      updateHabit(editingId, form);
    } else {
      addHabit(form);
    }
    setShowForm(false);
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  function handleDelete(id) {
    if (confirm("Delete this habit and all its logged sessions?")) {
      deleteHabit(id);
    }
  }

  return (
    <Layout title="Habits">
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-slate-500">Create and manage the habits you're tracking.</p>
        <button
          onClick={openNew}
          className="flex items-center gap-1.5 bg-navy-900 text-white text-sm font-medium rounded-md px-4 py-2 hover:bg-navy-800 hover:scale-[1.03] active:scale-[0.97] transition-all"
        >
          <Plus className="w-4 h-4" /> Add Habit
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-card border border-slate-100 p-5 mb-5">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-semibold text-slate-700">
              {editingId ? "Edit habit" : "New habit"}
            </div>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] uppercase tracking-wide text-slate-400">Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="border border-slate-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/50"
                placeholder="e.g. Read 20 pages"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[11px] uppercase tracking-wide text-slate-400">Course</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="border border-slate-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/50 bg-white"
              >
                {COURSES.map((course) => (
                  <option key={course} value={course}>{course}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[11px] uppercase tracking-wide text-slate-400">Times per week</label>
              <select
                value={form.targetPerWeek}
                onChange={(e) => setForm({ ...form, targetPerWeek: Number(e.target.value) })}
                className="border border-slate-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/50 bg-white"
              >
                {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <option key={n} value={n}>{n}x / week{n === 7 ? " (daily)" : ""}</option>
                ))}
              </select>
            </div>
            {error && <div className="col-span-3 text-xs text-red-500">{error}</div>}

            <div className="col-span-3 flex gap-2 mt-1">
              <button
                type="submit"
                className="bg-navy-900 text-white text-sm font-medium rounded-md px-4 py-2 hover:bg-navy-800 hover:scale-[1.03] active:scale-[0.97] transition-all"
              >
                {editingId ? "Save changes" : "Save habit"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="border border-slate-200 text-slate-600 text-sm font-medium rounded-md px-4 py-2 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-card border border-slate-100 divide-y divide-slate-100">
        {habits.map((h) => {
          const hSessions = sessionsForHabit(h.id);
          const { current } = calculateStreaks(hSessions);
          const target = h.targetPerWeek || 3;
          const done = daysLoggedThisWeek(hSessions);
          const progress = Math.min(100, (done / target) * 100);
          const metTarget = done >= target;
          return (
            <div
              key={h.id}
              onClick={() => navigate(`/sessions?habit=${h.id}`)}
              className="flex items-center justify-between px-5 py-4 transition-colors hover:bg-slate-50 cursor-pointer gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-slate-800">{h.title}</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {h.category} &middot; Streak: {current} days
                </div>
                <div className="flex items-center gap-2 mt-2 max-w-[220px]">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${metTarget ? "bg-brand-green" : "bg-slate-300"}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className={`text-[11px] shrink-0 ${metTarget ? "text-brand-green font-medium" : "text-slate-400"}`}>
                    {done}/{target} this week
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={(e) => { e.stopPropagation(); openEdit(h); }}
                  className="text-slate-400 hover:text-slate-700 hover:scale-110 transition-all"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(h.id); }}
                  className="text-slate-400 hover:text-red-500 hover:scale-110 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
        {habits.length === 0 && (
          <div className="px-5 py-8 text-center text-sm text-slate-400">
            No habits yet — click "Add Habit" to create your first one.
          </div>
        )}
      </div>
    </Layout>
  );
}