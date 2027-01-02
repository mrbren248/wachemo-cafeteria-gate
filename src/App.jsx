import React, { useState, useEffect, useRef, useMemo } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInWithCustomToken,
  signInAnonymously,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  writeBatch
} from 'firebase/firestore';
import {
  Camera,
  QrCode,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Users,
  Upload,
  Printer,
  Clock,
  Search,
  Trash2,
  UserCheck,
  AlertTriangle,
  Volume2,
  VolumeX,
  FileSpreadsheet,
  Download,
  Sparkles,
  Plus,
  LogOut,
  Check,
  X,
  ShieldCheck,
  CalendarDays,
  BarChart3,
  Database
} from 'lucide-react';

// ============================================================================
// FIREBASE INITIALIZATION (WITH LOCAL FALLBACK)
// ============================================================================
const appId = typeof __app_id !== 'undefined' ? __app_id : 'wachemo-lunch-app';

function parseFirebaseConfigRaw(raw) {
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch (e) {
    try {
      const cleaned = String(raw)
        .replace(/const\s+\w+\s*=\s*/, '')
        .replace(/;?\s*$/, '')
        .replace(/(['"])?([a-zA-Z0-9_]+)(['"])?\s*:/g, '"$2":')
        .replace(/'/g, '"');
      return JSON.parse(cleaned);
    } catch (e2) {
      return null;
    }
  }
}

let initialFirebaseConfig = null;
let firebaseApp = null;
let auth = null;
let db = null;
let firebaseInitError = '';

try {
  const overrideRaw = typeof window !== 'undefined' ? localStorage.getItem('wcu_firebase_config_override') : null;
  if (overrideRaw) {
    initialFirebaseConfig = parseFirebaseConfigRaw(overrideRaw);
  } else if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    initialFirebaseConfig = parseFirebaseConfigRaw(__firebase_config);
  } else if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_API_KEY) {
    initialFirebaseConfig = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID
    };
  }

  if (initialFirebaseConfig && initialFirebaseConfig.apiKey && initialFirebaseConfig.projectId) {
    firebaseApp = getApps().length === 0 ? initializeApp(initialFirebaseConfig) : getApps()[0];
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
  }
} catch (err) {
  firebaseInitError = err.message || 'Firebase init failed';
}

// ============================================================================
// DEFAULT DATA & HELPERS
// ============================================================================
const DEFAULT_MEAL_WINDOWS = {
  breakfast: { label: 'Breakfast', start: '06:30', end: '09:30' },
  lunch: { label: 'Lunch', start: '11:30', end: '14:30' },
  dinner: { label: 'Dinner', start: '17:30', end: '20:30' }
};

const SAMPLE_STUDENTS = [
  { id: 'WCU150101', fullName: 'Abebe Kebede', department: 'Software Engineering', gender: 'Male', year: '3rd', status: 'Active', photoUrl: '' },
  { id: 'WCU150102', fullName: 'Tigist Haile', department: 'Computer Science', gender: 'Female', year: '2nd', status: 'Active', photoUrl: '' },
  { id: 'WCU150103', fullName: 'Dawit Bekele', department: 'Civil Engineering', gender: 'Male', year: '4th', status: 'Active', photoUrl: '' }
];

function sanitizeStudentId(raw) {
  return String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
}

function sanitizeText(raw, maxLen = 60) {
  return String(raw || '').trim().replace(/[<>]/g, '').slice(0, maxLen);
}

function sanitizePhotoUrl(raw) {
  const s = String(raw || '').trim();
  if (s.startsWith('data:image/') || s.startsWith('http://') || s.startsWith('https://')) return s;
  return '';
}

function getAvatarFallback(name) {
  const initials = String(name || 'ST')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'ST';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" rx="20" fill="#059669"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="44">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getRecentDaysList(daysCount = 7) {
  const list = [];
  const today = new Date();
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    list.push({
      dateKey,
      dayShort: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayFull: d.toLocaleDateString('en-US', { weekday: 'long' }),
      monthDay: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      isToday: i === 0
    });
  }
  return list;
}

function getCurrentMealWindow(windows) {
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  for (const key of ['breakfast', 'lunch', 'dinner']) {
    const win = windows[key];
    if (!win) continue;
    const [sh, sm] = win.start.split(':').map(Number);
    const [eh, em] = win.end.split(':').map(Number);
    if (mins >= sh * 60 + sm && mins <= eh * 60 + em) {
      return { key, label: win.label };
    }
  }
  return null;
}

function playTone(type, muted) {
  if (muted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (type === 'success') {
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.start();
      osc.stop(ctx.currentTime + 0.26);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.36);
    }
  } catch (e) {}
}

