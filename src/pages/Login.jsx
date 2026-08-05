import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Flame, TrendingUp, Mail, Lock, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import loginBg from "../assets/login-bg.jpg";

export default function Login() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email || !password || (mode === "register" && !name)) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  }

  return (
    <div
      className="min-h-screen relative bg-cover bg-center flex"
      style={{ backgroundImage: `url(${loginBg})` }}
    >
      {/* Unified dark navy dim over the whole photo */}
      <div className="absolute inset-0 bg-navy-950/80" />
      {/* subtle grid motif, spans full screen */}
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "42px 42px",
        }}
      />
      <div
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: "radial-gradient(circle, #22c55e, transparent 70%)" }}
      />

      {/* Left brand content */}
      <div className="hidden lg:flex w-[46%] relative text-white flex-col justify-between p-12">
        <div className="relative flex items-center gap-2">
          <GraduationCap className="w-7 h-7 text-brand-green" />
          <span className="font-extrabold text-xl tracking-tight">StudyTrack</span>
        </div>

        <div className="relative">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-3 py-1 mb-6">
            <Flame className="w-3.5 h-3.5" />
            Built to keep your streak alive
          </div>
          <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight mb-5">
            Study smarter.
            <br />
            <span className="text-brand-green">Stay consistent.</span>
          </h1>
          <p className="text-slate-300 text-base leading-relaxed max-w-sm">
            Log your study sessions, watch your streaks build, and finally see
            where your hours actually go.
          </p>
        </div>

        <div className="relative flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center">
              <Flame className="w-4 h-4 text-orange-400" />
            </div>
            <div>
              <div className="text-sm font-bold leading-none">12 days</div>
              <div className="text-[11px] text-slate-400 mt-1">Longest streak</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-brand-green" />
            </div>
            <div>
              <div className="text-sm font-bold leading-none">6.5 hrs</div>
              <div className="text-[11px] text-slate-400 mt-1">This week</div>
            </div>
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 relative">
        <div className="relative w-full max-w-sm bg-white/95 backdrop-blur-md rounded-2xl p-8 shadow-xl border border-white/40">
          <div className="lg:hidden flex items-center gap-2 justify-center mb-8">
            <GraduationCap className="w-7 h-7 text-navy-900" />
            <span className="font-extrabold text-xl text-slate-800">StudyTrack</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-800 mb-1">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            {mode === "login"
              ? "Log in to continue your learning journey."
              : "Start tracking your study habits today."}
          </p>

          <div className="flex text-xs border border-slate-200 rounded-lg overflow-hidden mb-6 bg-white">
            <button
              onClick={() => setMode("login")}
              className={`flex-1 text-center py-2.5 font-medium transition-colors ${
                mode === "login" ? "bg-navy-900 text-white" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Sign in
            </button>
            <button
              onClick={() => setMode("register")}
              className={`flex-1 text-center py-2.5 font-medium transition-colors ${
                mode === "register" ? "bg-navy-900 text-white" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === "register" && (
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/40 focus:border-brand-green transition-shadow"
                    placeholder="Jane Doe"
                  />
                </div>
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/40 focus:border-brand-green transition-shadow"
                  placeholder="jane.doe@example.com"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/40 focus:border-brand-green transition-shadow"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && <div className="text-xs text-red-500">{error}</div>}

            <button
              type="submit"
              className="mt-1 bg-navy-900 text-white text-sm font-semibold rounded-lg py-3 hover:bg-navy-800 active:scale-[0.99] transition-all shadow-sm"
            >
              {mode === "login" ? "Start Tracking" : "Create Account"}
            </button>
          </form>

          <p className="text-[11px] text-slate-400 text-center mt-6">
            
          </p>
        </div>
      </div>
    </div>
  );
}