import React, { useState } from "react";
import {
  LayoutDashboard, CalendarPlus, CalendarCheck, FileText, User, LogOut,
  Bell, ChevronRight, ChevronLeft, Clock, Shield, Users, CalendarClock,
  Link2, Lock, Eye, EyeOff, Check, ArrowRight, Search, Smartphone
} from "lucide-react";

/* ---------- Design tokens ---------- */
const C = {
  green: "#12896F",
  greenDark: "#0C6B56",
  greenSoft: "#E4F5F0",
  blue: "#2E5FEC",
  blueSoft: "#EAF0FF",
  ink: "#0E1B2A",
  slate: "#5C6B7A",
  slateSoft: "#8C9AA6",
  border: "#E3E9E6",
  bg: "#F6F9F8",
  white: "#FFFFFF",
  amber: "#B7791F",
  amberSoft: "#FCF3E3",
};

/* ---------- Small building blocks ---------- */
function Logo({ size = 30 }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex items-center justify-center rounded-xl font-bold text-white"
        style={{ width: size, height: size, background: `linear-gradient(135deg, ${C.green}, ${C.blue})` }}
      >
        <Shield size={size * 0.55} strokeWidth={2.4} />
      </div>
      <span className="font-bold tracking-tight" style={{ color: C.ink, fontSize: size * 0.62 }}>
        MindConnect
      </span>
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

/* ---------- Shell: Sidebar + Topbar ---------- */
function Shell({ role, setRole, view, setView, name, children }) {
  const nav = role === "student" ? studentNav : counselorNav;
  return (
    <div className="flex min-h-full w-full" style={{ background: C.bg }}>
      {/* Sidebar */}
      <aside className="w-64 shrink-0 flex flex-col p-4" style={{ background: C.white, borderRight: `1px solid ${C.border}` }}>
        <div className="px-2 py-2 mb-4"><Logo /></div>

        <div className="flex gap-1 p-1 rounded-xl mb-5" style={{ background: C.bg }}>
          <button
            onClick={() => { setRole("student"); setView("dashboard"); }}
            className="flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors"
            style={{ background: role === "student" ? C.white : "transparent", color: role === "student" ? C.greenDark : C.slateSoft, boxShadow: role === "student" ? "0 1px 2px rgba(14,27,42,0.08)" : "none" }}
          >
            Student
          </button>
          <button
            onClick={() => { setRole("counselor"); setView("dashboard"); }}
            className="flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors"
            style={{ background: role === "counselor" ? C.white : "transparent", color: role === "counselor" ? C.blue : C.slateSoft, boxShadow: role === "counselor" ? "0 1px 2px rgba(14,27,42,0.08)" : "none" }}
          >
            Counselor
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const activeColor = role === "student" ? C.green : C.blue;
            const activeBg = role === "student" ? C.greenSoft : C.blueSoft;
            const isActive = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-left transition-colors"
                style={{ background: isActive ? activeBg : "transparent", color: isActive ? activeColor : C.slate }}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-4" style={{ borderTop: `1px solid ${C.border}` }}>
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ background: role === "student" ? C.green : C.blue }}>
              {name.split(" ").map(n => n[0]).join("").slice(0,2)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: C.ink }}>{name}</p>
              <p className="text-xs capitalize" style={{ color: C.slateSoft }}>{role}</p>
            </div>
            <LogOut size={16} color={C.slateSoft} />
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between px-8 py-4" style={{ borderBottom: `1px solid ${C.border}`, background: C.white }}>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: C.slateSoft }}>
              {role === "student" ? "Student Portal" : "Guidance & Counseling Portal"}
            </p>
            <p className="text-sm" style={{ color: C.slate }}>Quezon City University – San Bartolome (Main Campus)</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Bell size={20} color={C.slate} />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full" style={{ background: C.amber }} />
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-8">{children}</main>
      </div>
    </div>
  );
}

/* ================= STUDENT VIEWS ================= */

