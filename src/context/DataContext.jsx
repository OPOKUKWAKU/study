import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const { token, user } = useAuth();
  const [habits, setHabits] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [weeklyGoalHours, setWeeklyGoalHoursLocal] = useState(10);
  const [loading, setLoading] = useState(true);

  // Authenticated fetch helper — injects JWT token into every request
  const apiFetch = useCallback(
    async (url, options = {}) => {
      const res = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
      });
      // For 204 No Content responses (deletes), there's no body to parse
      if (res.status === 204) return null;
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      return data;
    },
    [token]
  );

  // Load all data from the API when the user logs in
  useEffect(() => {
    if (!token || !user) {
      setHabits([]);
      setSessions([]);
      setWeeklyGoalHoursLocal(10);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchAll() {
      try {
        setLoading(true);
        const [habitsData, sessionsData, userData] = await Promise.all([
          apiFetch("/api/habits"),
          apiFetch("/api/sessions"),
          apiFetch("/api/users/me"),
        ]);
        if (!cancelled) {
          setHabits(habitsData);
          setSessions(sessionsData);
          setWeeklyGoalHoursLocal(userData.weeklyGoalHours ?? 10);
        }
      } catch (err) {
        console.error("Failed to load data:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchAll();
    return () => {
      cancelled = true;
    };
  }, [token, user, apiFetch]);

  // ---- Habit CRUD ----
  async function addHabit({ title, category, targetPerWeek }) {
    const habit = await apiFetch("/api/habits", {
      method: "POST",
      body: JSON.stringify({ title, category, targetPerWeek }),
    });
    setHabits((prev) => [habit, ...prev]);
    return habit;
  }

  async function updateHabit(id, updates) {
    const updated = await apiFetch(`/api/habits/${id}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    setHabits((prev) => prev.map((h) => (h.id === id ? updated : h)));
  }

  async function deleteHabit(id) {
    await apiFetch(`/api/habits/${id}`, { method: "DELETE" });
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setSessions((prev) => prev.filter((s) => s.habitId !== id));
  }

  // ---- Session CRUD ----
  async function addSession({ habitId, durationMinutes, date, notes }) {
    const session = await apiFetch("/api/sessions", {
      method: "POST",
      body: JSON.stringify({ habitId, durationMinutes, date, notes: notes || "" }),
    });
    setSessions((prev) => [session, ...prev]);
    return session;
  }

  function sessionsForHabit(habitId) {
    return sessions.filter((s) => s.habitId === habitId);
  }

  async function updateSession(id, updates) {
    const updated = await apiFetch(`/api/sessions/${id}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    setSessions((prev) => prev.map((s) => (s.id === id ? updated : s)));
  }

  async function deleteSession(id) {
    await apiFetch(`/api/sessions/${id}`, { method: "DELETE" });
    setSessions((prev) => prev.filter((s) => s.id !== id));
  }

  // ---- Weekly Goal ----
  async function setWeeklyGoalHours(value) {
    const num = Number(value);
    if (!num || num <= 0) return;
    await apiFetch("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify({ weeklyGoalHours: num }),
    });
    setWeeklyGoalHoursLocal(num);
  }

  return (
    <DataContext.Provider
      value={{
        habits,
        sessions,
        loading,
        addHabit,
        updateHabit,
        deleteHabit,
        addSession,
        updateSession,
        deleteSession,
        sessionsForHabit,
        weeklyGoalHours,
        setWeeklyGoalHours,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}