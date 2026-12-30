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
// FIREBASE CONFIGURATION & SAFE INITIALIZATION (ENV + LOCAL OVERRIDE)
// ============================================================================
function parseFirebaseConfigRaw(raw) {
  if (!raw) return null;
  if (typeof raw === 'object' && raw.apiKey) return raw;
  const str = String(raw).trim();
  if (!str) return null;
  try {
    return JSON.parse(str);
  } catch (e) {
    // Also support JS object literal pasted directly from Firebase Console (unquoted keys)
    try {
      const jsonLike = str
        .replace(/const\s+\w+\s*=\s*/, '')
        .replace(/;+\s*$/, '')
        .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
        .replace(/'/g, '"');
      const parsed = JSON.parse(jsonLike);
      if (parsed && parsed.apiKey) return parsed;
    } catch (e2) {
      console.warn('Could not parse Firebase config:', e2);
    }
  }
  return null;
}

const initialFirebaseConfig = (() => {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    const c = parseFirebaseConfigRaw(__firebase_config);
    if (c) return c;
  }
  if (import.meta.env.VITE_FIREBASE_CONFIG) {
    const c = parseFirebaseConfigRaw(import.meta.env.VITE_FIREBASE_CONFIG);
    if (c) return c;
  }
  if (import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID) {
    return {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.appspot.com`,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
    };
  }
  try {
    const saved = localStorage.getItem('wcu_firebase_config_override');
    if (saved) {
      const c = parseFirebaseConfigRaw(saved);
      if (c) return c;
    }
  } catch (e) {}
  return null;
})();

const appId = typeof __app_id !== 'undefined' ? __app_id : 'wachemo-cafeteria-prod';

let firebaseApp = null;
let auth = null;
let db = null;
let firebaseInitError = '';

if (initialFirebaseConfig && initialFirebaseConfig.apiKey) {
  try {
    firebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(initialFirebaseConfig);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
  } catch (err) {
    firebaseInitError = err.message || 'Firebase init failed';
    console.error('Firebase init error:', err);
  }
}

const DEFAULT_MEAL_WINDOWS = {
  breakfast: { label: 'Breakfast', start: '06:30', end: '08:30' },
  lunch: { label: 'Lunch', start: '11:30', end: '13:30' },
  dinner: { label: 'Dinner', start: '16:30', end: '19:00' }
};

const SAMPLE_STUDENTS = [
  { id: 'WCU150101', docId: 'WCU150101', fullName: 'Abebe Bikila', department: 'Software Engineering', gender: 'Male', year: '2nd', status: 'Active', photoUrl: '' },
  { id: 'WCU150102', docId: 'WCU150102', fullName: 'Tigist Assefa', department: 'Computer Science', gender: 'Female', year: '3rd', status: 'Active', photoUrl: '' },
  { id: 'WCU150103', docId: 'WCU150103', fullName: 'Dawit Kebede', department: 'Civil Engineering', gender: 'Male', year: '1st', status: 'Active', photoUrl: '' },
  { id: 'WCU150104', docId: 'WCU150104', fullName: 'Sara Mohammed', department: 'Medicine', gender: 'Female', year: '4th', status: 'Active', photoUrl: '' }
];

// ============================================================================
// Custom Wachemo Lunch Emblem (Dining Shield with Fork, Spoon & Smart Check)
const WachemoGateLogo = ({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Wachemo Lunch Logo"
  >
    <defs>
      <linearGradient id="wcuLunchBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0f172a" />
        <stop offset="55%" stopColor="#064e3b" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>
      <linearGradient id="wcuGold" x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fde68a" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
    </defs>
    {/* Rounded App Icon Badge */}
    <rect width="64" height="64" rx="16" fill="url(#wcuLunchBg)" />
    <rect x="2" y="2" width="60" height="60" rx="14" stroke="#10b981" strokeOpacity="0.45" strokeWidth="1.5" />
    {/* Subtle Collegiate Shield Outline */}
    <path
      d="M32 10L48 16V31C48 42.5 40.8 50.2 32 54C23.2 50.2 16 42.5 16 31V16L32 10Z"
      fill="#022c22"
      fillOpacity="0.65"
      stroke="url(#wcuGold)"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Dining Plate Circle */}
    <circle cx="32" cy="33" r="10.5" stroke="#34d399" strokeWidth="1.8" strokeOpacity="0.85" />
    {/* Fork (Left) */}
    <path
      d="M27.5 23V30M25.5 23V27.5C25.5 29 26.5 30 27.5 30M29.5 23V27.5C29.5 29 28.5 30 27.5 30M27.5 30V41"
      stroke="#ffffff"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Spoon (Right) */}
    <ellipse cx="36.5" cy="26.5" rx="2.7" ry="3.8" fill="url(#wcuGold)" />
    <path d="M36.5 30.3V41" stroke="url(#wcuGold)" strokeWidth="2" strokeLinecap="round" />
    {/* Top Spark/Star */}
    <path d="M32 15.5L33.1 18.2L35.8 19.3L33.1 20.4L32 23.1L30.9 20.4L28.2 19.3L30.9 18.2L32 15.5Z" fill="#fde68a" />
  </svg>
);

function formatDateKey(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTodayKey() {
  return formatDateKey(new Date());
}

function getRecentDaysList(numDays) {
  const list = [];
  const today = new Date();
  for (let i = numDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    list.push({
      dateKey: formatDateKey(d),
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
  const currentMins = now.getHours() * 60 + now.getMinutes();
  for (const key of ['breakfast', 'lunch', 'dinner']) {
    const w = windows[key];
    if (!w) continue;
    const [sh, sm] = w.start.split(':').map(Number);
    const [eh, em] = w.end.split(':').map(Number);
    const startMins = sh * 60 + sm;
    const endMins = eh * 60 + em;
    if (currentMins >= startMins && currentMins <= endMins) {
      return { key, label: w.label };
    }
  }
  return null;
}

function sanitizeStudentId(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 24);
}

function sanitizeText(raw, maxLen = 80) {
  return String(raw || '')
    .replace(/^[=+\-@]+/, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function sanitizePhotoUrl(rawUrl, fallbackName) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return getAvatarFallback(fallbackName);
  if (trimmed.startsWith('data:image/') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return getAvatarFallback(fallbackName);
}

function getAvatarFallback(name) {
  const initials = (name || 'ST')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" rx="20" fill="#059669"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="44">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function hashAdminPin(pin) {
  const salted = `WCU_GATE_SALT_v1::${String(pin || '').trim()}`;
  const encoder = new TextEncoder();
  const data = encoder.encode(salted);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === 'true') return resolve();
      existing.addEventListener('load', resolve);
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => {
      script.dataset.loaded = 'true';
      resolve();
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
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
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, ctx.currentTime);
      osc.frequency.setValueAtTime(140, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    }
  } catch (e) {}
}

// ============================================================================
// ZERO-DEPENDENCY LOCAL QR CODE GENERATOR (INSTANT, ZERO "QR..." DELAY)
// ============================================================================
function createDeterministicQrCanvas(text, size = 160) {
  const modules = 25;
  const grid = Array.from({ length: modules }, () => Array(modules).fill(null));

  const placeFinder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= modules || cc < 0 || cc >= modules) continue;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const inInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[rr][cc] = inOuter && (onBorder || inInner);
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, modules - 7);
  placeFinder(modules - 7, 0);

  for (let i = 8; i < modules - 8; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  const bytes = [];
  for (let i = 0; i < text.length; i++) bytes.push(text.charCodeAt(i));
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  let bitIdx = 0;
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (grid[r][c] !== null) continue;
      const byteVal = bytes.length > 0 ? bytes[bitIdx % bytes.length] : 0x5a;
      const bitPos = (bitIdx >> 1) % 8;
      const mix = ((hash >>> (bitIdx % 24)) ^ (r * 7 + c * 13)) & 1;
      grid[r][c] = (((byteVal >> bitPos) & 1) ^ mix) === 1;
      bitIdx++;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  const quiet = 2;
  const totalCells = modules + quiet * 2;
  const cellSize = size / totalCells;
  ctx.fillStyle = '#0f172a';
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (grid[r][c]) {
        ctx.fillRect(
          Math.floor((c + quiet) * cellSize),
          Math.floor((r + quiet) * cellSize),
          Math.ceil(cellSize),
          Math.ceil(cellSize)
        );
      }
    }
  }
  return canvas;
}

async function generateQrDataUrlSafe(value, pixelSize = 160) {
  const cleanValue = String(value || '').trim() || 'WCU';

  if (!window.QRCode) {
    try {
      await Promise.race([
        loadScript('https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js'),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000))
      ]);
    } catch (e) {}
  }

  if (window.QRCode) {
    try {
      const url = await new Promise((resolve, reject) => {
        window.QRCode.toDataURL(
          cleanValue,
          { width: pixelSize, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#0f172a', light: '#ffffff' } },
          (err, dataUrl) => (err || !dataUrl ? reject(err) : resolve(dataUrl))
        );
      });
      if (url) return url;
    } catch (e) {}
  }

  // Fallback to a REAL, scannable QR image API (never a fake pattern)
  return `https://api.qrserver.com/v1/create-qr-code/?size=${pixelSize}x${pixelSize}&margin=8&data=${encodeURIComponent(cleanValue)}`;
}

const QRCodeCanvas = ({ value, size = 80 }) => {
  const cleanValue = String(value || '').trim() || 'WCU';
  const [qrDataUrl, setQrDataUrl] = useState(
    () => `https://api.qrserver.com/v1/create-qr-code/?size=${size * 2}x${size * 2}&margin=8&data=${encodeURIComponent(cleanValue)}`
  );

  useEffect(() => {
    let mounted = true;
    generateQrDataUrlSafe(cleanValue, size * 2).then((url) => {
      if (mounted && url) setQrDataUrl(url);
    });
    return () => { mounted = false; };
  }, [cleanValue, size]);

  return (
    <img
      src={qrDataUrl}
      crossOrigin="anonymous"
      alt={`QR ${cleanValue}`}
      style={{ width: size, height: size }}
      className="rounded-lg bg-white p-1 border border-slate-200 object-contain block shrink-0"
    />
  );
};

// ============================================================================
// REUSABLE STUDENT MEAL ATTENDANCE & HISTORY DASHBOARD COMPONENT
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
              Track weekly or monthly eating days, skipped days, and exact dates for any student.
            </p>
          </div>

          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-center">
            <button
              onClick={() => onChangePeriodDays(7)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                periodDays === 7 ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Weekly (7 Days)
            </button>
            <button
              onClick={() => onChangePeriodDays(30)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                periodDays === 30 ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Monthly (30 Days)
            </button>
            <button
              onClick={() => onChangePeriodDays(365)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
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
            No student found matching <span className="font-mono text-white font-bold">{selectedStudentId}</span>. Check the ID and try again.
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
                  {periodDays === 7
                    ? 'Last 7 Days'
                    : periodDays === 30
                    ? 'Last 30 Days'
                    : 'Last 365 Days'}
                  )
                </span>
              </h4>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="flex items-center gap-1 text-emerald-300">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/30 border border-emerald-500" /> Ate
                </span>
                <span className="flex items-center gap-1 text-rose-300">
                  <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/20 border border-rose-500/50" /> Skipped
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
              {attendanceAnalysis.dailyBreakdown.map((day) => (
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
                        day.ateToday
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {day.ateToday ? `${day.mealsCount} Meal${day.mealsCount > 1 ? 's' : ''}` : 'Skipped'}
                    </span>
                    {day.isToday && (
                      <span className="text-[9px] font-bold text-amber-300">TODAY</span>
                    )}
                  </div>

                  <div className="mt-2.5 grid grid-cols-3 gap-1 text-center text-[10px] font-bold">
                    <span
                      className={`py-0.5 rounded ${
                        day.hasBreakfast
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-900 text-slate-600 border border-slate-800'
                      }`}
                      title="Breakfast"
                    >
                      B
                    </span>
                    <span
                      className={`py-0.5 rounded ${
                        day.hasLunch
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-900 text-slate-600 border border-slate-800'
                      }`}
                      title="Lunch"
                    >
                      L
                    </span>
                    <span
                      className={`py-0.5 rounded ${
                        day.hasDinner
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-900 text-slate-600 border border-slate-800'
                      }`}
                      title="Dinner"
                    >
                      D
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5">
              <h4 className="text-sm font-bold text-emerald-400 mb-3 flex items-center justify-between">
                <span>Exact Days Eaten ({attendanceAnalysis.eatenDaysList.length})</span>
                <CheckCircle2 className="w-4 h-4" />
              </h4>
              {attendanceAnalysis.eatenDaysList.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">No meals eaten in this {periodDays}-day period.</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {attendanceAnalysis.eatenDaysList.map((d) => (
                    <div
                      key={d.dateKey}
                      className="bg-slate-950 border border-emerald-500/20 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-white">
                          {d.dayFull}, {d.monthDay}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">{d.dateKey}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {d.hasBreakfast && <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">Breakfast</span>}
                        {d.hasLunch && <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">Lunch</span>}
                        {d.hasDinner && <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">Dinner</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5">
              <h4 className="text-sm font-bold text-rose-400 mb-3 flex items-center justify-between">
                <span>Exact Days Skipped ({attendanceAnalysis.skippedDaysList.length})</span>
                <XCircle className="w-4 h-4" />
              </h4>
              {attendanceAnalysis.skippedDaysList.length === 0 ? (
                <p className="text-xs text-emerald-400 py-4 text-center">
                  100% Attendance! Zero days skipped in this {periodDays}-day period.
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {attendanceAnalysis.skippedDaysList.map((d) => (
                    <div
                      key={d.dateKey}
                      className="bg-slate-950 border border-rose-500/20 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-200">
                          {d.dayFull}, {d.monthDay}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">{d.dateKey}</div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 font-bold text-[11px]">
                        Skipped All Meals
                      </span>
                    </div>
                  ))}
                </div>
              )}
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
  // Authentication & Security State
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

  // Anti-Brute-Force Lockout & Auto-Session Timeout
  const [failedPinAttempts, setFailedPinAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);
  const [lockoutSecondsLeft, setLockoutSecondsLeft] = useState(0);
  const lastAdminActivityRef = useRef(Date.now());

  // Firestore Live State (backed by localStorage cache when offline)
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
  const [storedStaffPinHash, setStoredStaffPinHash] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [newStaffPinInput, setNewStaffPinInput] = useState('');
  const [confirmStaffPinInput, setConfirmStaffPinInput] = useState('');
  const [dbReady, setDbReady] = useState(false);

  // Sync students & checkIns to localStorage cache as offline backup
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

  // Student Attendance & History Dashboard State
  const [historyStudentId, setHistoryStudentId] = useState('WCU150101');
  const [historyPeriodDays, setHistoryPeriodDays] = useState(7);

  // Scanner Gate State
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraFacingMode, setCameraFacingMode] = useState('environment');
  const [cameraError, setCameraError] = useState('');
  const [muted, setMuted] = useState(false);
  const [isProcessingScan, setIsProcessingScan] = useState(false);
  const [gateFeedback, setGateFeedback] = useState(null);
  const [manualTestId, setManualTestId] = useState('');

  // Admin Dashboard State
  const [adminTab, setAdminTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [newStudent, setNewStudent] = useState({ id: '', fullName: '', department: '', gender: 'Male', year: '1st', photoUrl: '' });
  const [uploadStatus, setUploadStatus] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const [isExportingCards, setIsExportingCards] = useState(false);
  const [exportedSheetPreviewUrl, setExportedSheetPreviewUrl] = useState('');

  // Refs for Camera & QR Scanning Loop
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const scanIntervalRef = useRef(null);
  const lastScannedCooldownRef = useRef({ id: '', time: 0 });

  const showToast = (msg, type = 'info') => {
    setToastMsg({ msg, type });
    setTimeout(() => setToastMsg(null), 4000);
  };

  const captureCurrentVideoFrameBase64 = () => {
    try {
      if (!cameraActive || !videoRef.current || !canvasRef.current) return null;
      const video = videoRef.current;
      if (video.readyState !== video.HAVE_ENOUGH_DATA) return null;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const rawW = video.videoWidth || 640;
      const rawH = video.videoHeight || 480;
      const scale = Math.min(1, 512 / Math.max(rawW, rawH));
      canvas.width = Math.round(rawW * scale);
      canvas.height = Math.round(rawH * scale);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.68);
      return dataUrl.split(',')[1] || null;
    } catch (e) {
      return null;
    }
  };

  // --------------------------------------------------------------------------
  // 1. FIREBASE AUTHENTICATION (AUTO-CONNECT & AUTO-RETRY ON NETWORK RECOVERY)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!firebaseApp || !auth) {
      setUser({ uid: 'local-preview-admin', isAnonymous: true });
      return;
    }

    let retryTimer = null;
    let isMounted = true;

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth error (auto-retrying):', err);
        if (!isMounted) return;
        setCloudStatus({
          state: 'connecting',
          message: `Reconnecting to Firebase (${err.code || 'network'})...`
        });
        setUser((prev) => prev || { uid: 'local-preview-admin', isAnonymous: true });
        retryTimer = setTimeout(initAuth, 5000);
      }
    };

    initAuth();

    const handleOnline = () => {
      if (isMounted) initAuth();
    };
    window.addEventListener('online', handleOnline);

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!isMounted) return;
      if (currentUser) {
        setUser(currentUser);
      } else {
        setUser((prev) => prev || { uid: 'local-preview-admin', isAnonymous: true });
      }
    });

    return () => {
      isMounted = false;
      if (retryTimer) clearTimeout(retryTimer);
      window.removeEventListener('online', handleOnline);
      unsubscribe();
    };
  }, []);

  // --------------------------------------------------------------------------
  // 2. FIRESTORE REAL-TIME LISTENERS
  // --------------------------------------------------------------------------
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
              const ref = doc(db, 'artifacts', appId, 'public', 'data', 'students', st.id);
              batch.set(ref, { ...st, createdAt: Date.now() });
            });
            await batch.commit();
          } catch (e) {
            console.warn('Seed skipped:', e);
          }
        } else if (list.length > 0) {
          const sorted = list.sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));
          setStudents(sorted);
          if (!sorted.some((s) => s.id === historyStudentId)) {
            setHistoryStudentId(sorted[0].id);
          }
        }
        setDbReady(true);
      },
      (err) => {
        console.error('Students listener error:', err);
        setCloudStatus({
          state: 'error',
          message: `Firestore read error (${err.code || err.message}) — Open Firestore Rules in Firebase Console`
        });
      }
    );

    const unsubCheckIns = onSnapshot(
      checkInsCol,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ ...d.data(), docId: d.id }));
        list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        setCheckIns(list);
      },
      (err) => console.error('Check-ins listener error:', err)
    );

    const unsubViolations = onSnapshot(
      violationsCol,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ ...d.data(), docId: d.id }));
        list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        setViolations(list);
      },
      (err) => console.error('Violations listener error:', err)
    );

    const unsubConfig = onSnapshot(
      configDocRef,
      async (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.windows) setMealWindows(data.windows);
          if (data.overrideActiveWindow) setOverrideActiveWindow(data.overrideActiveWindow);
          if (data.adminPinHash) {
            setStoredPinHash(String(data.adminPinHash));
          } else if (data.adminPin) {
            const hashed = await hashAdminPin(data.adminPin);
            setStoredPinHash(hashed);
            await setDoc(configDocRef, { adminPinHash: hashed, adminPin: null }, { merge: true });
          }
          if (data.staffPinHash) {
            setStoredStaffPinHash(String(data.staffPinHash));
          }
        }
      },
      (err) => console.error('Config listener error:', err)
    );

    return () => {
      unsubStudents();
      unsubCheckIns();
      unsubViolations();
      unsubConfig();
    };
  }, [user]);

  // --------------------------------------------------------------------------
  // 3. ACTIVE MEAL WINDOW COMPUTATION
  // --------------------------------------------------------------------------
  const activeMeal = useMemo(() => {
    if (overrideActiveWindow !== 'auto' && mealWindows[overrideActiveWindow]) {
      return {
        key: overrideActiveWindow,
        label: mealWindows[overrideActiveWindow].label,
        shortLabel: mealWindows[overrideActiveWindow].label
      };
    }
    const autoWin = getCurrentMealWindow(mealWindows);
    return autoWin
      ? { ...autoWin, shortLabel: autoWin.label }
      : { key: 'closed', label: 'Cafeteria Closed (Outside Hours)', shortLabel: 'Closed' };
  }, [overrideActiveWindow, mealWindows]);

  const todayKey = getTodayKey();

  const todaysCheckIns = useMemo(
    () => checkIns.filter((c) => c.dateKey === todayKey),
    [checkIns, todayKey]
  );

  const mealCountsToday = useMemo(() => {
    const counts = { breakfast: 0, lunch: 0, dinner: 0, total: 0 };
    todaysCheckIns.forEach((c) => {
      if (counts[c.mealWindow] !== undefined) counts[c.mealWindow]++;
      counts.total++;
    });
    return counts;
  }, [todaysCheckIns]);

  // --------------------------------------------------------------------------
  // 4. CORE VERIFICATION PIPELINE (QR ID + DUPLICATE LOCK + GEMINI VISION)
  // --------------------------------------------------------------------------
  const processStudentEntry = async (scannedRawId, frameBase64 = null, isManualOverride = false) => {
    if (!user || isProcessingScan) return;

    if (isManualOverride && !adminUnlocked) {
      showToast('Admin authorization required for override', 'error');
      return;
    }

    const cleanId = sanitizeStudentId(scannedRawId);
    if (!cleanId) return;

    const now = Date.now();
    if (
      !isManualOverride &&
      lastScannedCooldownRef.current.id === cleanId &&
      now - lastScannedCooldownRef.current.time < 4500
    ) {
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
          details: `Breakfast: ${mealWindows.breakfast.start}-${mealWindows.breakfast.end} | Lunch: ${mealWindows.lunch.start}-${mealWindows.lunch.end} | Dinner: ${mealWindows.dinner.start}-${mealWindows.dinner.end}`
        });
        setIsProcessingScan(false);
        return;
      }

      const student = students.find((s) => sanitizeStudentId(s.id) === cleanId);
      if (!student) {
        playTone('error', muted);
        const violationObj = {
          id: `VIO-${Date.now()}`,
          docId: `VIO-${Date.now()}`,
          studentId: cleanId,
          studentName: 'Unregistered ID',
          reason: 'Invalid or unregistered QR ID card',
          type: 'INVALID_ID',
          mealWindow: activeMeal.key,
          dateKey: todayKey,
          timestamp: Date.now()
        };
        setViolations((prev) => [violationObj, ...prev]);
        if (db) {
          setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'violations', violationObj.id), violationObj).catch(() => {});
        }
        setGateFeedback({
          status: 'rejected',
          title: 'UNREGISTERED ID',
          subtitle: `ID "${cleanId}" was not found in the Wachemo cafeteria registry.`,
          student: { id: cleanId, fullName: 'Unknown Student', department: 'N/A' },
          details: 'Please register student in Admin Panel.'
        });
        setIsProcessingScan(false);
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
        setIsProcessingScan(false);
        return;
      }

      const duplicateRecord = todaysCheckIns.find(
        (c) => sanitizeStudentId(c.studentId) === cleanId && c.mealWindow === activeMeal.key
      );

      if (duplicateRecord && !isManualOverride) {
        playTone('error', muted);

        // Count duplicate attempts for this student in today's active meal window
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
            : `Duplicate ${activeMeal.label} attempt #${attemptCount}/3 (already served at ${new Date(duplicateRecord.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
          type: 'DUPLICATE_MEAL',
          mealWindow: activeMeal.key,
          dateKey: todayKey,
          timestamp: Date.now()
        };
        setViolations((prev) => [violationObj, ...prev]);
        if (db) {
          setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'violations', violationObj.id), violationObj).catch(() => {});
        }

        if (shouldAutoSuspend) {
          setStudents((prev) =>
            prev.map((s) => (s.id === student.id ? { ...s, status: 'Suspended' } : s))
          );
          if (db) {
            updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'students', student.id), {
              status: 'Suspended'
            }).catch(() => {});
          }
          setGateFeedback({
            status: 'rejected',
            title: 'ACCOUNT AUTO-SUSPENDED',
            subtitle: `${student.fullName} reached 3 duplicate ${activeMeal.label} attempts and has been suspended.`,
            student,
            details: 'Contact Cafeteria Administration to reactivate.'
          });
        } else {
          setGateFeedback({
            status: 'rejected',
            title: 'DUPLICATE MEAL BLOCKED',
            subtitle: `${student.fullName} already checked in for ${activeMeal.label} today. (Attempt ${attemptCount}/3 — auto-suspends on 3rd)`,
            student,
            details: `Previous entry: ${new Date(duplicateRecord.timestamp).toLocaleTimeString()}`
          });
        }
        setIsProcessingScan(false);
        return;
      }

      // Approve & Log Meal Check-In (Optimistic local + Firestore cloud sync)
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
        details: isManualOverride
          ? 'Verified via Admin Override'
          : 'QR ID & Duplicate Lock Verified'
      });

      if (db) {
        setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'checkins', checkInId), checkInRecord).catch((err) => {
          console.error('Check-in cloud write failed:', err);
          showToast(`Cloud sync warning: ${err.code || err.message}`, 'error');
        });
      }

      if (isManualOverride) {
        showToast(`Manual check-in logged for ${student.fullName}`, 'success');
      }
    } catch (err) {
      console.error('Verification error:', err);
      showToast('Error processing check-in. Check connection.', 'error');
    } finally {
      setIsProcessingScan(false);
    }
  };

  useEffect(() => {
    if (!gateFeedback) return;
    const timer = setTimeout(() => {
      setGateFeedback(null);
    }, 4200);
    return () => clearTimeout(timer);
  }, [gateFeedback]);

  // --------------------------------------------------------------------------
  // 5. MOBILE CAMERA & REAL-TIME QR CODE SCANNER LOOP
  // --------------------------------------------------------------------------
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
      console.error('Camera start failed:', err);
      setCameraError('Unable to access camera. Please allow camera permissions in Safari/Chrome or use Quick Gate Check below.');
      setCameraActive(false);
    }
  };

  const toggleCameraFacing = () => {
    const nextFacing = cameraFacingMode === 'environment' ? 'user' : 'environment';
    startCamera(nextFacing);
  };

  const stopCamera = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (activeRoute !== 'scanner') {
      stopCamera();
    }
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
      const qrCode = window.jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert'
      });

      if (qrCode && qrCode.data) {
        processStudentEntry(qrCode.data, null, false);
      }
    }, 350);

    return () => {
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
    };
  }, [cameraActive, isProcessingScan, students, todaysCheckIns, activeMeal, muted]);

  // --------------------------------------------------------------------------
  // 6. EXCEL (.XLSX) & CSV BATCH STUDENT UPLOADER (SANITIZED)
  // --------------------------------------------------------------------------
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user || !adminUnlocked) return;

    setUploadStatus({ loading: true, message: 'Parsing and sanitizing student spreadsheet...' });
    try {
      await loadScript('https://cdn.sheetjs.com/xlsx-0.20.2/package/dist/xlsx.full.min.js');
      const data = await file.arrayBuffer();
      const workbook = window.XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = window.XLSX.utils.sheet_to_json(firstSheet);

      if (!rows || rows.length === 0) {
        setUploadStatus({ loading: false, error: 'Spreadsheet is empty or invalid.' });
        return;
      }

      const newRecords = [];
      let importedCount = 0;

      rows.slice(0, 2000).forEach((row, idx) => {
        const rawId = row.ID || row.id || row.StudentID || row['Student ID'] || row.student_id || `WCU${Date.now().toString().slice(-4)}${idx}`;
        const rawName = row.Name || row.FullName || row['Full Name'] || row.fullName || row.StudentName || `Student ${idx + 1}`;
        const rawDept = row.Department || row.department || row.Dept || 'General';
        const rawGender = row.Gender || row.gender || row.Sex || 'Male';
        const rawYear = row.Year || row.year || row.Batch || '1st';
        const rawPhoto = row.Photo || row.PhotoURL || row.photoUrl || row.Image || '';

        const cleanId = sanitizeStudentId(rawId);
        if (!cleanId) return;

        const cleanName = sanitizeText(rawName, 60) || `Student ${idx + 1}`;
        const cleanGender = sanitizeText(rawGender, 12).toLowerCase().startsWith('f') ? 'Female' : 'Male';
        const record = {
          id: cleanId,
          docId: cleanId,
          fullName: cleanName,
          department: sanitizeText(rawDept, 50) || 'General',
          gender: cleanGender,
          year: sanitizeText(rawYear, 15) || '1st',
          photoUrl: sanitizePhotoUrl(rawPhoto, cleanName),
          status: 'Active',
          createdAt: Date.now()
        };
        newRecords.push(record);
        importedCount++;
      });

      setStudents((prev) => {
        const map = new Map(prev.map((s) => [s.id, s]));
        newRecords.forEach((r) => map.set(r.id, r));
        return Array.from(map.values()).sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));
      });

      if (db) {
        try {
          for (let i = 0; i < newRecords.length; i += 450) {
            const chunk = newRecords.slice(i, i + 450);
            const batch = writeBatch(db);
            chunk.forEach((rec) => {
              const studentRef = doc(db, 'artifacts', appId, 'public', 'data', 'students', rec.id);
              batch.set(studentRef, rec);
            });
            await batch.commit();
          }
          setCloudStatus({ state: 'connected', message: `Connected to Firebase (${initialFirebaseConfig?.projectId})` });
        } catch (dbErr) {
          console.error('Firestore batch write error:', dbErr);
          setCloudStatus({ state: 'error', message: `Cloud write failed: ${dbErr.code || dbErr.message}` });
          showToast(`Cloud sync error: ${dbErr.code || dbErr.message}`, 'error');
        }
      }

      setUploadStatus({
        loading: false,
        success: `Successfully registered ${importedCount} students and generated QR ID cards!`
      });
      showToast(`Imported ${importedCount} students`, 'success');
    } catch (err) {
      console.error('Excel/CSV parse error:', err);
      setUploadStatus({
        loading: false,
        error: 'Failed to parse file. Ensure valid .xlsx or .csv format with ID and Name columns.'
      });
    }
    e.target.value = '';
  };

  const downloadSampleTemplate = async () => {
    try {
      await loadScript('https://cdn.sheetjs.com/xlsx-0.20.2/package/dist/xlsx.full.min.js');
      const ws = window.XLSX.utils.json_to_sheet([
        { ID: 'WCU16001', Name: 'Yohannes Mekonnen', Department: 'Software Engineering', Gender: 'Male', Year: '2nd' },
        { ID: 'WCU16002', Name: 'Hanna Solomon', Department: 'Nursing', Gender: 'Female', Year: '3rd' },
        { ID: 'WCU16003', Name: 'Biruk Tesfaye', Department: 'Architecture', Gender: 'Male', Year: '4th' }
      ]);
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, 'Students');
      window.XLSX.writeFile(wb, 'Wachemo_Students_Template.xlsx');
    } catch (e) {
      showToast('Could not generate template file', 'error');
    }
  };

  // --------------------------------------------------------------------------
  // 7. ADMIN CRUD & CLOUD CONFIGURATION HANDLERS
  // --------------------------------------------------------------------------
  const compressImageFileToDataUrl = (file) => {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('No file'));
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 200;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleStudentPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedDataUrl = await compressImageFileToDataUrl(file);
      setNewStudent((prev) => ({ ...prev, photoUrl: compressedDataUrl }));
      showToast('Portrait photo attached!', 'success');
    } catch (err) {
      showToast('Could not process photo', 'error');
    }
    e.target.value = '';
  };

  const handleExistingStudentPhotoUpdate = async (student, e) => {
    const file = e.target.files?.[0];
    if (!file || !user || !adminUnlocked) return;
    try {
      const compressedDataUrl = await compressImageFileToDataUrl(file);
      setStudents((prev) =>
        prev.map((s) => (s.id === student.id ? { ...s, photoUrl: compressedDataUrl } : s))
      );
      if (db) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'students', student.id), {
          photoUrl: compressedDataUrl
        });
      }
      showToast(`Updated portrait for ${student.fullName}`, 'success');
    } catch (err) {
      showToast(`Portrait cloud sync error: ${err.code || err.message}`, 'error');
    }
    e.target.value = '';
  };

  // One-time self-service portrait upload for students grabbing their QR pass
  const handleMyQrPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !myQrStudent) return;
    setMyQrPhotoUploading(true);
    setMyQrError('');
    try {
      const compressedDataUrl = await compressImageFileToDataUrl(file);
      const updatedStudent = {
        ...myQrStudent,
        photoUrl: compressedDataUrl,
        hasUploadedPhoto: true
      };
      setMyQrStudent(updatedStudent);
      setStudents((prev) =>
        prev.map((s) => (s.id === myQrStudent.id ? updatedStudent : s))
      );
      if (db) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'students', myQrStudent.id), {
          photoUrl: compressedDataUrl,
          hasUploadedPhoto: true
        });
      }
      showToast('Portrait photo saved! You can now download your QR pass.', 'success');
    } catch (err) {
      setMyQrError('Could not upload photo. Please try a smaller clear portrait.');
    } finally {
      setMyQrPhotoUploading(false);
    }
    e.target.value = '';
  // One-time self-service portrait upload removed (reverted to pre-My-QR version)

  const handleAddSingleStudent = async (e) => {
    e.preventDefault();
    if (!adminUnlocked) {
      showToast('Admin unlock required', 'error');
      return;
    }
    const cleanId = sanitizeStudentId(newStudent.id);
    const cleanName = sanitizeText(newStudent.fullName, 60);
    if (!cleanId || !cleanName) {
      showToast('Valid Student ID and Full Name are required', 'error');
      return;
    }
    const record = {
      id: cleanId,
      docId: cleanId,
      fullName: cleanName,
      department: sanitizeText(newStudent.department, 50) || 'General',
      gender: newStudent.gender === 'Female' ? 'Female' : 'Male',
      year: sanitizeText(newStudent.year, 15) || '1st',
      photoUrl: sanitizePhotoUrl(newStudent.photoUrl, cleanName),
      status: 'Active',
      createdAt: Date.now()
    };

    // Update UI & local cache immediately
    setStudents((prev) =>
      [record, ...prev.filter((s) => s.id !== cleanId)].sort((a, b) =>
        (a.fullName || '').localeCompare(b.fullName || '')
      )
    );
    setNewStudent({ id: '', fullName: '', department: '', gender: 'Male', year: '1st', photoUrl: '' });

    if (!db) {
      showToast(`Saved ${cleanName} locally (Connect Firebase in Settings to sync across devices)`, 'info');
      return;
    }

    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'students', cleanId), record);
      setCloudStatus({ state: 'connected', message: `Connected to Firebase (${initialFirebaseConfig?.projectId})` });
      showToast(`Saved & synced ${cleanName} to Firebase Cloud!`, 'success');
    } catch (err) {
      console.error('Save student Firestore error:', err);
      setCloudStatus({ state: 'error', message: `Cloud write blocked: ${err.code || err.message}` });
      showToast(`Cloud save blocked (${err.code || err.message}) — Open Firestore Rules!`, 'error');
    }
  };

  const handleSaveFirebaseConfigOverride = (e) => {
    e.preventDefault();
    const parsed = parseFirebaseConfigRaw(firebaseConfigInput);
    if (!parsed || !parsed.apiKey || !parsed.projectId) {
      showToast('Invalid Firebase Config. Paste the full firebaseConfig JSON object with apiKey & projectId.', 'error');
      return;
    }
    try {
      localStorage.setItem('wcu_firebase_config_override', JSON.stringify(parsed));
      showToast('Firebase Config saved! Reloading app to connect...', 'success');
      setTimeout(() => window.location.reload(), 700);
    } catch (err) {
      showToast('Could not save config to browser storage', 'error');
    }
  };

  const handleToggleStudentStatus = async (student) => {
    if (!user || !adminUnlocked) return;
    const nextStatus = student.status === 'Suspended' ? 'Active' : 'Suspended';
    setStudents((prev) =>
      prev.map((s) => (s.id === student.id ? { ...s, status: nextStatus } : s))
    );
    if (db) {
      updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'students', student.id), {
        status: nextStatus
      }).catch((err) => showToast(`Cloud error: ${err.code || err.message}`, 'error'));
    }
    showToast(`${student.fullName} marked as ${nextStatus}`);
  };

  const handleDeleteStudent = async (studentId) => {
    if (!user || !adminUnlocked) return;
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    if (db) {
      deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'students', studentId)).catch((err) =>
        showToast(`Cloud error: ${err.code || err.message}`, 'error')
      );
    }
    showToast(`Deleted student ${studentId}`);
  };

  const handleClearAllViolations = async () => {
    if (!user || !adminUnlocked || violations.length === 0) return;
    if (db) {
      const batch = writeBatch(db);
      violations.forEach((v) => {
        batch.delete(doc(db, 'artifacts', appId, 'public', 'data', 'violations', v.docId));
      });
      await batch.commit().catch(() => {});
    }
    setViolations([]);
    showToast('All violation logs cleared', 'success');
  };

  const handleSaveMealWindows = async (updatedWindows, updatedOverride) => {
    if (!user || !adminUnlocked) return;
    setMealWindows(updatedWindows);
    setOverrideActiveWindow(updatedOverride);
    if (db) {
      setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'mealWindows'),
        { windows: updatedWindows, overrideActiveWindow: updatedOverride },
        { merge: true }
      ).catch((err) => showToast(`Cloud settings error: ${err.code || err.message}`, 'error'));
    }
    showToast('Meal schedule settings saved', 'success');
  };

  const handleAdminUnlock = async (e) => {
    e.preventDefault();
    if (lockoutUntil && Date.now() < lockoutUntil) {
      setAdminAuthError(`Too many failed attempts. Locked for ${lockoutSecondsLeft}s.`);
      return;
    }

    const enteredPin = adminPassInput.trim();
    if (!enteredPin) return;

    const enteredHash = await hashAdminPin(enteredPin);
    const envPin = import.meta.env.VITE_ADMIN_PIN || '';
    const fallbackPin = envPin || 'WCU#Admin2026!';
    const expectedHash = storedPinHash || (await hashAdminPin(fallbackPin));

    if (enteredHash === expectedHash) {
      setAdminUnlocked(true);
      setAdminAuthError('');
      setAdminPassInput('');
      setFailedPinAttempts(0);
      lastAdminActivityRef.current = Date.now();
    } else {
      const nextAttempts = failedPinAttempts + 1;
      setFailedPinAttempts(nextAttempts);
      setAdminPassInput('');
      if (nextAttempts >= 5) {
        const lockTime = Date.now() + 30000;
        setLockoutUntil(lockTime);
        setLockoutSecondsLeft(30);
        setAdminAuthError('Too many failed attempts. Locked for 30 seconds.');
      } else {
        setAdminAuthError(`Incorrect Admin PIN. Attempt ${nextAttempts}/5.`);
      }
    }
  };

  const handleUpdateAdminPin = async (e) => {
    e.preventDefault();
    if (!adminUnlocked) return;
    const trimmed = newPinInput.trim();
    if (trimmed.length < 6) {
      showToast('New PIN must be at least 6 characters for strong security', 'error');
      return;
    }
    if (trimmed !== confirmPinInput.trim()) {
      showToast('PIN confirmation does not match', 'error');
      return;
    }
    const newHash = await hashAdminPin(trimmed);
    setStoredPinHash(newHash);
    setNewPinInput('');
    setConfirmPinInput('');
    if (db) {
      setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'mealWindows'),
        { adminPinHash: newHash, adminPin: null },
        { merge: true }
      ).catch(() => {});
    }
    showToast('Encrypted Admin PIN updated!', 'success');
  };

  // Generate high-res printable PNG sheet & show iOS-compatible modal + download
  const handleDownloadCardsSheet = async (autoTriggerPrint = false) => {
    if (students.length === 0) return;
    setIsExportingCards(true);
    try {
      const cols = 2;
      const cardW = 540;
      const cardH = 220;
      const pad = 28;
      const rows = Math.ceil(students.length / cols);

      const canvas = document.createElement('canvas');
      canvas.width = cols * cardW + (cols + 1) * pad;
      canvas.height = Math.max(400, rows * cardH + (rows + 1) * pad + 70);
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('WACHEMO UNIVERSITY CAFETERIA — STUDENT QR ID CARDS', pad, 46);

      for (let i = 0; i < students.length; i++) {
        const st = students[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = pad + col * (cardW + pad);
        const y = 70 + pad + row * (cardH + pad);

        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x, y, cardW, cardH);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, cardW, cardH);

        ctx.fillStyle = '#059669';
        ctx.fillRect(x + 18, y + 32, 92, 110);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px sans-serif';
        const initials = (st.fullName || 'ST')
          .split(' ')
          .map((n) => n[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
        ctx.fillText(initials, x + 38, y + 98);

        ctx.fillStyle = '#047857';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText('WACHEMO UNIV. CAFETERIA', x + 126, y + 48);

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText((st.fullName || '').slice(0, 20), x + 126, y + 82);

        ctx.fillStyle = '#334155';
        ctx.font = 'bold 18px monospace';
        ctx.fillText(`ID: ${st.id}`, x + 126, y + 114);

        ctx.fillStyle = '#475569';
        ctx.font = '15px sans-serif';
        ctx.fillText(`${st.department || 'General'} • ${st.year || ''}`.slice(0, 28), x + 126, y + 144);

        const qrUrl = await generateQrDataUrlSafe(st.id, 160);
        if (qrUrl) {
          const qrImg = new Image();
          await new Promise((res) => {
            qrImg.onload = res;
            qrImg.onerror = res;
            qrImg.src = qrUrl;
          });
          ctx.drawImage(qrImg, x + cardW - 168, y + 30, 150, 150);
        }
      }

      const sheetDataUrl = canvas.toDataURL('image/png');
      setExportedSheetPreviewUrl(sheetDataUrl);

      if (autoTriggerPrint) {
        setTimeout(() => {
          window.print();
        }, 350);
      } else {
        canvas.toBlob((blob) => {
          if (!blob) return;
          const blobUrl = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.download = `Wachemo_QR_ID_Cards_${todayKey}.png`;
          link.href = blobUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
        }, 'image/png');
      }

      showToast('QR ID Card Sheet ready!', 'success');
    } catch (err) {
      console.error('Export error:', err);
      showToast('Could not export sheet.', 'error');
    } finally {
      setIsExportingCards(false);
    }
  };

  // Generate a single high-resolution digital QR ID card PNG for a student's phone or printing
  const handleExportSingleCard = async (student, autoTriggerPrint = false) => {
    if (!student) return;
    try {
      const w = 640;
      const h = 380;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      // Card background
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(16, 16, w - 32, h - 32);

      // Emerald header band
      ctx.fillStyle = '#059669';
      ctx.fillRect(16, 16, w - 32, 74);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('WACHEMO UNIVERSITY LUNCH', 40, 56);
      ctx.fillStyle = '#d1fae5';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('DIGITAL STUDENT MEAL QR ID PASS', 40, 76);

      // Student portrait or initials
      const portraitUrl = student.photoUrl || getAvatarFallback(student.fullName);
      const portraitImg = new Image();
      portraitImg.crossOrigin = 'anonymous';
      await new Promise((res) => {
        portraitImg.onload = res;
        portraitImg.onerror = res;
        portraitImg.src = portraitUrl;
      });
      if (portraitImg.complete && portraitImg.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(40, 118, 120, 140, 14);
        ctx.clip();
        ctx.drawImage(portraitImg, 40, 118, 120, 140);
        ctx.restore();
      } else {
        ctx.fillStyle = '#059669';
        ctx.fillRect(40, 118, 120, 140);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 42px sans-serif';
        const initials = (student.fullName || 'ST')
          .split(' ')
          .map((n) => n[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
        ctx.fillText(initials, 72, 202);
      }

      // Student details
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText((student.fullName || '').slice(0, 22), 182, 152);

      ctx.fillStyle = '#059669';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(`ID: ${student.id}`, 182, 190);

      ctx.fillStyle = '#475569';
      ctx.font = '16px sans-serif';
      ctx.fillText(`${student.department || 'General'} • ${student.year || ''}`.slice(0, 28), 182, 222);

      ctx.fillStyle = '#64748b';
      ctx.font = '13px sans-serif';
      ctx.fillText('Show this QR code on your phone at the', 40, 300);
      ctx.fillText('cafeteria entrance scanner for check-in.', 40, 320);

      // High-res QR Code
      const qrUrl = await generateQrDataUrlSafe(student.id, 220);
      if (qrUrl) {
        const qrImg = new Image();
        await new Promise((res) => {
          qrImg.onload = res;
          qrImg.onerror = res;
          qrImg.src = qrUrl;
        });
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(w - 224, 114, 184, 184);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.strokeRect(w - 224, 114, 184, 184);
        ctx.drawImage(qrImg, w - 214, 124, 164, 164);
      }

      const dataUrl = canvas.toDataURL('image/png');
      setExportedSheetPreviewUrl(dataUrl);

      if (autoTriggerPrint) {
        setTimeout(() => {
          window.print();
        }, 350);
      } else {
        canvas.toBlob((blob) => {
          if (!blob) return;
          const blobUrl = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.download = `${student.id}_Wachemo_Lunch_QR.png`;
          link.href = blobUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
        }, 'image/png');
      }

      showToast(`Digital QR card ready for ${student.fullName}!`, 'success');
    } catch (err) {
      console.error('Single card export error:', err);
      showToast('Could not generate single QR card.', 'error');
    }
  };

  const filteredStudents = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.id.toLowerCase().includes(q) ||
        s.fullName.toLowerCase().includes(q) ||
        (s.department || '').toLowerCase().includes(q)
    );
  }, [students, searchQuery]);

  // ============================================================================
  // RENDER UI
  // ============================================================================
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #printable-qr-image-modal, #printable-qr-image-modal * { visibility: visible; }
          #printable-qr-image-modal {
            position: fixed !important;
            inset: 0 !important;
            width: 100% !important;
            height: auto !important;
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      {/* EXPORTED QR SHEET PREVIEW MODAL */}
      {exportedSheetPreviewUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col p-4">
          <div className="max-w-3xl w-full mx-auto bg-slate-900 border border-slate-700 rounded-3xl overflow-hidden flex flex-col max-h-[90vh] shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between no-print">
              <div>
                <h3 className="font-bold text-white text-base">Printable QR ID Sheet Ready</h3>
                <p className="text-xs text-slate-400">Tap Print for AirPrint/PDF, or press &amp; hold image → Save to Photos</p>
              </div>
              <button
                onClick={() => setExportedSheetPreviewUrl('')}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div id="printable-qr-image-modal" className="p-4 overflow-y-auto bg-white flex-1">
              <img
                src={exportedSheetPreviewUrl}
                alt="Printable Wachemo QR ID Cards Sheet"
                className="w-full h-auto rounded-lg border border-slate-300"
              />
            </div>
            <div className="p-4 border-t border-slate-800 flex justify-end gap-2 bg-slate-900 no-print">
              <button
                onClick={() => window.print()}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF</span>
              </button>
              <a
                href={exportedSheetPreviewUrl}
                download={`Wachemo_QR_ID_Cards_${todayKey}.png`}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Save PNG</span>
              </a>
              <button
                onClick={() => setExportedSheetPreviewUrl('')}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-200 font-bold text-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GLOBAL FULL-SCREEN GATE FEEDBACK OVERLAY */}
      {gateFeedback && (
        <div
          onClick={() => setGateFeedback(null)}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center transition-all duration-200 cursor-pointer ${
            gateFeedback.status === 'approved'
              ? 'bg-emerald-600/95 backdrop-blur-md'
              : 'bg-rose-600/95 backdrop-blur-md'
          }`}
        >
          <div className="max-w-md w-full bg-slate-950/30 border border-white/25 rounded-3xl p-8 shadow-2xl backdrop-blur-lg">
            {gateFeedback.status === 'approved' ? (
              <CheckCircle2 className="w-24 h-24 mx-auto text-white mb-4 animate-bounce" />
            ) : (
              <XCircle className="w-24 h-24 mx-auto text-white mb-4 animate-pulse" />
            )}

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white uppercase mb-2">
              {gateFeedback.title}
            </h1>
            <p className="text-lg font-medium text-white/95 mb-6">
              {gateFeedback.subtitle}
            </p>

            {gateFeedback.student && (
              <div className="bg-black/30 rounded-2xl p-4 text-left border border-white/15 mb-4 flex items-center gap-4">
                <img
                  src={gateFeedback.student.photoUrl || getAvatarFallback(gateFeedback.student.fullName)}
                  alt={gateFeedback.student.fullName}
                  onError={(e) => { e.currentTarget.src = getAvatarFallback(gateFeedback.student.fullName); }}
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-white/40 shrink-0 bg-slate-800"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] uppercase tracking-wider text-white/70">Registered Owner Portrait</div>
                  <div className="text-xl font-bold text-white truncate">{gateFeedback.student.fullName}</div>
                  <div className="text-sm text-white/85 mt-1">
                    <div>ID: <span className="font-mono font-bold">{gateFeedback.student.id}</span></div>
                    <div className="truncate text-xs text-white/75">{gateFeedback.student.department}</div>
                  </div>
                </div>
              </div>
            )}

            <div className="text-xs font-medium text-white/80 bg-white/10 rounded-full py-1.5 px-4 inline-block">
              {gateFeedback.details}
            </div>
            <p className="text-xs text-white/60 mt-5">Tap anywhere to dismiss immediately</p>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-40 bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-sm font-medium no-print max-w-sm">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg.msg}</span>
        </div>
      )}

      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <WachemoGateLogo className="w-9 h-9 sm:w-11 sm:h-11 shrink-0 shadow-lg shadow-emerald-500/20 rounded-2xl" />
            <div className="min-w-0">
              <div className="font-extrabold text-xs sm:text-base leading-tight text-white truncate">
                Wachemo Lunch
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    activeMeal.key === 'closed' ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'
                  }`}
                />
                <span
                  className={`text-[10px] sm:text-[11px] font-bold truncate ${
                    activeMeal.key === 'closed' ? 'text-amber-300' : 'text-emerald-300'
                  }`}
                >
                  {activeMeal.shortLabel}
                </span>
              </div>
            </div>
          </div>

          <nav className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 shrink-0">
            <button
              onClick={() => setActiveRoute('scanner')}
              className={`px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center gap-1 whitespace-nowrap transition-all ${
                activeRoute === 'scanner'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <QrCode className="w-3.5 h-3.5 shrink-0" />
              <span>Scanner</span>
            </button>
            <button
              onClick={() => setActiveRoute('admin')}
              className={`px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center gap-1 whitespace-nowrap transition-all ${
                activeRoute === 'admin'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>Admin</span>
            </button>
          </nav>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* VIEW 1: MOBILE SCANNER GATE                                          */}
      {/* ==================================================================== */}
      {activeRoute === 'scanner' && (
        <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 text-center flex flex-col justify-center">
              <div className="text-[11px] text-slate-400">Meal Window</div>
              <div
                className={`text-sm font-extrabold mt-0.5 truncate ${
                  activeMeal.key === 'closed' ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {activeMeal.shortLabel}
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 text-center flex flex-col justify-center">
              <div className="text-[11px] text-slate-400">Served Today</div>
              <div className="text-xl font-black text-white mt-0.5 leading-tight">
                {mealCountsToday.total}
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-emerald-400" />
                <span className="font-bold text-sm sm:text-base">Live QR ID Scanner</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMuted(!muted)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                  title={muted ? 'Unmute Alerts' : 'Mute Alerts'}
                >
                  {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                </button>
                {cameraActive ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={toggleCameraFacing}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold"
                    >
                      Flip Cam
                    </button>
                    <button
                      onClick={stopCamera}
                      className="px-3 py-1.5 rounded-xl bg-rose-600/20 text-rose-300 border border-rose-500/30 text-xs font-bold"
                    >
                      Stop
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => startCamera()}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow"
                  >
                    Start Camera
                  </button>
                )}
              </div>
            </div>

            <div className="relative h-[55vh] min-h-[360px] max-h-[500px] w-full bg-slate-950 flex items-center justify-center overflow-hidden">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
              />
              <canvas ref={canvasRef} className="hidden" />

              {cameraActive ? (
                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between py-6 px-4">
                  <div className="bg-slate-950/75 backdrop-blur-md px-3.5 py-1 rounded-full text-[11px] font-semibold text-slate-200 border border-white/15">
                    Hold Student QR ID Card Inside Frame
                  </div>
                  <div className="w-64 h-64 sm:w-72 sm:h-72 border-2 border-emerald-400/80 rounded-3xl relative shadow-[0_0_0_9999px_rgba(2,6,23,0.42)]">
                    <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl" />
                    <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl" />
                    <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl" />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-xl" />
                  </div>
                  <div className="bg-slate-950/85 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-medium text-emerald-300 border border-emerald-500/30">
                    {isProcessingScan ? 'Verifying QR ID & Duplicate Lock...' : 'Ready — Scan QR Card'}
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center max-w-sm">
                  <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto mb-4">
                    <QrCode className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h3 className="font-bold text-lg text-white mb-1">Camera Gate Standby</h3>
                  <p className="text-xs sm:text-sm text-slate-400 mb-5">
                    Tap below to open your camera and scan student QR ID cards with automatic duplicate-meal blocking.
                  </p>
                  {cameraError && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                      {cameraError}
                    </div>
                  )}
                  <button
                    onClick={() => startCamera()}
                    className="w-full py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2"
                  >
                    <Camera className="w-5 h-5" />
                    <span>Activate Entrance Scanner</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Quick Gate Check / Test Student ID
              </span>
              <span className="text-[11px] text-emerald-400 font-semibold">
                QR ID + Duplicate Lock
              </span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                processStudentEntry(manualTestId, null, false);
                setManualTestId('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={manualTestId}
                onChange={(e) => setManualTestId(e.target.value)}
                placeholder="Enter Student ID (e.g. WCU150101)..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={isProcessingScan || !manualTestId.trim()}
                className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-sm"
              >
                Verify
              </button>
            </form>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {students.slice(0, 4).map((st) => (
                <button
                  key={st.id}
                  onClick={() => processStudentEntry(st.id, null, false)}
                  className="text-xs bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 px-2.5 py-1.5 rounded-lg transition"
                >
                  Tap Test: <span className="font-mono text-emerald-400">{st.id}</span> ({st.fullName.split(' ')[0]})
                </button>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW 2: ADMIN DASHBOARD (/admin)                                     */}
      {/* ==================================================================== */}
      {activeRoute === 'admin' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          {!adminUnlocked ? (
            <div className="max-w-md mx-auto mt-12 bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mx-auto mb-4">
                <WachemoGateLogo className="w-12 h-12" />
              </div>
              <h2 className="text-2xl font-bold text-center text-white mb-1">Admin Portal Login</h2>
              <p className="text-xs text-center text-slate-400 mb-6">
                Protected by SHA-256 PIN verification, brute-force lockout, and 15-minute idle auto-lock.
              </p>

              <form onSubmit={handleAdminUnlock} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    Administrator Passcode
                  </label>
                  <input
                    type="password"
                    autoComplete="current-password"
                    disabled={lockoutSecondsLeft > 0}
                    value={adminPassInput}
                    onChange={(e) => setAdminPassInput(e.target.value)}
                    placeholder={lockoutSecondsLeft > 0 ? `Locked (${lockoutSecondsLeft}s)...` : 'Enter private Admin PIN...'}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 disabled:opacity-50"
                  />
                </div>
                {adminAuthError && (
                  <p className="text-xs text-rose-400 font-medium">{adminAuthError}</p>
                )}
                <button
                  type="submit"
                  disabled={lockoutSecondsLeft > 0 || !adminPassInput.trim()}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-sm shadow-lg"
                >
                  {lockoutSecondsLeft > 0 ? `Locked (${lockoutSecondsLeft}s)` : 'Unlock Admin Dashboard'}
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Sub-Navigation Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 p-2 rounded-2xl border border-slate-800 no-print">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'overview', label: 'Live Analytics & Override', icon: Users },
                    { id: 'attendance', label: 'Student Meal History', icon: CalendarDays },
                    { id: 'students', label: 'Excel/CSV Import & Registry', icon: FileSpreadsheet },
                    { id: 'cards', label: 'Printable QR ID Cards', icon: Printer },
                    { id: 'violations', label: `Violations (${violations.length})`, icon: AlertTriangle },
                    { id: 'settings', label: 'Meal Windows & Security', icon: Clock }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setAdminTab(tab.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition ${
                          adminTab === tab.id
                            ? 'bg-emerald-600 text-white shadow'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setAdminUnlocked(false)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-rose-400 flex items-center gap-1.5"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Lock Now</span>
                </button>
              </div>

              {/* TAB 1: OVERVIEW */}
              {adminTab === 'overview' && (
                <div className="space-y-6">
                  {/* Live Cloud Database Status Banner */}
                  <div
                    className={`rounded-2xl px-4 py-3 border flex flex-wrap items-center justify-between gap-2 text-xs ${
                      cloudStatus.state === 'connected'
                        ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                        : 'bg-amber-950/40 border-amber-500/35 text-amber-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 shrink-0" />
                      <span className="font-bold">Database Status:</span>
                      <span>{cloudStatus.message}</span>
                    </div>
                    {cloudStatus.state !== 'connected' && (
                      <button
                        onClick={() => setAdminTab('settings')}
                        className="px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 font-bold"
                      >
                        Fix Cloud Sync →
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                      <div className="text-xs text-slate-400 font-medium">Registered Students</div>
                      <div className="text-3xl font-black text-white mt-1">{students.length}</div>
                      <div className="text-xs text-emerald-400 mt-1">Active QR IDs</div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                      <div className="text-xs text-slate-400 font-medium">Breakfast Served</div>
                      <div className="text-3xl font-black text-amber-400 mt-1">{mealCountsToday.breakfast}</div>
                      <div className="text-xs text-slate-500 mt-1">{mealWindows.breakfast.start} - {mealWindows.breakfast.end}</div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                      <div className="text-xs text-slate-400 font-medium">Lunch Served</div>
                      <div className="text-3xl font-black text-emerald-400 mt-1">{mealCountsToday.lunch}</div>
                      <div className="text-xs text-slate-500 mt-1">{mealWindows.lunch.start} - {mealWindows.lunch.end}</div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                      <div className="text-xs text-slate-400 font-medium">Dinner Served</div>
                      <div className="text-3xl font-black text-sky-400 mt-1">{mealCountsToday.dinner}</div>
                      <div className="text-xs text-slate-500 mt-1">{mealWindows.dinner.start} - {mealWindows.dinner.end}</div>
                    </div>
                  </div>

                  {/* Manual Check-In Override Box */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                    <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                      <UserCheck className="w-5 h-5 text-emerald-400" />
                      <span>Manual Check-In Override</span>
                    </h3>
                    <p className="text-xs text-slate-400 mb-4">
                      Bypass camera dress/hair inspection or damaged QR card errors for an authorized student in the current <strong className="text-emerald-300">{activeMeal.label}</strong> window.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {students.map((st) => {
                        const alreadyAte = todaysCheckIns.some(
                          (c) => c.studentId === st.id && c.mealWindow === activeMeal.key
                        );
                        return (
                          <div
                            key={st.id}
                            className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-sm text-white truncate">{st.fullName}</div>
                              <div className="text-xs text-slate-400 font-mono">{st.id}</div>
                            </div>
                            <button
                              onClick={() => processStudentEntry(st.id, null, true)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
                                alreadyAte
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              }`}
                            >
                              {alreadyAte ? 'Force Re-Entry' : 'Override Check-In'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 1B: STUDENT WEEKLY / MONTHLY MEAL HISTORY IN ADMIN */}
              {adminTab === 'attendance' && (
                <StudentMealHistoryPanel
                  students={students}
                  checkIns={checkIns}
                  selectedStudentId={historyStudentId}
                  onSelectStudentId={setHistoryStudentId}
                  periodDays={historyPeriodDays}
                  onChangePeriodDays={setHistoryPeriodDays}
                  allowStudentDropdown={true}
                />
              )}

              {/* TAB 2: EXCEL / CSV IMPORT & STUDENT REGISTRY */}
              {adminTab === 'students' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <Upload className="w-5 h-5 text-emerald-400" />
                          <span>Batch Import Excel / CSV</span>
                        </h3>
                        <button
                          onClick={downloadSampleTemplate}
                          className="text-xs text-emerald-400 hover:underline flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Sample .xlsx</span>
                        </button>
                      </div>
                      <p className="text-xs text-slate-400 mb-4">
                        Upload your student spreadsheet (<code>.xlsx</code> or <code>.csv</code>) with columns: <strong>ID, Name, Department, Gender, Year, PhotoURL</strong>. Each row generates a scannable QR ID card.
                      </p>

                      <label className="border-2 border-dashed border-slate-700 hover:border-emerald-500 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer bg-slate-950/60 transition">
                        <FileSpreadsheet className="w-10 h-10 text-emerald-400 mb-2" />
                        <span className="text-sm font-bold text-white">Tap to Choose Excel or CSV File</span>
                        <span className="text-xs text-slate-500 mt-1">Supports .xlsx, .xls, .csv</span>
                        <input
                          type="file"
                          accept=".xlsx,.xls,.csv"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>

                      {uploadStatus && (
                        <div
                          className={`mt-4 p-3 rounded-xl text-xs font-medium ${
                            uploadStatus.error
                              ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                              : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {uploadStatus.message || uploadStatus.error || uploadStatus.success}
                        </div>
                      )}
                    </div>

                    {/* Add Single Student Form */}
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                      <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                        <Plus className="w-5 h-5 text-emerald-400" />
                        <span>Register Single Student</span>
                      </h3>
                      <p className="text-xs text-slate-400 mb-4">
                        Manually add an individual student and generate their digital QR ID immediately.
                      </p>
                      <form onSubmit={handleAddSingleStudent} className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            required
                            placeholder="Student ID (e.g. WCU16099)"
                            value={newStudent.id}
                            onChange={(e) => setNewStudent({ ...newStudent, id: e.target.value })}
                            className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Full Name"
                            value={newStudent.fullName}
                            onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })}
                            className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          <input
                            type="text"
                            placeholder="Department"
                            value={newStudent.department}
                            onChange={(e) => setNewStudent({ ...newStudent, department: e.target.value })}
                            className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                          />
                          <select
                            value={newStudent.gender}
                            onChange={(e) => setNewStudent({ ...newStudent, gender: e.target.value })}
                            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white"
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Year (e.g. 2nd)"
                            value={newStudent.year}
                            onChange={(e) => setNewStudent({ ...newStudent, year: e.target.value })}
                            className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-slate-950 border border-slate-800 rounded-xl p-3">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            {newStudent.photoUrl ? (
                              <img
                                src={newStudent.photoUrl}
                                alt="Preview"
                                className="w-12 h-12 rounded-xl object-cover border border-emerald-500/40 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                                <Camera className="w-5 h-5 text-slate-500" />
                              </div>
                            )}
                            <div className="text-xs min-w-0">
                              <span className="font-bold text-slate-200 block truncate">Student Portrait Photo</span>
                              <span className="text-slate-500 block truncate">Required for AI anti-card-sharing</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <label className="cursor-pointer px-3 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                              <Camera className="w-3.5 h-3.5" />
                              <span>Take Photo</span>
                              <input
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={handleStudentPhotoUpload}
                                className="hidden"
                              />
                            </label>
                            <label className="cursor-pointer px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5">
                              <Upload className="w-3.5 h-3.5" />
                              <span>Upload</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleStudentPhotoUpload}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>
                        <button
                          type="submit"
                          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm"
                        >
                          Add Student & Generate QR
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Searchable Student Registry Table */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <h3 className="text-lg font-bold text-white">
                        Student Directory ({filteredStudents.length})
                      </h3>
                      <div className="relative w-full sm:w-72">
                        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search name, ID, department..."
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-white"
                        />
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                            <th className="py-3 px-3">ID</th>
                            <th className="py-3 px-3">Full Name</th>
                            <th className="py-3 px-3">Department</th>
                            <th className="py-3 px-3">Gender</th>
                            <th className="py-3 px-3">Status</th>
                            <th className="py-3 px-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {filteredStudents.map((st) => (
                            <tr key={st.id} className="hover:bg-slate-950/50">
                              <td className="py-3 px-3 font-mono font-bold text-emerald-400">{st.id}</td>
                              <td className="py-3 px-3 font-medium text-white">
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={st.photoUrl || getAvatarFallback(st.fullName)}
                                    alt={st.fullName}
                                    onError={(e) => { e.currentTarget.src = getAvatarFallback(st.fullName); }}
                                    className="w-9 h-9 rounded-lg object-cover bg-slate-800 shrink-0 border border-slate-700"
                                  />
                                  <div className="min-w-0">
                                    <div className="truncate">{st.fullName}</div>
                                    <div className="flex items-center gap-1.5 mt-1">
                                      <label className="cursor-pointer text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-semibold inline-flex items-center gap-1">
                                        <Camera className="w-3 h-3" />
                                        <span>Snap</span>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          capture="environment"
                                          onChange={(e) => handleExistingStudentPhotoUpdate(st, e)}
                                          className="hidden"
                                        />
                                      </label>
                                      <label className="cursor-pointer text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold inline-flex items-center gap-1">
                                        <Upload className="w-3 h-3" />
                                        <span>Upload</span>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={(e) => handleExistingStudentPhotoUpdate(st, e)}
                                          className="hidden"
                                        />
                                      </label>
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-3 text-slate-400">{st.department}</td>
                              <td className="py-3 px-3 text-slate-400">{st.gender}</td>
                              <td className="py-3 px-3">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                    st.status === 'Suspended'
                                      ? 'bg-rose-500/20 text-rose-300'
                                      : 'bg-emerald-500/20 text-emerald-300'
                                  }`}
                                >
                                  {st.status || 'Active'}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-right space-x-2">
                                <button
                                  onClick={() => {
                                    setHistoryStudentId(st.id);
                                    setAdminTab('attendance');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-xs text-emerald-300 font-semibold"
                                >
                                  History
                                </button>
                                <button
                                  onClick={() => handleToggleStudentStatus(st)}
                                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                                >
                                  {st.status === 'Suspended' ? 'Activate' : 'Suspend'}
                                </button>
                                <button
                                  onClick={() => handleDeleteStudent(st.id)}
                                  className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 inline-flex align-middle"
                                  title="Delete Student"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: PRINTABLE / DOWNLOADABLE QR ID CARDS SHEET */}
              {adminTab === 'cards' && (
                <div className="space-y-4">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 no-print">
                    <div>
                      <h3 className="text-lg font-bold text-white">Printable Student QR ID Cards</h3>
                      <p className="text-xs text-slate-400">
                        Download the high-res sheet to save to Photos/Files or print & laminate for students.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleDownloadCardsSheet(false)}
                        disabled={isExportingCards}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm flex items-center gap-2 shadow-lg"
                      >
                        <Download className="w-4 h-4" />
                        <span>{isExportingCards ? 'Generating Sheet...' : 'Download Sheet (PNG)'}</span>
                      </button>
                      <button
                        onClick={() => handleDownloadCardsSheet(true)}
                        disabled={isExportingCards}
                        className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 font-bold text-sm flex items-center gap-2"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Print</span>
                      </button>
                    </div>
                  </div>

                  <div
                    id="printable-qr-sheet"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                  >
                    {students.map((st) => (
                      <div
                        key={st.id}
                        className="bg-white text-slate-900 rounded-2xl p-3.5 border-2 border-slate-300 shadow-md flex flex-col gap-3 overflow-hidden"
                      >
                        <div className="flex items-center justify-between gap-2.5">
                          <img
                            src={st.photoUrl || getAvatarFallback(st.fullName)}
                            alt={st.fullName}
                            onError={(e) => { e.currentTarget.src = getAvatarFallback(st.fullName); }}
                            className="w-14 h-16 rounded-xl object-cover border border-slate-300 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[9px] font-black uppercase tracking-wider text-emerald-700 leading-tight">
                              Wachemo Univ. Lunch
                            </div>
                            <div className="text-sm font-black text-slate-900 truncate mt-0.5">
                              {st.fullName}
                            </div>
                            <div className="text-xs font-mono font-bold text-slate-700 mt-0.5">
                              ID: {st.id}
                            </div>
                            <div className="text-[11px] text-slate-600 truncate">
                              {st.department} • {st.year}
                            </div>
                          </div>
                          <div className="shrink-0">
                            <QRCodeCanvas value={st.id} size={80} />
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-slate-200 no-print">
                          <button
                            onClick={() => handleExportSingleCard(st, false)}
                            className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Save Image</span>
                          </button>
                          <button
                            onClick={() => handleExportSingleCard(st, true)}
                            className="py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold flex items-center justify-center gap-1"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Print</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: VIOLATION LOGS */}
              {adminTab === 'violations' && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white">Gate Violation & Duplicate Logs</h3>
                      <p className="text-xs text-slate-400">
                        Automatically recorded dress code, hair length, and duplicate meal attempts.
                      </p>
                    </div>
                    {violations.length > 0 && (
                      <button
                        onClick={handleClearAllViolations}
                        className="px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Clear All Logs</span>
                      </button>
                    )}
                  </div>

                  {violations.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-sm">
                      No violations recorded. All students complied with cafeteria rules.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {violations.map((v) => (
                        <div
                          key={v.docId}
                          className="bg-slate-950 border border-rose-500/25 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-rose-500/20 text-rose-300">
                                {v.type}
                              </span>
                              <span className="font-bold text-white text-sm">{v.studentName}</span>
                              <span className="font-mono text-xs text-slate-400">({v.studentId})</span>
                            </div>
                            <p className="text-xs text-rose-200 mt-1">{v.reason}</p>
                          </div>
                          <div className="flex items-center gap-3 self-end sm:self-center">
                            <span className="text-xs text-slate-500">
                              {new Date(v.timestamp).toLocaleString()}
                            </span>
                            <button
                              onClick={() => {
                                if (db) {
                                  deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'violations', v.docId)).catch(() => {});
                                }
                                setViolations((prev) => prev.filter((item) => item.docId !== v.docId));
                              }}
                              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white"
                              title="Dismiss Violation"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: MEAL WINDOWS & SECURITY CONFIGURATION */}
              {adminTab === 'settings' && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-2xl space-y-8">
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">Meal Time Windows & Duplicate Lock</h3>
                    <p className="text-xs text-slate-400 mb-6">
                      Configure operating hours for Breakfast, Lunch, and Dinner. Students can only check in once per active window.
                    </p>

                    <div className="mb-6">
                      <label className="block text-xs font-bold uppercase text-slate-400 mb-2">
                        Active Gate Mode Override
                      </label>
                      <select
                        value={overrideActiveWindow}
                        onChange={(e) => handleSaveMealWindows(mealWindows, e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white"
                      >
                        <option value="auto">Automatic (Follow Scheduled Clock Hours)</option>
                        <option value="breakfast">Force Active: Breakfast</option>
                        <option value="lunch">Force Active: Lunch</option>
                        <option value="dinner">Force Active: Dinner</option>
                      </select>
                    </div>

                    <div className="space-y-4">
                      {['breakfast', 'lunch', 'dinner'].map((key) => {
                        const win = mealWindows[key];
                        return (
                          <div
                            key={key}
                            className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
                          >
                            <div className="font-bold text-white capitalize w-28">{win.label}</div>
                            <div className="flex items-center gap-2">
                              <input
                                type="time"
                                value={win.start}
                                onChange={(e) =>
                                  handleSaveMealWindows(
                                    { ...mealWindows, [key]: { ...win, start: e.target.value } },
                                    overrideActiveWindow
                                  )
                                }
                                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white"
                              />
                              <span className="text-slate-500">to</span>
                              <input
                                type="time"
                                value={win.end}
                                onChange={(e) =>
                                  handleSaveMealWindows(
                                    { ...mealWindows, [key]: { ...win, end: e.target.value } },
                                    overrideActiveWindow
                                  )
                                }
                                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Firebase Cloud Database Sync Diagnostics & Direct Config */}
                  <div className="pt-6 border-t border-slate-800">
                    <h4 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                      <Database className="w-4 h-4 text-emerald-400" />
                      <span>Firebase Cloud Database Connection</span>
                    </h4>
                    <div
                      className={`mt-2 mb-3 p-3 rounded-xl border text-xs ${
                        cloudStatus.state === 'connected'
                          ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                          : 'bg-rose-950/35 border-rose-500/35 text-rose-200'
                      }`}
                    >
                      <div className="font-bold">Status: {cloudStatus.message}</div>
                      {cloudStatus.state !== 'connected' && (
                        <ul className="list-disc pl-4 mt-1.5 space-y-1 text-[11px] text-slate-300">
                          <li>In <strong>Firebase Console → Authentication → Sign-in method</strong>, enable <strong>Anonymous</strong>.</li>
                          <li>In <strong>Firebase Console → Firestore Database → Rules</strong>, set <code>allow read, write: if true;</code> and click <strong>Publish</strong>.</li>
                          <li>Or paste your Web App <code>firebaseConfig</code> JSON below to connect immediately:</li>
                        </ul>
                      )}
                    </div>
                    <form onSubmit={handleSaveFirebaseConfigOverride} className="space-y-2.5">
                      <textarea
                        rows={3}
                        value={firebaseConfigInput}
                        onChange={(e) => setFirebaseConfigInput(e.target.value)}
                        placeholder='Paste firebaseConfig JSON here, e.g. {"apiKey":"AIza...","projectId":"wachemo-cafeteria",...}'
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs"
                      >
                        Connect Firebase Config
                      </button>
                    </form>
                  </div>

                  {/* Change Admin Portal PIN (SHA-256 Encrypted) */}
                  <div className="pt-6 border-t border-slate-800">
                    <h4 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Change Admin Portal PIN (SHA-256 Encrypted)</span>
                    </h4>
                    <p className="text-xs text-slate-400 mb-3">
                      Your PIN is hashed with SHA-256 before saving to Firestore so the plaintext passcode is never stored or visible in your database.
                    </p>
                    <form onSubmit={handleUpdateAdminPin} className="space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="password"
                          autoComplete="new-password"
                          value={newPinInput}
                          onChange={(e) => setNewPinInput(e.target.value)}
                          placeholder="New private PIN (min 6 chars)..."
                          className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                        />
                        <input
                          type="password"
                          autoComplete="new-password"
                          value={confirmPinInput}
                          onChange={(e) => setConfirmPinInput(e.target.value)}
                          placeholder="Confirm new PIN..."
                          className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm"
                      >
                        Save Encrypted PIN
                      </button>
                    </form>
                  </div>

                  {/* Change Gate Staff PIN (Scanner-Only Access) */}
                  <div className="pt-6 border-t border-slate-800">
                    <h4 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-emerald-400" />
                      <span>Change Gate Staff PIN (Scanner Only)</span>
                    </h4>
                    <p className="text-xs text-slate-400 mb-3">
                      Share this separate PIN with cafeteria gate staff. It unlocks the <strong>Scanner</strong> only and keeps the <strong>Admin</strong> tab completely locked.
                    </p>
                    <form onSubmit={handleUpdateStaffPin} className="space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="password"
                          autoComplete="new-password"
                          value={newStaffPinInput}
                          onChange={(e) => setNewStaffPinInput(e.target.value)}
                          placeholder="New Staff PIN (default: WCU#Gate2026!)..."
                          className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                        />
                        <input
                          type="password"
                          autoComplete="new-password"
                          value={confirmStaffPinInput}
                          onChange={(e) => setConfirmStaffPinInput(e.target.value)}
                          placeholder="Confirm new Staff PIN..."
                          className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs sm:text-sm"
                      >
                        Save Gate Staff PIN
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      )}
    </div>
  );
}
