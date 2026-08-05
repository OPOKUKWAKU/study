import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { GraduationCap, LayoutDashboard, ListChecks, Clock3, BarChart3, ShieldCheck, LogOut, Bell, Flame, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { calculateStreaks } from "../lib/streaks";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/habits", label: "Habits", icon: ListChecks },
  { to: "/sessions", label: "Sessions", icon: Clock3 },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function Layout({ children, title }) {
  const { user, logout } = useAuth();
  const { habits, sessions, sessionsForHabit } = useData();
  const navigate = useNavigate();
  const [showAlerts, setShowAlerts] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navItems =
    user?.role === "admin"
      ? [...NAV_ITEMS, { to: "/admin", label: "Admin", icon: ShieldCheck }]
      : NAV_ITEMS;

  const loggedToday = sessions.some((s) => s.date === todayStr());

  const atRiskHabits = habits.filter((h) => {
    const { current } = calculateStreaks(sessionsForHabit(h.id));
    return current > 0;
  });

  const alerts = [];
  if (!loggedToday && atRiskHabits.length > 0) {
    alerts.push({
      id: "streak-risk",
      text: `You haven't logged a session today \u2014 ${atRiskHabits.length === 1 ? `your streak on "${atRiskHabits[0].title}" is` : `${atRiskHabits.length} active streaks are`} at risk.`,
    });
  } else if (!loggedToday) {
    alerts.push({ id: "no-session", text: "You haven't logged a study session today." });
  }

  function handleLogout() {
    setMobileNavOpen(false);
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen flex bg-[#f4f6fb]">
      {/* Mobile overlay backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-56 shrink-0 bg-navy-900 text-slate-200 flex flex-col transition-transform duration-300 ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-brand-green" />
            <span className="font-bold text-white text-lg">StudyTrack</span>
          </div>
          <button
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 px-3 space-y-1 mt-2">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileNavOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-navy-800 text-white font-medium"
                    : "text-slate-300 hover:bg-navy-800/60 hover:text-white hover:translate-x-0.5"
                }`
              }
            >
              <Icon className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={handleLogout}
          className="group flex items-center gap-3 px-3 py-2.5 mx-3 mb-5 rounded-md text-sm text-slate-300 hover:bg-navy-800/60 hover:text-white transition-all duration-200 hover:translate-x-0.5"
        >
          <LogOut className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
          Log Out
        </button>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="flex items-center justify-between px-4 sm:px-8 py-4 bg-white border-b border-slate-200">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden text-slate-500 hover:text-slate-800"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-slate-800">{title}</h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="relative">
              <button
                onClick={() => setShowAlerts((v) => !v)}
                className="relative text-slate-400 hover:text-slate-600 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {alerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {alerts.length}
                  </span>
                )}
              </button>

              {showAlerts && (
                <div className="absolute right-0 mt-2 w-72 max-w-[85vw] bg-white rounded-lg shadow-xl border border-slate-100 z-10 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Notifications
                  </div>
                  {alerts.length === 0 ? (
                    <div className="px-4 py-6 text-sm text-slate-400 text-center">
                      You're all caught up.
                    </div>
                  ) : (
                    <div className="flex flex-col divide-y divide-slate-100">
                      {alerts.map((a) => (
                        <div key={a.id} className="flex items-start gap-2.5 px-4 py-3">
                          <Flame className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                          <span className="text-sm text-slate-600 leading-snug">{a.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 rounded-full bg-navy-900 text-white flex items-center justify-center text-xs font-semibold shrink-0">
                {(user?.name || "?").slice(0, 1).toUpperCase()}
              </div>
              <span className="hidden sm:inline text-sm text-slate-600">{user?.name}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}