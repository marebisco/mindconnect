import React, { useState } from "react";
import {
  LayoutDashboard, CalendarPlus, CalendarCheck, FileText, User, LogOut,
  Bell, ChevronRight, ChevronLeft, Clock, Shield, Users, CalendarClock,
  Link2, Lock, Eye, EyeOff, Check, ArrowRight, Search, Smartphone,
  LifeBuoy, Phone, BookOpen, Sparkles, Trash2, X
} from "lucide-react";

/* ---------- Backend connection ---------- */
const API_URL = "https://mindconnect-backend-mba8.onrender.com";

async function apiCall(path, { method = "POST", body, token } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}

/* ---------- Design tokens ---------- */
// Every value here is a CSS variable reference, not a hardcoded hex. That means every
// existing `style={{ color: C.ink }}` usage across the file automatically re-colors
// itself when the .dark class is toggled on the root wrapper — no per-element ternaries
// needed. The actual hex values (light + dark) are defined once, in <ThemeStyles/> below.
const C = {
  green: "var(--mc-green)",
  greenDark: "var(--mc-green-dark)",
  greenSoft: "var(--mc-green-soft)",
  blue: "var(--mc-blue)",
  blueSoft: "var(--mc-blue-soft)",
  ink: "var(--mc-ink)",
  slate: "var(--mc-slate)",
  slateSoft: "var(--mc-slate-soft)",
  border: "var(--mc-border)",
  bg: "var(--mc-bg)",
  white: "var(--mc-white)",
  amber: "var(--mc-amber)",
  amberSoft: "var(--mc-amber-soft)",
  hover: "var(--mc-hover)",
};

// Injects the actual color values for both themes. `:root` = light (default),
// `.dark` = dark overrides. Scoped to the app root so it never leaks into the rest
// of a host page if this component is ever embedded elsewhere.
function ThemeStyles() {
  return (
    <style>{`
      :root {
        --mc-green: #12896F; --mc-green-dark: #0C6B56; --mc-green-soft: #E4F5F0;
        --mc-blue: #2E5FEC; --mc-blue-soft: #EAF0FF;
        --mc-ink: #0E1B2A; --mc-slate: #5C6B7A; --mc-slate-soft: #8C9AA6;
        --mc-border: #E3E9E6; --mc-bg: #F6F9F8; --mc-white: #FFFFFF;
        --mc-amber: #B7791F; --mc-amber-soft: #FCF3E3;
        --mc-hover: #EEF2F1;
      }
      .dark {
        --mc-green: #2FBE9D; --mc-green-dark: #6FE0C4; --mc-green-soft: #123028;
        --mc-blue: #7C9BFF; --mc-blue-soft: #17213B;
        --mc-ink: #EDF3F2; --mc-slate: #A9B8BE; --mc-slate-soft: #7E8D93;
        --mc-border: #263237; --mc-bg: #0B1216; --mc-white: #141F24;
        --mc-amber: #E0A94D; --mc-amber-soft: #34290F;
        --mc-hover: #1B262B;
      }
      .dark ::placeholder { color: var(--mc-slate-soft); opacity: 1; }
    `}</style>
  );
}

/* ---------- Small building blocks ---------- */
function Logo({ size = 30, markOnly = false }) {
  return (
    <div className="flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 40 40" role="img" aria-label="MindConnect mark">
        <circle cx="16" cy="20" r="13" fill={C.blue} opacity="0.88" />
        <circle cx="26" cy="20" r="13" fill={C.green} opacity="0.88" />
      </svg>
      {!markOnly && (
        <span className="font-bold tracking-tight" style={{ color: C.ink, fontSize: size * 0.62 }}>
          MindConnect
        </span>
      )}
    </div>
  );
}

function Badge({ children, tone = "green" }) {
  const tones = {
    green: { bg: C.greenSoft, fg: C.greenDark },
    blue: { bg: C.blueSoft, fg: C.blue },
    amber: { bg: C.amberSoft, fg: C.amber },
  };
  const t = tones[tone];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{ background: t.bg, color: t.fg }}
    >
      {children}
    </span>
  );
}

function Card({ children, className = "", style = {} }) {
  return (
    <div
      className={`rounded-2xl p-5 ${className}`}
      style={{ background: C.white, border: `1px solid ${C.border}`, boxShadow: "0 1px 2px rgba(14,27,42,0.04)", ...style }}
    >
      {children}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, tone = "green" }) {
  const bg = tone === "green" ? C.greenSoft : C.blueSoft;
  const fg = tone === "green" ? C.greenDark : C.blue;
  return (
    <Card className="flex items-center justify-between">
      <div>
        <p className="text-sm" style={{ color: C.slate }}>{label}</p>
        <p className="text-3xl font-bold mt-1" style={{ color: C.ink }}>{value}</p>
      </div>
      <div className="rounded-xl p-3" style={{ background: bg }}>
        <Icon size={22} color={fg} />
      </div>
    </Card>
  );
}

