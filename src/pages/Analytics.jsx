import { useMemo, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { CalendarSearch } from "lucide-react";
import Layout from "../components/Layout";
import { useData } from "../context/DataContext";
import { totalMinutes } from "../lib/streaks";

const COLORS = ["#3b5a96", "#22c55e", "#8b5cf6", "#f59e0b", "#ec4899", "#14b8a6", "#94a3b8"];

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function formatHrsMin(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export default function Analytics() {
  const { habits, sessions } = useData();
  const [lookupDate, setLookupDate] = useState(todayStr());

  const byCategory = useMemo(() => {
    const map = {};
    sessions.forEach((s) => {
      const habit = habits.find((h) => h.id === s.habitId);
      const cat = habit?.category || "Other";
      map[cat] = (map[cat] || 0) + Number(s.durationMinutes);
    });
    return Object.entries(map).map(([name, minutes]) => ({ name, hours: +(minutes / 60).toFixed(2), minutes }));
  }, [sessions, habits]);

  const byWeek = useMemo(() => {
    const weeks = {};
    sessions.forEach((s) => {
      const d = new Date(s.date);
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      const key = weekStart.toISOString().slice(0, 10);
      weeks[key] = (weeks[key] || 0) + Number(s.durationMinutes);
    });
    return Object.entries(weeks)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .slice(-6)
      .map(([week, minutes]) => ({
        week: new Date(week).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        hours: +(minutes / 60).toFixed(2),
        minutes,
      }));
  }, [sessions]);

  const totalMins = totalMinutes(sessions);
  const avgSession = sessions.length
    ? Math.round(totalMinutes(sessions) / sessions.length)
    : 0;

  const dayLookup = useMemo(() => {
    const daySessions = sessions.filter((s) => s.date === lookupDate);
    const minutes = totalMinutes(daySessions);
    return {
      sessions: daySessions,
      minutes,
    };
  }, [sessions, lookupDate]);

  return (
    <Layout title="Analytics">
      <div className="bg-white rounded-xl shadow-card border border-slate-100 p-4 mb-5">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <CalendarSearch className="w-4 h-4 text-slate-400" />
            Look up a day
          </div>
          <input
            type="date"
            value={lookupDate}
            onChange={(e) => setLookupDate(e.target.value)}
            max={todayStr()}
            className="border border-slate-200 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/50"
          />
        </div>

        {dayLookup.sessions.length === 0 ? (
          <div className="text-sm text-slate-400 py-2">
            No sessions logged on {new Date(lookupDate).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}.
          </div>
        ) : (
          <>
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-2xl font-bold text-slate-800">{formatHrsMin(dayLookup.minutes)}</span>
              <span className="text-xs text-slate-400">
                across {dayLookup.sessions.length} session{dayLookup.sessions.length > 1 ? "s" : ""}
              </span>
            </div>
            <div className="flex flex-col divide-y divide-slate-100">
              {dayLookup.sessions.map((s) => {
                const habit = habits.find((h) => h.id === s.habitId);
                return (
                  <div key={s.id} className="flex items-start justify-between py-2.5 text-sm gap-3">
                    <div className="min-w-0">
                      <div className="text-slate-700 font-medium">{habit?.title || "Deleted habit"}</div>
                      {s.notes && (
                        <div className="text-xs text-slate-400 mt-0.5">{s.notes}</div>
                      )}
                    </div>
                    <span className="text-slate-400 text-xs shrink-0">{s.durationMinutes} min</span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-2 gap-5 mb-5">
        <div className="bg-white rounded-xl shadow-card border border-slate-100 p-4">
          <div className="text-sm font-semibold text-slate-700 mb-3">Course Chart</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={byCategory} dataKey="hours" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={2}>
                {byCategory.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v, name, props) => [formatHrsMin(props.payload.minutes), "Time"]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 mt-2">
            {byCategory.map((c, i) => (
              <div key={c.name} className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                {c.name} &middot; {formatHrsMin(c.minutes)}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-card border border-slate-100 p-4">
          <div className="text-sm font-semibold text-slate-700 mb-3">Summary</div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex flex-col">
              <span className="text-xs text-slate-400">Total sessions</span>
              <span className="text-lg font-bold text-slate-800">{sessions.length}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-slate-400">Total study hours</span>
              <span className="text-lg font-bold text-slate-800">{formatHrsMin(totalMins)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-slate-400">Avg. session length</span>
              <span className="text-lg font-bold text-slate-800">{avgSession} min</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-slate-400">Active habits</span>
              <span className="text-lg font-bold text-slate-800">{habits.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-card border border-slate-100 p-4">
        <div className="text-sm font-semibold text-slate-700 mb-3">Study Hours Over Time (weekly)</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={byWeek}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef1f6" />
            <XAxis dataKey="week" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v, name, props) => [formatHrsMin(props.payload.minutes), "Study time"]} />
            <Bar dataKey="hours" fill="#22c55e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Layout>
  );
}