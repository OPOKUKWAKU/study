import { useState, useEffect, useRef, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Play, CheckCircle2 } from "lucide-react";
import Layout from "../components/Layout";
import { useData } from "../context/DataContext";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function formatElapsed(totalSeconds) {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const s = (totalSeconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

const OPEN_MESSAGES = [
  { min: 0, text: "Let's get started \u2014 you've got this." },
  { min: 5, text: "Good, you're in it now. Keep going." },
  { min: 15, text: "Solid focus so far. Nice work." },
  { min: 30, text: "That's real momentum \u2014 keep it up." },
  { min: 60, text: "Over an hour in. Impressive focus." },
  { min: 90, text: "Long session \u2014 remember to take a break soon." },
];

function getOpenMessage(elapsedSeconds) {
  const minutes = elapsedSeconds / 60;
  let message = OPEN_MESSAGES[0].text;
  for (const m of OPEN_MESSAGES) {
    if (minutes >= m.min) message = m.text;
  }
  return message;
}

function getCountdownMessage(elapsedSeconds, targetSeconds) {
  if (targetSeconds <= 0) return "";
  const remaining = targetSeconds - elapsedSeconds;
  if (remaining < 0) {
    return "You hit your target \u2014 anything extra is a bonus.";
  }
  const progress = elapsedSeconds / targetSeconds;
  if (progress < 0.1) return "Let's get started \u2014 you've got this.";
  if (progress < 0.5) return "Good pace, keep going.";
  if (progress < 0.8) return "Halfway there \u2014 stay with it.";
  if (progress < 1) return "Almost there \u2014 finish strong.";
  return "You made it \u2014 nice work.";
}

export default function Sessions() {
  const { habits, sessions, addSession } = useData();
  const [searchParams] = useSearchParams();
  const preselectedHabit = searchParams.get("habit");
  const [habitId, setHabitId] = useState(
    (preselectedHabit && habits.some((h) => h.id === preselectedHabit))
      ? preselectedHabit
      : habits[0]?.id || ""
  );
  const [hours, setHours] = useState("00");
  const [minutes, setMinutes] = useState("00");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const duration = (Number(hours) || 0) * 60 + (Number(minutes) || 0);

  function clampHours(val) {
    const digits = val.replace(/\D/g, "").slice(0, 2);
    if (digits === "") return "";
    return String(Math.min(23, Number(digits)));
  }

  function clampMinutes(val) {
    const digits = val.replace(/\D/g, "").slice(0, 2);
    if (digits === "") return "";
    return String(Math.min(59, Number(digits)));
  }

  function padTwo(val) {
    if (val === "") return "00";
    return val.padStart(2, "0");
  }

  // Keep habit selection in sync if the user clicks a different habit on the Habits page
  // and lands here again with a new ?habit= param, without a full page reload.
  useEffect(() => {
    if (preselectedHabit && habits.some((h) => h.id === preselectedHabit)) {
      setHabitId(preselectedHabit);
    }
  }, [preselectedHabit]);

  // Timer state: measures elapsed time itself rather than trusting a typed number.
  const [timerMode, setTimerMode] = useState("stopwatch"); // "stopwatch" (open-ended) | "countdown" (pace to a goal)
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [targetSeconds, setTargetSeconds] = useState(null); // captured from `duration` when countdown starts
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isTimerRunning) {
      intervalRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isTimerRunning]);

  function startTimer() {
    if (timerMode === "countdown") {
      const target = duration;
      if (!target || target <= 0) {
        setError("Enter a target duration first, then start the timer.");
        return;
      }
      setTargetSeconds(target * 60);
    }
    setError("");
    setElapsedSeconds(0);
    setIsTimerRunning(true);
  }

  function stopTimer() {
    setIsTimerRunning(false);
    const totalMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
    setHours(padTwo(String(Math.floor(totalMinutes / 60))));
    setMinutes(padTwo(String(totalMinutes % 60)));
    setTargetSeconds(null);
  }

  const remainingSeconds = targetSeconds !== null ? targetSeconds - elapsedSeconds : null;
  const isOvertime = remainingSeconds !== null && remainingSeconds < 0;

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!habitId) {
      setError("Create a habit first, then log a session against it.");
      return;
    }
    if (!duration || duration <= 0) {
      setError("Enter a duration greater than 0 minutes, or use the timer.");
      return;
    }
    addSession({ habitId, durationMinutes: duration, date: todayStr(), notes });
    setHours("00");
    setMinutes("00");
    setNotes("");
    setElapsedSeconds(0);
  }

  const sorted = [...sessions].sort((a, b) => (a.date < b.date ? 1 : -1));

  function dateLabel(dateStr) {
    const today = todayStr();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    if (dateStr === today) return "Today";
    if (dateStr === yesterdayStr) return "Yesterday";
    return new Date(dateStr).toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  }

  const groupedSessions = useMemo(() => {
    const groups = [];
    let currentDate = null;
    let currentGroup = null;
    for (const s of sorted) {
      if (s.date !== currentDate) {
        currentDate = s.date;
        currentGroup = { date: s.date, sessions: [] };
        groups.push(currentGroup);
      }
      currentGroup.sessions.push(s);
    }
    return groups;
  }, [sorted]);

  return (
    <Layout title="Log Study Session">
      <div className="grid grid-cols-3 gap-5">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-card border border-slate-100 p-5 flex flex-col gap-4 col-span-1 h-fit">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] uppercase tracking-wide text-slate-400">Habit</label>
            <select
              value={habitId}
              onChange={(e) => setHabitId(e.target.value)}
              className="border border-slate-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/50"
            >
              {habits.length === 0 && <option value="">No habits yet</option>}
              {habits.map((h) => (
                <option key={h.id} value={h.id}>{h.title}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] uppercase tracking-wide text-slate-400">
              {timerMode === "countdown" ? "Target duration" : "Duration"}
            </label>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 flex-1">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={hours}
                  onChange={(e) => setHours(clampHours(e.target.value))}
                  onFocus={(e) => e.target.select()}
                  onBlur={(e) => setHours(padTwo(e.target.value))}
                  disabled={isTimerRunning}
                  className="w-full border border-slate-200 rounded-md px-3 py-2 text-sm text-center tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-green/50 disabled:bg-slate-50 disabled:text-slate-400"
                  placeholder="00"
                />
                <span className="text-xs text-slate-400 shrink-0">hrs</span>
              </div>
              <div className="flex items-center gap-1.5 flex-1">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={minutes}
                  onChange={(e) => setMinutes(clampMinutes(e.target.value))}
                  onFocus={(e) => e.target.select()}
                  onBlur={(e) => setMinutes(padTwo(e.target.value))}
                  disabled={isTimerRunning}
                  className="w-full border border-slate-200 rounded-md px-3 py-2 text-sm text-center tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-green/50 disabled:bg-slate-50 disabled:text-slate-400"
                  placeholder="00"
                />
                <span className="text-xs text-slate-400 shrink-0">min</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-300 uppercase tracking-wide">
            <div className="flex-1 h-px bg-slate-200" />
            OR
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          <div className="flex flex-col items-center gap-3 bg-slate-50 border border-slate-100 rounded-lg py-4 px-3">
            {!isTimerRunning && (
              <div className="flex text-[11px] border border-slate-200 rounded-md overflow-hidden bg-white w-full">
                <button
                  type="button"
                  onClick={() => setTimerMode("stopwatch")}
                  className={`flex-1 text-center py-1.5 font-medium transition-colors ${
                    timerMode === "stopwatch" ? "bg-navy-900 text-white" : "text-slate-400"
                  }`}
                >
                  No target
                </button>
                <button
                  type="button"
                  onClick={() => setTimerMode("countdown")}
                  className={`flex-1 text-center py-1.5 font-medium transition-colors ${
                    timerMode === "countdown" ? "bg-navy-900 text-white" : "text-slate-400"
                  }`}
                >
                  Pace to a goal
                </button>
              </div>
            )}

            <div className="flex items-center gap-2">
              {isTimerRunning && (
                <span className={`w-2 h-2 rounded-full animate-pulse ${isOvertime ? "bg-amber-500" : "bg-brand-green"}`} />
              )}
              <div
                className={`text-2xl font-bold tabular-nums ${
                  !isTimerRunning ? "text-slate-400" : isOvertime ? "text-amber-500" : "text-brand-green"
                }`}
              >
                {remainingSeconds !== null
                  ? `${isOvertime ? "+" : ""}${formatElapsed(Math.abs(remainingSeconds))}`
                  : formatElapsed(elapsedSeconds)}
              </div>
            </div>
            {isTimerRunning && (
              <div className="text-[11px] text-slate-500 -mt-1 text-center max-w-[220px]">
                {targetSeconds !== null
                  ? getCountdownMessage(elapsedSeconds, targetSeconds)
                  : getOpenMessage(elapsedSeconds)}
              </div>
            )}

            {!isTimerRunning ? (
              <button
                type="button"
                onClick={startTimer}
                className="flex items-center gap-1.5 bg-navy-900 text-white text-xs font-medium rounded-md px-4 py-2 hover:bg-navy-800 hover:scale-[1.03] active:scale-[0.97] transition-all"
              >
                <Play className="w-3.5 h-3.5" /> Start Studying
              </button>
            ) : (
              <button
                type="button"
                onClick={stopTimer}
                className="flex items-center gap-1.5 bg-brand-green text-white text-xs font-medium rounded-md px-4 py-2 hover:bg-green-600 hover:scale-[1.03] active:scale-[0.97] transition-all"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Done
              </button>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] uppercase tracking-wide text-slate-400">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="border border-slate-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/50 resize-none"
              placeholder="What did you cover?"
            />
          </div>

          {error && <div className="text-xs text-red-500">{error}</div>}

          <button
            type="submit"
            className="bg-navy-900 text-white text-sm font-medium rounded-md py-2.5 hover:bg-navy-800 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            Submit Session
          </button>
        </form>

        <div className="col-span-2 bg-white rounded-xl shadow-card border border-slate-100">
          <div className="px-5 py-4 border-b border-slate-100 text-sm font-semibold text-slate-700">
            Recent sessions
          </div>
          <div className="divide-y divide-slate-100 max-h-[480px] overflow-y-auto">
            {groupedSessions.map((group) => {
              const dayTotal = group.sessions.reduce((sum, s) => sum + Number(s.durationMinutes), 0);
              return (
                <div key={group.date}>
                  <div className="sticky top-0 bg-slate-50 px-5 py-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wide flex items-center justify-between">
                    <span>{dateLabel(group.date)}</span>
                    <span className="text-slate-400 normal-case font-normal">{group.sessions.length} session{group.sessions.length > 1 ? "s" : ""} &middot; {dayTotal} min</span>
                  </div>
                  {group.sessions.map((s) => {
                    const habit = habits.find((h) => h.id === s.habitId);
                    return (
                      <div key={s.id} className="flex items-center justify-between px-5 py-3 text-sm transition-colors hover:bg-slate-50">
                        <div className="min-w-0">
                          <div className="text-slate-700 font-medium">{habit?.title || "Deleted habit"}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{habit?.category || "\u2014"}</div>
                          {s.notes && <div className="text-xs text-slate-400 mt-0.5">{s.notes}</div>}
                        </div>
                        <div className="text-right shrink-0 pl-3">
                          <div className="text-slate-600">{s.durationMinutes} min</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
            {sorted.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-slate-400">
                No sessions logged yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}