function PrimaryButton({ children, onClick, full, icon: Icon }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.98] ${full ? "w-full" : ""}`}
      style={{ background: C.green }}
    >
      {children}
      {Icon && <Icon size={16} />}
    </button>
  );
}

function GhostButton({ children, onClick, active }) {
  return (
    <button
      onClick={onClick}
      className="rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors"
      style={{
        background: active ? C.greenSoft : "transparent",
        color: active ? C.greenDark : C.slate,
        border: `1px solid ${active ? C.greenSoft : C.border}`,
      }}
    >
      {children}
    </button>
  );
}

function PasswordStrength({ password }) {
  if (!password) return null;
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong"];
  const colors = ["#D64545", "#E08A2E", "#E0C22E", "#6BBF59", "#12896F"];
  const idx = Math.max(0, score - 1);
  return (
    <div className="mt-1.5">
      <div className="flex gap-1">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-1 flex-1 rounded-full" style={{ background: i <= idx ? colors[idx] : C.border }} />
        ))}
      </div>
      <p className="text-[11px] mt-1" style={{ color: colors[idx] }}>{labels[idx]}{score < 4 ? " — add uppercase, lowercase, and a number" : ""}</p>
    </div>
  );
}

function SectionTitle({ title, subtitle, right }) {
  return (
    <div className="flex items-start justify-between mb-5">
      <div>
        <h2 className="text-xl font-bold" style={{ color: C.ink }}>{title}</h2>
        {subtitle && <p className="text-sm mt-0.5" style={{ color: C.slate }}>{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

/* ---------- Nav config ---------- */
const studentNav = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "book", label: "Book Appointment", icon: CalendarPlus },
  { id: "appointments", label: "My Appointments", icon: CalendarCheck },
  { id: "records", label: "Health Records", icon: FileText },
  { id: "support", label: "Support & Resources", icon: LifeBuoy },
  { id: "profile", label: "Profile", icon: User },
];

const counselorNav = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "appointments", label: "Appointments", icon: CalendarCheck },
  { id: "availability", label: "Availability", icon: CalendarClock },
  { id: "links", label: "Meeting Links", icon: Link2 },
  { id: "clients", label: "Clients & Records", icon: Users },
  { id: "profile", label: "Profile", icon: User },
];

const adminNav = [
  { id: "verify", label: "Counselor Verification", icon: Shield },
  { id: "accounts", label: "All Accounts", icon: Users },
  { id: "profile", label: "Profile", icon: User },
];

/* ---------- Shell: Sidebar + Topbar ---------- */
function Shell({ role, setRole, view, setView, name, children, dark, setDark, collapsed, setCollapsed, onLogout }) {
  const nav = role === "student" ? studentNav : role === "counselor" ? counselorNav : adminNav;
  const roleColor = role === "student" ? C.green : role === "counselor" ? C.blue : C.ink;
  const roleColorDark = role === "student" ? C.greenDark : role === "counselor" ? C.blue : C.ink;
  const roleBg = role === "student" ? C.greenSoft : role === "counselor" ? C.blueSoft : C.hover;
  const sidebarW = collapsed ? "w-[76px]" : "w-64";

  return (
    <div className="flex min-h-screen w-full">
      {/* Sidebar — desktop/tablet only */}
      <aside className={`${sidebarW} shrink-0 hidden md:flex flex-col p-4 transition-all duration-200`} style={{ background: C.white, borderRight: `1px solid ${C.border}` }}>
        <div className={`px-2 py-2 mb-4 flex items-center ${collapsed ? "flex-col gap-2" : "justify-between"}`}>
          <Logo markOnly={collapsed} size={collapsed ? 26 : 30} />
            <button onClick={() => setCollapsed(!collapsed)} className="rounded-lg p-1.5" style={{ color: C.slateSoft }}>
              {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>

          {!collapsed && (
            <div className="rounded-xl px-3 py-2 mb-5 text-center" style={{ background: roleBg }}>
              <span className="text-[11px] font-semibold capitalize" style={{ color: role === "student" ? C.greenDark : role === "counselor" ? C.blue : C.ink }}>
                {role === "admin" ? "School-Level Admin" : `${role} account`}
              </span>
            </div>
          )}

          <nav className="flex flex-col gap-1">
            {nav.map((item) => {
              const Icon = item.icon;
              const isActive = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setView(item.id)}
                  title={item.label}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-left transition-colors ${collapsed ? "justify-center" : ""}`}
                  style={{ background: isActive ? roleBg : "transparent", color: isActive ? roleColorDark : C.slate }}
                >
                  <Icon size={18} />
                  {!collapsed && item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto pt-4 flex flex-col gap-3" style={{ borderTop: `1px solid ${C.border}` }}>
            {!collapsed && (
              <button onClick={() => setDark(!dark)} className="flex items-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold" style={{ color: C.slateSoft }}>
                <div className="w-8 h-4.5 rounded-full relative" style={{ background: dark ? C.green : C.border, height: 18, width: 32 }}>
                  <span className="absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform" style={{ left: dark ? 15 : 2 }} />
                </div>
                Dark mode
              </button>
            )}
            <div className="flex items-center gap-3 px-2 py-2">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0" style={{ background: roleColor }}>
                {name.split(" ").map(n => n[0]).join("").slice(0,2)}
              </div>
              {!collapsed && (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: C.ink }}>{name}</p>
                    <p className="text-xs capitalize" style={{ color: C.slateSoft }}>{role === "admin" ? "School-Level Admin" : role}</p>
                  </div>
                  <button onClick={onLogout} title="Log out"><LogOut size={16} color={C.slateSoft} /></button>
                </>
              )}
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="flex items-center justify-between px-4 md:px-8 py-3 md:py-4" style={{ borderBottom: `1px solid ${C.border}`, background: C.white }}>
            <div className="flex items-center gap-2 md:block">
              <div className="md:hidden"><Logo markOnly size={26} /></div>
              <div>
                <p className="text-[10px] md:text-xs font-semibold uppercase tracking-wide" style={{ color: C.slateSoft }}>
                  {role === "student" ? "Student Portal" : role === "counselor" ? "Guidance & Counseling Portal" : "School-Level Admin Portal"}
                </p>
                <p className="hidden sm:block text-sm" style={{ color: C.slate }}>Quezon City University – San Bartolome (Main Campus)</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setDark(!dark)} className="md:hidden" title="Toggle dark mode">
                <div className="rounded-full relative" style={{ background: dark ? C.green : C.border, height: 18, width: 32 }}>
                  <span className="absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform" style={{ left: dark ? 15 : 2 }} />
                </div>
              </button>
              <button onClick={() => setView("notifications")} className="relative">
                <Bell size={20} color={C.slate} />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full" style={{ background: C.amber }} />
              </button>
              <button onClick={onLogout} title="Log out" className="md:hidden"><LogOut size={18} color={C.slateSoft} /></button>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-4 md:p-8 pb-24 md:pb-8">{children}</main>

          {/* Bottom nav — mobile only */}
          <nav className="md:hidden fixed bottom-0 left-0 right-0 flex items-center justify-around px-1 py-2" style={{ background: C.white, borderTop: `1px solid ${C.border}` }}>
            {nav.slice(0, 5).map((item) => {
              const Icon = item.icon;
              const isActive = view === item.id;
              return (
                <button key={item.id} onClick={() => setView(item.id)} className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg" style={{ color: isActive ? (role === "student" ? C.green : role === "counselor" ? C.blue : C.ink) : C.slateSoft }}>
                  <Icon size={19} />
                  <span className="text-[9px] font-medium leading-none text-center">{item.label.split(" ")[0]}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
  );
}

/* ================= STUDENT VIEWS ================= */

function StudentDashboard({ setView, name, token }) {
  const [stats, setStats] = useState(null);
  const [upcoming, setUpcoming] = useState(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    Promise.all([
      apiCall("/api/appointments/stats", { method: "GET", token }),
      apiCall("/api/appointments/mine", { method: "GET", token }),
    ])
      .then(([statsData, appts]) => {
        setStats(statsData);
        const next = appts
          .filter((a) => a.status === "confirmed" || a.status === "pending")
          .sort((a, b) => new Date(a.date) - new Date(b.date))[0];
        setUpcoming(next || null);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <SectionTitle title={`Good morning, ${name.split(" ")[0]} 👋`} subtitle="Here's your wellness overview" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
        <StatCard label="Total Sessions" value={loading ? "…" : stats?.totalSessions ?? 0} icon={CalendarCheck} tone="green" />
        <StatCard label="Confirmed" value={loading ? "…" : stats?.confirmed ?? 0} icon={Check} tone="green" />
        <StatCard label="Completed" value={loading ? "…" : stats?.completed ?? 0} icon={Shield} tone="blue" />
        <StatCard label="Health Records" value={loading ? "…" : stats?.healthRecords ?? 0} icon={FileText} tone="blue" />
      </div>
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold" style={{ color: C.ink }}>Upcoming Appointment</h3>
          <button onClick={() => setView("appointments")} className="text-sm font-semibold flex items-center gap-1" style={{ color: C.green }}>
            View all <ChevronRight size={14} />
          </button>
        </div>
        {loading ? (
          <p className="text-sm" style={{ color: C.slateSoft }}>Loading…</p>
        ) : !upcoming ? (
          <p className="text-sm text-center py-4" style={{ color: C.slateSoft }}>No upcoming appointments. Book a session to get started.</p>
        ) : (
          <div className="flex items-center justify-between rounded-xl p-4" style={{ background: C.greenSoft }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: C.green }}>
                {`${upcoming.counselor?.firstName?.[0] || ""}${upcoming.counselor?.lastName?.[0] || ""}`}
              </div>
              <div>
                <p className="font-semibold" style={{ color: C.ink }}>{upcoming.counselor?.firstName} {upcoming.counselor?.lastName}</p>
                <p className="text-sm" style={{ color: C.slate }}>{new Date(upcoming.date).toLocaleDateString()} · {upcoming.timeSlot} · {upcoming.platform}</p>
              </div>
            </div>
            <Badge tone={upcoming.status === "confirmed" ? "green" : "amber"}>{upcoming.status === "confirmed" ? "Confirmed" : "Pending"}</Badge>
          </div>
        )}
      </Card>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
        <button onClick={() => setView("book")} className="text-left">
          <Card className="hover:shadow-md transition-shadow" style={{ background: C.green }}>
            <CalendarPlus size={20} color="white" />
            <p className="font-semibold mt-2 text-white">Book Appointment</p>
            <p className="text-sm text-white/80">Schedule a new session</p>
          </Card>
        </button>
        <button onClick={() => setView("records")} className="text-left">
          <Card className="hover:shadow-md transition-shadow">
            <FileText size={20} color={C.blue} />
            <p className="font-semibold mt-2" style={{ color: C.ink }}>View Records</p>
            <p className="text-sm" style={{ color: C.slate }}>See your session notes</p>
          </Card>
        </button>
      </div>
    </div>
  );
}

function BookAppointment({ token }) {
  const [step, setStep] = useState(1);
  const [counselors, setCounselors] = useState([]);
  const [loadingCounselors, setLoadingCounselors] = useState(true);
  const [counselor, setCounselor] = useState(null);
  const [date, setDate] = useState("2026-04-18");
  const [timeSlot, setTimeSlot] = useState("1:00 PM");
  const [platform, setPlatform] = useState("Google Meet");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    apiCall("/api/appointments/counselors", { method: "GET", token })
      .then((data) => setCounselors(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingCounselors(false));
  }, []);

  async function handleSubmit() {
    setError("");
    setSubmitting(true);
    try {
      await apiCall("/api/appointments", {
        body: { counselorId: counselor._id, date, timeSlot, platform, reason },
        token,
      });
      setStep(5);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-xl">
      <SectionTitle title="Book Appointment" subtitle="Schedule a session with a counselor" />
      <div className="flex items-center gap-2 mb-6">
        {[1, 2, 3, 4].map((s) => (
          <React.Fragment key={s}>
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: s <= step ? C.green : C.border, color: s <= step ? "white" : C.slateSoft }}
            >
              {s < step ? <Check size={14} /> : s}
            </div>
            {s < 4 && <div className="flex-1 h-0.5" style={{ background: s < step ? C.green : C.border }} />}
          </React.Fragment>
        ))}
      </div>

      {error && (
        <div className="rounded-lg p-2.5 text-xs font-medium mb-3" style={{ background: C.amberSoft, color: C.amber }}>{error}</div>
      )}

      {step === 1 && (
        <Card>
          <p className="font-semibold mb-3" style={{ color: C.ink }}>Step 1 — Select Counselor</p>
          {loadingCounselors ? (
            <p className="text-sm" style={{ color: C.slateSoft }}>Loading counselors…</p>
          ) : counselors.length === 0 ? (
            <p className="text-sm" style={{ color: C.slateSoft }}>No approved counselors yet. Ask a School-Level Admin to approve a counselor account first.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {counselors.map((c) => (
                <button
                  key={c._id}
                  onClick={() => setCounselor(c)}
                  className="flex items-center justify-between rounded-xl p-3 text-left transition-colors"
                  style={{ border: `1.5px solid ${counselor?._id === c._id ? C.green : C.border}`, background: counselor?._id === c._id ? C.greenSoft : "white" }}
                >
                  <div>
                    <p className="font-semibold text-sm" style={{ color: C.ink }}>{c.firstName} {c.lastName}</p>
                    {c.department && <p className="text-xs mt-0.5" style={{ color: C.slateSoft }}>{c.department}</p>}
                  </div>
                  {counselor?._id === c._id && <Check size={18} color={C.green} />}
                </button>
              ))}
            </div>
          )}
          <PrimaryButton full onClick={() => counselor && setStep(2)} icon={ArrowRight}>Continue</PrimaryButton>
        </Card>
      )}
      {step === 2 && (
        <Card>
          <p className="font-semibold mb-3" style={{ color: C.ink }}>Step 2 — Choose Date & Time</p>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-lg p-2.5 text-sm mb-3" style={{ border: `1px solid ${C.border}` }} />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
            {["9:00 AM", "10:00 AM", "1:00 PM", "2:00 PM"].map((t) => (
              <button key={t} onClick={() => setTimeSlot(t)} className="rounded-lg py-2 text-sm font-medium" style={{ background: timeSlot === t ? C.green : C.bg, color: timeSlot === t ? "white" : C.slate, border: `1px solid ${timeSlot === t ? C.green : C.border}` }}>
                {t}
              </button>
            ))}
          </div>
          <p className="text-xs mb-4" style={{ color: C.slateSoft }}>Only available, unbooked slots are shown.</p>
          <div className="flex gap-2">
            <GhostButton onClick={() => setStep(1)}>Back</GhostButton>
            <PrimaryButton full onClick={() => setStep(3)} icon={ArrowRight}>Continue</PrimaryButton>
          </div>
        </Card>
      )}
      {step === 3 && (
        <Card>
          <p className="font-semibold mb-3" style={{ color: C.ink }}>Step 3 — Session Details</p>
          <label className="text-xs font-semibold" style={{ color: C.slate }}>Platform preference</label>
          <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="w-full rounded-lg p-2.5 text-sm mb-3 mt-1" style={{ border: `1px solid ${C.border}` }}>
            <option>Google Meet</option>
            <option>Zoom</option>
            <option>Microsoft Teams</option>
            <option>No preference</option>
          </select>
          <label className="text-xs font-semibold" style={{ color: C.slate }}>Reason for session (optional)</label>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="Briefly describe what you'd like to discuss…" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} />
          <div className="flex gap-2 mt-4">
            <GhostButton onClick={() => setStep(2)}>Back</GhostButton>
            <PrimaryButton full onClick={() => setStep(4)} icon={ArrowRight}>Review</PrimaryButton>
          </div>
        </Card>
      )}
      {step === 4 && (
        <Card>
          <p className="font-semibold mb-3" style={{ color: C.ink }}>Booking Summary</p>
          <div className="rounded-xl p-4 space-y-2 text-sm" style={{ background: C.greenSoft }}>
            <p><span style={{ color: C.slate }}>Counselor:</span> <b style={{ color: C.ink }}>{counselor?.firstName} {counselor?.lastName}</b></p>
            <p><span style={{ color: C.slate }}>Date:</span> <b style={{ color: C.ink }}>{date}</b></p>
            <p><span style={{ color: C.slate }}>Time:</span> <b style={{ color: C.ink }}>{timeSlot}</b></p>
            <p><span style={{ color: C.slate }}>Platform:</span> <b style={{ color: C.ink }}>{platform}</b></p>
          </div>
          <PrimaryButton full onClick={handleSubmit}>{submitting ? "Submitting…" : "Submit Booking Request"}</PrimaryButton>
        </Card>
      )}
      {step === 5 && (
        <Card className="text-center py-8">
          <div style={{ marginBottom: -20 }}><AnimatedLogo scale={0.42} /></div>
          <p className="font-bold text-lg" style={{ color: C.ink }}>Appointment Requested!</p>
          <p className="text-sm mt-1" style={{ color: C.slate }}>You'll be notified once the counselor confirms.</p>
        </Card>
      )}
    </div>
  );
}