function StudentDashboard({ setView, name }) {
  return (
    <div>
      <SectionTitle title={`Good morning, ${name.split(" ")[0]} 👋`} subtitle="Here's your wellness overview" />
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Sessions" value="3" icon={CalendarCheck} tone="green" />
        <StatCard label="Confirmed" value="1" icon={Check} tone="green" />
        <StatCard label="Completed" value="2" icon={Shield} tone="blue" />
        <StatCard label="Health Records" value="2" icon={FileText} tone="blue" />
      </div>
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold" style={{ color: C.ink }}>Upcoming Appointment</h3>
          <button onClick={() => setView("appointments")} className="text-sm font-semibold flex items-center gap-1" style={{ color: C.green }}>
            View all <ChevronRight size={14} />
          </button>
        </div>
        <div className="flex items-center justify-between rounded-xl p-4" style={{ background: C.greenSoft }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: C.green }}>JR</div>
            <div>
              <p className="font-semibold" style={{ color: C.ink }}>Jane Rei, RGC</p>
              <p className="text-sm" style={{ color: C.slate }}>April 18, 2026 · 1:00 PM · Google Meet</p>
            </div>
          </div>
          <Badge tone="green">Confirmed</Badge>
        </div>
      </Card>
      <div className="grid grid-cols-2 gap-4 mt-4">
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

function BookAppointment() {
  const [step, setStep] = useState(1);
  const [counselor, setCounselor] = useState(null);
  const counselors = [
    { name: "Jane Rei", tags: ["Anxiety", "Academic Stress"] },
    { name: "Mary Anne Purawan", tags: ["Depression", "Stress Management"] },
    { name: "Joanna Garcia", tags: ["Family Concerns"] },
  ];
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

      {step === 1 && (
        <Card>
          <p className="font-semibold mb-3" style={{ color: C.ink }}>Step 1 — Select Counselor</p>
          <div className="flex flex-col gap-2">
            {counselors.map((c) => (
              <button
                key={c.name}
                onClick={() => setCounselor(c.name)}
                className="flex items-center justify-between rounded-xl p-3 text-left transition-colors"
                style={{ border: `1.5px solid ${counselor === c.name ? C.green : C.border}`, background: counselor === c.name ? C.greenSoft : "white" }}
              >
                <div>
                  <p className="font-semibold text-sm" style={{ color: C.ink }}>{c.name}</p>
                  <div className="flex gap-1 mt-1">
                    {c.tags.map(t => <Badge key={t} tone="blue">{t}</Badge>)}
                  </div>
                </div>
                {counselor === c.name && <Check size={18} color={C.green} />}
              </button>
            ))}
          </div>
          <PrimaryButton full onClick={() => counselor && setStep(2)} icon={ArrowRight}>Continue</PrimaryButton>
        </Card>
      )}
      {step === 2 && (
        <Card>
          <p className="font-semibold mb-3" style={{ color: C.ink }}>Step 2 — Choose Date & Time</p>
          <input type="date" className="w-full rounded-lg p-2.5 text-sm mb-3" style={{ border: `1px solid ${C.border}` }} defaultValue="2026-04-18" />
          <div className="grid grid-cols-4 gap-2 mb-4">
            {["9:00 AM", "10:00 AM", "1:00 PM", "2:00 PM"].map((t, i) => (
              <button key={t} className="rounded-lg py-2 text-sm font-medium" style={{ background: i === 2 ? C.green : C.bg, color: i === 2 ? "white" : C.slate, border: `1px solid ${i === 2 ? C.green : C.border}` }}>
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
          <select className="w-full rounded-lg p-2.5 text-sm mb-3 mt-1" style={{ border: `1px solid ${C.border}` }}>
            <option>Google Meet</option>
            <option>Zoom</option>
            <option>Microsoft Teams</option>
            <option>No preference</option>
          </select>
          <label className="text-xs font-semibold" style={{ color: C.slate }}>Reason for session (optional)</label>
          <textarea rows={3} placeholder="Briefly describe what you'd like to discuss…" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} />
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
            <p><span style={{ color: C.slate }}>Counselor:</span> <b style={{ color: C.ink }}>{counselor}</b></p>
            <p><span style={{ color: C.slate }}>Date:</span> <b style={{ color: C.ink }}>April 18, 2026</b></p>
            <p><span style={{ color: C.slate }}>Time:</span> <b style={{ color: C.ink }}>1:00 PM</b></p>
            <p><span style={{ color: C.slate }}>Platform:</span> <b style={{ color: C.ink }}>Google Meet</b></p>
          </div>
          <PrimaryButton full onClick={() => setStep(5)}>Submit Booking Request</PrimaryButton>
        </Card>
      )}
      {step === 5 && (
        <Card className="text-center py-10">
          <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: C.greenSoft }}>
            <Check size={26} color={C.green} />
          </div>
          <p className="font-bold text-lg" style={{ color: C.ink }}>Appointment Requested!</p>
          <p className="text-sm mt-1" style={{ color: C.slate }}>You'll be notified once the counselor confirms.</p>
        </Card>
      )}
    </div>
  );
}