async function hashAdminPin(pin) {
  const enc = new TextEncoder().encode(String(pin));
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const loadedScripts = new Set();
function loadScript(src) {
  if (loadedScripts.has(src)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => {
      loadedScripts.add(src);
      resolve();
    };
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

// ============================================================================
// WACHEMO LUNCH SHIELD & DINING LOGO
// ============================================================================
const WachemoGateLogo = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="wlBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#064e3b" />
        <stop offset="100%" stopColor="#022c22" />
      </linearGradient>
      <linearGradient id="wlGold" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#wlBg)" />
    <path
      d="M32 10L50 17V31C50 42.2 42.3 50.6 32 54C21.7 50.6 14 42.2 14 31V17L32 10Z"
      fill="#065f46"
      stroke="url(#wlGold)"
      strokeWidth="2.5"
    />
    <circle cx="32" cy="31" r="10.5" stroke="#34d399" strokeWidth="2.2" />
    <path d="M26 22V30M24 22V27C24 28.5 25 29.5 26 29.5C27 29.5 28 28.5 28 27V22M26 30V41" stroke="url(#wlGold)" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M38 22C36 22 34.8 24.2 34.8 27C34.8 29.2 36 30.8 38 30.8V41" stroke="url(#wlGold)" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

// ============================================================================
// REAL, SCANNABLE QR CODE GENERATOR (api.qrserver.com)
// ============================================================================
async function generateQrDataUrlSafe(value, pixelSize = 200) {
  const cleanValue = String(value || '').trim() || 'WCU';
  return `https://api.qrserver.com/v1/create-qr-code/?size=${pixelSize}x${pixelSize}&margin=8&data=${encodeURIComponent(cleanValue)}`;
}

const QRCodeCanvas = ({ value, size = 80 }) => {
  const cleanValue = String(value || '').trim() || 'WCU';
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size * 3}x${size * 3}&margin=8&data=${encodeURIComponent(cleanValue)}`;

  return (
    <img
      src={qrUrl}
      crossOrigin="anonymous"
      alt={`QR ${cleanValue}`}
      style={{ width: size, height: size }}
      className="rounded-lg bg-white p-1 border border-slate-200 object-contain block shrink-0"
    />
  );
};

// ============================================================================
// STUDENT MEAL ATTENDANCE & HISTORY PANEL
// ============================================================================
function StudentMealHistoryPanel({
  students,
  checkIns,
  selectedStudentId,
  onSelectStudentId,
  periodDays,
  onChangePeriodDays,
  allowStudentDropdown = true
}) {
  const [lookupInput, setLookupInput] = useState(selectedStudentId || '');

  useEffect(() => {
    if (selectedStudentId) setLookupInput(selectedStudentId);
  }, [selectedStudentId]);

  const targetStudent = useMemo(() => {
    const clean = sanitizeStudentId(selectedStudentId);
    if (!clean) return students[0] || null;
    return students.find((s) => sanitizeStudentId(s.id) === clean) || null;
  }, [students, selectedStudentId]);

  const calendarDays = useMemo(() => getRecentDaysList(periodDays), [periodDays]);

  const attendanceAnalysis = useMemo(() => {
    if (!targetStudent) {
      return {
        daysEaten: 0,
        daysSkipped: 0,
        totalMeals: 0,
        breakfastCount: 0,
        lunchCount: 0,
        dinnerCount: 0,
        attendanceRate: 0,
        dailyBreakdown: [],
        skippedDaysList: [],
        eatenDaysList: []
      };
    }

    const cleanTargetId = sanitizeStudentId(targetStudent.id);
    const studentLogs = checkIns.filter((c) => sanitizeStudentId(c.studentId) === cleanTargetId);

    const byDate = new Map();
    studentLogs.forEach((log) => {
      if (!byDate.has(log.dateKey)) {
        byDate.set(log.dateKey, { breakfast: null, lunch: null, dinner: null, records: [] });
      }
      const entry = byDate.get(log.dateKey);
      if (log.mealWindow === 'breakfast' || log.mealWindow === 'lunch' || log.mealWindow === 'dinner') {
        entry[log.mealWindow] = log;
      }
      entry.records.push(log);
    });

    let daysEaten = 0;
    let daysSkipped = 0;
    let totalMeals = 0;
    let breakfastCount = 0;
    let lunchCount = 0;
    let dinnerCount = 0;

    const dailyBreakdown = calendarDays.map((day) => {
      const dayEntry = byDate.get(day.dateKey);
      const hasBreakfast = Boolean(dayEntry?.breakfast);
      const hasLunch = Boolean(dayEntry?.lunch);
      const hasDinner = Boolean(dayEntry?.dinner);
      const mealsCount = (hasBreakfast ? 1 : 0) + (hasLunch ? 1 : 0) + (hasDinner ? 1 : 0);
      const ateToday = mealsCount > 0;

      if (ateToday) daysEaten++;
      else daysSkipped++;

      if (hasBreakfast) breakfastCount++;
      if (hasLunch) lunchCount++;
      if (hasDinner) dinnerCount++;
      totalMeals += mealsCount;

      return {
        ...day,
        ateToday,
        mealsCount,
        hasBreakfast,
        hasLunch,
        hasDinner,
        records: dayEntry?.records || []
      };
    });

    const skippedDaysList = dailyBreakdown.filter((d) => !d.ateToday).reverse();
    const eatenDaysList = dailyBreakdown.filter((d) => d.ateToday).reverse();
    const attendanceRate = calendarDays.length > 0 ? Math.round((daysEaten / calendarDays.length) * 100) : 0;

    return {
      daysEaten,
      daysSkipped,
      totalMeals,
      breakfastCount,
      lunchCount,
      dinnerCount,
      attendanceRate,
      dailyBreakdown,
      skippedDaysList,
      eatenDaysList
    };
  }, [targetStudent, checkIns, calendarDays]);

  const handleExportStudentReportCsv = () => {
    if (!targetStudent) return;
    const headers = ['Date', 'Day', 'Status', 'Breakfast', 'Lunch', 'Dinner', 'Total Meals'];
    const rows = attendanceAnalysis.dailyBreakdown.map((d) => [
      d.dateKey,
      d.dayFull,
      d.ateToday ? 'EATEN' : 'SKIPPED',
      d.hasBreakfast ? 'Yes' : 'No',
      d.hasLunch ? 'Yes' : 'No',
      d.hasDinner ? 'Yes' : 'No',
      d.mealsCount
    ]);
    const csvContent = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${targetStudent.id}_Meal_History_${periodDays}Days.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  return (
    <div className="space-y-5">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-emerald-400" />
              <span>Student Meal Attendance &amp; History</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Track weekly, monthly, or yearly eating days and skipped days for any student.
            </p>
          </div>

          <div className="flex flex-wrap items-center bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-center gap-1">
            <button
              onClick={() => onChangePeriodDays(7)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                periodDays === 7 ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Weekly (7 Days)
            </button>
            <button
              onClick={() => onChangePeriodDays(30)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                periodDays === 30 ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Monthly (30 Days)
            </button>
            <button
              onClick={() => onChangePeriodDays(365)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                periodDays === 365 ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Yearly (365 Days)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (lookupInput.trim()) onSelectStudentId(sanitizeStudentId(lookupInput));
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Enter Student ID (e.g. WCU150101)..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm"
            >
              View
            </button>
          </form>

          {allowStudentDropdown && students.length > 0 && (
            <select
              value={targetStudent?.id || ''}
              onChange={(e) => onSelectStudentId(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.fullName} ({st.id})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {!targetStudent ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center">
          <p className="text-sm text-slate-400">
            No student found matching <span className="font-mono text-white font-bold">{selectedStudentId}</span>.
          </p>
        </div>
      ) : (
        <>
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <img
                src={targetStudent.photoUrl || getAvatarFallback(targetStudent.fullName)}
                alt={targetStudent.fullName}
                onError={(e) => { e.currentTarget.src = getAvatarFallback(targetStudent.fullName); }}
                className="w-14 h-14 rounded-2xl object-cover border border-slate-700 shrink-0 bg-slate-800"
              />
              <div className="min-w-0">
                <div className="text-base sm:text-lg font-extrabold text-white truncate">
                  {targetStudent.fullName}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  <span className="font-mono font-bold text-emerald-400">{targetStudent.id}</span> • {targetStudent.department} ({targetStudent.year})
                </div>
              </div>
            </div>

            <button
              onClick={handleExportStudentReportCsv}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export {periodDays}-Day CSV</span>
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-slate-900 border border-emerald-500/25 rounded-2xl p-4">
              <div className="text-xs text-slate-400 font-medium">Days Eaten</div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">
                {attendanceAnalysis.daysEaten} <span className="text-xs font-semibold text-slate-500">/ {periodDays}d</span>
              </div>
              <div className="text-[11px] text-emerald-300/80 mt-1">
                {attendanceAnalysis.attendanceRate}% attendance rate
              </div>
            </div>

            <div className="bg-slate-900 border border-rose-500/25 rounded-2xl p-4">
              <div className="text-xs text-slate-400 font-medium">Days Skipped</div>
              <div className="text-2xl sm:text-3xl font-black text-rose-400 mt-1">
                {attendanceAnalysis.daysSkipped} <span className="text-xs font-semibold text-slate-500">days</span>
              </div>
              <div className="text-[11px] text-rose-300/80 mt-1">
                0 meals recorded on those days
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-400 font-medium">Total Meals Served</div>
              <div className="text-2xl sm:text-3xl font-black text-white mt-1">
                {attendanceAnalysis.totalMeals}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                B:{attendanceAnalysis.breakfastCount} • L:{attendanceAnalysis.lunchCount} • D:{attendanceAnalysis.dinnerCount}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-400 font-medium">Avg Meals / Active Day</div>
              <div className="text-2xl sm:text-3xl font-black text-sky-400 mt-1">
                {attendanceAnalysis.daysEaten > 0
                  ? (attendanceAnalysis.totalMeals / attendanceAnalysis.daysEaten).toFixed(1)
                  : '0.0'}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Out of 3 daily windows
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                <span>
                  Day-by-Day Calendar (
                  {periodDays === 7 ? 'Last 7 Days' : periodDays === 30 ? 'Last 30 Days' : 'Last 365 Days'})
                </span>
              </h4>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5 max-h-96 overflow-y-auto pr-1">
              {attendanceAnalysis.dailyBreakdown.slice(-90).map((day) => (
                <div
                  key={day.dateKey}
                  className={`rounded-2xl p-3 border transition ${
                    day.ateToday
                      ? 'bg-emerald-950/35 border-emerald-500/40'
                      : 'bg-rose-950/20 border-rose-500/25'
                  } ${day.isToday ? 'ring-2 ring-amber-400/70' : ''}`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-extrabold text-slate-200">{day.dayShort}</span>
                    <span className="text-slate-400">{day.monthDay}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span
                      className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded ${
                        day.ateToday ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {day.ateToday ? `${day.mealsCount} Meal${day.mealsCount > 1 ? 's' : ''}` : 'Skipped'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [activeRoute, setActiveRoute] = useState('scanner');
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminPassInput, setAdminPassInput] = useState('');
  const [adminAuthError, setAdminAuthError] = useState('');
  const [cloudStatus, setCloudStatus] = useState({
    state: firebaseApp ? 'connecting' : 'local',
    message: firebaseApp
      ? 'Connecting to Firebase Cloud...'
      : firebaseInitError || 'Local cache mode — Paste Firebase Config in Settings to sync across devices.'
  });
  const [firebaseConfigInput, setFirebaseConfigInput] = useState('');

  const [failedPinAttempts, setFailedPinAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);
  const [lockoutSecondsLeft, setLockoutSecondsLeft] = useState(0);
  const lastAdminActivityRef = useRef(Date.now());

  const [students, setStudents] = useState(() => {
    try {
      const cached = localStorage.getItem('wcu_students_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return SAMPLE_STUDENTS;
  });
  const [checkIns, setCheckIns] = useState(() => {
    try {
      const cached = localStorage.getItem('wcu_checkins_cache');
      if (cached) return JSON.parse(cached) || [];
    } catch (e) {}
    return [];
  });
  const [violations, setViolations] = useState([]);
  const [mealWindows, setMealWindows] = useState(DEFAULT_MEAL_WINDOWS);
  const [overrideActiveWindow, setOverrideActiveWindow] = useState('auto');
  const [storedPinHash, setStoredPinHash] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('wcu_students_cache', JSON.stringify(students));
    } catch (e) {}
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem('wcu_checkins_cache', JSON.stringify(checkIns));
    } catch (e) {}
  }, [checkIns]);

  useEffect(() => {
    if (!lockoutUntil) return;
    const t = setInterval(() => {
      const left = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
      setLockoutSecondsLeft(left);
      if (left <= 0) {
        setLockoutUntil(0);
        setFailedPinAttempts(0);
      }
    }, 500);
    return () => clearInterval(t);
  }, [lockoutUntil]);

  const [historyStudentId, setHistoryStudentId] = useState('WCU150101');
  const [historyPeriodDays, setHistoryPeriodDays] = useState(7);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraFacingMode, setCameraFacingMode] = useState('environment');
  const [cameraError, setCameraError] = useState('');
  const [muted, setMuted] = useState(false);
  const [isProcessingScan, setIsProcessingScan] = useState(false);
  const [gateFeedback, setGateFeedback] = useState(null);
  const [manualTestId, setManualTestId] = useState('');

  const [adminTab, setAdminTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [newStudent, setNewStudent] = useState({ id: '', fullName: '', department: '', gender: 'Male', year: '1st', photoUrl: '' });
  const [uploadStatus, setUploadStatus] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const [isExportingCards, setIsExportingCards] = useState(false);
  const [exportedSheetPreviewUrl, setExportedSheetPreviewUrl] = useState('');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const scanIntervalRef = useRef(null);
  const lastScannedCooldownRef = useRef({ id: '', time: 0 });

  const showToast = (msg, type = 'info') => {
    setToastMsg({ msg, type });
    setTimeout(() => setToastMsg(null), 4000);
  };

  useEffect(() => {
    if (!firebaseApp || !auth) {
      setUser({ uid: 'local-preview-admin', isAnonymous: true });
      return;
    }
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        setUser((prev) => prev || { uid: 'local-preview-admin', isAnonymous: true });
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) setUser(currentUser);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user || !firebaseApp || !db) return;

    const studentsCol = collection(db, 'artifacts', appId, 'public', 'data', 'students');
    const checkInsCol = collection(db, 'artifacts', appId, 'public', 'data', 'checkins');
    const violationsCol = collection(db, 'artifacts', appId, 'public', 'data', 'violations');
    const configDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'mealWindows');

    const unsubStudents = onSnapshot(
      studentsCol,
      async (snapshot) => {
        setCloudStatus({
          state: 'connected',
          message: `Connected to Firebase (${initialFirebaseConfig?.projectId || 'Cloud'})`
        });
        const list = snapshot.docs.map((d) => ({ ...d.data(), docId: d.id }));
        if (list.length === 0 && !dbReady) {
          try {
            const batch = writeBatch(db);
            SAMPLE_STUDENTS.forEach((st) => {
              batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'students', st.id), { ...st, createdAt: Date.now() });
            });
            await batch.commit();
          } catch (e) {}
        } else if (list.length > 0) {
          const sorted = list.sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));
          setStudents(sorted);
          if (!sorted.some((s) => s.id === historyStudentId)) setHistoryStudentId(sorted[0].id);
        }
        setDbReady(true);
      },
      (err) => {
        setCloudStatus({ state: 'error', message: `Firestore error: ${err.code || err.message}` });
      }
    );

    const unsubCheckIns = onSnapshot(checkInsCol, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ ...d.data(), docId: d.id }));
      list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      setCheckIns(list);
    });

    const unsubViolations = onSnapshot(violationsCol, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ ...d.data(), docId: d.id }));
      list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      setViolations(list);
    });

    const unsubConfig = onSnapshot(configDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.windows) setMealWindows(data.windows);
        if (data.overrideActiveWindow) setOverrideActiveWindow(data.overrideActiveWindow);
        if (data.adminPinHash) setStoredPinHash(String(data.adminPinHash));
      }
    });

    return () => {
      unsubStudents();
      unsubCheckIns();
      unsubViolations();
      unsubConfig();
    };
  }, [user]);

  const activeMeal = useMemo(() => {
    if (overrideActiveWindow !== 'auto' && mealWindows[overrideActiveWindow]) {
      return { key: overrideActiveWindow, label: mealWindows[overrideActiveWindow].label, shortLabel: mealWindows[overrideActiveWindow].label };
    }
    const autoWin = getCurrentMealWindow(mealWindows);
    return autoWin ? { ...autoWin, shortLabel: autoWin.label } : { key: 'closed', label: 'Cafeteria Closed', shortLabel: 'Closed' };
  }, [overrideActiveWindow, mealWindows]);

  const todayKey = getTodayKey();
  const todaysCheckIns = useMemo(() => checkIns.filter((c) => c.dateKey === todayKey), [checkIns, todayKey]);
  const mealCountsToday = useMemo(() => {
    const counts = { breakfast: 0, lunch: 0, dinner: 0, total: 0 };
    todaysCheckIns.forEach((c) => {
      if (counts[c.mealWindow] !== undefined) counts[c.mealWindow]++;
      counts.total++;
    });
    return counts;
  }, [todaysCheckIns]);

  const processStudentEntry = async (scannedRawId, isManualOverride = false) => {
    if (!user || isProcessingScan) return;
    if (isManualOverride && !adminUnlocked) {
      showToast('Admin authorization required for override', 'error');
      return;
    }

    const cleanId = sanitizeStudentId(scannedRawId);
    if (!cleanId) return;

    const now = Date.now();
    if (!isManualOverride && lastScannedCooldownRef.current.id === cleanId && now - lastScannedCooldownRef.current.time < 4500) {
      return;
    }
    lastScannedCooldownRef.current = { id: cleanId, time: now };
    setIsProcessingScan(true);

    try {
      if (!isManualOverride && activeMeal.key === 'closed') {
        playTone('error', muted);
        setGateFeedback({
          status: 'rejected',
          title: 'CAFETERIA CLOSED',
          subtitle: 'Meal service is currently closed outside scheduled eating hours.',
          student: { id: cleanId, fullName: 'Outside Meal Window', department: 'N/A' },
          details: `Breakfast: ${mealWindows.breakfast.start}-${mealWindows.breakfast.end} | Lunch: ${mealWindows.lunch.start}-${mealWindows.lunch.end}`
        });
        return;
      }

      const student = students.find((s) => sanitizeStudentId(s.id) === cleanId);
      if (!student) {
        playTone('error', muted);
        setGateFeedback({
          status: 'rejected',
          title: 'UNREGISTERED ID',
          subtitle: `ID "${cleanId}" was not found in the Wachemo registry.`,
          student: { id: cleanId, fullName: 'Unknown Student', department: 'N/A' },
          details: 'Register student in Admin Panel.'
        });
        return;
      }

      if (student.status === 'Suspended') {
        playTone('error', muted);
        setGateFeedback({
          status: 'rejected',
          title: 'ACCOUNT SUSPENDED',
          subtitle: 'Meal privileges are currently suspended for this student.',
          student,
          details: 'Contact Cafeteria Administration.'
        });
        return;
      }

      const duplicateRecord = todaysCheckIns.find(
        (c) => sanitizeStudentId(c.studentId) === cleanId && c.mealWindow === activeMeal.key
      );

      if (duplicateRecord && !isManualOverride) {
        playTone('error', muted);
        const priorDuplicates = violations.filter(
          (v) =>
            sanitizeStudentId(v.studentId) === cleanId &&
            v.type === 'DUPLICATE_MEAL' &&
            v.dateKey === todayKey &&
            v.mealWindow === activeMeal.key
        ).length;
        const attemptCount = priorDuplicates + 1;
        const shouldAutoSuspend = attemptCount >= 3;

        const violationObj = {
          id: `VIO-${Date.now()}`,
          docId: `VIO-${Date.now()}`,
          studentId: student.id,
          studentName: student.fullName,
          reason: shouldAutoSuspend
            ? `Auto-suspended after ${attemptCount} duplicate ${activeMeal.label} attempts`
            : `Duplicate ${activeMeal.label} attempt #${attemptCount}/3`,
          type: 'DUPLICATE_MEAL',
          mealWindow: activeMeal.key,
          dateKey: todayKey,
          timestamp: Date.now()
        };
        setViolations((prev) => [violationObj, ...prev]);
        if (db) setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'violations', violationObj.id), violationObj).catch(() => {});

        if (shouldAutoSuspend) {
          setStudents((prev) => prev.map((s) => (s.id === student.id ? { ...s, status: 'Suspended' } : s)));
          if (db) updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'students', student.id), { status: 'Suspended' }).catch(() => {});
          setGateFeedback({
            status: 'rejected',
            title: 'ACCOUNT AUTO-SUSPENDED',
            subtitle: `${student.fullName} reached 3 duplicate attempts and has been suspended.`,
            student,
            details: 'Contact Cafeteria Administration.'
          });
        } else {
          setGateFeedback({
            status: 'rejected',
            title: 'DUPLICATE MEAL BLOCKED',
            subtitle: `${student.fullName} already checked in for ${activeMeal.label}. (Attempt ${attemptCount}/3)`,
            student,
            details: `Previous entry: ${new Date(duplicateRecord.timestamp).toLocaleTimeString()}`
          });
        }
        return;
      }

      const checkInId = `${todayKey}_${activeMeal.key}_${student.id}_${Date.now()}`;
      const checkInRecord = {
        id: checkInId,
        docId: checkInId,
        studentId: student.id,
        studentName: student.fullName,
        department: student.department || 'General',
        mealWindow: activeMeal.key,
        mealLabel: activeMeal.label,
        dateKey: todayKey,
        timestamp: Date.now(),
        method: isManualOverride ? 'Admin Override' : 'QR ID Verified'
      };
      setCheckIns((prev) => [checkInRecord, ...prev]);
      playTone('success', muted);
      setGateFeedback({
        status: 'approved',
        title: 'ACCESS GRANTED',
        subtitle: `Enjoy your ${activeMeal.label}, ${student.fullName}!`,
        student,
        details: isManualOverride ? 'Verified via Admin Override' : 'QR ID & Duplicate Lock Verified'
      });
      if (db) setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'checkins', checkInId), checkInRecord).catch(() => {});
    } finally {
      setIsProcessingScan(false);
    }
  };

  useEffect(() => {
    if (!gateFeedback) return;
    const t = setTimeout(() => setGateFeedback(null), 4200);
    return () => clearTimeout(t);
  }, [gateFeedback]);

  const startCamera = async (requestedFacing = cameraFacingMode) => {
    setCameraError('');
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      await loadScript('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: requestedFacing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraFacingMode(requestedFacing);
      setCameraActive(true);
    } catch (err) {
      setCameraError('Unable to access camera. Allow camera permission or use Quick Gate Check below.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (activeRoute !== 'scanner') stopCamera();
    return () => stopCamera();
  }, [activeRoute]);

  useEffect(() => {
    if (!cameraActive) return;
    scanIntervalRef.current = setInterval(() => {
      if (isProcessingScan || !videoRef.current || !canvasRef.current || !window.jsQR) return;
      const video = videoRef.current;
      if (video.readyState !== video.HAVE_ENOUGH_DATA) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const qrCode = window.jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: 'dontInvert' });
      if (qrCode && qrCode.data) processStudentEntry(qrCode.data, false);
    }, 350);
    return () => clearInterval(scanIntervalRef.current);
  }, [cameraActive, isProcessingScan, students, todaysCheckIns, activeMeal, muted]);

  const compressImageFileToDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const scale = Math.min(1, 200 / Math.max(img.width, img.height));
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !adminUnlocked) return;
    setUploadStatus({ loading: true, message: 'Parsing student spreadsheet...' });
    try {
      await loadScript('https://cdn.sheetjs.com/xlsx-0.20.2/package/dist/xlsx.full.min.js');
      const data = await file.arrayBuffer();
      const workbook = window.XLSX.read(data, { type: 'array' });
      const rows = window.XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
      const newRecords = [];
      rows.slice(0, 2000).forEach((row, idx) => {
        const cleanId = sanitizeStudentId(row.ID || row.id || row.StudentID || row['Student ID'] || `WCU${idx}`);
        if (!cleanId) return;
        const cleanName = sanitizeText(row.Name || row.FullName || row['Full Name'] || `Student ${idx + 1}`);
        newRecords.push({
          id: cleanId,
          docId: cleanId,
          fullName: cleanName,
          department: sanitizeText(row.Department || row.Dept || 'General'),
          gender: String(row.Gender || 'Male').toLowerCase().startsWith('f') ? 'Female' : 'Male',
          year: sanitizeText(row.Year || '1st'),
          photoUrl: sanitizePhotoUrl(row.Photo || row.PhotoURL || row.photoUrl || ''),
          status: 'Active',
          createdAt: Date.now()
        });
      });
      setStudents((prev) => {
        const map = new Map(prev.map((s) => [s.id, s]));
        newRecords.forEach((r) => map.set(r.id, r));
        return Array.from(map.values()).sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));
      });
      if (db) {
        for (let i = 0; i < newRecords.length; i += 450) {
          const batch = writeBatch(db);
          newRecords.slice(i, i + 450).forEach((rec) => batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'students', rec.id), rec));
          await batch.commit();
        }
      }
      setUploadStatus({ loading: false, success: `Imported ${newRecords.length} students!` });
    } catch (err) {
      setUploadStatus({ loading: false, error: 'Failed to parse file.' });
    }
    e.target.value = '';
  };

  const handleAddSingleStudent = async (e) => {
    e.preventDefault();
    if (!adminUnlocked) return;
    const cleanId = sanitizeStudentId(newStudent.id);
    const cleanName = sanitizeText(newStudent.fullName);
    if (!cleanId || !cleanName) return showToast('Student ID and Name required', 'error');
    const record = {
      id: cleanId,
      docId: cleanId,
      fullName: cleanName,
      department: sanitizeText(newStudent.department) || 'General',
      gender: newStudent.gender,
      year: sanitizeText(newStudent.year) || '1st',
      photoUrl: sanitizePhotoUrl(newStudent.photoUrl),
      status: 'Active',
      createdAt: Date.now()
    };
    setStudents((prev) => [record, ...prev.filter((s) => s.id !== cleanId)].sort((a, b) => a.fullName.localeCompare(b.fullName)));
    setNewStudent({ id: '', fullName: '', department: '', gender: 'Male', year: '1st', photoUrl: '' });
    if (db) await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'students', cleanId), record).catch(() => {});
    showToast(`Added ${cleanName}!`, 'success');
  };

  const handleAdminUnlock = async (e) => {
    e.preventDefault();
    if (lockoutUntil && Date.now() < lockoutUntil) return;
    const enteredPin = adminPassInput.trim();
    if (!enteredPin) return;
    const enteredHash = await hashAdminPin(enteredPin);
    const expectedHash = storedPinHash || (await hashAdminPin('WCU#Admin2026!'));
    if (enteredHash === expectedHash) {
      setAdminUnlocked(true);
      setAdminAuthError('');
      setAdminPassInput('');
      setFailedPinAttempts(0);
      lastAdminActivityRef.current = Date.now();
    } else {
      const next = failedPinAttempts + 1;
      setFailedPinAttempts(next);
      setAdminPassInput('');
      if (next >= 5) {
        setLockoutUntil(Date.now() + 30000);
        setLockoutSecondsLeft(30);
        setAdminAuthError('Locked for 30 seconds.');
      } else {
        setAdminAuthError(`Incorrect Admin PIN. Attempt ${next}/5.`);
      }
    }
  };

  const handleExportSingleCard = async (student, autoTriggerPrint = false) => {
    const qrUrl = await generateQrDataUrlSafe(student.id, 300);
    setExportedSheetPreviewUrl(qrUrl);
    if (autoTriggerPrint) {
      setTimeout(() => window.print(), 300);
    } else {
      const link = document.createElement('a');
      link.href = qrUrl;
      link.download = `${student.id}_QR.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    showToast(`QR ready for ${student.fullName}!`, 'success');
  };

  const filteredStudents = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return students;
    return students.filter(
      (s) => s.id.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q) || (s.department || '').toLowerCase().includes(q)
    );
  }, [students, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {exportedSheetPreviewUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-slate-900 border border-slate-700 rounded-3xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white">Student QR Code</h3>
              <button onClick={() => setExportedSheetPreviewUrl('')} className="p-2 rounded-xl bg-slate-800 text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-white rounded-2xl p-4 flex justify-center">
              <img src={exportedSheetPreviewUrl} alt="QR Code" className="w-64 h-64 object-contain" />
            </div>
            <div className="flex gap-2">
              <button onClick={() => window.print()} className="flex-1 py-2.5 rounded-xl bg-slate-800 text-white font-bold text-sm">Print</button>
              <a href={exportedSheetPreviewUrl} download="Student_QR.png" className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm text-center">Save PNG</a>
            </div>
          </div>
        </div>
      )}

      {gateFeedback && (
        <div
          onClick={() => setGateFeedback(null)}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center cursor-pointer ${
            gateFeedback.status === 'approved' ? 'bg-emerald-600/95' : 'bg-rose-600/95'
          }`}
        >
          <div className="max-w-md w-full bg-slate-950/30 border border-white/25 rounded-3xl p-8 shadow-2xl">
            {gateFeedback.status === 'approved' ? (
              <CheckCircle2 className="w-24 h-24 mx-auto text-white mb-4" />
            ) : (
              <XCircle className="w-24 h-24 mx-auto text-white mb-4" />
            )}
            <h1 className="text-3xl font-black text-white uppercase mb-2">{gateFeedback.title}</h1>
            <p className="text-lg text-white/95 mb-4">{gateFeedback.subtitle}</p>
            <div className="text-xs text-white/80 bg-white/10 rounded-full py-1.5 px-4 inline-block">{gateFeedback.details}</div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-40 bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-sm">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg.msg}</span>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <WachemoGateLogo className="w-10 h-10 shrink-0 rounded-2xl" />
            <div className="min-w-0">
              <div className="font-extrabold text-sm sm:text-base text-white truncate">Wachemo Lunch</div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold">
                <span className={`w-2 h-2 rounded-full ${activeMeal.key === 'closed' ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}`} />
                <span className={activeMeal.key === 'closed' ? 'text-amber-300' : 'text-emerald-300'}>{activeMeal.shortLabel}</span>
              </div>
            </div>
          </div>
          <nav className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveRoute('scanner')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${activeRoute === 'scanner' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}
            >
              <QrCode className="w-3.5 h-3.5" /> Scanner
            </button>
            <button
              onClick={() => setActiveRoute('admin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${activeRoute === 'admin' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}
            >
              <ShieldAlert className="w-3.5 h-3.5" /> Admin
            </button>
          </nav>
        </div>
      </header>

      {activeRoute === 'scanner' && (
        <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 text-center">
              <div className="text-[11px] text-slate-400">Meal Window</div>
              <div className={`text-sm font-extrabold mt-0.5 ${activeMeal.key === 'closed' ? 'text-amber-400' : 'text-emerald-400'}`}>{activeMeal.shortLabel}</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 text-center">
              <div className="text-[11px] text-slate-400">Served Today</div>
              <div className="text-xl font-black text-white mt-0.5">{mealCountsToday.total}</div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Camera className="w-5 h-5 text-emerald-400" /> Live QR ID Scanner
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setMuted(!muted)} className="p-2 rounded-xl bg-slate-800 text-slate-300">
                  {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                </button>
                {cameraActive ? (
                  <button onClick={stopCamera} className="px-3 py-1.5 rounded-xl bg-rose-600/20 text-rose-300 text-xs font-bold">Stop</button>
                ) : (
                  <button onClick={() => startCamera()} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">Start Camera</button>
                )}
              </div>
            </div>
            <div className="relative h-[50vh] min-h-[320px] bg-slate-950 flex items-center justify-center overflow-hidden">
              <video ref={videoRef} playsInline muted className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`} />
              <canvas ref={canvasRef} className="hidden" />
              {!cameraActive && (
                <div className="text-center p-6">
                  <QrCode className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                  <p className="text-xs text-slate-400 mb-4">{cameraError || 'Tap Start Camera to scan student QR passes.'}</p>
                  <button onClick={() => startCamera()} className="px-6 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-sm">Activate Scanner</button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                processStudentEntry(manualTestId, false);
                setManualTestId('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={manualTestId}
                onChange={(e) => setManualTestId(e.target.value)}
                placeholder="Enter Student ID (e.g. WCU150101)..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white"
              />
              <button type="submit" className="px-5 py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm">Verify</button>
            </form>
          </div>
        </main>
      )}

      {activeRoute === 'admin' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          {!adminUnlocked ? (
            <div className="max-w-md mx-auto mt-10 bg-slate-900 border border-slate-800 rounded-3xl p-8">
              <WachemoGateLogo className="w-14 h-14 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-center mb-2">Admin Portal Login</h2>
              <form onSubmit={handleAdminUnlock} className="space-y-4">
                <input
                  type="password"
                  value={adminPassInput}
                  onChange={(e) => setAdminPassInput(e.target.value)}
                  placeholder="Enter Admin PIN (default: WCU#Admin2026!)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white"
                />
                {adminAuthError && <p className="text-xs text-rose-400">{adminAuthError}</p>}
                <button type="submit" className="w-full py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm">Unlock Admin</button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 p-2 rounded-2xl border border-slate-800">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'overview', label: 'Overview', icon: Users },
                    { id: 'attendance', label: 'Meal History', icon: CalendarDays },
                    { id: 'students', label: 'Excel & Registry', icon: FileSpreadsheet },
                    { id: 'cards', label: 'QR ID Cards', icon: Printer },
                    { id: 'violations', label: `Violations (${violations.length})`, icon: AlertTriangle },
                    { id: 'settings', label: 'Settings', icon: Clock }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setAdminTab(tab.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${adminTab === tab.id ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}
                      >
                        <Icon className="w-4 h-4" /> {tab.label}
                      </button>
                    );
                  })}
                </div>
                <button onClick={() => setAdminUnlocked(false)} className="px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1">
                  <LogOut className="w-4 h-4" /> Lock
                </button>
              </div>

              {adminTab === 'overview' && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="text-xs text-slate-400">Students</div>
                    <div className="text-3xl font-black mt-1">{students.length}</div>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="text-xs text-slate-400">Breakfast</div>
                    <div className="text-3xl font-black text-amber-400 mt-1">{mealCountsToday.breakfast}</div>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="text-xs text-slate-400">Lunch</div>
                    <div className="text-3xl font-black text-emerald-400 mt-1">{mealCountsToday.lunch}</div>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="text-xs text-slate-400">Dinner</div>
                    <div className="text-3xl font-black text-sky-400 mt-1">{mealCountsToday.dinner}</div>
                  </div>
                </div>
              )}

              {adminTab === 'attendance' && (
                <StudentMealHistoryPanel
                  students={students}
                  checkIns={checkIns}
                  selectedStudentId={historyStudentId}
                  onSelectStudentId={setHistoryStudentId}
                  periodDays={historyPeriodDays}
                  onChangePeriodDays={setHistoryPeriodDays}
                />
              )}

              {adminTab === 'students' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                      <h3 className="text-lg font-bold mb-3">Batch Import Excel / CSV</h3>
                      <label className="border-2 border-dashed border-slate-700 rounded-2xl p-6 flex flex-col items-center cursor-pointer bg-slate-950/60">
                        <FileSpreadsheet className="w-8 h-8 text-emerald-400 mb-2" />
                        <span className="text-xs font-bold">Choose .xlsx or .csv</span>
                        <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} className="hidden" />
                      </label>
                      {uploadStatus && <p className="text-xs mt-3 text-emerald-300">{uploadStatus.message || uploadStatus.success || uploadStatus.error}</p>}
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                      <h3 className="text-lg font-bold mb-3">Add Single Student</h3>
                      <form onSubmit={handleAddSingleStudent} className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                          <input type="text" required placeholder="ID" value={newStudent.id} onChange={(e) => setNewStudent({ ...newStudent, id: e.target.value })} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white" />
                          <input type="text" required placeholder="Full Name" value={newStudent.fullName} onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white" />
                        </div>
                        <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm">Add Student</button>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              {adminTab === 'cards' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {students.map((st) => (
                    <div key={st.id} className="bg-white text-slate-900 rounded-2xl p-3.5 border-2 border-slate-300 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2.5">
                        <img src={st.photoUrl || getAvatarFallback(st.fullName)} alt={st.fullName} className="w-14 h-16 rounded-xl object-cover border shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="text-[9px] font-black uppercase text-emerald-700">Wachemo Lunch</div>
                          <div className="text-sm font-black truncate">{st.fullName}</div>
                          <div className="text-xs font-mono font-bold">ID: {st.id}</div>
                        </div>
                        <QRCodeCanvas value={st.id} size={80} />
                      </div>
                      <div className="flex gap-2 pt-2 border-t border-slate-200">
                        <button onClick={() => handleExportSingleCard(st, false)} className="flex-1 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">Save Image</button>
                        <button onClick={() => handleExportSingleCard(st, true)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-bold">Print</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {adminTab === 'violations' && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-2">
                  {violations.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-8">No violations recorded.</p>
                  ) : (
                    violations.map((v) => (
                      <div key={v.docId} className="bg-slate-950 border border-rose-500/25 rounded-2xl p-3 flex justify-between items-center text-xs">
                        <div>
                          <span className="font-bold text-white">{v.studentName}</span> ({v.studentId}) — <span className="text-rose-300">{v.reason}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {adminTab === 'settings' && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-xl">
                  <h3 className="text-lg font-bold mb-2">Meal Window Override</h3>
                  <select
                    value={overrideActiveWindow}
                    onChange={(e) => setOverrideActiveWindow(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white"
                  >
                    <option value="auto">Automatic Clock Schedule</option>
                    <option value="breakfast">Force Active: Breakfast</option>
                    <option value="lunch">Force Active: Lunch</option>
                    <option value="dinner">Force Active: Dinner</option>
                  </select>
                </div>
              )}
            </div>
          )}
        </main>
      )}
    </div>
  );
}