function StudentAppointments({ token }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    apiCall("/api/appointments/mine", { method: "GET", token })
      .then((data) => setRows(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <SectionTitle title="My Appointments" subtitle="Track your upcoming and past sessions" />
      {loading ? (
        <p className="text-sm" style={{ color: C.slateSoft }}>Loading…</p>
      ) : rows.length === 0 ? (
        <Card><p className="text-sm text-center py-4" style={{ color: C.slateSoft }}>No appointments yet. Book your first session!</p></Card>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((r) => {
            const name = `${r.counselor?.firstName || ""} ${r.counselor?.lastName || ""}`;
            const statusTone = r.status === "confirmed" ? "green" : r.status === "pending" ? "amber" : "blue";
            return (
              <Card key={r._id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: C.green }}>
                    {name.split(" ").filter(Boolean).map(n => n[0]).slice(0, 2).join("")}
                  </div>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: C.ink }}>{name}</p>
                    <p className="text-xs flex items-center gap-1 mt-0.5" style={{ color: C.slate }}><Clock size={12} /> {new Date(r.date).toLocaleDateString()} · {r.timeSlot}</p>
                  </div>
                </div>
                <Badge tone={statusTone}>{r.status}</Badge>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StudentRecords({ token }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    apiCall("/api/records/my-notes", { method: "GET", token })
      .then((data) => setNotes(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <SectionTitle title="Health Records" subtitle="Session notes shared with you by your counselor" />
      <Card className="mb-4" style={{ background: C.blueSoft, border: "none" }}>
        <div className="flex items-start gap-3">
          <Eye size={18} color={C.blue} className="mt-0.5" />
          <p className="text-sm" style={{ color: C.ink }}>
            You can only see <b>Session Notes</b> here — follow-up items your counselor chooses to share. Detailed clinical observations are kept private to your guidance counselor.
          </p>
        </div>
      </Card>
      {loading ? (
        <p className="text-sm" style={{ color: C.slateSoft }}>Loading…</p>
      ) : notes.length === 0 ? (
        <Card><p className="text-sm text-center py-4" style={{ color: C.slateSoft }}>No session notes yet.</p></Card>
      ) : (
        <div className="flex flex-col gap-3">
          {notes.map((r) => (
            <Card key={r._id}>
              <div className="flex items-center justify-between mb-1">
                <Badge tone="green">Session Note</Badge>
                <span className="text-xs" style={{ color: C.slateSoft }}>{new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-sm mt-2" style={{ color: C.ink }}>{r.content}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function StudentProfile({ token, userName, onNameUpdate }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  React.useEffect(() => {
    apiCall("/api/auth/me", { method: "GET", token })
      .then(setForm)
      .catch((err) => setError(err.message));
  }, []);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSave() {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const updated = await apiCall("/api/auth/me", {
        method: "PUT",
        body: { firstName: form.firstName, lastName: form.lastName, program: form.program, yearSection: form.yearSection },
        token,
      });
      onNameUpdate?.(`${updated.firstName} ${updated.lastName}`);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-lg">
      <SectionTitle title="Profile" />
      <Card>
        {!form ? (
          <p className="text-sm" style={{ color: C.slateSoft }}>{error || "Loading…"}</p>
        ) : (
          <>
            {error && <div className="rounded-lg p-2.5 text-xs font-medium mb-3" style={{ background: C.amberSoft, color: C.amber }}>{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="text-xs font-semibold" style={{ color: C.slate }}>First name</label><input value={form.firstName || ""} onChange={update("firstName")} className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
              <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Last name</label><input value={form.lastName || ""} onChange={update("lastName")} className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
            </div>
            <div className="mt-4"><label className="text-xs font-semibold" style={{ color: C.slate }}>Email</label><input value={form.email || ""} disabled className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}`, background: C.bg, color: C.slateSoft }} /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Program</label><input value={form.program || ""} onChange={update("program")} className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
              <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Year level & Section</label><input value={form.yearSection || ""} onChange={update("yearSection")} className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <PrimaryButton onClick={handleSave}>{saving ? "Saving…" : "Save changes"}</PrimaryButton>
              {saved && <span className="text-xs font-semibold flex items-center gap-1" style={{ color: C.greenDark }}><Check size={14} /> Saved</span>}
            </div>
          </>
        )}
      </Card>
      <SecuritySettings />
    </div>
  );
}

/* ================= SHARED: Security block (MFA enhancement) ================= */
function SecuritySettings() {
  const [mfa, setMfa] = useState(true);
  return (
    <Card className="mt-4">
      <div className="flex items-center gap-2 mb-1">
        <Lock size={16} color={C.ink} />
        <p className="font-semibold" style={{ color: C.ink }}>Security</p>
        <Badge tone="amber">Enhancement</Badge>
      </div>
      <p className="text-xs mb-4" style={{ color: C.slate }}>
        Added based on respondent feedback (16% of security-related suggestions requested this).
      </p>
      <div className="flex items-center justify-between rounded-xl p-3.5" style={{ background: C.bg }}>
        <div className="flex items-center gap-3">
          <Smartphone size={18} color={C.slate} />
          <div>
            <p className="text-sm font-semibold" style={{ color: C.ink }}>Multi-Factor Authentication</p>
            <p className="text-xs" style={{ color: C.slateSoft }}>Require a one-time code at login, in addition to your password</p>
          </div>
        </div>
        <button
          onClick={() => setMfa(!mfa)}
          className="w-11 h-6 rounded-full relative transition-colors"
          style={{ background: mfa ? C.green : C.border }}
        >
          <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform" style={{ left: mfa ? 22 : 2 }} />
        </button>
      </div>
    </Card>
  );
}

/* ================= COUNSELOR VIEWS ================= */

function CounselorDashboard({ setView, name, token }) {
  const [stats, setStats] = useState(null);
  const [pendingList, setPendingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);

  function load() {
    setLoading(true);
    Promise.all([
      apiCall("/api/appointments/stats", { method: "GET", token }),
      apiCall("/api/appointments/assigned", { method: "GET", token }),
    ])
      .then(([statsData, appts]) => {
        setStats(statsData);
        setPendingList(appts.filter((a) => a.status === "pending").slice(0, 3));
      })
      .finally(() => setLoading(false));
  }
  React.useEffect(load, []);

  async function updateStatus(id, status) {
    setActingId(id);
    try {
      await apiCall(`/api/appointments/${id}/status`, { method: "PATCH", body: { status }, token });
      load();
    } catch (err) {
      alert(err.message);
    } finally {
      setActingId(null);
    }
  }

  return (
    <div>
      <SectionTitle title={`Good morning, ${name.split(" ")[0]} 👋`} subtitle="Here's your caseload overview" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
        <StatCard label="Today's Sessions" value={loading ? "…" : stats?.todaysSessions ?? 0} icon={CalendarCheck} tone="blue" />
        <StatCard label="Pending Requests" value={loading ? "…" : stats?.pending ?? 0} icon={Clock} tone="blue" />
        <StatCard label="Total Sessions" value={loading ? "…" : stats?.total ?? 0} icon={CalendarClock} tone="green" />
        <StatCard label="Completed" value={loading ? "…" : stats?.completed ?? 0} icon={Check} tone="green" />
      </div>
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold" style={{ color: C.ink }}>Pending Requests</h3>
          <button onClick={() => setView("appointments")} className="text-sm font-semibold flex items-center gap-1" style={{ color: C.blue }}>
            View all <ChevronRight size={14} />
          </button>
        </div>
        {loading ? (
          <p className="text-sm" style={{ color: C.slateSoft }}>Loading…</p>
        ) : pendingList.length === 0 ? (
          <p className="text-sm text-center py-4" style={{ color: C.slateSoft }}>No pending requests right now.</p>
        ) : (
          pendingList.map((r) => (
            <div key={r._id} className="flex items-center justify-between rounded-xl p-3 mb-2" style={{ background: C.blueSoft }}>
              <div>
                <p className="font-semibold text-sm" style={{ color: C.ink }}>{r.student?.firstName} {r.student?.lastName}</p>
                <p className="text-xs" style={{ color: C.slate }}>{new Date(r.date).toLocaleDateString()} · {r.timeSlot}</p>
              </div>
              <div className="flex gap-2">
                <button disabled={actingId === r._id} onClick={() => updateStatus(r._id, "confirmed")} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50" style={{ background: C.blue }}>Accept</button>
                <button disabled={actingId === r._id} onClick={() => updateStatus(r._id, "cancelled")} className="rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-50" style={{ color: C.slate, border: `1px solid ${C.border}` }}>Decline</button>
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}

function CounselorAppointments({ token }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  function load() {
    setLoading(true);
    apiCall("/api/appointments/assigned", { method: "GET", token })
      .then((data) => setRows(data))
      .finally(() => setLoading(false));
  }
  React.useEffect(load, []);

  async function updateStatus(id, status) {
    try {
      await apiCall(`/api/appointments/${id}/status`, { method: "PATCH", body: { status }, token });
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  const filtered = rows.filter((r) => {
    const name = `${r.student?.firstName || ""} ${r.student?.lastName || ""}`.toLowerCase();
    return name.includes(search.toLowerCase());
  });

  return (
    <div>
      <SectionTitle title="Appointments" subtitle="Accept, manage, and review sessions" right={
        <div className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ border: `1px solid ${C.border}` }}>
          <Search size={14} color={C.slateSoft} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student…" className="text-sm outline-none" />
        </div>
      } />
      {loading ? (
        <p className="text-sm" style={{ color: C.slateSoft }}>Loading…</p>
      ) : filtered.length === 0 ? (
        <Card><p className="text-sm text-center py-4" style={{ color: C.slateSoft }}>No appointments yet.</p></Card>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((r) => {
            const name = `${r.student?.firstName || ""} ${r.student?.lastName || ""}`;
            return (
              <Card key={r._id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: C.blue }}>
                    {name.split(" ").filter(Boolean).map(n => n[0]).slice(0, 2).join("")}
                  </div>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: C.ink }}>{name}</p>
                    <p className="text-xs" style={{ color: C.slate }}>{new Date(r.date).toLocaleDateString()} · {r.timeSlot}</p>
                  </div>
                </div>
                {r.status === "pending" ? (
                  <div className="flex gap-2">
                    <button onClick={() => updateStatus(r._id, "confirmed")} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: C.blue }}>Accept</button>
                    <button onClick={() => updateStatus(r._id, "cancelled")} className="rounded-lg px-3 py-1.5 text-xs font-semibold" style={{ color: C.slate, border: `1px solid ${C.border}` }}>Decline</button>
                  </div>
                ) : (
                  <Badge tone={r.status === "confirmed" ? "green" : "blue"}>{r.status}</Badge>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CounselorAvailability({ token }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const [active, setActive] = useState([]);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  React.useEffect(() => {
    apiCall("/api/availability/mine", { method: "GET", token })
      .then((data) => {
        setActive(data.days || []);
        setStartTime(data.startTime || "09:00");
        setEndTime(data.endTime || "17:00");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await apiCall("/api/availability/mine", { method: "PUT", body: { days: active, startTime, endTime }, token });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-lg">
      <SectionTitle title="Availability" subtitle="Set the days and hours students can book" />
      <Card>
        {loading ? (
          <p className="text-sm" style={{ color: C.slateSoft }}>Loading…</p>
        ) : (
          <>
            {error && <div className="rounded-lg p-2.5 text-xs font-medium mb-3" style={{ background: C.amberSoft, color: C.amber }}>{error}</div>}
            <p className="text-xs font-semibold mb-2" style={{ color: C.slate }}>Available days</p>
            <div className="flex gap-2 mb-4">
              {days.map((d) => {
                const on = active.includes(d);
                return (
                  <button key={d} onClick={() => setActive(on ? active.filter(x => x !== d) : [...active, d])}
                    className="w-11 h-11 rounded-full text-xs font-bold"
                    style={{ background: on ? C.blue : C.bg, color: on ? "white" : C.slateSoft }}>
                    {d}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Start time</label><input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
              <div><label className="text-xs font-semibold" style={{ color: C.slate }}>End time</label><input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <PrimaryButton onClick={handleSave}>{saving ? "Saving…" : "Save availability"}</PrimaryButton>
              {saved && <span className="text-xs font-semibold flex items-center gap-1" style={{ color: C.greenDark }}><Check size={14} /> Saved</span>}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

function CounselorLinks({ token }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // platform currently being edited
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    apiCall("/api/links/mine", { method: "GET", token })
      .then(setLinks)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }
  React.useEffect(load, []);

  function startEdit(link) {
    setEditing(link.platform);
    setDraft(link.url);
  }

  async function handleSave(platform) {
    try {
      await apiCall(`/api/links/${encodeURIComponent(platform)}`, { method: "PUT", body: { url: draft }, token });
      setEditing(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="max-w-lg">
      <SectionTitle title="Meeting Links" subtitle="Default links used for online sessions" />
      {error && <div className="rounded-lg p-2.5 text-xs font-medium mb-3" style={{ background: C.amberSoft, color: C.amber }}>{error}</div>}
      <Card className="flex flex-col gap-3">
        {loading ? (
          <p className="text-sm" style={{ color: C.slateSoft }}>Loading…</p>
        ) : (
          links.map((l) => (
            <div key={l.platform} className="rounded-xl p-3" style={{ background: C.bg }}>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium" style={{ color: C.ink }}>{l.platform}</p>
                {editing !== l.platform && (
                  <button onClick={() => startEdit(l)} className="text-xs font-semibold" style={{ color: C.blue }}>
                    {l.url ? "Edit" : "Add link"}
                  </button>
                )}
              </div>
              {editing === l.platform ? (
                <div className="mt-2 flex flex-col gap-2">
                  <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="https://…" className="w-full rounded-lg p-2 text-sm" style={{ border: `1px solid ${C.border}` }} />
                  <div className="flex gap-2">
                    <PrimaryButton onClick={() => handleSave(l.platform)}>Save</PrimaryButton>
                    <GhostButton onClick={() => setEditing(null)}>Cancel</GhostButton>
                  </div>
                </div>
              ) : (
                l.url && <p className="text-xs mt-1 truncate" style={{ color: C.slateSoft }}>{l.url}</p>
              )}
            </div>
          ))
        )}
      </Card>
    </div>
  );
}

function CounselorClients({ token }) {
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [records, setRecords] = useState([]);
  const [addingType, setAddingType] = useState(null); // "note" | "record" | null
  const [draft, setDraft] = useState("");

  React.useEffect(() => {
    apiCall("/api/appointments/assigned", { method: "GET", token }).then((appts) => {
      const map = {};
      appts.forEach((a) => { if (a.student) map[a.student._id] = a.student; });
      const list = Object.values(map);
      setStudents(list);
      if (list.length > 0) setSelected(list[0]);
    });
  }, []);

  function loadRecords(studentId) {
    apiCall(`/api/records/student/${studentId}`, { method: "GET", token }).then(setRecords);
  }
  React.useEffect(() => { if (selected) loadRecords(selected._id); }, [selected]);

  async function handleAdd() {
    if (!draft.trim()) return;
    await apiCall("/api/records", { body: { studentId: selected._id, type: addingType, content: draft }, token });
    setDraft("");
    setAddingType(null);
    loadRecords(selected._id);
  }

  const notes = records.filter((r) => r.type === "note");
  const privateRecords = records.filter((r) => r.type === "record");

  return (
    <div>
      <SectionTitle title="Clients & Records" subtitle="Two-tier record visibility — separating what students see from what stays private" />
      {students.length === 0 ? (
        <Card><p className="text-sm text-center py-4" style={{ color: C.slateSoft }}>No students yet. Clients appear here once they book a session with you.</p></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-5">
          <Card style={{ padding: 8 }}>
            {students.map((c) => (
              <button key={c._id} onClick={() => setSelected(c)}
                className="w-full text-left rounded-xl px-3 py-2.5 text-sm font-medium mb-1"
                style={{ background: selected?._id === c._id ? C.blueSoft : "transparent", color: selected?._id === c._id ? C.blue : C.slate }}>
                {c.firstName} {c.lastName}
              </button>
            ))}
          </Card>

          <div className="flex flex-col gap-4">
            <Card style={{ background: C.greenSoft, border: "none" }}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Eye size={16} color={C.greenDark} />
                  <p className="font-semibold text-sm" style={{ color: C.greenDark }}>Session Notes</p>
                  <Badge tone="green">Visible to student</Badge>
                </div>
                <button onClick={() => setAddingType("note")} className="text-xs font-semibold" style={{ color: C.greenDark }}>+ Add note</button>
              </div>
              {notes.length === 0 && <p className="text-sm" style={{ color: C.slate }}>No notes yet.</p>}
              {notes.map((n) => <p key={n._id} className="text-sm mb-2" style={{ color: C.ink }}>{n.content}</p>)}
              {addingType === "note" && (
                <div className="mt-2">
                  <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} placeholder="Follow-up note for the student…" className="w-full rounded-lg p-2 text-sm" style={{ border: `1px solid ${C.border}` }} />
                  <div className="flex gap-2 mt-2">
                    <PrimaryButton onClick={handleAdd}>Save</PrimaryButton>
                    <GhostButton onClick={() => { setAddingType(null); setDraft(""); }}>Cancel</GhostButton>
                  </div>
                </div>
              )}
            </Card>

            <Card style={{ background: C.amberSoft, border: `1px dashed ${C.amber}` }}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <EyeOff size={16} color={C.amber} />
                  <p className="font-semibold text-sm" style={{ color: C.amber }}>Session Record</p>
                  <Badge tone="amber">Counselor-only</Badge>
                </div>
                <button onClick={() => setAddingType("record")} className="text-xs font-semibold" style={{ color: C.amber }}>+ Add observation</button>
              </div>
              {privateRecords.length === 0 && <p className="text-sm" style={{ color: C.ink }}>No observations yet.</p>}
              {privateRecords.map((n) => <p key={n._id} className="text-sm mb-2" style={{ color: C.ink }}>{n.content}</p>)}
              {addingType === "record" && (
                <div className="mt-2">
                  <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} placeholder="Clinical observation, counselor-only…" className="w-full rounded-lg p-2 text-sm" style={{ border: `1px solid ${C.amber}` }} />
                  <div className="flex gap-2 mt-2">
                    <PrimaryButton onClick={handleAdd}>Save</PrimaryButton>
                    <GhostButton onClick={() => { setAddingType(null); setDraft(""); }}>Cancel</GhostButton>
                  </div>
                </div>
              )}
              <p className="text-xs mt-2 flex items-center gap-1" style={{ color: C.amber }}>
                <Lock size={11} /> Enhancement based on guidance counselor and student respondent feedback
              </p>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

function CounselorProfile({ token, onNameUpdate }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  React.useEffect(() => {
    apiCall("/api/auth/me", { method: "GET", token })
      .then(setForm)
      .catch((err) => setError(err.message));
  }, []);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSave() {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const updated = await apiCall("/api/auth/me", {
        method: "PUT",
        body: { firstName: form.firstName, lastName: form.lastName, title: form.title },
        token,
      });
      onNameUpdate?.(`${updated.firstName} ${updated.lastName}`);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-lg">
      <SectionTitle title="Profile" />
      <Card>
        {!form ? (
          <p className="text-sm" style={{ color: C.slateSoft }}>{error || "Loading…"}</p>
        ) : (
          <>
            {error && <div className="rounded-lg p-2.5 text-xs font-medium mb-3" style={{ background: C.amberSoft, color: C.amber }}>{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="text-xs font-semibold" style={{ color: C.slate }}>First name</label><input value={form.firstName || ""} onChange={update("firstName")} className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
              <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Last name</label><input value={form.lastName || ""} onChange={update("lastName")} className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
            </div>
            <div className="mt-4"><label className="text-xs font-semibold" style={{ color: C.slate }}>License / Title</label><input value={form.title || ""} onChange={update("title")} placeholder="RGC — Registered Guidance Counselor" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
            <div className="mt-5 flex items-center gap-3">
              <PrimaryButton onClick={handleSave}>{saving ? "Saving…" : "Save changes"}</PrimaryButton>
              {saved && <span className="text-xs font-semibold flex items-center gap-1" style={{ color: C.greenDark }}><Check size={14} /> Saved</span>}
            </div>
          </>
        )}
      </Card>
      <SecuritySettings />
    </div>
  );
}

/* ================= SCHOOL-LEVEL ADMIN VIEWS ================= */

function AdminVerificationQueue({ token }) {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null); // { url, name } of the PRC doc currently being viewed
  const [actingId, setActingId] = useState(null);

  async function loadQueue() {
    setLoading(true);
    setError("");
    try {
      const data = await apiCall("/api/auth/counselors?status=pending", { method: "GET", token });
      setQueue(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => { loadQueue(); }, []);

  async function act(userId, decision) {
    setActingId(userId);
    try {
      await apiCall("/api/auth/approve-counselor", { body: { userId, decision }, token });
      setQueue((q) => q.filter((c) => c._id !== userId)); // approved/rejected leaves the pending queue
    } catch (err) {
      setError(err.message);
    } finally {
      setActingId(null);
    }
  }

  return (
    <div>
      <SectionTitle title="Counselor Verification Queue" subtitle="Cross-check PRC License and Employee ID before granting Guidance Portal access" />
      {error && <div className="rounded-lg p-2.5 text-xs font-medium mb-3" style={{ background: C.amberSoft, color: C.amber }}>{error}</div>}
      {loading ? (
        <p className="text-sm" style={{ color: C.slateSoft }}>Loading…</p>
      ) : (
        <div className="flex flex-col gap-3">
          {queue.map((q) => (
            <Card key={q._id}>
              <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm" style={{ color: C.ink }}>{q.firstName} {q.lastName}</p>
                  <p className="text-xs mt-0.5" style={{ color: C.slate }}>{q.department}</p>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-1 mt-3 text-xs">
                    <p style={{ color: C.slateSoft }}>Employee ID: <span style={{ color: C.ink, fontWeight: 600 }}>{q.employeeId}</span></p>
                    <p style={{ color: C.slateSoft }}>PRC License No.: <span style={{ color: C.ink, fontWeight: 600 }}>{q.prcLicenseNumber}</span></p>
                  </div>
                  {q.prcDocument ? (
                    <button onClick={() => setPreview({ url: q.prcDocument, name: q.prcDocumentName })} className="text-xs font-semibold mt-2 flex items-center gap-1" style={{ color: C.blue }}>
                      <FileText size={12} /> View uploaded PRC ID / Certificate of Employment
                    </button>
                  ) : (
                    <p className="text-xs mt-2 flex items-center gap-1" style={{ color: C.amber }}><FileText size={12} /> No document uploaded</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button disabled={actingId === q._id} onClick={() => act(q._id, "approved")} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50" style={{ background: C.green }}>Approve</button>
                  <button disabled={actingId === q._id} onClick={() => act(q._id, "rejected")} className="rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-50" style={{ color: C.slate, border: `1px solid ${C.border}` }}>Reject</button>
                </div>
              </div>
            </Card>
          ))}
          {queue.length === 0 && <p className="text-sm text-center py-8" style={{ color: C.slateSoft }}>No pending verifications.</p>}
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(14,27,42,0.6)" }} onClick={() => setPreview(null)}>
          <div className="bg-white rounded-2xl p-4 max-w-lg w-full max-h-[85vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold" style={{ color: C.ink }}>{preview.name}</p>
              <button onClick={() => setPreview(null)}><X size={18} style={{ color: C.slateSoft }} /></button>
            </div>
            {preview.url.startsWith("data:application/pdf") ? (
              <a href={preview.url} download={preview.name} className="text-sm font-semibold" style={{ color: C.blue }}>Download PDF to view</a>
            ) : (
              <img src={preview.url} alt={preview.name} className="w-full rounded-lg" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function AdminAccounts() {
  const rows = [
    { n: "Jane Rei", role: "Counselor", status: "Active" },
    { n: "Mary Anne Purawan", role: "Counselor", status: "Active" },
    { n: "Gave Gallego", role: "Student", status: "Active" },
    { n: "Miriam Reyes", role: "Counselor", status: "Pending" },
  ];
  return (
    <div>
      <SectionTitle title="All Accounts" subtitle="Every registered student and counselor account" right={
        <div className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ border: `1px solid ${C.border}` }}>
          <Search size={14} color={C.slateSoft} />
          <input placeholder="Search…" className="text-sm outline-none" />
        </div>
      } />
      <div className="flex flex-col gap-3">
        {rows.map((r, i) => (
          <Card key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: C.ink }}>
                {r.n.split(" ").map(n=>n[0]).slice(0,2).join("")}
              </div>
              <div>
                <p className="font-semibold text-sm" style={{ color: C.ink }}>{r.n}</p>
                <p className="text-xs" style={{ color: C.slate }}>{r.role}</p>
              </div>
            </div>
            <Badge tone={r.status === "Active" ? "green" : "amber"}>{r.status}</Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AdminProfile({ token, onNameUpdate }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  React.useEffect(() => {
    apiCall("/api/auth/me", { method: "GET", token })
      .then(setForm)
      .catch((err) => setError(err.message));
  }, []);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSave() {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const updated = await apiCall("/api/auth/me", {
        method: "PUT",
        body: { firstName: form.firstName, lastName: form.lastName, title: form.title },
        token,
      });
      onNameUpdate?.(`${updated.firstName} ${updated.lastName}`);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-lg">
      <SectionTitle title="Profile" />
      <Card>
        {!form ? (
          <p className="text-sm" style={{ color: C.slateSoft }}>{error || "Loading…"}</p>
        ) : (
          <>
            {error && <div className="rounded-lg p-2.5 text-xs font-medium mb-3" style={{ background: C.amberSoft, color: C.amber }}>{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="text-xs font-semibold" style={{ color: C.slate }}>First name</label><input value={form.firstName || ""} onChange={update("firstName")} className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
              <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Last name</label><input value={form.lastName || ""} onChange={update("lastName")} className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
            </div>
            <div className="mt-4"><label className="text-xs font-semibold" style={{ color: C.slate }}>Position</label><input value={form.title || ""} onChange={update("title")} placeholder="ICT Head / System Administrator" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
            <div className="mt-5 flex items-center gap-3">
              <PrimaryButton onClick={handleSave}>{saving ? "Saving…" : "Save changes"}</PrimaryButton>
              {saved && <span className="text-xs font-semibold flex items-center gap-1" style={{ color: C.greenDark }}><Check size={14} /> Saved</span>}
            </div>
          </>
        )}
      </Card>
      <SecuritySettings />
    </div>
  );
}

/* ================= NOTIFICATION CENTER (shared across roles) ================= */
function NotificationCenter() {
  const items = [
    { icon: CalendarCheck, tone: "green", title: "Appointment confirmed", body: "Jane Rei, RGC confirmed your session for Apr 18, 1:00 PM.", time: "2h ago" },
    { icon: FileText, tone: "blue", title: "New session note added", body: "Your counselor shared a follow-up note.", time: "1d ago" },
    { icon: Shield, tone: "amber", title: "Security check", body: "We noticed a login from a new device. Was this you?", time: "3d ago" },
    { icon: Clock, tone: "blue", title: "Reminder", body: "Your session with Jane Rei starts in 24 hours.", time: "3d ago" },
  ];
  return (
    <div className="max-w-xl">
      <SectionTitle title="Notifications" subtitle="Calm, low-pressure updates — no streaks, no nagging" />
      <div className="flex flex-col gap-3">
        {items.map((n, i) => {
          const Icon = n.icon;
          const bg = n.tone === "green" ? C.greenSoft : n.tone === "amber" ? C.amberSoft : C.blueSoft;
          const fg = n.tone === "green" ? C.greenDark : n.tone === "amber" ? C.amber : C.blue;
          return (
            <Card key={i} className="flex items-start gap-3">
              <div className="rounded-xl p-2.5 shrink-0" style={{ background: bg }}><Icon size={16} color={fg} /></div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold" style={{ color: C.ink }}>{n.title}</p>
                  <span className="text-xs" style={{ color: C.slateSoft }}>{n.time}</span>
                </div>
                <p className="text-sm mt-0.5" style={{ color: C.slate }}>{n.body}</p>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ================= STUDENT-FACING SUPPORT CONTENT ================= */
function SupportContent() {
  const resources = [
    { icon: Phone, title: "National Center for Mental Health Crisis Line", body: "1553 (landline, toll-free) — available 24/7 for anyone in crisis." },
    { icon: BookOpen, title: "Understanding Anxiety", body: "A short guide on recognizing anxiety symptoms and grounding techniques." },
    { icon: Sparkles, title: "5-Minute Breathing Exercise", body: "A guided breathing exercise you can do before or after a session." },
    { icon: Users, title: "Peer Support Circle", body: "Weekly, drop-in peer support group hosted by the Guidance Office." },
  ];
  return (
    <div>
      <SectionTitle title="Support & Resources" subtitle="For when you need something right now, not just an appointment" />
      <Card className="mb-4" style={{ background: C.amberSoft, border: "none" }}>
        <div className="flex items-start gap-3">
          <Phone size={18} color={C.amber} className="mt-0.5" />
          <div>
            <p className="text-sm font-semibold" style={{ color: C.ink }}>In crisis right now?</p>
            <p className="text-sm mt-0.5" style={{ color: C.ink }}>Call the NCMH Crisis Line at <b>1553</b> — free, 24/7, confidential.</p>
          </div>
        </div>
      </Card>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {resources.slice(1).map((r, i) => {
          const Icon = r.icon;
          return (
            <Card key={i}>
              <div className="rounded-xl p-2.5 inline-flex mb-2" style={{ background: C.greenSoft }}><Icon size={18} color={C.green} /></div>
              <p className="font-semibold text-sm" style={{ color: C.ink }}>{r.title}</p>
              <p className="text-sm mt-1" style={{ color: C.slate }}>{r.body}</p>
            </Card>
          );
        })}
      </div>
      <p className="text-xs mt-4" style={{ color: C.slateSoft }}>
        This content is informational and does not replace a scheduled session with your guidance counselor.
      </p>
    </div>
  );
}

/* ================= AUTH FLOW: Homepage, Login, Signup, OTP, Forgot Password ================= */

function AuthShell({ children, wide }) {
  return (
    <div className="w-full h-full flex items-center justify-center p-6" style={{ background: `linear-gradient(160deg, ${C.greenSoft} 0%, ${C.bg} 40%, ${C.blueSoft} 100%)`, minHeight: 640 }}>
      <div className={`w-full ${wide ? "max-w-3xl" : "max-w-md"}`}>{children}</div>
    </div>
  );
}

function AnimatedLogo({ scale = 1 }) {
  return (
    <div className="flex items-center justify-center mb-2" style={{ transform: `scale(${scale})` }}>
      <svg width="140" height="110" viewBox="0 0 180 150" role="img" aria-label="MindConnect logo: two overlapping circles in blue and green, gently breathing">
        <g>
          <animateTransform attributeName="transform" type="translate" values="0,0; 4,0; 0,0" dur="3.5s" repeatCount="indefinite" />
          <circle cx="72" cy="65" r="38" fill="#2E5FEC" opacity="0.88" />
        </g>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0,0; -4,0; 0,0" dur="3.5s" repeatCount="indefinite" />
          <circle cx="108" cy="65" r="38" fill="#12896F" opacity="0.88" />
        </g>
      </svg>
    </div>
  );
}

function Landing({ goto, setPendingRole, setToken, setUserId, setUserName }) {
  const [tab, setTab] = useState("login");
  const [role, setRole] = useState("student");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup form state
  const [su, setSu] = useState({
    firstName: "", lastName: "", email: "", password: "", confirmPassword: "",
    studentNumber: "", program: "", yearSection: "",
    employeeId: "", department: "", prcLicenseNumber: "", prcExpiry: "",
    prcDocument: "", prcDocumentName: "",
  });
  const [fileError, setFileError] = useState("");
  const updateSu = (field) => (e) => setSu({ ...su, [field]: e.target.value });

  function handlePrcFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError("");

    const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    if (!allowedTypes.includes(file.type)) {
      setFileError("Please upload a PDF, JPG, or PNG file.");
      e.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFileError("File is too large — please keep it under 2MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSu((prev) => ({ ...prev, prcDocument: reader.result, prcDocumentName: file.name }));
    };
    reader.onerror = () => setFileError("Could not read that file — please try again.");
    reader.readAsDataURL(file);
  }

  async function handleLogin() {
    setError("");
    if (!loginEmail || !loginPassword) return setError("Please enter your email and password.");
    setLoading(true);
    try {
      const data = await apiCall("/api/auth/login", { body: { email: loginEmail, password: loginPassword } });
      setToken(data.token);
      setPendingRole(data.user.role);
      setUserName(`${data.user.firstName} ${data.user.lastName}`);
      goto("app");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignup() {
    setError("");
    if (!agreed) return setError("Please agree to the Terms of Use and Data Privacy Notice.");
    if (su.password !== su.confirmPassword) return setError("Passwords do not match.");
    if (role === "counselor" && !su.prcDocument) return setError("Please upload your PRC ID or Certificate of Employment.");
    setLoading(true);
    try {
      const data = await apiCall("/api/auth/register", { body: { role, ...su } });
      setUserId(data.userId);
      setPendingRole(role);
      setUserName(`${su.firstName} ${su.lastName}`);
      goto("otp");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell wide>
      <div className="text-center mb-6">
        <div className="flex justify-center"><AnimatedLogo /></div>
        <h1 className="text-xl font-bold" style={{ color: C.ink }}>MindConnect</h1>
        <p className="text-sm mt-1" style={{ color: C.slate }}>
          Guidance and Counseling Appointment and Record Management System<br />
          Quezon City University – San Bartolome (Main Campus)
        </p>
      </div>

      <Card style={{ maxWidth: 460, margin: "0 auto" }}>
        <div className="flex gap-1 p-1 rounded-xl mb-5" style={{ background: C.bg }}>
          {["login", "signup"].map((t) => (
            <button key={t} onClick={() => { setTab(t); setError(""); }}
              className="flex-1 rounded-lg py-2 text-sm font-semibold capitalize"
              style={{ background: tab === t ? "white" : "transparent", color: tab === t ? C.greenDark : C.slateSoft, boxShadow: tab === t ? "0 1px 2px rgba(14,27,42,0.08)" : "none" }}>
              {t === "login" ? "Log In" : "Create Account"}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-lg p-2.5 text-xs font-medium mb-3" style={{ background: C.amberSoft, color: C.amber }}>
            {error}
          </div>
        )}

        {tab === "login" ? (
          <>
            <p className="text-xs mb-4" style={{ color: C.slateSoft }}>
              One account, one login — your role (student or counselor) is recognized automatically from your registered account.
            </p>
            <label className="text-xs font-semibold" style={{ color: C.slate }}>School email</label>
            <input value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="you@qcu.edu.ph" className="w-full rounded-lg p-2.5 text-sm mt-1 mb-3" style={{ border: `1px solid ${C.border}` }} />
            <label className="text-xs font-semibold" style={{ color: C.slate }}>Password</label>
            <input value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} type="password" placeholder="••••••••" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} />
            <div className="flex justify-end mt-2">
              <button onClick={() => goto("forgot")} className="text-xs font-semibold" style={{ color: C.blue }}>Forgot password?</button>
            </div>
            <div className="mt-4">
              <PrimaryButton full onClick={handleLogin}>{loading ? "Logging in…" : "Log In"}</PrimaryButton>
            </div>
          </>
        ) : (
          <>
            <div className="flex gap-1 p-1 rounded-xl mb-4" style={{ background: C.bg }}>
              {["student", "counselor"].map((r) => (
                <button key={r} onClick={() => setRole(r)}
                  className="flex-1 rounded-lg py-1.5 text-xs font-semibold capitalize"
                  style={{ background: role === r ? "white" : "transparent", color: role === r ? (r === "student" ? C.greenDark : C.blue) : C.slateSoft, boxShadow: role === r ? "0 1px 2px rgba(14,27,42,0.08)" : "none" }}>
                  {r === "student" ? "I'm a Student" : "I'm a Guidance Counselor"}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label className="text-xs font-semibold" style={{ color: C.slate }}>First name</label><input value={su.firstName} onChange={updateSu("firstName")} placeholder="Jane" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
              <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Last name</label><input value={su.lastName} onChange={updateSu("lastName")} placeholder="Doe" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
            </div>

            {role === "student" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Student number</label><input value={su.studentNumber} onChange={updateSu("studentNumber")} placeholder="2024-00001" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
                <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Program</label><input value={su.program} onChange={updateSu("program")} placeholder="BS Information Technology" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
                <div className="col-span-2"><label className="text-xs font-semibold" style={{ color: C.slate }}>Year level & Section</label><input value={su.yearSection} onChange={updateSu("yearSection")} placeholder="4th Year – BSIT 4A" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
              </div>
            ) : (
              <div className="mt-3">
                <Badge tone="amber">Requires School-Level Admin verification before access is granted</Badge>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  <div><label className="text-xs font-semibold" style={{ color: C.slate }}>QCU Employee ID</label><input value={su.employeeId} onChange={updateSu("employeeId")} placeholder="QCU-2019-0456" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
                  <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Department / Unit</label><input value={su.department} onChange={updateSu("department")} placeholder="Guidance & Counseling Office" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
                  <div><label className="text-xs font-semibold" style={{ color: C.slate }}>PRC License No. (RGC)</label><input value={su.prcLicenseNumber} onChange={updateSu("prcLicenseNumber")} placeholder="0123456" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
                  <div><label className="text-xs font-semibold" style={{ color: C.slate }}>PRC License Expiry</label><input value={su.prcExpiry} onChange={updateSu("prcExpiry")} type="date" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
                </div>
                <div className="mt-3">
                  <label className="text-xs font-semibold" style={{ color: C.slate }}>Upload PRC ID / Certificate of Employment</label>
                  <label
                    htmlFor="prcFileInput"
                    className="mt-1 rounded-lg p-3 text-center text-xs cursor-pointer flex flex-col items-center gap-1"
                    style={{ border: `1.5px dashed ${su.prcDocument ? C.green : C.border}`, color: su.prcDocument ? C.greenDark : C.slateSoft, background: su.prcDocument ? C.greenSoft : "transparent" }}
                  >
                    {su.prcDocument ? (
                      <><Check size={16} /><span className="font-semibold">{su.prcDocumentName}</span><span>Click to replace</span></>
                    ) : (
                      <><FileText size={16} /><span>Click to upload (PDF, JPG, or PNG — max 2MB)</span></>
                    )}
                  </label>
                  <input id="prcFileInput" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handlePrcFile} className="hidden" />
                  {fileError && <p className="text-xs mt-1" style={{ color: C.amber }}>{fileError}</p>}
                </div>
              </div>
            )}

            <div className="mt-3">
              <label className="text-xs font-semibold" style={{ color: C.slate }}>School email</label>
              <input value={su.email} onChange={updateSu("email")} placeholder="you@qcu.edu.ph" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              <div>
                <label className="text-xs font-semibold" style={{ color: C.slate }}>Password</label>
                <input value={su.password} onChange={updateSu("password")} type="password" placeholder="Min. 8 characters" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} />
                <PasswordStrength password={su.password} />
              </div>
              <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Confirm password</label><input value={su.confirmPassword} onChange={updateSu("confirmPassword")} type="password" placeholder="Repeat password" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
            </div>

            <label className="flex items-start gap-2 mt-4 text-xs" style={{ color: C.slate }}>
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5" />
              I have read and agree to the Terms of Use and Data Privacy Notice. My data is encrypted and role-based access controls limit who can view my records, consistent with RA 10173.
            </label>

            <div className="mt-4">
              <PrimaryButton full onClick={handleSignup}>
                {loading ? "Please wait…" : role === "counselor" ? "Submit for Verification" : "Create Account"}
              </PrimaryButton>
            </div>
          </>
        )}
      </Card>
      <p className="text-center text-xs mt-5" style={{ color: C.slateSoft }}>QCU – San Bartolome students and guidance counselors only. Use your official school email.</p>
    </AuthShell>
  );
}

function PendingVerificationPage({ goto }) {
  return (
    <AuthShell>
      <Card className="text-center">
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: C.amberSoft }}>
          <Clock size={24} color={C.amber} />
        </div>
        <p className="font-bold text-lg" style={{ color: C.ink }}>Account Pending Verification</p>
        <p className="text-sm mt-1 mb-5" style={{ color: C.slate }}>
          Thanks for signing up! Your PRC license and employment details will be reviewed by the
          School-Level Admin before your Guidance Portal access is activated. This usually takes 1–2 business days.
        </p>
        <GhostButton onClick={() => goto("landing")}>Back to Homepage</GhostButton>
      </Card>
    </AuthShell>
  );
}

function OtpPage({ goto, userId, pendingRole, setToken }) {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleVerify() {
    setError("");
    const otp = code.join("");
    if (otp.length !== 6) return setError("Please enter the full 6-digit code.");
    setLoading(true);
    try {
      const data = await apiCall("/api/auth/verify-otp", { body: { userId, otp } });
      if (data.token) {
        setToken(data.token);
        goto("app");
      } else {
        // counselor accounts: email verified, but still pending Admin approval
        goto("pending");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <Card className="text-center">
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: C.greenSoft }}>
          <Smartphone size={24} color={C.green} />
        </div>
        <p className="font-bold text-lg" style={{ color: C.ink }}>Verify it's you</p>
        <p className="text-sm mt-1 mb-5" style={{ color: C.slate }}>
          We sent a 6-digit code to your school email.<br />Enter it below to continue.
        </p>
        {error && (
          <div className="rounded-lg p-2.5 text-xs font-medium mb-4" style={{ background: C.amberSoft, color: C.amber }}>
            {error}
          </div>
        )}
        <div className="flex justify-center gap-2 mb-5">
          {code.map((v, i) => (
            <input
              key={i}
              maxLength={1}
              value={v}
              onChange={(e) => {
                const next = [...code];
                next[i] = e.target.value.replace(/\D/, "");
                setCode(next);
              }}
              className="w-10 h-12 text-center text-lg font-bold rounded-lg"
              style={{ border: `1.5px solid ${C.border}` }}
            />
          ))}
        </div>
        <PrimaryButton full onClick={handleVerify}>{loading ? "Verifying…" : "Verify & Continue"}</PrimaryButton>
        <p className="text-xs mt-4" style={{ color: C.slateSoft }}>
          Didn't get a code? <button className="font-semibold" style={{ color: C.blue }}>Resend</button>
        </p>
        <div className="flex items-center justify-center gap-1 mt-5 text-xs" style={{ color: C.amber }}>
          <Badge tone="amber">Enhancement</Badge>
          <span>Multi-Factor Authentication, based on respondent feedback</span>
        </div>
      </Card>
    </AuthShell>
  );
}

function ForgotPasswordPage({ goto }) {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSend() {
    setLoading(true);
    try {
      await apiCall("/api/auth/forgot-password", { body: { email } });
    } catch (err) {
      // Backend always responds the same way regardless of outcome, to prevent email enumeration
    } finally {
      setLoading(false);
      setSent(true);
    }
  }

  return (
    <AuthShell>
      <Card>
        {!sent ? (
          <>
            <button onClick={() => goto("landing")} className="flex items-center gap-1 text-xs font-semibold mb-4" style={{ color: C.slate }}>
              <ChevronLeft size={14} /> Back to log in
            </button>
            <p className="font-bold text-lg" style={{ color: C.ink }}>Reset your password</p>
            <p className="text-sm mt-1 mb-5" style={{ color: C.slate }}>Enter your school email and we'll send you a reset link.</p>
            <label className="text-xs font-semibold" style={{ color: C.slate }}>School email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@qcu.edu.ph" className="w-full rounded-lg p-2.5 text-sm mt-1 mb-4" style={{ border: `1px solid ${C.border}` }} />
            <PrimaryButton full onClick={handleSend}>{loading ? "Sending…" : "Send reset link"}</PrimaryButton>
          </>
        ) : (
          <div className="text-center">
            <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: C.greenSoft }}>
              <Check size={24} color={C.green} />
            </div>
            <p className="font-bold text-lg" style={{ color: C.ink }}>Check your email</p>
            <p className="text-sm mt-1 mb-5" style={{ color: C.slate }}>We sent a password reset link to your school email. It expires in 30 minutes.</p>
            <GhostButton onClick={() => goto("landing")}>Back to log in</GhostButton>
          </div>
        )}
      </Card>
    </AuthShell>
  );
}


export default function MindConnectMockup() {
  const [stage, setStage] = useState("landing");
  const [role, setRole] = useState("student");
  const [view, setView] = useState("dashboard");
  const [dark, setDark] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [token, setToken] = useState(null);
  const [userId, setUserId] = useState(null);
  const [userName, setUserName] = useState("");

  React.useEffect(() => {
    const saved = window.localStorage?.getItem("mindconnect_token");
    const savedRole = window.localStorage?.getItem("mindconnect_role");
    const savedName = window.localStorage?.getItem("mindconnect_name");
    if (saved) { setToken(saved); setRole(savedRole || "student"); setUserName(savedName || ""); setStage("app"); }
  }, []);

  React.useEffect(() => {
    if (token) {
      window.localStorage?.setItem("mindconnect_token", token);
      window.localStorage?.setItem("mindconnect_role", role);
      window.localStorage?.setItem("mindconnect_name", userName);
    }
  }, [token, role, userName]);

  function handleLogout() {
    setToken(null);
    setUserName("");
    window.localStorage?.removeItem("mindconnect_token");
    window.localStorage?.removeItem("mindconnect_role");
    window.localStorage?.removeItem("mindconnect_name");
    setStage("landing");
    setView("dashboard");
  }

  if (stage !== "app") {
    const screens = {
      landing: <Landing goto={setStage} setPendingRole={setRole} setToken={setToken} setUserId={setUserId} setUserName={setUserName} />,
      otp: <OtpPage goto={setStage} userId={userId} pendingRole={role} setToken={setToken} />,
      forgot: <ForgotPasswordPage goto={setStage} />,
      pending: <PendingVerificationPage goto={setStage} />,
    };
    // Wrapped in the same dark-class + ThemeStyles container as the app stage below, so the
    // login/signup/OTP/pending screens get their CSS variables defined too — without this,
    // every C.xxx (var(--mc-...)) resolves to nothing and the whole screen renders unstyled.
    return (
      <div className={`w-full h-full font-sans ${dark ? "dark" : ""}`} style={{ background: C.bg }}>
        <ThemeStyles />
        {screens[stage]}
      </div>
    );
  }

  const studentViews = {
    dashboard: <StudentDashboard setView={setView} name={userName || "Student"} token={token} />,
    book: <BookAppointment token={token} />,
    appointments: <StudentAppointments token={token} />,
    records: <StudentRecords token={token} />,
    support: <SupportContent />,
    profile: <StudentProfile token={token} userName={userName} onNameUpdate={setUserName} />,
  };
  const counselorViews = {
    dashboard: <CounselorDashboard setView={setView} name={userName || "Counselor"} token={token} />,
    appointments: <CounselorAppointments token={token} />,
    availability: <CounselorAvailability token={token} />,
    links: <CounselorLinks token={token} />,
    clients: <CounselorClients token={token} />,
    profile: <CounselorProfile token={token} onNameUpdate={setUserName} />,
  };
  const adminViews = {
    verify: <AdminVerificationQueue token={token} />,
    accounts: <AdminAccounts />,
    profile: <AdminProfile token={token} onNameUpdate={setUserName} />,
  };

  const viewsByRole = { student: studentViews, counselor: counselorViews, admin: adminViews };
  const current = view === "notifications" ? <NotificationCenter /> : (viewsByRole[role][view] || viewsByRole[role][Object.keys(viewsByRole[role])[0]]);
  const name = userName || (role === "student" ? "Student" : role === "counselor" ? "Counselor" : "Admin");

  return (
    <div className={`w-full min-h-screen font-sans ${dark ? "dark" : ""}`} style={{ background: C.bg }}>
      <ThemeStyles />
      <Shell role={role} setRole={setRole} view={view} setView={setView} name={name} dark={dark} setDark={setDark} collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout}>
        {current}
      </Shell>
    </div>
  );
}