function StudentAppointments() {
  const rows = [
    { c: "Jane Rei, RGC", d: "Apr 18, 2026", t: "1:00 PM", status: "Confirmed" },
    { c: "Mary Anne Purawan, RGC", d: "Mar 02, 2026", t: "10:00 AM", status: "Completed" },
    { c: "Jane Rei, RGC", d: "Feb 14, 2026", t: "2:00 PM", status: "Completed" },
  ];
  return (
    <div>
      <SectionTitle title="My Appointments" subtitle="Track your upcoming and past sessions" />
      <div className="flex flex-col gap-3">
        {rows.map((r, i) => (
          <Card key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: C.green }}>
                {r.c.split(" ").map(n=>n[0]).slice(0,2).join("")}
              </div>
              <div>
                <p className="font-semibold text-sm" style={{ color: C.ink }}>{r.c}</p>
                <p className="text-xs flex items-center gap-1 mt-0.5" style={{ color: C.slate }}><Clock size={12} /> {r.d} · {r.t}</p>
              </div>
            </div>
            <Badge tone={r.status === "Confirmed" ? "green" : "blue"}>{r.status}</Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}

function StudentRecords() {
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
      <div className="flex flex-col gap-3">
        {[
          { date: "Mar 02, 2026", note: "Follow-up: practice the breathing exercise discussed. Next check-in in 2 weeks." },
          { date: "Feb 14, 2026", note: "Follow-up: bring midterm schedule next session to plan study breaks together." },
        ].map((r, i) => (
          <Card key={i}>
            <div className="flex items-center justify-between mb-1">
              <Badge tone="green">Session Note</Badge>
              <span className="text-xs" style={{ color: C.slateSoft }}>{r.date}</span>
            </div>
            <p className="text-sm mt-2" style={{ color: C.ink }}>{r.note}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

function StudentProfile() {
  return (
    <div className="max-w-lg">
      <SectionTitle title="Profile" />
      <Card>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs font-semibold" style={{ color: C.slate }}>First name</label><input defaultValue="Gave" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
          <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Last name</label><input defaultValue="Gallego" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
        </div>
        <div className="mt-4"><label className="text-xs font-semibold" style={{ color: C.slate }}>Email</label><input defaultValue="gave@gmail.com" disabled className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}`, background: C.bg, color: C.slateSoft }} /></div>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Program</label><input defaultValue="BS Information Technology" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
          <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Year level</label><input defaultValue="4th Year" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
        </div>
        <div className="mt-5"><PrimaryButton>Save changes</PrimaryButton></div>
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

function CounselorDashboard({ setView, name }) {
  return (
    <div>
      <SectionTitle title={`Good morning, ${name.split(" ")[0]} 👋`} subtitle="Here's your caseload overview" />
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Today's Sessions" value="4" icon={CalendarCheck} tone="blue" />
        <StatCard label="Pending Requests" value="3" icon={Clock} tone="blue" />
        <StatCard label="Total Sessions" value="42" icon={CalendarClock} tone="green" />
        <StatCard label="Completed" value="38" icon={Check} tone="green" />
      </div>
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold" style={{ color: C.ink }}>Pending Requests</h3>
          <button onClick={() => setView("appointments")} className="text-sm font-semibold flex items-center gap-1" style={{ color: C.blue }}>
            View all <ChevronRight size={14} />
          </button>
        </div>
        {[{ n: "Iyah Mikaela", d: "Apr 17 · 1:00 PM" }, { n: "Test Test", d: "Apr 19 · 9:00 AM" }].map((r) => (
          <div key={r.n} className="flex items-center justify-between rounded-xl p-3 mb-2" style={{ background: C.blueSoft }}>
            <div>
              <p className="font-semibold text-sm" style={{ color: C.ink }}>{r.n}</p>
              <p className="text-xs" style={{ color: C.slate }}>{r.d}</p>
            </div>
            <div className="flex gap-2">
              <button className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: C.blue }}>Accept</button>
              <button className="rounded-lg px-3 py-1.5 text-xs font-semibold" style={{ color: C.slate, border: `1px solid ${C.border}` }}>Decline</button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

function CounselorAppointments() {
  const rows = [
    { n: "Iyah Mikaela", d: "Apr 17, 2026", t: "1:00 PM", status: "Pending" },
    { n: "Gave Gallego", d: "Apr 18, 2026", t: "1:00 PM", status: "Confirmed" },
    { n: "Marie Mar", d: "Apr 15, 2026", t: "3:00 PM", status: "Completed" },
  ];
  return (
    <div>
      <SectionTitle title="Appointments" subtitle="Accept, manage, and review sessions" right={
        <div className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ border: `1px solid ${C.border}` }}>
          <Search size={14} color={C.slateSoft} />
          <input placeholder="Search student…" className="text-sm outline-none" />
        </div>
      } />
      <div className="flex flex-col gap-3">
        {rows.map((r, i) => (
          <Card key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: C.blue }}>
                {r.n.split(" ").map(n=>n[0]).slice(0,2).join("")}
              </div>
              <div>
                <p className="font-semibold text-sm" style={{ color: C.ink }}>{r.n}</p>
                <p className="text-xs" style={{ color: C.slate }}>{r.d} · {r.t}</p>
              </div>
            </div>
            <Badge tone={r.status === "Confirmed" ? "green" : r.status === "Pending" ? "amber" : "blue"}>{r.status}</Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}

function CounselorAvailability() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const [active, setActive] = useState(["Mon", "Tue", "Thu"]);
  return (
    <div className="max-w-lg">
      <SectionTitle title="Availability" subtitle="Set the days and hours students can book" />
      <Card>
        <p className="text-xs font-semibold mb-2" style={{ color: C.slate }}>Available days</p>
        <div className="flex gap-2 mb-4">
          {days.map((d) => {
            const on = active.includes(d);
            return (
              <button key={d} onClick={() => setActive(on ? active.filter(x=>x!==d) : [...active, d])}
                className="w-11 h-11 rounded-full text-xs font-bold"
                style={{ background: on ? C.blue : C.bg, color: on ? "white" : C.slateSoft }}>
                {d}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Start time</label><input defaultValue="09:00" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
          <div><label className="text-xs font-semibold" style={{ color: C.slate }}>End time</label><input defaultValue="17:00" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
        </div>
        <div className="mt-5"><PrimaryButton>Save availability</PrimaryButton></div>
      </Card>
    </div>
  );
}

function CounselorLinks() {
  return (
    <div className="max-w-lg">
      <SectionTitle title="Meeting Links" subtitle="Default links used for online sessions" />
      <Card className="flex flex-col gap-3">
        {["Google Meet", "Zoom", "Microsoft Teams"].map((p) => (
          <div key={p} className="flex items-center justify-between rounded-xl p-3" style={{ background: C.bg }}>
            <p className="text-sm font-medium" style={{ color: C.ink }}>{p}</p>
            <button className="text-xs font-semibold" style={{ color: C.blue }}>Edit</button>
          </div>
        ))}
      </Card>
    </div>
  );
}

function CounselorClients() {
  const [selected, setSelected] = useState("Iyah Mikaela");
  const clients = ["Iyah Mikaela", "Gave Gallego", "Marie Mar"];
  return (
    <div>
      <SectionTitle title="Clients & Records" subtitle="Two-tier record visibility — separating what students see from what stays private" />
      <div className="grid grid-cols-[220px_1fr] gap-5">
        <Card style={{ padding: 8 }}>
          {clients.map((c) => (
            <button key={c} onClick={() => setSelected(c)}
              className="w-full text-left rounded-xl px-3 py-2.5 text-sm font-medium mb-1"
              style={{ background: selected === c ? C.blueSoft : "transparent", color: selected === c ? C.blue : C.slate }}>
              {c}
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
              <button className="text-xs font-semibold" style={{ color: C.greenDark }}>+ Add note</button>
            </div>
            <p className="text-sm" style={{ color: C.ink }}>Follow-up: practice the breathing exercise discussed. Next check-in in 2 weeks.</p>
          </Card>

          <Card style={{ background: C.amberSoft, border: `1px dashed ${C.amber}` }}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <EyeOff size={16} color={C.amber} />
                <p className="font-semibold text-sm" style={{ color: C.amber }}>Session Record</p>
                <Badge tone="amber">Counselor-only</Badge>
              </div>
              <button className="text-xs font-semibold" style={{ color: C.amber }}>+ Add observation</button>
            </div>
            <p className="text-sm" style={{ color: C.ink }}>
              Student presented with heightened anxiety related to upcoming board exam. Recommend biweekly
              check-ins and monitor sleep patterns. Not disclosed to student per clinical judgment.
            </p>
            <p className="text-xs mt-2 flex items-center gap-1" style={{ color: C.amber }}>
              <Lock size={11} /> Enhancement based on guidance counselor and student respondent feedback
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function CounselorProfile() {
  return (
    <div className="max-w-lg">
      <SectionTitle title="Profile" />
      <Card>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs font-semibold" style={{ color: C.slate }}>First name</label><input defaultValue="Jane" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
          <div><label className="text-xs font-semibold" style={{ color: C.slate }}>Last name</label><input defaultValue="Rei" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
        </div>
        <div className="mt-4"><label className="text-xs font-semibold" style={{ color: C.slate }}>License / Title</label><input defaultValue="RGC — Registered Guidance Counselor" className="w-full rounded-lg p-2.5 text-sm mt-1" style={{ border: `1px solid ${C.border}` }} /></div>
        <div className="mt-5"><PrimaryButton>Save changes</PrimaryButton></div>
      </Card>
      <SecuritySettings />
    </div>
  );
}

/* ================= ROOT ================= */
export default function MindConnectMockup() {
  const [role, setRole] = useState("student");
  const [view, setView] = useState("dashboard");

  const studentViews = {
    dashboard: <StudentDashboard setView={setView} name="Gave Gallego" />,
    book: <BookAppointment />,
    appointments: <StudentAppointments />,
    records: <StudentRecords />,
    profile: <StudentProfile />,
  };
  const counselorViews = {
    dashboard: <CounselorDashboard setView={setView} name="Jane Rei" />,
    appointments: <CounselorAppointments />,
    availability: <CounselorAvailability />,
    links: <CounselorLinks />,
    clients: <CounselorClients />,
    profile: <CounselorProfile />,
  };

  const current = role === "student" ? studentViews[view] : counselorViews[view];
  const name = role === "student" ? "Gave Gallego" : "Jane Rei";

  return (
    <div className="w-full h-full font-sans" style={{ minHeight: 640 }}>
      <Shell role={role} setRole={setRole} view={view} setView={setView} name={name}>
        {current}
      </Shell>
    </div>
  );
}
