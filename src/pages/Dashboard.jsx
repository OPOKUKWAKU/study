import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Flame, Trophy, Clock, CheckCircle2, Target, Pencil, Check, Zap } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import { useData } from "../context/DataContext";
import { calculateStreaks, minutesThisWeek } from "../lib/streaks";

const COLORS = ["#3b5a96", "#22c55e", "#8b5cf6", "#f59e0b", "#ec4899", "#14b8a6", "#94a3b8"];

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function Dashboard() {
  const { habits, sessions, sessionsForHabit, weeklyGoalHours, setWeeklyGoalHours } = useData();
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(weeklyGoalHours);

  const habitStats = useMemo(
    () =>
      habits.map((h) => {
        const hSessions = sessionsForHabit(h.id);
        return { ...h, ...calculateStreaks(hSessions), sessionCount: hSessions.length };
      }),
    [habits, sessions]
  );

  const longestStreak = Math.max(0, ...habitStats.map((h) => h.longest));
  const currentStreak = Math.max(0, ...habitStats.map((h) => h.current));
  const weekMinutes = minutesThisWeek(sessions);
  const weekHours = weekMinutes / 60;
  const goalProgress = weeklyGoalHours > 0 ? Math.min(100, (weekHours / weeklyGoalHours) * 100) : 0;

  function saveGoal() {
    const value = Number(goalInput);
    if (value > 0) {
      setWeeklyGoalHours(value);
    }
    setEditingGoal(false);
  }

  const last7 = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(undefined, { weekday: "short" });
      const mins = sessions
        .filter((s) => s.date === key)
        .reduce((sum, s) => sum + Number(s.durationMinutes), 0);
      days.push({ day: label, hours: +(mins / 60).toFixed(2), minutes: mins });
    }
    return days;
  }, [sessions]);

  function formatHrsMin(mins) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  }

  const byCategory = useMemo(() => {
    const map = {};
    sessions.forEach((s) => {
      const habit = habits.find((h) => h.id === s.habitId);
      const cat = habit?.category || "Other";
      map[cat] = (map[cat] || 0) + Number(s.durationMinutes);
    });
    return Object.entries(map).map(([name, minutes]) => ({ name, hours: +(minutes / 60).toFixed(2), minutes }));
  }, [sessions, habits]);

  const todayHabits = useMemo(
    () =>
      habits.map((h) => ({
        ...h,
        doneToday: sessions.some((s) => s.habitId === h.id && s.date === todayStr()),
      })),
    [habits, sessions]
  );

  return (
    <Layout title="Dashboard">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard icon={Flame} iconColor="#f97316" label="Current Streak" value={`${currentStreak} days`} sublabel="Keep it up!" />
        <StatCard icon={Trophy} iconColor="#f59e0b" label="Longest Streak" value={`${longestStreak} days`} sublabel="Personal best" />
        <StatCard icon={Clock} iconColor="#3b5a96" label="Study Hours" value={`${weekHours.toFixed(1)} hrs`} sublabel="This week" />
        <StatCard icon={CheckCircle2} iconColor="#22c55e" label="Total Sessions" value={sessions.length} sublabel="All time" />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="col-span-2 bg-white rounded-xl shadow-card border border-slate-100 p-4">
          <div className="text-sm font-semibold text-slate-700 mb-3">Study Time (Last 7 Days)</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={last7} margin={{ left: -20, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f6" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v, name, props) => [formatHrsMin(props.payload.minutes), "Study time"]} />
              <Line type="monotone" dataKey="hours" stroke="#22c55e" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-card border border-slate-100 p-4">
          <div className="text-sm font-semibold text-slate-700 mb-3">Course Chart</div>
          {byCategory.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-xs text-slate-400 text-center px-4">
              Log a session to see your time split by course.
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={byCategory} dataKey="hours" nameKey="name" innerRadius={45} outerRadius={65} paddingAngle={2}>
                    {byCategory.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, name, props) => [formatHrsMin(props.payload.minutes), "Time"]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-1 mt-1 max-h-[70px] overflow-y-auto">
                {byCategory.map((c, i) => (
                  <div key={c.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-slate-500 truncate pr-2">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="truncate">{c.name}</span>
                    </span>
                    <span className="text-slate-400 shrink-0">{formatHrsMin(c.minutes)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-card border border-slate-100 p-4">
          <div className="text-sm font-semibold text-slate-700 mb-3">Today's Habits</div>
          <div className="flex flex-col gap-2.5">
            {todayHabits.map((h) => (
              <div key={h.id} className="flex items-center gap-2.5 text-sm">
                <div
                  className={`w-4 h-4 rounded-[4px] flex items-center justify-center shrink-0 ${
                    h.doneToday ? "bg-brand-green" : "border border-slate-300"
                  }`}
                >
                  {h.doneToday && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                </div>
                <span className={`truncate ${h.doneToday ? "text-slate-400 line-through" : "text-slate-600"}`}>
                  {h.title}
                </span>
              </div>
            ))}
            {todayHabits.length === 0 && (
              <div className="text-xs text-slate-400 py-2">No habits yet.</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-card border border-slate-100 p-4 flex flex-col">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
            <Zap className="w-4 h-4 text-brand-green" />
            Quick Log
          </div>
          <p className="text-xs text-slate-400 mb-3 flex-1">
            Quickly log your study session.
          </p>
          <Link
            to="/sessions"
            className="flex items-center justify-center gap-1.5 bg-navy-900 text-white text-sm font-medium rounded-md px-4 py-2.5 hover:bg-navy-800 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            + Log Session
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-card border border-slate-100 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Target className="w-4 h-4 text-red-400" />
              Upcoming Goal
            </div>
            {!editingGoal && (
              <button
                onClick={() => { setGoalInput(weeklyGoalHours); setEditingGoal(true); }}
                className="text-slate-300 hover:text-slate-500"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {editingGoal ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">Reach</span>
              <input
                type="number"
                min="1"
                autoFocus
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveGoal()}
                className="w-14 border border-slate-200 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/50"
              />
              <span className="text-xs text-slate-500">hrs/week</span>
              <button
                onClick={saveGoal}
                className="flex items-center gap-1 bg-navy-900 text-white text-xs font-medium rounded-md px-2.5 py-1.5 hover:bg-navy-800 transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <>
              <div className="text-xs text-slate-500 mb-3">
                Reach <span className="font-semibold text-slate-700">{weeklyGoalHours} study hours</span> this week
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-green transition-all duration-500"
                  style={{ width: `${goalProgress}%` }}
                />
              </div>
              <div className="text-xs text-slate-400 mt-1.5 text-right">
                {weekHours.toFixed(1)} / {weeklyGoalHours} hrs
              </div>
            </>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <Link
          to="/habits"
          className="bg-white border border-slate-200 text-slate-600 text-sm font-medium rounded-md px-4 py-2.5 hover:bg-slate-50 hover:scale-[1.03] active:scale-[0.97] transition-all"
        >
          Manage Habits
        </Link>
      </div>
    </Layout>
  );
}