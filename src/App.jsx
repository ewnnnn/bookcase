import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import {
  LayoutDashboard,
  Package,
  Box,
  Tags,
  ClipboardCheck,
  MapPin,
  Calendar as CalendarIcon,
  BarChart3,
  Settings,
  Search,
  Plus,
  Edit3,
  Trash2,
  Eye,
  QrCode,
  Camera,
  Download,
  Printer,
  Sun,
  Moon,
  LogOut,
  Lock,
  Menu,
  X,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  Wifi,
  WifiOff,
  RefreshCw,
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  Layers,
  ShieldCheck,
  Sparkles,
  FileSpreadsheet,
  FileText,
  TrendingUp,
  Copy,
  Check,
  SlidersHorizontal,
  SwitchCamera,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

// ============================================================================
// 1. 常數設定與 Firebase 初始化
// ============================================================================

const DEFAULT_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBh9Um8hFFQ0vSimvmdpc7wY5aAbYDGUDU',
  authDomain: 'book-c8b96.firebaseapp.com',
  projectId: 'book-c8b96',
  storageBucket: 'book-c8b96.firebasestorage.app',
  messagingSenderId: '174756185156',
  appId: '1:174756185156:web:7c1fda17807d27e1ad6811',
  measurementId: 'G-G8B18SJWE5',
};

const THEME_PRESETS = [
  { id: 'retro', name: '復古暖紙', primary: '#b45309', accent: '#0f766e' },
  { id: 'indigo', name: '箱序藍紫', primary: '#6366f1', accent: '#06b6d4' },
  { id: 'emerald', name: '森系青綠', primary: '#10b981', accent: '#0ea5e9' },
  { id: 'rose', name: '暖陽珊瑚', primary: '#f43f5e', accent: '#f59e0b' },
  { id: 'violet', name: '星雲紫羅蘭', primary: '#8b5cf6', accent: '#ec4899' },
];

const ITEM_STATUSES = [
  '尚未整理',
  '待打包',
  '打包中',
  '已裝箱',
  '已封箱',
  '搬運中',
  '已抵達',
  '已拆箱',
  '已完成',
];

const BOX_TYPES = ['紙箱', '塑膠箱', '收納箱', '行李箱', '文件箱', '特殊箱', '其他'];

const BOX_STATUSES = [
  '尚未使用',
  '整理中',
  '裝箱中',
  '待封箱',
  '已封箱',
  '待搬運',
  '搬運中',
  '已送達',
  '已拆箱',
  '已完成',
];

const IMPORTANCE_LEVELS = ['一般', '重要', '非常重要'];
const UNIT_OPTIONS = ['件', '個', '組', '盒', '本', '袋', '台', '支', '套'];

const DEFAULT_CATEGORIES = [
  { name: '衣物', icon: '👕', color: '#3b82f6', description: '四季服飾、鞋帽與配件', defaultLocation: '臥室' },
  { name: '書籍', icon: '📚', color: '#8b5cf6', description: '各類書籍、雜誌與筆記本', defaultLocation: '客廳' },
  { name: '文件', icon: '📄', color: '#64748b', description: '重要證件、合約與帳單', defaultLocation: '辦公室' },
  { name: '電子產品', icon: '💻', color: '#0ea5e9', description: '3C 設備、線材與充電器', defaultLocation: '客廳' },
  { name: '廚房用品', icon: '🍳', color: '#f97316', description: '鍋碗瓢盆與烹飪器材', defaultLocation: '廚房' },
  { name: '生活用品', icon: '🧴', color: '#10b981', description: '日常清潔與消耗品', defaultLocation: '儲藏室' },
  { name: '家具', icon: '🪑', color: '#b45309', description: '小型家具與五金零件', defaultLocation: '客廳' },
  { name: '裝飾品', icon: '🖼️', color: '#ec4899', description: '畫作、擺飾與紀念品', defaultLocation: '客廳' },
  { name: '易碎物品', icon: '🫧', color: '#ef4444', description: '玻璃、陶瓷等需防撞物品', defaultLocation: '廚房' },
  { name: '貴重物品', icon: '💎', color: '#eab308', description: '珠寶、手錶與高價收藏', defaultLocation: '臥室' },
  { name: '其他', icon: '📦', color: '#78716c', description: '其他未歸類物品', defaultLocation: '儲藏室' },
];

const DEFAULT_LOCATIONS = [
  { name: '原住所', color: '#64748b', description: '目前居住地點' },
  { name: '新住所', color: '#10b981', description: '搬遷目標新家' },
  { name: '客廳', color: '#f59e0b', description: '公共起居空間' },
  { name: '臥室', color: '#6366f1', description: '主臥與次臥' },
  { name: '廚房', color: '#f97316', description: '廚房與餐廳區域' },
  { name: '儲藏室', color: '#8b5cf6', description: '雜物與備品存放區' },
  { name: '倉庫', color: '#78716c', description: '外部倉儲空間' },
  { name: '辦公室', color: '#0ea5e9', description: '書房或工作區' },
];

const CHART_COLORS = [
  '#b45309',
  '#0f766e',
  '#6366f1',
  '#f59e0b',
  '#10b981',
  '#ec4899',
  '#0ea5e9',
  '#ef4444',
  '#8b5cf6',
  '#64748b',
];

const LS_KEYS = {
  AUTH: 'boxflow_auth_session',
  DARK: 'boxflow_dark_mode',
  DRAFT: 'boxflow_item_draft',
};

const SUGGESTED_FIRESTORE_RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{collectionName}/{docId} {
      allow read, write: if request.auth != null
        && collectionName in [
          'settings', 'items', 'boxes',
          'categories', 'locations',
          'activity_logs', 'packing_records'
        ];
    }
  }
}`;

// ============================================================================
// 2. 工具函式
// ============================================================================

function safeGetLS(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeSetLS(key, value) {
  try {
    if (value === null || value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // 忽略隱私模式或儲存空間限制
  }
}

async function hashPassword(plainText) {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const data = new TextEncoder().encode(`boxflow_salt_v1:${plainText}`);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // 退回簡易雜湊
  }
  let hash = 5381;
  const str = `boxflow_salt_v1:${plainText}`;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return `fb_${(hash >>> 0).toString(16)}`;
}

function formatDate(ts) {
  if (!ts) return '-';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '-';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateTime(ts) {
  if (!ts) return '-';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '-';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${formatDate(ts)} ${hh}:${mm}`;
}

function exportCSV(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' + [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}_${formatDate(Date.now())}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function getStatusBadgeClass(status) {
  const map = {
    尚未整理: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
    尚未使用: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
    待打包: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    整理中: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    打包中: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    裝箱中: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    待封箱: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
    已裝箱: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
    已封箱: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
    待搬運: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300',
    搬運中: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
    已抵達: 'bg-teal-500/15 text-teal-700 dark:text-teal-300',
    已送達: 'bg-teal-500/15 text-teal-700 dark:text-teal-300',
    已拆箱: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    已完成: 'bg-green-500/15 text-green-700 dark:text-green-300',
  };
  return map[status] || 'bg-slate-500/15 text-slate-600 dark:text-slate-300';
}

function getFirebaseConfig() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.__firebase_config) {
      return typeof globalThis.__firebase_config === 'string'
        ? JSON.parse(globalThis.__firebase_config)
        : globalThis.__firebase_config;
    }
  } catch {
    // 退回預設設定
  }
  return DEFAULT_FIREBASE_CONFIG;
}

// 產生離線可用的視覺識別碼 QR 風格 SVG（以箱號字串決定唯一圖騰，亦可搭配條碼列印）
function BoxCodeVisualQR({ code = 'BF-001', size = 96 }) {
  const cells = 15;
  const grid = useMemo(() => {
    const matrix = Array.from({ length: cells }, () => Array(cells).fill(false));
    const drawFinder = (r0, c0) => {
      for (let r = 0; r < 5; r += 1) {
        for (let c = 0; c < 5; c += 1) {
          const border = r === 0 || r === 4 || c === 0 || c === 4;
          const center = r === 2 && c === 2;
          matrix[r0 + r][c0 + c] = border || center;
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, cells - 5);
    drawFinder(cells - 5, 0);

    let seed = 2166136261;
    for (let i = 0; i < code.length; i += 1) {
      seed ^= code.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }

    for (let r = 0; r < cells; r += 1) {
      for (let c = 0; c < cells; c += 1) {
        const inFinder =
          (r < 6 && c < 6) || (r < 6 && c >= cells - 6) || (r >= cells - 6 && c < 6);
        if (!inFinder) {
          seed ^= (r * 31 + c * 17) ^ (seed >>> 7);
          seed = Math.imul(seed, 16777619);
          matrix[r][c] = (seed & 1) === 1;
        }
      }
    }
    return matrix;
  }, [code]);

  const cellSize = size / cells;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="rounded-lg bg-white p-1.5 border border-slate-200 shadow-sm shrink-0"
      aria-label={`箱號 ${code} 識別碼`}
    >
      {grid.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c * cellSize}
              y={r * cellSize}
              width={cellSize + 0.2}
              height={cellSize + 0.2}
              fill="#111827"
            />
          ) : null
        )
      )}
    </svg>
  );
}

function openPrintWindow(title, htmlBody) {
  const win = window.open('', '_blank', 'width=960,height=720');
  if (!win) return false;
  win.document.write(`<!DOCTYPE html>
  <html lang="zh-Hant">
  <head>
    <meta charset="UTF-8" />
    <title>${title}</title>
    <style>
      body { font-family: "Noto Sans TC", sans-serif; color: #1f2937; padding: 24px; }
      h1, h2, h3 { margin: 0 0 8px 0; }
      table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
      th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
      th { background: #f8fafc; }
      .page-break { page-break-after: always; margin-bottom: 32px; border-bottom: 1px dashed #cbd5e1; padding-bottom: 24px; }
      .label-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
      .label-card { border: 2px solid #1e293b; border-radius: 12px; padding: 16px; page-break-inside: avoid; }
      .code { font-size: 26px; font-weight: 800; letter-spacing: 1px; }
      .meta { font-size: 13px; color: #475569; margin-top: 6px; }
      @media print { .no-print { display: none; } .page-break { border-bottom: none; } }
    </style>
  </head>
  <body>
    <div class="no-print" style="margin-bottom:16px;text-align:right;">
      <button onclick="window.print()" style="padding:8px 16px;background:#b45309;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:bold;">
        列印 / 另存為 PDF
      </button>
    </div>
    ${htmlBody}
  </body>
  </html>`);
  win.document.close();
  return true;
}

// ============================================================================
// 3. 共用 UI 元件
// ============================================================================

function AnimatedNumber({ value, suffix = '' }) {
  const [display, setDisplay] = useState(0);
  const target = Number(value) || 0;

  useEffect(() => {
    let frameId;
    const duration = 500;
    const startTime = performance.now();
    const startVal = 0;

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startVal + (target - startVal) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return (
    <span>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

function Modal({ open, onClose, title, subtitle, size = 'md', children }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;
  const maxWidthClass =
    size === 'lg' ? 'max-w-3xl' : size === 'xl' ? 'max-w-4xl' : size === 'sm' ? 'max-w-md' : 'max-w-xl';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-sm bf-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[90vh] flex flex-col rounded-2xl bf-modal-surface shadow-2xl border overflow-hidden bf-scale-in`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-200/70 dark:border-slate-700/70">
          <div>
            <h3 className="text-lg font-bold tracking-tight">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition"
            aria-label="關閉視窗"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="bf-glass rounded-2xl p-10 text-center flex flex-col items-center justify-center gap-3">
      <div className="w-14 h-14 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
        <Icon className="w-7 h-7" />
      </div>
      <h4 className="text-base font-bold">{title}</h4>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="bf-btn-primary mt-2 px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}

function SkeletonCards({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="bf-glass rounded-2xl p-5 animate-pulse space-y-3">
          <div className="h-4 w-24 rounded bg-slate-300/60 dark:bg-slate-700/60" />
          <div className="h-8 w-16 rounded bg-slate-300/60 dark:bg-slate-700/60" />
          <div className="h-3 w-32 rounded bg-slate-300/40 dark:bg-slate-700/40" />
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// 4. 登入畫面
// ============================================================================

function LoginScreen({ systemName, logoUrl, onLogin, darkMode, onToggleDark }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = password.trim();
    if (!trimmed) {
      setError('請輸入登入密碼');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const ok = await onLogin(trimmed);
      if (!ok) {
        setError('密碼錯誤，預設密碼為 1234');
      }
    } catch {
      setError('驗證過程發生錯誤，請稍後再試');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bf-app-bg relative">
      <button
        type="button"
        onClick={onToggleDark}
        className="fixed top-4 right-4 p-3 rounded-xl bf-glass hover:scale-105 transition"
        aria-label="切換深淺色模式"
      >
        {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
      </button>

      <div className="w-full max-w-md bf-glass rounded-3xl p-7 sm:p-9 shadow-2xl space-y-6 bf-scale-in">
        <div className="text-center space-y-3">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={systemName}
              className="w-16 h-16 rounded-2xl mx-auto object-cover shadow-md border border-white/40"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl mx-auto bf-btn-primary flex items-center justify-center shadow-lg">
              <Box className="w-8 h-8 text-white" />
            </div>
          )}
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">{systemName}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              物品打包與裝箱管理系統
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              管理密碼
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="請輸入密碼（預設 1234）"
                className="bf-input w-full pl-10 pr-4 py-3 rounded-xl text-sm"
                autoFocus
              />
            </div>
            {error && (
              <p className="text-xs text-rose-500 font-medium flex items-center gap-1 pt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bf-btn-primary w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            {loading ? '驗證中...' : '安全登入系統'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
          採用 SHA-256 雜湊驗證，登入後可於系統設定修改密碼
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. 掃描箱號 Modal（支援相機預覽、前後鏡頭切換、BarcodeDetector 與手動輸入）
// ============================================================================

function ScannerModal({ open, onClose, boxes, onSelectBox, addToast }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const lastCodeRef = useRef({ code: '', at: 0 });
  const [facingMode, setFacingMode] = useState('environment');
  const [cameraError, setCameraError] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [searching, setSearching] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const lookupBox = useCallback(
    (rawCode) => {
      const code = String(rawCode || '').trim();
      if (!code) return;
      const now = Date.now();
      if (lastCodeRef.current.code === code && now - lastCodeRef.current.at < 2000) {
        return;
      }
      lastCodeRef.current = { code, at: now };
      setSearching(true);
      const found = boxes.find(
        (b) => b.code.toLowerCase() === code.toLowerCase() || b.id === code
      );
      setTimeout(() => {
        setSearching(false);
        if (found) {
          stopCamera();
          onSelectBox(found);
          onClose();
          addToast(`已找到箱子：${found.code} ${found.name}`, 'success');
        } else {
          addToast(`找不到箱號「${code}」，請重新掃描或確認箱號`, 'warning');
        }
      }, 250);
    },
    [boxes, onSelectBox, onClose, addToast, stopCamera]
  );

  useEffect(() => {
    if (!open) {
      stopCamera();
      return undefined;
    }

    let cancelled = false;
    let scanTimer = null;

    const startCamera = async () => {
      setCameraError('');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('此瀏覽器或裝置不支援相機存取，請使用下方手動輸入箱號。');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
          try {
            const detector = new window.BarcodeDetector({
              formats: ['qr_code', 'code_128', 'code_39', 'ean_13'],
            });
            scanTimer = setInterval(async () => {
              if (!videoRef.current || videoRef.current.readyState < 2) return;
              try {
                const results = await detector.detect(videoRef.current);
                if (results && results.length > 0 && results[0].rawValue) {
                  lookupBox(results[0].rawValue);
                }
              } catch {
                // 忽略單幀偵測失敗
              }
            }, 600);
          } catch {
            // 裝置不支援指定格式時退回手動輸入
          }
        }
      } catch {
        setCameraError('無法取得相機權限，請於瀏覽器允許相機存取或改用手動輸入箱號。');
      }
    };

    startCamera();
    return () => {
      cancelled = true;
      if (scanTimer) clearInterval(scanTimer);
      stopCamera();
    };
  }, [open, facingMode, stopCamera, lookupBox]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    lookupBox(manualCode);
  };

  return (
    <Modal open={open} onClose={onClose} title="掃描箱號 / QR Code" subtitle="對準箱子標籤或手動輸入箱號快速查詢">
      <div className="space-y-4">
        <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video flex items-center justify-center">
          {cameraError ? (
            <div className="p-6 text-center text-slate-300 space-y-2">
              <Camera className="w-10 h-10 mx-auto text-amber-400 opacity-80" />
              <p className="text-sm">{cameraError}</p>
            </div>
          ) : (
            <>
              <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-48 h-48 border-2 border-amber-400 rounded-2xl relative shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] overflow-hidden">
                  <div className="bf-scan-line absolute left-0 right-0 h-0.5 bg-amber-400 shadow-[0_0_12px_#fbbf24]" />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))}
                className="absolute top-3 right-3 px-3 py-1.5 rounded-xl bg-slate-900/75 text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-800 transition"
              >
                <SwitchCamera className="w-4 h-4" />
                切換鏡頭
              </button>
            </>
          )}
        </div>

        <form onSubmit={handleManualSubmit} className="flex gap-2">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="手動輸入箱號，例如：BF-001"
            className="bf-input flex-1 px-3.5 py-2.5 rounded-xl text-sm"
          />
          <button
            type="submit"
            disabled={searching}
            className="bf-btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-1.5"
          >
            {searching ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            查詢
          </button>
        </form>
      </div>
    </Modal>
  );
}

// ============================================================================
// 6. 物品新增／編輯 Modal（含即時驗證、防呆、草稿自動暫存）
// ============================================================================

function ItemFormModal({
  open,
  onClose,
  editingItem,
  categories,
  boxes,
  locations,
  items,
  draft,
  onSaveDraft,
  onSubmit,
}) {
  const emptyForm = useMemo(
    () => ({
      name: '',
      photoUrl: '',
      category: categories[0]?.name || '其他',
      quantity: 1,
      unit: '件',
      description: '',
      price: '',
      weight: '',
      dimensions: '',
      importance: '一般',
      isFragile: false,
      isValuable: false,
      needsSpecialCare: false,
      boxId: '',
      location: locations[0]?.name || '',
      status: '尚未整理',
      notes: '',
    }),
    [categories, locations]
  );

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (editingItem) {
      setForm({
        name: editingItem.name || '',
        photoUrl: editingItem.photoUrl || '',
        category: editingItem.category || categories[0]?.name || '其他',
        quantity: editingItem.quantity ?? 1,
        unit: editingItem.unit || '件',
        description: editingItem.description || '',
        price: editingItem.price ?? '',
        weight: editingItem.weight ?? '',
        dimensions: editingItem.dimensions || '',
        importance: editingItem.importance || '一般',
        isFragile: Boolean(editingItem.isFragile),
        isValuable: Boolean(editingItem.isValuable),
        needsSpecialCare: Boolean(editingItem.needsSpecialCare),
        boxId: editingItem.boxId || '',
        location: editingItem.location || '',
        status: editingItem.status || '尚未整理',
        notes: editingItem.notes || '',
      });
    } else {
      setForm(emptyForm);
    }
  }, [open, editingItem, emptyForm, categories]);

  const updateField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (!editingItem && open) {
        onSaveDraft(next);
      }
      return next;
    });
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validate = () => {
    const nextErr = {};
    const trimmedName = form.name.trim();
    if (!trimmedName) nextErr.name = '請輸入物品名稱';
    if (!form.category) nextErr.category = '請選擇物品分類';
    const qty = Number(form.quantity);
    if (!Number.isFinite(qty) || qty <= 0) nextErr.quantity = '數量必須大於 0';
    if (form.price !== '' && (Number.isNaN(Number(form.price)) || Number(form.price) < 0)) {
      nextErr.price = '價格不得為負數';
    }
    if (form.weight !== '' && (Number.isNaN(Number(form.weight)) || Number(form.weight) < 0)) {
      nextErr.weight = '重量不得為負數';
    }
    const duplicate = items.find(
      (it) =>
        it.id !== editingItem?.id &&
        it.name.trim().toLowerCase() === trimmedName.toLowerCase() &&
        (it.boxId || '') === (form.boxId || '')
    );
    if (duplicate) {
      nextErr.name = '相同箱子或未裝箱清單中已有同名物品，請區分名稱或調整原數量';
    }
    setErrors(nextErr);
    return Object.keys(nextErr).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        photoUrl: form.photoUrl.trim(),
        category: form.category.trim(),
        quantity: Number(form.quantity),
        unit: form.unit.trim() || '件',
        description: form.description.trim(),
        price: form.price === '' ? null : Number(form.price),
        weight: form.weight === '' ? null : Number(form.weight),
        dimensions: form.dimensions.trim(),
        importance: form.importance,
        isFragile: Boolean(form.isFragile),
        isValuable: Boolean(form.isValuable),
        needsSpecialCare: Boolean(form.needsSpecialCare),
        boxId: form.boxId || '',
        location: form.location.trim(),
        status: form.boxId && form.status === '尚未整理' ? '已裝箱' : form.status,
        notes: form.notes.trim(),
      };
      const ok = await onSubmit(payload, editingItem);
      if (ok) {
        if (!editingItem) onSaveDraft(null);
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingItem ? '編輯物品' : '新增物品'}
      subtitle="必填欄位以 * 標記，系統將自動儲存未送出草稿"
      size="lg"
    >
      {!editingItem && draft && draft.name && form.name !== draft.name && (
        <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-2 text-xs">
          <span>偵測到上次未送出的草稿「{draft.name}」</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setForm({ ...emptyForm, ...draft })}
              className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-semibold"
            >
              恢復草稿
            </button>
            <button
              type="button"
              onClick={() => onSaveDraft(null)}
              className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600"
            >
              捨棄
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              物品名稱 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="例如：冬季羽絨外套"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
            {errors.name && <p className="text-xs text-rose-500">{errors.name}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">
              物品分類 <span className="text-rose-500">*</span>
            </label>
            <select
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              {categories.map((c) => (
                <option key={c.id || c.name} value={c.name}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
            {errors.category && <p className="text-xs text-rose-500">{errors.category}</p>}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                數量 <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) => updateField('quantity', e.target.value)}
                className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
              {errors.quantity && <p className="text-xs text-rose-500">{errors.quantity}</p>}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">單位</label>
              <select
                value={form.unit}
                onChange={(e) => updateField('unit', e.target.value)}
                className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              >
                {UNIT_OPTIONS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">所屬箱子</label>
            <select
              value={form.boxId}
              onChange={(e) => updateField('boxId', e.target.value)}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="">（尚未裝箱）</option>
              {boxes.map((b) => (
                <option key={b.id} value={b.id}>
                  [{b.code}] {b.name}（{b.status}）
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">存放位置</label>
            <select
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="">未指定</option>
              {locations.map((l) => (
                <option key={l.id || l.name} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">打包狀態</label>
            <select
              value={form.status}
              onChange={(e) => updateField('status', e.target.value)}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              {ITEM_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">估計價值（元）</label>
            <input
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => updateField('price', e.target.value)}
              placeholder="選填"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
            {errors.price && <p className="text-xs text-rose-500">{errors.price}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">重量（kg）</label>
            <input
              type="number"
              min="0"
              step="any"
              value={form.weight}
              onChange={(e) => updateField('weight', e.target.value)}
              placeholder="選填"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
            {errors.weight && <p className="text-xs text-rose-500">{errors.weight}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">尺寸</label>
            <input
              type="text"
              value={form.dimensions}
              onChange={(e) => updateField('dimensions', e.target.value)}
              placeholder="例如：30x20x15 cm"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">重要程度</label>
            <select
              value={form.importance}
              onChange={(e) => updateField('importance', e.target.value)}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              {IMPORTANCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label className="text-xs font-semibold">物品照片 URL（選填）</label>
            <input
              type="url"
              value={form.photoUrl}
              onChange={(e) => updateField('photoUrl', e.target.value)}
              placeholder="https://..."
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFragile}
                onChange={(e) => updateField('isFragile', e.target.checked)}
                className="w-4 h-4 rounded accent-rose-500"
              />
              🫧 易碎物品
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isValuable}
                onChange={(e) => updateField('isValuable', e.target.checked)}
                className="w-4 h-4 rounded accent-amber-500"
              />
              💎 貴重物品
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.needsSpecialCare}
                onChange={(e) => updateField('needsSpecialCare', e.target.checked)}
                className="w-4 h-4 rounded accent-indigo-500"
              />
              ⚠️ 需特殊處理
            </label>
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label className="text-xs font-semibold">描述與備註</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="填寫防撞需求、配件清單或其他備註..."
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-700/70">
          <button type="button" onClick={onClose} className="bf-btn-secondary px-4 py-2.5 rounded-xl text-sm">
            取消
          </button>
          <button
            type="submit"
            disabled={saving}
            className="bf-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 disabled:opacity-60"
          >
            {saving && <RefreshCw className="w-4 h-4 animate-spin" />}
            {editingItem ? '儲存變更' : '確認新增'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ============================================================================
// 7. 箱子新增／編輯 Modal
// ============================================================================

function BoxFormModal({ open, onClose, editingBox, boxes, locations, prefix, onSubmit }) {
  const generateNextCode = useCallback(() => {
    const cleanPrefix = (prefix || 'BF').trim().toUpperCase();
    let num = boxes.length + 1;
    const existing = new Set(boxes.map((b) => b.code.toUpperCase()));
    let candidate = `${cleanPrefix}-${String(num).padStart(3, '0')}`;
    while (existing.has(candidate)) {
      num += 1;
      candidate = `${cleanPrefix}-${String(num).padStart(3, '0')}`;
    }
    return candidate;
  }, [boxes, prefix]);

  const [form, setForm] = useState({
    name: '',
    code: '',
    type: '紙箱',
    color: '#b45309',
    dimensions: '',
    capacity: '',
    destination: '新住所',
    location: '原住所',
    status: '尚未使用',
    caution: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (editingBox) {
      setForm({
        name: editingBox.name || '',
        code: editingBox.code || '',
        type: editingBox.type || '紙箱',
        color: editingBox.color || '#b45309',
        dimensions: editingBox.dimensions || '',
        capacity: editingBox.capacity ?? '',
        destination: editingBox.destination || '',
        location: editingBox.location || '',
        status: editingBox.status || '尚未使用',
        caution: editingBox.caution || '',
        notes: editingBox.notes || '',
      });
    } else {
      setForm({
        name: '',
        code: generateNextCode(),
        type: '紙箱',
        color: '#b45309',
        dimensions: '',
        capacity: '',
        destination: locations.find((l) => l.name === '新住所')?.name || locations[0]?.name || '',
        location: locations.find((l) => l.name === '原住所')?.name || locations[0]?.name || '',
        status: '尚未使用',
        caution: '',
        notes: '',
      });
    }
  }, [open, editingBox, generateNextCode, locations]);

  const validate = () => {
    const nextErr = {};
    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();
    if (!name) nextErr.name = '請輸入箱子名稱';
    if (!code) nextErr.code = '請輸入箱號';
    const dup = boxes.find((b) => b.id !== editingBox?.id && b.code.toUpperCase() === code);
    if (dup) nextErr.code = `箱號「${code}」已存在，請使用唯一箱號`;
    if (form.capacity !== '' && (Number.isNaN(Number(form.capacity)) || Number(form.capacity) < 0)) {
      nextErr.capacity = '容量或承重不得為負數';
    }
    setErrors(nextErr);
    return Object.keys(nextErr).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || !validate()) return;
    setSaving(true);
    try {
      const ok = await onSubmit(
        {
          name: form.name.trim(),
          code: form.code.trim().toUpperCase(),
          type: form.type,
          color: form.color,
          dimensions: form.dimensions.trim(),
          capacity: form.capacity === '' ? null : Number(form.capacity),
          destination: form.destination.trim(),
          location: form.location.trim(),
          status: form.status,
          caution: form.caution.trim(),
          notes: form.notes.trim(),
        },
        editingBox
      );
      if (ok) onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingBox ? '編輯箱子' : '新增箱子'}
      subtitle="系統會自動產生唯一箱號，您亦可手動調整"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              箱子名稱 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="例如：主臥冬季衣物箱"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
            {errors.name && <p className="text-xs text-rose-500">{errors.name}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">
              箱號 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
              placeholder="BF-001"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm font-mono uppercase"
            />
            {errors.code && <p className="text-xs text-rose-500">{errors.code}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">箱子類型</label>
            <select
              value={form.type}
              onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              {BOX_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">標籤識別色</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.color}
                onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
                className="h-10 w-14 rounded-lg cursor-pointer border border-slate-300 dark:border-slate-600"
              />
              <span className="text-xs font-mono text-slate-500">{form.color}</span>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">存放位置</label>
            <select
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="">未指定</option>
              {locations.map((l) => (
                <option key={l.id || l.name} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">搬運目的地</label>
            <select
              value={form.destination}
              onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="">未指定</option>
              {locations.map((l) => (
                <option key={l.id || l.name} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">箱子狀態</label>
            <select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              {BOX_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold">尺寸</label>
              <input
                type="text"
                value={form.dimensions}
                onChange={(e) => setForm((p) => ({ ...p, dimensions: e.target.value }))}
                placeholder="50x40x35cm"
                className="bf-input w-full px-3 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">承重（kg）</label>
              <input
                type="number"
                min="0"
                step="any"
                value={form.capacity}
                onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))}
                placeholder="20"
                className="bf-input w-full px-3 py-2.5 rounded-xl text-sm"
              />
              {errors.capacity && <p className="text-xs text-rose-500">{errors.capacity}</p>}
            </div>
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label className="text-xs font-semibold">注意事項</label>
            <input
              type="text"
              value={form.caution}
              onChange={(e) => setForm((p) => ({ ...p, caution: e.target.value }))}
              placeholder="例如：易碎請勿重壓、此面朝上"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label className="text-xs font-semibold">備註</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-700/70">
          <button type="button" onClick={onClose} className="bf-btn-secondary px-4 py-2.5 rounded-xl text-sm">
            取消
          </button>
          <button
            type="submit"
            disabled={saving}
            className="bf-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 disabled:opacity-60"
          >
            {saving && <RefreshCw className="w-4 h-4 animate-spin" />}
            {editingBox ? '儲存箱子' : '建立箱子'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ============================================================================
// 8. 各頁面視圖元件
// ============================================================================

function DashboardView({ items, boxes, activityLogs, darkMode, onNavigate, onOpenAddItem, onOpenAddBox }) {
  const stats = useMemo(() => {
    const todayStr = formatDate(Date.now());
    const totalItems = items.length;
    const totalBoxes = boxes.length;
    const todayItems = items.filter((i) => formatDate(i.createdAt) === todayStr).length;
    const packedItems = items.filter((i) => Boolean(i.boxId)).length;
    const unpackedItems = totalItems - packedItems;
    const sealedBoxes = boxes.filter((b) =>
      ['已封箱', '待搬運', '搬運中', '已送達', '已拆箱', '已完成'].includes(b.status)
    ).length;
    const readyBoxes = boxes.filter((b) => b.status === '待搬運').length;
    const rate = totalItems > 0 ? Math.round((packedItems / totalItems) * 100) : 0;

    return {
      totalItems,
      totalBoxes,
      todayItems,
      packedItems,
      unpackedItems,
      sealedBoxes,
      readyBoxes,
      rate,
    };
  }, [items, boxes]);

  const trendData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = formatDate(d.getTime());
      const label = `${d.getMonth() + 1}/${d.getDate()}`;
      const added = items.filter((it) => formatDate(it.createdAt) === key).length;
      const packed = items.filter((it) => it.boxId && formatDate(it.updatedAt || it.createdAt) === key).length;
      days.push({ date: label, 新增物品: added, 已裝箱: packed });
    }
    return days;
  }, [items]);

  const boxStatusData = useMemo(() => {
    const counts = {};
    boxes.forEach((b) => {
      counts[b.status] = (counts[b.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [boxes]);

  const categoryData = useMemo(() => {
    const counts = {};
    items.forEach((i) => {
      const cat = i.category || '其他';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, 數量]) => ({ name, 數量 }))
      .sort((a, b) => b.數量 - a.數量)
      .slice(0, 8);
  }, [items]);

  const locationData = useMemo(() => {
    const counts = {};
    boxes.forEach((b) => {
      const loc = b.location || '未指定';
      counts[loc] = (counts[loc] || 0) + 1;
    });
    return Object.entries(counts).map(([name, 箱數]) => ({ name, 箱數 }));
  }, [boxes]);

  const row1Cards = [
    { label: '總物品數量', value: stats.totalItems, icon: Package, color: 'from-amber-600 to-orange-500' },
    { label: '總箱子數量', value: stats.totalBoxes, icon: Box, color: 'from-teal-600 to-emerald-500' },
    { label: '今日新增物品', value: stats.todayItems, icon: Sparkles, color: 'from-indigo-600 to-blue-500' },
    { label: '已完成裝箱', value: stats.packedItems, icon: CheckCircle2, color: 'from-emerald-600 to-green-500' },
  ];

  const row2Cards = [
    { label: '尚未打包物品', value: stats.unpackedItems, icon: Layers, color: 'from-rose-600 to-pink-500' },
    { label: '已封箱數量', value: stats.sealedBoxes, icon: Lock, color: 'from-violet-600 to-purple-500' },
    { label: '待搬運箱子', value: stats.readyBoxes, icon: ClipboardCheck, color: 'from-sky-600 to-cyan-500' },
    { label: '整體打包完成率', value: stats.rate, suffix: '%', icon: TrendingUp, color: 'from-amber-700 to-yellow-500' },
  ];

  const axisColor = darkMode ? '#94a3b8' : '#64748b';
  const gridColor = darkMode ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.08)';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">打包總覽看板</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">即時同步 Firestore 真實統計數據</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenAddItem}
            className="bf-btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> 新增物品
          </button>
          <button
            type="button"
            onClick={onOpenAddBox}
            className="bf-btn-secondary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <Box className="w-4 h-4" /> 建立箱子
          </button>
        </div>
      </div>

      {/* 統計卡片兩排共八張 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[...row1Cards, ...row2Cards].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bf-glass bf-card-hover rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">{card.label}</p>
                <p className="text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight">
                  <AnimatedNumber value={card.value} suffix={card.suffix || ''} />
                </p>
              </div>
              <div
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br ${card.color} text-white flex items-center justify-center shadow-md shrink-0`}
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recharts 圖表區 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bf-glass rounded-2xl p-5">
          <h3 className="text-sm font-bold mb-4">近 7 日打包進度趨勢</h3>
          {items.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-12">尚無物品資料可繪製趨勢圖</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="date" stroke={axisColor} fontSize={12} />
                  <YAxis stroke={axisColor} fontSize={12} allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="新增物品" stroke="#b45309" fill="#b45309" fillOpacity={0.2} />
                  <Area type="monotone" dataKey="已裝箱" stroke="#0f766e" fill="#0f766e" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bf-glass rounded-2xl p-5">
          <h3 className="text-sm font-bold mb-4">箱子狀態分布</h3>
          {boxStatusData.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-12">尚未建立任何箱子</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={boxStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={86}
                    paddingAngle={3}
                  >
                    {boxStatusData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bf-glass rounded-2xl p-5">
          <h3 className="text-sm font-bold mb-4">物品分類統計</h3>
          {categoryData.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-12">尚無物品分類數據</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" stroke={axisColor} fontSize={12} />
                  <YAxis stroke={axisColor} fontSize={12} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="數量" fill="#b45309" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bf-glass rounded-2xl p-5">
          <h3 className="text-sm font-bold mb-4">各存放位置箱子分布</h3>
          {locationData.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-12">尚無位置箱數數據</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={locationData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis type="number" stroke={axisColor} fontSize={12} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" stroke={axisColor} fontSize={12} width={72} />
                  <Tooltip />
                  <Bar dataKey="箱數" fill="#0f766e" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* 最近操作紀錄 */}
      <div className="bf-glass rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold">最近操作紀錄</h3>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline"
          >
            前往裝箱進度 →
          </button>
        </div>
        {activityLogs.length === 0 ? (
          <p className="text-sm text-slate-400 py-4 text-center">目前尚無操作紀錄</p>
        ) : (
          <div className="divide-y divide-slate-200/60 dark:divide-slate-700/60">
            {activityLogs.slice(0, 8).map((log) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 mr-2">
                    {log.action}
                  </span>
                  <span className="truncate">{log.detail}</span>
                </div>
                <span className="text-xs text-slate-400 shrink-0">{formatDateTime(log.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ItemsView({
  items,
  boxes,
  categories,
  locations,
  globalSearch,
  onAdd,
  onEdit,
  onDelete,
  onViewDetail,
  onMoveItem,
  onBatchUpdateStatus,
  onOpenScanner,
}) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [locFilter, setLocFilter] = useState('');
  const [fragileOnly, setFragileOnly] = useState(false);
  const [valuableOnly, setValuableOnly] = useState(false);
  const [showAdvFilter, setShowAdvFilter] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minWeight, setMinWeight] = useState('');
  const [maxWeight, setMaxWeight] = useState('');
  const [sortBy, setSortBy] = useState('createdAt_desc');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [batchStatus, setBatchStatus] = useState('已裝箱');

  const pageSize = 10;

  const boxMap = useMemo(() => {
    const m = {};
    boxes.forEach((b) => {
      m[b.id] = b;
    });
    return m;
  }, [boxes]);

  const filtered = useMemo(() => {
    const q = `${search} ${globalSearch}`.trim().toLowerCase();
    return items
      .filter((it) => {
        if (q) {
          const box = boxMap[it.boxId];
          const hay = `${it.name} ${it.category} ${it.location} ${it.notes || ''} ${box?.code || ''} ${box?.name || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (catFilter && it.category !== catFilter) return false;
        if (statusFilter && it.status !== statusFilter) return false;
        if (locFilter && it.location !== locFilter) return false;
        if (fragileOnly && !it.isFragile) return false;
        if (valuableOnly && !it.isValuable) return false;
        if (dateFrom && formatDate(it.createdAt) < dateFrom) return false;
        if (dateTo && formatDate(it.createdAt) > dateTo) return false;
        if (minPrice !== '' && (it.price === null || it.price === undefined || Number(it.price) < Number(minPrice))) {
          return false;
        }
        if (maxPrice !== '' && (it.price === null || it.price === undefined || Number(it.price) > Number(maxPrice))) {
          return false;
        }
        if (minWeight !== '' && (it.weight === null || it.weight === undefined || Number(it.weight) < Number(minWeight))) {
          return false;
        }
        if (maxWeight !== '' && (it.weight === null || it.weight === undefined || Number(it.weight) > Number(maxWeight))) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'createdAt_desc') return (b.createdAt || 0) - (a.createdAt || 0);
        if (sortBy === 'createdAt_asc') return (a.createdAt || 0) - (b.createdAt || 0);
        if (sortBy === 'name_asc') return (a.name || '').localeCompare(b.name || '');
        if (sortBy === 'qty_desc') return (Number(b.quantity) || 0) - (Number(a.quantity) || 0);
        return 0;
      });
  }, [
    items,
    search,
    globalSearch,
    catFilter,
    statusFilter,
    locFilter,
    fragileOnly,
    valuableOnly,
    dateFrom,
    dateTo,
    minPrice,
    maxPrice,
    minWeight,
    maxWeight,
    sortBy,
    boxMap,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const clearFilters = () => {
    setSearch('');
    setCatFilter('');
    setStatusFilter('');
    setLocFilter('');
    setFragileOnly(false);
    setValuableOnly(false);
    setDateFrom('');
    setDateTo('');
    setMinPrice('');
    setMaxPrice('');
    setMinWeight('');
    setMaxWeight('');
    setPage(1);
  };

  const hasActiveFilter = Boolean(
    search ||
      catFilter ||
      statusFilter ||
      locFilter ||
      fragileOnly ||
      valuableOnly ||
      dateFrom ||
      dateTo ||
      minPrice !== '' ||
      maxPrice !== '' ||
      minWeight !== '' ||
      maxWeight !== ''
  );

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBatchApply = async () => {
    if (selectedIds.length === 0) return;
    await onBatchUpdateStatus(selectedIds, batchStatus);
    setSelectedIds([]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">物品管理</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">共 {filtered.length} 項符合條件的物品</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenScanner}
            className="bf-btn-secondary px-3.5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <QrCode className="w-4 h-4" /> 掃描箱號
          </button>
          <button
            type="button"
            onClick={onAdd}
            className="bf-btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> 新增物品
          </button>
        </div>
      </div>

      {/* 搜尋與篩選列 */}
      <div className="bf-glass rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="搜尋物品名稱、箱號、備註..."
              className="bf-input w-full pl-9 pr-3 py-2 rounded-xl text-sm"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => {
              setCatFilter(e.target.value);
              setPage(1);
            }}
            className="bf-input px-3 py-2 rounded-xl text-sm"
          >
            <option value="">全部分類</option>
            {categories.map((c) => (
              <option key={c.id || c.name} value={c.name}>
                {c.icon} {c.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="bf-input px-3 py-2 rounded-xl text-sm"
          >
            <option value="">全部狀態</option>
            {ITEM_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={locFilter}
            onChange={(e) => {
              setLocFilter(e.target.value);
              setPage(1);
            }}
            className="bf-input px-3 py-2 rounded-xl text-sm"
          >
            <option value="">全部位置</option>
            {locations.map((l) => (
              <option key={l.id || l.name} value={l.name}>
                {l.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bf-input px-3 py-1.5 rounded-xl text-xs font-semibold"
          >
            <option value="createdAt_desc">最新建立優先</option>
            <option value="createdAt_asc">最早建立優先</option>
            <option value="name_asc">名稱 A-Z</option>
            <option value="qty_desc">數量由多到少</option>
          </select>

          <button
            type="button"
            onClick={() => setFragileOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
              fragileOnly
                ? 'bg-rose-500/15 border-rose-500 text-rose-500'
                : 'border-slate-300 dark:border-slate-700 text-slate-500'
            }`}
          >
            🫧 易碎
          </button>

          <button
            type="button"
            onClick={() => setValuableOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
              valuableOnly
                ? 'bg-amber-500/15 border-amber-500 text-amber-600'
                : 'border-slate-300 dark:border-slate-700 text-slate-500'
            }`}
          >
            💎 貴重
          </button>

          <button
            type="button"
            onClick={() => setShowAdvFilter((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1 transition ${
              showAdvFilter
                ? 'bg-amber-500/15 border-amber-600 text-amber-700 dark:text-amber-300'
                : 'border-slate-300 dark:border-slate-700 text-slate-500'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {showAdvFilter ? '收合區間篩選' : '進階區間篩選'}
          </button>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-amber-600 hover:underline px-2"
            >
              清除篩選
            </button>
          )}
        </div>

        {showAdvFilter && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-500">建立日期區間</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="bf-input w-full px-2.5 py-1.5 rounded-lg text-xs"
                />
                <span className="text-xs text-slate-400">~</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="bf-input w-full px-2.5 py-1.5 rounded-lg text-xs"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-500">估計價值區間（元）</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="0"
                  placeholder="最低"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="bf-input w-full px-2.5 py-1.5 rounded-lg text-xs"
                />
                <span className="text-xs text-slate-400">~</span>
                <input
                  type="number"
                  min="0"
                  placeholder="最高"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="bf-input w-full px-2.5 py-1.5 rounded-lg text-xs"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-500">重量區間（kg）</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="最輕"
                  value={minWeight}
                  onChange={(e) => setMinWeight(e.target.value)}
                  className="bf-input w-full px-2.5 py-1.5 rounded-lg text-xs"
                />
                <span className="text-xs text-slate-400">~</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="最重"
                  value={maxWeight}
                  onChange={(e) => setMaxWeight(e.target.value)}
                  className="bf-input w-full px-2.5 py-1.5 rounded-lg text-xs"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 批次操作列 */}
      {selectedIds.length > 0 && (
        <div className="bf-glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-amber-500/40">
          <span className="text-sm font-semibold">已選取 {selectedIds.length} 件物品</span>
          <div className="flex items-center gap-2">
            <select
              value={batchStatus}
              onChange={(e) => setBatchStatus(e.target.value)}
              className="bf-input px-3 py-1.5 rounded-xl text-xs"
            >
              {ITEM_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleBatchApply}
              className="bf-btn-primary px-3.5 py-1.5 rounded-xl text-xs font-bold"
            >
              批次更新狀態
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs text-slate-500 hover:underline px-2"
            >
              取消選取
            </button>
          </div>
        </div>
      )}

      {/* 物品表格 */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="尚未建立符合條件的物品"
          description="您可以立即新增物品並指派至對應箱子，隨時掌握每一件物品的位置。"
          actionLabel="新增第一件物品"
          onAction={onAdd}
        />
      ) : (
        <div className="bf-glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-200/70 dark:border-slate-700/70 text-xs uppercase text-slate-500">
                  <th className="py-3.5 px-4 w-10">
                    <input
                      type="checkbox"
                      checked={pageItems.length > 0 && pageItems.every((i) => selectedIds.includes(i.id))}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIds(Array.from(new Set([...selectedIds, ...pageItems.map((i) => i.id)])));
                        } else {
                          setSelectedIds(selectedIds.filter((id) => !pageItems.some((i) => i.id === id)));
                        }
                      }}
                    />
                  </th>
                  <th className="py-3.5 px-3">物品名稱</th>
                  <th className="py-3.5 px-3">分類</th>
                  <th className="py-3.5 px-3">數量</th>
                  <th className="py-3.5 px-3">所屬箱子</th>
                  <th className="py-3.5 px-3">存放位置</th>
                  <th className="py-3.5 px-3">打包狀態</th>
                  <th className="py-3.5 px-4 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-700/60 text-sm">
                {pageItems.map((it) => {
                  const box = boxMap[it.boxId];
                  return (
                    <tr key={it.id} className="hover:bg-amber-500/5 transition">
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(it.id)}
                          onChange={() => toggleSelect(it.id)}
                        />
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold flex items-center gap-1.5">
                          <span>{it.name}</span>
                          {it.isFragile && <span title="易碎">🫧</span>}
                          {it.isValuable && <span title="貴重">💎</span>}
                        </div>
                        <div className="text-xs text-slate-400">{formatDate(it.createdAt)}</div>
                      </td>
                      <td className="py-3 px-3">{it.category || '其他'}</td>
                      <td className="py-3 px-3 font-medium">
                        {it.quantity} {it.unit || '件'}
                      </td>
                      <td className="py-3 px-3">
                        {box ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-mono font-bold bg-teal-500/15 text-teal-700 dark:text-teal-300">
                            {box.code}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">未裝箱</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs">{it.location || '-'}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClass(it.status)}`}>
                          {it.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onViewDetail(it)}
                            className="p-2 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60"
                            title="查看詳情"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveItem(it)}
                            className="p-2 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60 text-teal-600"
                            title="移動至其他箱子"
                          >
                            <ArrowRightLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(it)}
                            className="p-2 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60 text-amber-600"
                            title="編輯"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(it)}
                            className="p-2 rounded-lg hover:bg-rose-500/15 text-rose-500"
                            title="刪除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200/70 dark:border-slate-700/70 text-xs">
              <span className="text-slate-500">
                第 {safePage} / {totalPages} 頁（共 {filtered.length} 筆）
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="bf-btn-secondary px-3 py-1.5 rounded-lg disabled:opacity-40"
                >
                  上一頁
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="bf-btn-secondary px-3 py-1.5 rounded-lg disabled:opacity-40"
                >
                  下一頁
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BoxesView({
  boxes,
  items,
  globalSearch,
  onAdd,
  onEdit,
  onDelete,
  onSelectBox,
  onUpdateBoxStatus,
  onPrintLabel,
  onOpenScanner,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const itemCountByBox = useMemo(() => {
    const map = {};
    items.forEach((it) => {
      if (it.boxId) map[it.boxId] = (map[it.boxId] || 0) + 1;
    });
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const q = `${search} ${globalSearch}`.trim().toLowerCase();
    return boxes.filter((b) => {
      if (statusFilter && b.status !== statusFilter) return false;
      if (q) {
        const hay = `${b.code} ${b.name} ${b.type} ${b.destination || ''} ${b.location || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [boxes, search, globalSearch, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">箱子管理</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">共 {filtered.length} 個箱子</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenScanner}
            className="bf-btn-secondary px-3.5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <QrCode className="w-4 h-4" /> 掃描箱號
          </button>
          <button
            type="button"
            onClick={onAdd}
            className="bf-btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> 建立新箱子
          </button>
        </div>
      </div>

      <div className="bf-glass rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜尋箱號、箱子名稱、目的地..."
            className="bf-input w-full pl-9 pr-3 py-2 rounded-xl text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bf-input px-3.5 py-2 rounded-xl text-sm"
        >
          <option value="">全部箱子狀態</option>
          {BOX_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Box}
          title="尚未建立任何箱子"
          description="建立您的第一個箱子，系統將自動產生唯一箱號與可列印標籤。"
          actionLabel="建立第一個箱子"
          onAction={onAdd}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((box) => {
            const count = itemCountByBox[box.id] || 0;
            return (
              <div key={box.id} className="bf-glass bf-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: box.color || '#b45309' }}
                      />
                      <span className="font-mono text-sm font-extrabold tracking-wider">{box.code}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-500/10">{box.type}</span>
                    </div>
                    <h3 className="text-base font-bold truncate">{box.name}</h3>
                    <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                      <p>物品數量：{count} 件</p>
                      <p>
                        位置：{box.location || '未指定'} → 目的地：{box.destination || '未指定'}
                      </p>
                      <p>建立日期：{formatDate(box.createdAt)}</p>
                    </div>
                  </div>
                  <BoxCodeVisualQR code={box.code} size={74} />
                </div>

                {box.caution && (
                  <div className="text-xs px-3 py-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-300 font-medium">
                    ⚠️ {box.caution}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-700/70">
                  <select
                    value={box.status}
                    onChange={(e) => onUpdateBoxStatus(box, e.target.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border-0 cursor-pointer ${getStatusBadgeClass(box.status)}`}
                  >
                    {BOX_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSelectBox(box)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25"
                    >
                      箱內清單
                    </button>
                    <button
                      type="button"
                      onClick={() => onPrintLabel(box)}
                      className="p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60"
                      title="列印標籤"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(box)}
                      className="p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60 text-amber-600"
                      title="編輯"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(box)}
                      className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-500"
                      title="刪除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CategoriesView({ categories, items, locations, onSaveCategory, onDeleteCategory, addToast }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', icon: '📦', color: '#b45309', description: '', defaultLocation: '' });

  const openModal = (cat = null) => {
    setEditing(cat);
    if (cat) {
      setForm({
        name: cat.name || '',
        icon: cat.icon || '📦',
        color: cat.color || '#b45309',
        description: cat.description || '',
        defaultLocation: cat.defaultLocation || '',
      });
    } else {
      setForm({ name: '', icon: '📦', color: '#b45309', description: '', defaultLocation: locations[0]?.name || '' });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) {
      addToast('請輸入分類名稱', 'error');
      return;
    }
    const ok = await onSaveCategory({ ...form, name, description: form.description.trim() }, editing);
    if (ok) setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">分類管理</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">管理物品分類、代表圖示與預設位置</p>
        </div>
        <button
          type="button"
          onClick={() => openModal(null)}
          className="bf-btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> 新增分類
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const count = items.filter((i) => i.category === cat.name).length;
          return (
            <div key={cat.id} className="bf-glass bf-card-hover rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl shadow-sm"
                    style={{ backgroundColor: `${cat.color || '#b45309'}22` }}
                  >
                    {cat.icon || '📦'}
                  </div>
                  <div>
                    <h3 className="font-bold text-base">{cat.name}</h3>
                    <p className="text-xs text-slate-500">{count} 件物品</p>
                  </div>
                </div>
                <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: cat.color || '#b45309' }} />
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">{cat.description || '無分類說明'}</p>
              {cat.defaultLocation && (
                <p className="text-xs text-teal-600 dark:text-teal-400">預設位置：{cat.defaultLocation}</p>
              )}

              <div className="flex justify-end gap-1 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                <button
                  type="button"
                  onClick={() => openModal(cat)}
                  className="p-2 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60 text-amber-600"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat, count)}
                  className="p-2 rounded-lg hover:bg-rose-500/15 text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? '編輯分類' : '新增分類'} size="sm">
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-semibold">分類名稱 *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold">代表圖示 (Emoji)</label>
              <input
                type="text"
                value={form.icon}
                onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))}
                className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">分類顏色</label>
              <input
                type="color"
                value={form.color}
                onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
                className="h-10 w-full rounded-xl cursor-pointer"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">預設存放位置</label>
            <select
              value={form.defaultLocation}
              onChange={(e) => setForm((p) => ({ ...p, defaultLocation: e.target.value }))}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="">不指定</option>
              {locations.map((l) => (
                <option key={l.id || l.name} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">說明</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="bf-btn-secondary px-4 py-2 rounded-xl text-sm">
              取消
            </button>
            <button type="submit" className="bf-btn-primary px-5 py-2 rounded-xl text-sm font-bold">
              儲存
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function LocationsView({ locations, boxes, items, onSaveLocation, onDeleteLocation, addToast }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [form, setForm] = useState({ name: '', color: '#0f766e', description: '' });

  const openModal = (loc = null) => {
    setEditing(loc);
    setForm(
      loc
        ? { name: loc.name || '', color: loc.color || '#0f766e', description: loc.description || '' }
        : { name: '', color: '#0f766e', description: '' }
    );
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) {
      addToast('請輸入位置名稱', 'error');
      return;
    }
    const ok = await onSaveLocation({ ...form, name, description: form.description.trim() }, editing);
    if (ok) setModalOpen(false);
  };

  const locBoxes = selectedLoc
    ? boxes.filter((b) => b.location === selectedLoc.name || b.destination === selectedLoc.name)
    : [];
  const locItems = selectedLoc ? items.filter((i) => i.location === selectedLoc.name) : [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">位置與目的地管理</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">查看各區域存放的箱子與物品</p>
        </div>
        <button
          type="button"
          onClick={() => openModal(null)}
          className="bf-btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> 新增位置
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {locations.map((loc) => {
          const bCount = boxes.filter((b) => b.location === loc.name || b.destination === loc.name).length;
          const iCount = items.filter((i) => i.location === loc.name).length;
          return (
            <div key={loc.id} className="bf-glass bf-card-hover rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: loc.color || '#0f766e' }} />
                    <h3 className="font-bold text-base">{loc.name}</h3>
                  </div>
                  <MapPin className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-xs text-slate-500 mt-1.5">{loc.description || '無說明'}</p>
                <div className="flex gap-3 mt-3 text-xs font-semibold">
                  <span className="px-2 py-1 rounded-lg bg-teal-500/15 text-teal-700 dark:text-teal-300">
                    {bCount} 箱
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    {iCount} 件物品
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                <button
                  type="button"
                  onClick={() => setSelectedLoc(loc)}
                  className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                >
                  查看關聯項目
                </button>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openModal(loc)}
                    className="p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60 text-amber-600"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteLocation(loc)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? '編輯位置' : '新增位置'} size="sm">
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-semibold">位置名稱 *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">標記顏色</label>
            <input
              type="color"
              value={form.color}
              onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
              className="h-10 w-full rounded-xl cursor-pointer"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">說明</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="bf-btn-secondary px-4 py-2 rounded-xl text-sm">
              取消
            </button>
            <button type="submit" className="bf-btn-primary px-5 py-2 rounded-xl text-sm font-bold">
              儲存
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(selectedLoc)}
        onClose={() => setSelectedLoc(null)}
        title={`位置關聯清單：${selectedLoc?.name || ''}`}
      >
        <div className="space-y-4">
          <div>
            <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">關聯箱子（{locBoxes.length}）</h4>
            {locBoxes.length === 0 ? (
              <p className="text-xs text-slate-400">無關聯箱子</p>
            ) : (
              <div className="space-y-1.5">
                {locBoxes.map((b) => (
                  <div key={b.id} className="p-2.5 rounded-xl bg-slate-500/5 flex justify-between text-sm">
                    <span>
                      <strong className="font-mono mr-2">{b.code}</strong>
                      {b.name}
                    </span>
                    <span className="text-xs text-slate-500">{b.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">關聯物品（{locItems.length}）</h4>
            {locItems.length === 0 ? (
              <p className="text-xs text-slate-400">無關聯物品</p>
            ) : (
              <div className="space-y-1.5">
                {locItems.map((i) => (
                  <div key={i.id} className="p-2.5 rounded-xl bg-slate-500/5 flex justify-between text-sm">
                    <span>
                      {i.name}（{i.quantity} {i.unit}）
                    </span>
                    <span className="text-xs text-slate-500">{i.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}

function PackingProgressView({ items, boxes, packingRecords, onPackItem, onUpdateBoxStatus }) {
  const [selectedItemId, setSelectedItemId] = useState('');
  const [selectedBoxId, setSelectedBoxId] = useState('');
  const [packing, setPacking] = useState(false);

  const unpackedItems = useMemo(() => items.filter((i) => !i.boxId), [items]);
  const packedCount = items.length - unpackedItems.length;
  const percent = items.length > 0 ? Math.round((packedCount / items.length) * 100) : 0;

  const handleQuickPack = async (e) => {
    e.preventDefault();
    if (!selectedItemId || !selectedBoxId || packing) return;
    setPacking(true);
    try {
      const ok = await onPackItem(selectedItemId, selectedBoxId);
      if (ok) setSelectedItemId('');
    } finally {
      setPacking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">裝箱與打包進度</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">快速指派物品入箱並追蹤整體封箱與搬運狀態</p>
      </div>

      {/* 總進度條 */}
      <div className="bf-glass rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold">整體物品裝箱完成度</span>
          <span className="text-xl font-extrabold text-amber-600 dark:text-amber-400">{percent}%</span>
        </div>
        <div className="w-full h-3.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-600 to-teal-500 transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-slate-500">
          <span>未裝箱：{unpackedItems.length} 件</span>
          <span>已裝箱：{packedCount} 件</span>
          <span>總箱數：{boxes.length} 箱</span>
          <span>已封箱：{boxes.filter((b) => b.status === '已封箱').length} 箱</span>
          <span>已完成：{boxes.filter((b) => b.status === '已完成').length} 箱</span>
        </div>
      </div>

      {/* 快速裝箱工作台 */}
      <div className="bf-glass rounded-2xl p-5 space-y-4">
        <h3 className="text-base font-bold">快速裝箱指派</h3>
        <form onSubmit={handleQuickPack} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={selectedItemId}
            onChange={(e) => setSelectedItemId(e.target.value)}
            className="bf-input px-3.5 py-2.5 rounded-xl text-sm"
          >
            <option value="">選擇尚未裝箱的物品（{unpackedItems.length}）</option>
            {unpackedItems.map((it) => (
              <option key={it.id} value={it.id}>
                {it.name}（{it.quantity} {it.unit}）
              </option>
            ))}
          </select>

          <select
            value={selectedBoxId}
            onChange={(e) => setSelectedBoxId(e.target.value)}
            className="bf-input px-3.5 py-2.5 rounded-xl text-sm"
          >
            <option value="">選擇目標箱子</option>
            {boxes.map((b) => (
              <option key={b.id} value={b.id}>
                [{b.code}] {b.name}（{b.status}）
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={!selectedItemId || !selectedBoxId || packing}
            className="bf-btn-primary px-4 py-2.5 rounded-xl text-sm font-bold disabled:opacity-50"
          >
            {packing ? '同步中...' : '確認放入箱子'}
          </button>
        </form>
      </div>

      {/* 各箱狀態快捷封箱列表 */}
      <div className="bf-glass rounded-2xl p-5 space-y-3">
        <h3 className="text-base font-bold">箱子封箱與搬運流水線</h3>
        {boxes.length === 0 ? (
          <p className="text-sm text-slate-400">尚未建立任何箱子</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {boxes.map((b) => {
              const count = items.filter((i) => i.boxId === b.id).length;
              return (
                <div key={b.id} className="p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">
                      <span className="font-mono text-amber-600 dark:text-amber-400 mr-1.5">{b.code}</span>
                      {b.name}
                    </p>
                    <p className="text-xs text-slate-500">箱內 {count} 件物品 · 目前：{b.status}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {b.status !== '已封箱' && b.status !== '已完成' && (
                      <button
                        type="button"
                        onClick={() => onUpdateBoxStatus(b, '已封箱')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-violet-500/15 text-violet-700 dark:text-violet-300 hover:bg-violet-500/25"
                      >
                        標記封箱
                      </button>
                    )}
                    {b.status !== '已完成' && (
                      <button
                        type="button"
                        onClick={() => onUpdateBoxStatus(b, '已完成')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25"
                      >
                        完成
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 打包異動紀錄 */}
      <div className="bf-glass rounded-2xl p-5 space-y-3">
        <h3 className="text-base font-bold">打包與搬運狀態紀錄</h3>
        {packingRecords.length === 0 ? (
          <p className="text-sm text-slate-400">尚無打包狀態異動紀錄</p>
        ) : (
          <div className="divide-y divide-slate-200/60 dark:divide-slate-700/60">
            {packingRecords.slice(0, 12).map((rec) => (
              <div key={rec.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                <div>
                  <span className="font-semibold mr-2">{rec.title || rec.type}</span>
                  <span className="text-xs text-slate-500">{rec.detail}</span>
                </div>
                <span className="text-xs text-slate-400 shrink-0">{formatDateTime(rec.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CalendarView({ items, boxes, packingRecords, onAddEvent }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => formatDate(Date.now()));
  const [eventTitle, setEventTitle] = useState('');
  const [eventType, setEventType] = useState('搬運日期');

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const eventsByDate = useMemo(() => {
    const map = {};
    const push = (dateStr, ev) => {
      if (!dateStr || dateStr === '-') return;
      if (!map[dateStr]) map[dateStr] = [];
      map[dateStr].push(ev);
    };
    items.forEach((it) => push(formatDate(it.createdAt), { type: '物品新增', label: it.name, color: '#b45309' }));
    boxes.forEach((b) => push(formatDate(b.updatedAt || b.createdAt), { type: `箱子(${b.status})`, label: `${b.code} ${b.name}`, color: '#0f766e' }));
    packingRecords.forEach((r) =>
      push(r.eventDate || formatDate(r.createdAt), { type: r.type || '打包活動', label: r.title || r.detail, color: '#6366f1' })
    );
    return map;
  }, [items, boxes, packingRecords]);

  const handleAddCustomEvent = async (e) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;
    const ok = await onAddEvent({
      type: eventType,
      title: eventTitle.trim(),
      detail: `${selectedDate} · ${eventType}`,
      eventDate: selectedDate,
    });
    if (ok) setEventTitle('');
  };

  const selectedEvents = eventsByDate[selectedDate] || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">打包行事曆</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">檢視每日打包進度並排程搬運里程碑</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="bf-btn-secondary p-2 rounded-xl"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-bold text-sm min-w-[110px] text-center">
            {year} 年 {month + 1} 月
          </span>
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="bf-btn-secondary p-2 rounded-xl"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bf-glass rounded-2xl p-4">
          <div className="grid grid-cols-7 text-center text-xs font-bold text-slate-500 pb-2">
            {['日', '一', '二', '三', '四', '五', '六'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="h-16 sm:h-20 rounded-xl" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const evs = eventsByDate[dateStr] || [];
              const isSelected = selectedDate === dateStr;
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setSelectedDate(dateStr)}
                  className={`h-16 sm:h-20 p-1.5 rounded-xl border text-left flex flex-col justify-between transition ${
                    isSelected
                      ? 'border-amber-600 bg-amber-500/15'
                      : 'border-slate-200/60 dark:border-slate-700/60 hover:bg-slate-500/5'
                  }`}
                >
                  <span className="text-xs font-bold">{day}</span>
                  <div className="flex flex-wrap gap-1">
                    {evs.slice(0, 4).map((ev, i) => (
                      <span key={i} className="w-2 h-2 rounded-full" style={{ backgroundColor: ev.color }} />
                    ))}
                    {evs.length > 4 && <span className="text-[10px] text-slate-400">+{evs.length - 4}</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bf-glass rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="font-bold text-base">{selectedDate} 事件清單</h3>
            <p className="text-xs text-slate-500">共 {selectedEvents.length} 筆紀錄</p>
          </div>

          <form onSubmit={handleAddCustomEvent} className="space-y-2 pb-3 border-b border-slate-200/70 dark:border-slate-700/70">
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="bf-input w-full px-3 py-2 rounded-xl text-xs"
            >
              {['開始整理', '打包日期', '封箱日期', '搬運日期', '預計抵達', '拆箱日期', '其他活動'].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="text"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="新增當日活動備忘..."
                className="bf-input flex-1 px-3 py-2 rounded-xl text-xs"
              />
              <button type="submit" className="bf-btn-primary px-3 py-2 rounded-xl text-xs font-bold">
                新增
              </button>
            </div>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto">
            {selectedEvents.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">當日尚無打包或搬運紀錄</p>
            ) : (
              selectedEvents.map((ev, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-slate-500/5 flex items-center gap-2.5 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: ev.color }} />
                  <div className="min-w-0">
                    <p className="font-bold">{ev.type}</p>
                    <p className="text-slate-500 truncate">{ev.label}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportsView({ items, boxes, categories, addToast, onPrintPackingPDF, onPrintAllLabels }) {
  const boxMap = useMemo(() => {
    const m = {};
    boxes.forEach((b) => {
      m[b.id] = b;
    });
    return m;
  }, [boxes]);

  const handleExportItemsExcel = () => {
    const rows = items.map((it) => [
      it.name,
      it.category || '其他',
      `${it.quantity} ${it.unit || '件'}`,
      boxMap[it.boxId]?.code || '未裝箱',
      it.location || '',
      it.status,
      it.isFragile ? '是' : '否',
      it.isValuable ? '是' : '否',
      it.notes || '',
    ]);
    exportCSV(
      'BoxFlow_完整物品清單',
      ['物品名稱', '分類', '數量', '所屬箱號', '存放位置', '打包狀態', '易碎', '貴重', '備註'],
      rows
    );
    addToast('已匯出完整物品清單 Excel (CSV)', 'success');
  };

  const handleExportBoxesExcel = () => {
    const rows = boxes.map((b) => [
      b.code,
      b.name,
      b.type,
      items.filter((i) => i.boxId === b.id).length,
      b.location || '',
      b.destination || '',
      b.status,
      b.caution || '',
      formatDate(b.createdAt),
    ]);
    exportCSV(
      'BoxFlow_箱子清單',
      ['箱號', '箱子名稱', '類型', '物品數', '存放位置', '目的地', '狀態', '注意事項', '建立日期'],
      rows
    );
    addToast('已匯出箱子清單 Excel (CSV)', 'success');
  };

  const handleExportCategoryReport = () => {
    const rows = categories.map((c) => {
      const catItems = items.filter((i) => i.category === c.name);
      const packed = catItems.filter((i) => Boolean(i.boxId)).length;
      return [
        c.name,
        catItems.length,
        packed,
        catItems.length - packed,
        catItems.length > 0 ? `${Math.round((packed / catItems.length) * 100)}%` : '0%',
      ];
    });
    exportCSV('BoxFlow_分類統計報表', ['分類名稱', '物品總數', '已裝箱數', '未裝箱數', '裝箱率'], rows);
    addToast('已匯出分類統計報表', 'success');
  };

  const handleExportProgressReport = () => {
    const packedItems = items.filter((i) => Boolean(i.boxId)).length;
    const unpackedItems = items.length - packedItems;
    const sealedBoxes = boxes.filter((b) =>
      ['已封箱', '待搬運', '搬運中', '已送達', '已拆箱', '已完成'].includes(b.status)
    ).length;
    const rate = items.length > 0 ? `${Math.round((packedItems / items.length) * 100)}%` : '0%';
    exportCSV(
      'BoxFlow_打包進度報表',
      ['統計指標', '數值', '說明'],
      [
        ['總物品數量', items.length, '全部建立之物品'],
        ['已裝箱物品數', packedItems, '已指派至箱子'],
        ['尚未打包物品數', unpackedItems, '尚未裝箱'],
        ['總箱子數量', boxes.length, '全部建立之箱子'],
        ['已封箱箱子數', sealedBoxes, '已封箱及後續階段'],
        ['整體打包完成率', rate, `統計時間：${formatDateTime(Date.now())}`],
      ]
    );
    addToast('已匯出打包進度報表', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">統計報表與匯出中心</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">一鍵匯出 Excel 清單、A4 裝箱清單 PDF 與箱號標籤</p>
      </div>

      <div className="bf-glass rounded-2xl p-5 space-y-4">
        <h3 className="text-base font-bold">Excel / CSV 與列印工具</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={handleExportItemsExcel}
            className="bf-btn-secondary p-4 rounded-xl text-left flex items-center gap-3 hover:border-amber-500 transition"
          >
            <FileSpreadsheet className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-sm font-bold">匯出完整物品清單 Excel</p>
              <p className="text-xs text-slate-500">含分類、箱號、狀態與備註</p>
            </div>
          </button>

          <button
            type="button"
            onClick={handleExportBoxesExcel}
            className="bf-btn-secondary p-4 rounded-xl text-left flex items-center gap-3 hover:border-amber-500 transition"
          >
            <Download className="w-5 h-5 text-teal-600 shrink-0" />
            <div>
              <p className="text-sm font-bold">匯出箱子清單 Excel</p>
              <p className="text-xs text-slate-500">含箱號、目的地與注意事項</p>
            </div>
          </button>

          <button
            type="button"
            onClick={handleExportCategoryReport}
            className="bf-btn-secondary p-4 rounded-xl text-left flex items-center gap-3 hover:border-amber-500 transition"
          >
            <FileText className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-sm font-bold">匯出分類統計報表</p>
              <p className="text-xs text-slate-500">各分類裝箱進度統計</p>
            </div>
          </button>

          <button
            type="button"
            onClick={handleExportProgressReport}
            className="bf-btn-secondary p-4 rounded-xl text-left flex items-center gap-3 hover:border-amber-500 transition"
          >
            <TrendingUp className="w-5 h-5 text-sky-600 shrink-0" />
            <div>
              <p className="text-sm font-bold">匯出打包進度報表</p>
              <p className="text-xs text-slate-500">整體完成率與箱數摘要</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onPrintPackingPDF}
            className="bf-btn-secondary p-4 rounded-xl text-left flex items-center gap-3 hover:border-amber-500 transition"
          >
            <Printer className="w-5 h-5 text-indigo-600 shrink-0" />
            <div>
              <p className="text-sm font-bold">匯出 / 列印裝箱清單 PDF</p>
              <p className="text-xs text-slate-500">依箱號分頁 A4 排版</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onPrintAllLabels}
            className="bf-btn-secondary p-4 rounded-xl text-left flex items-center gap-3 hover:border-amber-500 transition"
          >
            <QrCode className="w-5 h-5 text-rose-500 shrink-0" />
            <div>
              <p className="text-sm font-bold">列印所有箱號標籤</p>
              <p className="text-xs text-slate-500">A4 標籤貼紙格式</p>
            </div>
          </button>
        </div>
      </div>

      {/* 分類統計總表 */}
      <div className="bf-glass rounded-2xl p-5 overflow-x-auto">
        <h3 className="text-base font-bold mb-3">各分類裝箱統計表</h3>
        <table className="w-full text-left text-sm min-w-[500px]">
          <thead>
            <tr className="border-b border-slate-200/70 dark:border-slate-700/70 text-xs text-slate-500">
              <th className="py-2.5 px-3">分類</th>
              <th className="py-2.5 px-3">物品總數</th>
              <th className="py-2.5 px-3">已裝箱</th>
              <th className="py-2.5 px-3">未裝箱</th>
              <th className="py-2.5 px-3">裝箱率</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60 dark:divide-slate-700/60">
            {categories.map((c) => {
              const catItems = items.filter((i) => i.category === c.name);
              const packed = catItems.filter((i) => Boolean(i.boxId)).length;
              const rate = catItems.length > 0 ? Math.round((packed / catItems.length) * 100) : 0;
              return (
                <tr key={c.id || c.name}>
                  <td className="py-2.5 px-3 font-semibold">
                    {c.icon} {c.name}
                  </td>
                  <td className="py-2.5 px-3">{catItems.length}</td>
                  <td className="py-2.5 px-3 text-emerald-600 font-semibold">{packed}</td>
                  <td className="py-2.5 px-3 text-amber-600">{catItems.length - packed}</td>
                  <td className="py-2.5 px-3 font-bold">{rate}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SettingsView({
  settings,
  darkMode,
  onToggleDark,
  onSaveSettings,
  onChangePassword,
  isOnline,
  fbUser,
  permissionError,
  addToast,
}) {
  const [form, setForm] = useState({
    systemName: settings.systemName || '箱序 BoxFlow',
    logoUrl: settings.logoUrl || '',
    themeId: settings.themeId || 'retro',
    boxCodePrefix: settings.boxCodePrefix || 'BF',
  });
  const [pwdForm, setPwdForm] = useState({ oldPwd: '', newPwd: '', confirmPwd: '' });
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setForm({
      systemName: settings.systemName || '箱序 BoxFlow',
      logoUrl: settings.logoUrl || '',
      themeId: settings.themeId || 'retro',
      boxCodePrefix: settings.boxCodePrefix || 'BF',
    });
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings({
        systemName: form.systemName.trim() || '箱序 BoxFlow',
        logoUrl: form.logoUrl.trim(),
        themeId: form.themeId,
        boxCodePrefix: form.boxCodePrefix.trim().toUpperCase() || 'BF',
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePwdSubmit = async (e) => {
    e.preventDefault();
    if (!pwdForm.newPwd.trim() || pwdForm.newPwd.trim().length < 4) {
      addToast('新密碼長度至少需 4 碼', 'error');
      return;
    }
    if (pwdForm.newPwd !== pwdForm.confirmPwd) {
      addToast('兩次輸入的新密碼不一致', 'error');
      return;
    }
    const ok = await onChangePassword(pwdForm.oldPwd.trim(), pwdForm.newPwd.trim());
    if (ok) setPwdForm({ oldPwd: '', newPwd: '', confirmPwd: '' });
  };

  const copyRules = () => {
    navigator.clipboard?.writeText(SUGGESTED_FIRESTORE_RULES).then(() => {
      setCopied(true);
      addToast('已複製建議的 Firestore 安全規則', 'success');
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">系統設定</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">個人化介面、密碼安全與 Firebase 同步狀態</p>
      </div>

      {/* 基本設定 */}
      <form onSubmit={handleSave} className="bf-glass rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold">品牌與外觀設定</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">系統名稱</label>
            <input
              type="text"
              value={form.systemName}
              onChange={(e) => setForm((p) => ({ ...p, systemName: e.target.value }))}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">預設箱號前綴</label>
            <input
              type="text"
              value={form.boxCodePrefix}
              onChange={(e) => setForm((p) => ({ ...p, boxCodePrefix: e.target.value }))}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm font-mono uppercase"
            />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <label className="text-xs font-semibold">個人 Logo URL（選填）</label>
            <input
              type="url"
              value={form.logoUrl}
              onChange={(e) => setForm((p) => ({ ...p, logoUrl: e.target.value }))}
              placeholder="https://..."
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold">主題色系</label>
          <div className="flex flex-wrap gap-2">
            {THEME_PRESETS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setForm((p) => ({ ...p, themeId: t.id }))}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 transition ${
                  form.themeId === t.id
                    ? 'border-amber-600 bg-amber-500/15'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: t.primary }} />
                {t.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={onToggleDark}
            className="bf-btn-secondary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            目前：{darkMode ? '深色模式' : '淺色模式'}
          </button>

          <button
            type="submit"
            disabled={saving}
            className="bf-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold disabled:opacity-60"
          >
            {saving ? '同步儲存中...' : '儲存系統設定'}
          </button>
        </div>
      </form>

      {/* 修改登入密碼 */}
      <form onSubmit={handlePwdSubmit} className="bf-glass rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold">修改登入密碼（SHA-256 雜湊儲存）</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="password"
            placeholder="目前密碼"
            value={pwdForm.oldPwd}
            onChange={(e) => setPwdForm((p) => ({ ...p, oldPwd: e.target.value }))}
            className="bf-input px-3.5 py-2.5 rounded-xl text-sm"
          />
          <input
            type="password"
            placeholder="新密碼（至少 4 碼）"
            value={pwdForm.newPwd}
            onChange={(e) => setPwdForm((p) => ({ ...p, newPwd: e.target.value }))}
            className="bf-input px-3.5 py-2.5 rounded-xl text-sm"
          />
          <input
            type="password"
            placeholder="確認新密碼"
            value={pwdForm.confirmPwd}
            onChange={(e) => setPwdForm((p) => ({ ...p, confirmPwd: e.target.value }))}
            className="bf-input px-3.5 py-2.5 rounded-xl text-sm"
          />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="bf-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold">
            更新密碼
          </button>
        </div>
      </form>

      {/* Firebase 同步狀態與安全規則 */}
      <div className="bf-glass rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold">Firebase 連線與 Firestore 安全規則</h3>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              isOnline && !permissionError
                ? 'bg-emerald-500/15 text-emerald-600'
                : 'bg-amber-500/15 text-amber-600'
            }`}
          >
            {!isOnline ? '離線模式' : permissionError ? '需更新 Firestore Rules' : '即時同步連線中'}
          </span>
        </div>

        <div className="text-xs text-slate-500 space-y-1">
          <p>專案 ID：{DEFAULT_FIREBASE_CONFIG.projectId}</p>
          <p>驗證狀態：{fbUser ? `已透過 Firebase Auth 匿名驗證 (${fbUser.uid.slice(0, 8)}...)` : '未取得 Auth 權杖'}</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">建議的 Firestore Rules（請貼至 Firebase Console 發布）</span>
            <button
              type="button"
              onClick={copyRules}
              className="bf-btn-secondary px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? '已複製' : '複製規則'}
            </button>
          </div>
          <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-100 text-xs overflow-x-auto font-mono">
            {SUGGESTED_FIRESTORE_RULES}
          </pre>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 9. 主應用程式 App
// ============================================================================

export default function App() {
  const [db, setDb] = useState(null);
  const [fbUser, setFbUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [initError, setInitError] = useState('');
  const [permissionError, setPermissionError] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(safeGetLS(LS_KEYS.AUTH, false)));

  const [settings, setSettings] = useState({
    systemName: '箱序 BoxFlow',
    logoUrl: '',
    themeId: 'retro',
    boxCodePrefix: 'BF',
    passwordHash: '',
  });
  const [items, setItems] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [packingRecords, setPackingRecords] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(() => Boolean(safeGetLS(LS_KEYS.DARK, false)));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [toasts, setToasts] = useState([]);
  const [fabOpen, setFabOpen] = useState(false);

  // Modal 狀態
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemDraft, setItemDraft] = useState(() => safeGetLS(LS_KEYS.DRAFT, null));
  const [detailItem, setDetailItem] = useState(null);
  const [moveItemTarget, setMoveItemTarget] = useState(null);
  const [moveDestBoxId, setMoveDestBoxId] = useState('');

  const [boxModalOpen, setBoxModalOpen] = useState(false);
  const [editingBox, setEditingBox] = useState(null);
  const [detailBox, setDetailBox] = useState(null);
  const [scannerOpen, setScannerOpen] = useState(false);

  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleteBoxAction, setDeleteBoxAction] = useState('unassign');
  const [deleteBoxTransferId, setDeleteBoxTransferId] = useState('');

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  useEffect(() => {
    safeSetLS(LS_KEYS.DARK, darkMode);
  }, [darkMode]);

  useEffect(() => {
    safeSetLS(LS_KEYS.DRAFT, itemDraft);
  }, [itemDraft]);

  // 網路狀態監聽
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      addToast('網路已恢復，資料將自動同步', 'success');
    };
    const handleOffline = () => {
      setIsOnline(false);
      addToast('目前處於離線狀態，變更將暫緩寫入', 'warning');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [addToast]);

  // Firebase 初始化與匿名驗證
  useEffect(() => {
    let unsubAuth = () => {};
    try {
      const cfg = getFirebaseConfig();
      const app = getApps().length ? getApp() : initializeApp(cfg);
      const auth = getAuth(app);
      const firestore = getFirestore(app);
      setDb(firestore);

      unsubAuth = onAuthStateChanged(auth, async (user) => {
        if (user) {
          setFbUser(user);
          setInitializing(false);
        } else {
          try {
            const cred = await signInAnonymously(auth);
            setFbUser(cred.user);
          } catch {
            // 若 Firebase Console 尚未啟用匿名登入，仍完成初始化以顯示友善提示
            setFbUser(null);
          } finally {
            setInitializing(false);
          }
        }
      });
    } catch (err) {
      setInitError(err?.message || 'Firebase 初始化失敗');
      setInitializing(false);
    }

    return () => unsubAuth();
  }, []);

  // Firestore onSnapshot 即時監聽
  useEffect(() => {
    if (!db || initializing) return undefined;
    setDataLoading(true);
    setPermissionError(false);

    const handleSnapError = (err) => {
      if (err?.code === 'permission-denied') {
        setPermissionError(true);
      }
      setDataLoading(false);
    };

    const unsubs = [];

    unsubs.push(
      onSnapshot(
        doc(db, 'settings', 'main'),
        (snap) => {
          if (snap.exists()) {
            setSettings((prev) => ({ ...prev, ...snap.data() }));
          }
        },
        handleSnapError
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'items'), orderBy('createdAt', 'desc')),
        (snap) => {
          setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          setDataLoading(false);
        },
        handleSnapError
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'boxes'), orderBy('createdAt', 'desc')),
        (snap) => {
          setBoxes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        handleSnapError
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'categories'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setCategories(list.length > 0 ? list : DEFAULT_CATEGORIES.map((c, idx) => ({ id: `default_cat_${idx}`, ...c })));
        },
        () => {
          setCategories(DEFAULT_CATEGORIES.map((c, idx) => ({ id: `default_cat_${idx}`, ...c })));
        }
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'locations'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setLocations(list.length > 0 ? list : DEFAULT_LOCATIONS.map((l, idx) => ({ id: `default_loc_${idx}`, ...l })));
        },
        () => {
          setLocations(DEFAULT_LOCATIONS.map((l, idx) => ({ id: `default_loc_${idx}`, ...l })));
        }
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'activity_logs'), orderBy('createdAt', 'desc'), limit(50)),
        (snap) => {
          setActivityLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'packing_records'), orderBy('createdAt', 'desc'), limit(60)),
        (snap) => {
          setPackingRecords(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        () => {}
      )
    );

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [db, initializing]);

  // 寫入操作紀錄
  const logActivity = useCallback(
    async (action, detail, targetId = '') => {
      if (!db || !isOnline) return;
      try {
        await addDoc(collection(db, 'activity_logs'), {
          action,
          detail,
          targetId,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      } catch {
        // 忽略日誌寫入權限錯誤
      }
    },
    [db, isOnline]
  );

  const guardWrite = useCallback(() => {
    if (!isOnline) {
      addToast('目前為離線狀態，無法寫入 Firestore', 'error');
      return false;
    }
    if (!db) {
      addToast('資料庫尚未就緒', 'error');
      return false;
    }
    return true;
  }, [db, isOnline, addToast]);

  // 登入驗證
  const handleLogin = async (plainPwd) => {
    const inputHash = await hashPassword(plainPwd);
    const defaultHash = await hashPassword('1234');
    const storedHash = settings.passwordHash || defaultHash;
    if (inputHash === storedHash) {
      setIsLoggedIn(true);
      safeSetLS(LS_KEYS.AUTH, { loggedIn: true, at: Date.now() });
      addToast(`歡迎回到 ${settings.systemName || '箱序 BoxFlow'}！`, 'success');
      return true;
    }
    return false;
  };

  // 物品 CRUD
  const handleSaveItem = async (payload, editing) => {
    if (!guardWrite()) return false;
    try {
      const now = Date.now();
      if (editing) {
        await updateDoc(doc(db, 'items', editing.id), { ...payload, updatedAt: now });
        await logActivity('修改物品', `更新「${payload.name}」`, editing.id);
        addToast('物品已更新', 'success');
      } else {
        const ref = await addDoc(collection(db, 'items'), { ...payload, createdAt: now, updatedAt: now });
        await logActivity('新增物品', `建立「${payload.name}」`, ref.id);
        addToast('物品已新增', 'success');
      }
      return true;
    } catch (err) {
      addToast(
        err?.code === 'permission-denied'
          ? 'Firestore 權限不足，請至「系統設定」更新資料庫安全規則'
          : `儲存失敗：${err.message}`,
        'error'
      );
      return false;
    }
  };

  const handleBatchUpdateStatus = async (ids, status) => {
    if (!guardWrite() || ids.length === 0) return;
    try {
      const batch = writeBatch(db);
      const now = Date.now();
      ids.forEach((id) => {
        batch.update(doc(db, 'items', id), { status, updatedAt: now });
      });
      await batch.commit();
      await logActivity('批次更新', `將 ${ids.length} 件物品狀態改為「${status}」`);
      addToast(`已批次更新 ${ids.length} 件物品`, 'success');
    } catch (err) {
      addToast(`批次更新失敗：${err.message}`, 'error');
    }
  };

  const handlePackItem = async (itemId, boxId) => {
    if (!guardWrite()) return false;
    try {
      const targetItem = items.find((i) => i.id === itemId);
      const targetBox = boxes.find((b) => b.id === boxId);
      const now = Date.now();
      await updateDoc(doc(db, 'items', itemId), {
        boxId: boxId || '',
        status: boxId ? '已裝箱' : '待打包',
        updatedAt: now,
      });
      const detail = boxId
        ? `將「${targetItem?.name || ''}」放入箱子 ${targetBox?.code || ''}`
        : `將「${targetItem?.name || ''}」移出箱子`;
      await logActivity(boxId ? '裝箱操作' : '移出箱子', detail, itemId);
      await addDoc(collection(db, 'packing_records'), {
        type: boxId ? '裝箱' : '移出',
        title: detail,
        detail,
        itemId,
        boxId: boxId || '',
        createdAt: now,
        updatedAt: now,
      });
      addToast(detail, 'success');
      return true;
    } catch (err) {
      addToast(`操作失敗：${err.message}`, 'error');
      return false;
    }
  };

  // 箱子 CRUD
  const handleSaveBox = async (payload, editing) => {
    if (!guardWrite()) return false;
    try {
      const now = Date.now();
      if (editing) {
        await updateDoc(doc(db, 'boxes', editing.id), { ...payload, updatedAt: now });
        await logActivity('修改箱子', `更新箱子 ${payload.code} ${payload.name}`, editing.id);
        addToast('箱子資料已更新', 'success');
      } else {
        const ref = await addDoc(collection(db, 'boxes'), { ...payload, createdAt: now, updatedAt: now });
        await logActivity('新增箱子', `建立箱子 ${payload.code} ${payload.name}`, ref.id);
        addToast(`已建立箱子 ${payload.code}`, 'success');
      }
      return true;
    } catch (err) {
      addToast(
        err?.code === 'permission-denied'
          ? 'Firestore 權限不足，請至「系統設定」更新資料庫安全規則'
          : `箱子儲存失敗：${err.message}`,
        'error'
      );
      return false;
    }
  };

  const handleUpdateBoxStatus = async (box, nextStatus) => {
    if (!guardWrite()) return;
    try {
      const now = Date.now();
      await updateDoc(doc(db, 'boxes', box.id), { status: nextStatus, updatedAt: now });
      const detail = `箱子 ${box.code} 狀態更新為「${nextStatus}」`;
      await logActivity('更新搬運狀態', detail, box.id);
      await addDoc(collection(db, 'packing_records'), {
        type: nextStatus,
        title: `${box.code} ${box.name}`,
        detail,
        boxId: box.id,
        createdAt: now,
        updatedAt: now,
      });
      addToast(detail, 'success');
    } catch (err) {
      addToast(`狀態更新失敗：${err.message}`, 'error');
    }
  };

  // 分類 CRUD
  const handleSaveCategory = async (payload, editing) => {
    if (!guardWrite()) return false;
    try {
      const now = Date.now();
      if (editing && !String(editing.id).startsWith('default_cat_')) {
        await updateDoc(doc(db, 'categories', editing.id), { ...payload, updatedAt: now });
      } else {
        await addDoc(collection(db, 'categories'), { ...payload, createdAt: now, updatedAt: now });
      }
      addToast('分類已儲存', 'success');
      return true;
    } catch (err) {
      addToast(`分類儲存失敗：${err.message}`, 'error');
      return false;
    }
  };

  const handleDeleteCategory = (cat, itemCount) => {
    if (itemCount > 0) {
      addToast(`分類「${cat.name}」仍有 ${itemCount} 件物品使用中，請先移轉物品分類後再刪除`, 'warning');
      return;
    }
    if (String(cat.id).startsWith('default_cat_')) {
      addToast('預設範本分類尚未寫入資料庫，無須刪除', 'info');
      return;
    }
    setDeleteConfirm({ type: 'category', target: cat });
  };

  // 位置 CRUD
  const handleSaveLocation = async (payload, editing) => {
    if (!guardWrite()) return false;
    try {
      const now = Date.now();
      if (editing && !String(editing.id).startsWith('default_loc_')) {
        await updateDoc(doc(db, 'locations', editing.id), { ...payload, updatedAt: now });
      } else {
        await addDoc(collection(db, 'locations'), { ...payload, createdAt: now, updatedAt: now });
      }
      addToast('位置已儲存', 'success');
      return true;
    } catch (err) {
      addToast(`位置儲存失敗：${err.message}`, 'error');
      return false;
    }
  };

  // 執行二次確認刪除
  const executeDelete = async () => {
    if (!deleteConfirm || !guardWrite()) return;
    const { type, target } = deleteConfirm;
    try {
      if (type === 'item') {
        await deleteDoc(doc(db, 'items', target.id));
        await logActivity('刪除物品', `刪除「${target.name}」`, target.id);
        addToast(`已刪除物品「${target.name}」`, 'success');
      } else if (type === 'box') {
        const boxItems = items.filter((i) => i.boxId === target.id);
        if (boxItems.length > 0) {
          const batch = writeBatch(db);
          const now = Date.now();
          const newBoxId = deleteBoxAction === 'transfer' ? deleteBoxTransferId : '';
          boxItems.forEach((it) => {
            batch.update(doc(db, 'items', it.id), {
              boxId: newBoxId,
              status: newBoxId ? '已裝箱' : '待打包',
              updatedAt: now,
            });
          });
          await batch.commit();
        }
        await deleteDoc(doc(db, 'boxes', target.id));
        await logActivity('刪除箱子', `刪除箱子 ${target.code}（箱內物品已安全保留）`, target.id);
        addToast(`已刪除箱子 ${target.code}，原有物品已安全處理`, 'success');
      } else if (type === 'category') {
        await deleteDoc(doc(db, 'categories', target.id));
        addToast(`已刪除分類「${target.name}」`, 'success');
      } else if (type === 'location') {
        await deleteDoc(doc(db, 'locations', target.id));
        addToast(`已刪除位置「${target.name}」`, 'success');
      }
      setDeleteConfirm(null);
    } catch (err) {
      addToast(`刪除失敗：${err.message}`, 'error');
    }
  };

  // 設定與密碼更新
  const handleSaveSettings = async (nextPartial) => {
    if (!guardWrite()) return;
    try {
      const merged = { ...settings, ...nextPartial, updatedAt: Date.now() };
      await setDoc(doc(db, 'settings', 'main'), merged, { merge: true });
      setSettings(merged);
      addToast('系統設定已同步儲存', 'success');
    } catch (err) {
      addToast(`設定儲存失敗：${err.message}`, 'error');
    }
  };

  const handleChangePassword = async (oldPwd, newPwd) => {
    if (!guardWrite()) return false;
    const oldHash = await hashPassword(oldPwd);
    const defaultHash = await hashPassword('1234');
    const currentHash = settings.passwordHash || defaultHash;
    if (oldHash !== currentHash) {
      addToast('目前密碼不正確', 'error');
      return false;
    }
    const newHash = await hashPassword(newPwd);
    await handleSaveSettings({ passwordHash: newHash });
    addToast('登入密碼已更新', 'success');
    return true;
  };

  // 行事曆自訂活動
  const handleAddCalendarEvent = async (ev) => {
    if (!guardWrite()) return false;
    try {
      const now = Date.now();
      await addDoc(collection(db, 'packing_records'), { ...ev, createdAt: now, updatedAt: now });
      addToast('已新增行事曆活動', 'success');
      return true;
    } catch (err) {
      addToast(`新增失敗：${err.message}`, 'error');
      return false;
    }
  };

  // 列印函式
  const printSingleBoxLabel = (box) => {
    const count = items.filter((i) => i.boxId === box.id).length;
    const html = `
      <div class="label-card" style="max-width:420px;margin:0 auto;">
        <div style="border-left:8px solid ${box.color || '#b45309'};padding-left:12px;">
          <div class="code">${box.code}</div>
          <h2>${box.name}</h2>
        </div>
        <div class="meta">類型：${box.type} ｜ 物品數：${count} 件</div>
        <div class="meta">位置：${box.location || '-'} → 目的地：${box.destination || '-'}</div>
        ${box.caution ? `<div class="meta" style="color:#dc2626;font-weight:bold;">⚠️ 注意：${box.caution}</div>` : ''}
      </div>`;
    openPrintWindow(`箱號標籤_${box.code}`, html);
  };

  const printAllLabels = () => {
    if (boxes.length === 0) {
      addToast('尚無箱子可列印標籤', 'warning');
      return;
    }
    const cards = boxes
      .map((box) => {
        const count = items.filter((i) => i.boxId === box.id).length;
        return `<div class="label-card">
          <div style="border-left:6px solid ${box.color || '#b45309'};padding-left:10px;">
            <div class="code">${box.code}</div>
            <h3>${box.name}</h3>
          </div>
          <div class="meta">物品數：${count} 件 ｜ 狀態：${box.status}</div>
          <div class="meta">目的地：${box.destination || '-'}</div>
          ${box.caution ? `<div class="meta" style="color:#dc2626;font-weight:bold;">⚠️ ${box.caution}</div>` : ''}
        </div>`;
      })
      .join('');
    openPrintWindow('BoxFlow_全部箱號標籤', `<div class="label-grid">${cards}</div>`);
  };

  const printPackingPDF = () => {
    if (boxes.length === 0) {
      addToast('尚無箱子可匯出裝箱清單', 'warning');
      return;
    }
    const pages = boxes
      .map((box) => {
        const boxItems = items.filter((i) => i.boxId === box.id);
        const rows =
          boxItems.length === 0
            ? `<tr><td colspan="4" style="text-align:center;color:#94a3b8;">箱內尚無物品</td></tr>`
            : boxItems
                .map(
                  (it) =>
                    `<tr><td>${it.name}${it.isFragile ? ' (易碎)' : ''}${it.isValuable ? ' (貴重)' : ''}</td><td>${it.category}</td><td>${it.quantity} ${it.unit || '件'}</td><td>${it.notes || ''}</td></tr>`
                )
                .join('');
        return `<div class="page-break">
          <h1>[${box.code}] ${box.name}</h1>
          <p class="meta">類型：${box.type} ｜ 目的地：${box.destination || '-'} ｜ 狀態：${box.status} ｜ 注意事項：${box.caution || '無'}</p>
          <table>
            <thead><tr><th>物品名稱</th><th>分類</th><th>數量</th><th>備註</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>`;
      })
      .join('');
    openPrintWindow('BoxFlow_裝箱清單', pages);
  };

  // 主題與內嵌樣式（嚴格遵守所有 CSS 寫在 App.jsx）
  const activeTheme = THEME_PRESETS.find((t) => t.id === settings.themeId) || THEME_PRESETS[0];
  const isRetroTheme = activeTheme.id === 'retro';

  const embeddedStyles = `
    :root {
      --bf-primary: ${activeTheme.primary};
      --bf-accent: ${activeTheme.accent};
      --bf-bg: ${darkMode ? (isRetroTheme ? '#181411' : '#0b1120') : (isRetroTheme ? '#f6f1e7' : '#f1f5f9')};
      --bf-text: ${darkMode ? (isRetroTheme ? '#f5efe6' : '#f1f5f9') : (isRetroTheme ? '#29221c' : '#0f172a')};
      --bf-glass: ${
        darkMode
          ? isRetroTheme
            ? 'rgba(38, 32, 27, 0.80)'
            : 'rgba(30, 41, 59, 0.76)'
          : isRetroTheme
            ? 'rgba(255, 252, 245, 0.88)'
            : 'rgba(255, 255, 255, 0.85)'
      };
      --bf-modal: ${darkMode ? (isRetroTheme ? '#26201b' : '#1e293b') : (isRetroTheme ? '#fffdf8' : '#ffffff')};
      --bf-border: ${
        darkMode
          ? isRetroTheme
            ? 'rgba(217, 179, 130, 0.22)'
            : 'rgba(148, 163, 184, 0.18)'
          : isRetroTheme
            ? 'rgba(146, 108, 68, 0.22)'
            : 'rgba(15, 23, 42, 0.10)'
      };
      --bf-input-bg: ${
        darkMode
          ? isRetroTheme
            ? 'rgba(24, 20, 17, 0.72)'
            : 'rgba(15, 23, 42, 0.68)'
          : isRetroTheme
            ? 'rgba(250, 245, 235, 0.94)'
            : 'rgba(248, 250, 252, 0.95)'
      };
    }

    /* 完整基礎重設（不依賴 index.css / app.css） */
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--bf-bg);
      color: var(--bf-text);
      font-family: "Noto Sans TC", "PingFang TC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      line-height: 1.5;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
    }
    h1, h2, h3, h4, h5, h6, p, pre { margin: 0; }
    button {
      font: inherit;
      color: inherit;
      background: transparent;
      border: 0;
      padding: 0;
      cursor: pointer;
    }
    input, select, textarea {
      font: inherit;
      color: inherit;
      min-width: 0;
    }
    img, svg { display: inline-block; vertical-align: middle; max-width: 100%; }
    table { border-collapse: collapse; width: 100%; }

    /* 主題背景與玻璃擬態 */
    .bf-app-bg {
      min-height: 100vh;
      color: var(--bf-text);
      background: ${
        darkMode
          ? isRetroTheme
            ? 'radial-gradient(circle at 12% 10%, rgba(180,83,9,0.22), transparent 42%), radial-gradient(circle at 88% 85%, rgba(15,118,110,0.16), transparent 44%), #181411'
            : 'radial-gradient(circle at 12% 10%, rgba(99,102,241,0.18), transparent 40%), radial-gradient(circle at 88% 85%, rgba(6,182,212,0.14), transparent 40%), #0b1120'
          : isRetroTheme
            ? 'radial-gradient(circle at 10% 8%, rgba(217,119,6,0.15), transparent 44%), radial-gradient(circle at 88% 88%, rgba(13,148,136,0.13), transparent 44%), #f6f1e7'
            : 'radial-gradient(circle at 12% 10%, rgba(99,102,241,0.12), transparent 42%), radial-gradient(circle at 88% 85%, rgba(6,182,212,0.10), transparent 42%), #f1f5f9'
      };
    }
    .bf-glass {
      background: var(--bf-glass);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid var(--bf-border);
      box-shadow: 0 10px 28px rgba(68, 44, 18, ${darkMode ? '0.32' : '0.08'});
    }
    .bf-modal-surface {
      background: var(--bf-modal);
      color: var(--bf-text);
      border: 1px solid var(--bf-border);
    }
    .bf-card-hover { transition: transform 0.22s ease, box-shadow 0.22s ease; }
    .bf-card-hover:hover {
      transform: translateY(-3px);
      box-shadow: 0 16px 34px rgba(68, 44, 18, ${darkMode ? '0.42' : '0.13'});
    }
    .bf-input {
      background: var(--bf-input-bg);
      color: var(--bf-text);
      border: 1px solid var(--bf-border);
      outline: none;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .bf-input:focus {
      border-color: var(--bf-primary);
      box-shadow: 0 0 0 3px ${activeTheme.primary}28;
    }
    .bf-btn-primary {
      background: linear-gradient(135deg, var(--bf-primary), var(--bf-accent));
      color: #ffffff;
      border: none;
      cursor: pointer;
      transition: transform 0.15s ease, filter 0.2s ease;
    }
    .bf-btn-primary:hover { filter: brightness(1.06); transform: translateY(-1px); }
    .bf-btn-primary:active { transform: scale(0.98); }
    .bf-btn-secondary {
      background: var(--bf-input-bg);
      color: var(--bf-text);
      border: 1px solid var(--bf-border);
      cursor: pointer;
      transition: background 0.18s ease, transform 0.15s ease;
    }
    .bf-btn-secondary:hover { filter: brightness(0.97); }

    /* 版面配置與定位工具類（確保清除 index.css 後依然完美排版） */
    .block { display: block; }
    .inline-block { display: inline-block; }
    .inline-flex { display: inline-flex; }
    .flex { display: flex; }
    .grid { display: grid; }
    .hidden { display: none; }
    .relative { position: relative; }
    .absolute { position: absolute; }
    .fixed { position: fixed; }
    .sticky { position: sticky; }
    .inset-0 { top: 0; right: 0; bottom: 0; left: 0; }
    .top-0 { top: 0; }
    .left-0 { left: 0; }
    .right-0 { right: 0; }
    .top-3 { top: 0.75rem; }
    .right-3 { right: 0.75rem; }
    .top-4 { top: 1rem; }
    .right-4 { right: 1rem; }
    .bottom-5 { bottom: 1.25rem; }
    .right-5 { right: 1.25rem; }
    .left-3 { left: 0.75rem; }
    .left-3\\.5 { left: 0.875rem; }
    .top-1\\/2 { top: 50%; }
    .-translate-y-1\\/2 { transform: translateY(-50%); }
    .translate-x-0 { transform: translateX(0); }
    .-translate-x-full { transform: translateX(-100%); }
    .z-20 { z-index: 20; }
    .z-30 { z-index: 30; }
    .z-40 { z-index: 40; }
    .z-50 { z-index: 50; }
    .overflow-hidden { overflow: hidden; }
    .overflow-x-auto { overflow-x: auto; }
    .overflow-y-auto { overflow-y: auto; }
    .pointer-events-none { pointer-events: none; }
    .pointer-events-auto { pointer-events: auto; }
    .cursor-pointer { cursor: pointer; }
    .backdrop-blur-sm { backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); }

    /* Flex / Grid */
    .flex-col { flex-direction: column; }
    .flex-row { flex-direction: row; }
    .flex-wrap { flex-wrap: wrap; }
    .flex-1 { flex: 1 1 0%; }
    .shrink-0 { flex-shrink: 0; }
    .items-center { align-items: center; }
    .items-start { align-items: flex-start; }
    .items-end { align-items: flex-end; }
    .justify-center { justify-content: center; }
    .justify-between { justify-content: space-between; }
    .justify-end { justify-content: flex-end; }
    .grid-cols-1 { grid-template-columns: repeat(1, minmax(0, 1fr)); }
    .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .grid-cols-7 { grid-template-columns: repeat(7, minmax(0, 1fr)); }
    .gap-1 { gap: 0.25rem; }
    .gap-1\\.5 { gap: 0.375rem; }
    .gap-2 { gap: 0.5rem; }
    .gap-2\\.5 { gap: 0.625rem; }
    .gap-3 { gap: 0.75rem; }
    .gap-4 { gap: 1rem; }
    .gap-5 { gap: 1.25rem; }
    .space-y-0\\.5 > * + * { margin-top: 0.125rem; }
    .space-y-1 > * + * { margin-top: 0.25rem; }
    .space-y-1\\.5 > * + * { margin-top: 0.375rem; }
    .space-y-2 > * + * { margin-top: 0.5rem; }
    .space-y-3 > * + * { margin-top: 0.75rem; }
    .space-y-3\\.5 > * + * { margin-top: 0.875rem; }
    .space-y-4 > * + * { margin-top: 1rem; }
    .space-y-5 > * + * { margin-top: 1.25rem; }
    .space-y-6 > * + * { margin-top: 1.5rem; }

    /* 寬高與尺寸 */
    .w-2 { width: 0.5rem; }
    .w-2\\.5 { width: 0.625rem; }
    .w-3 { width: 0.75rem; }
    .w-3\\.5 { width: 0.875rem; }
    .w-4 { width: 1rem; }
    .w-5 { width: 1.25rem; }
    .w-6 { width: 1.5rem; }
    .w-7 { width: 1.75rem; }
    .w-8 { width: 2rem; }
    .w-9 { width: 2.25rem; }
    .w-10 { width: 2.5rem; }
    .w-11 { width: 2.75rem; }
    .w-12 { width: 3rem; }
    .w-14 { width: 3.5rem; }
    .w-16 { width: 4rem; }
    .w-24 { width: 6rem; }
    .w-32 { width: 8rem; }
    .w-48 { width: 12rem; }
    .w-64 { width: 16rem; flex-shrink: 0; }
    .w-full { width: 100%; }
    .h-0\\.5 { height: 0.125rem; }
    .h-2 { height: 0.5rem; }
    .h-2\\.5 { height: 0.625rem; }
    .h-3 { height: 0.75rem; }
    .h-3\\.5 { height: 0.875rem; }
    .h-4 { height: 1rem; }
    .h-5 { height: 1.25rem; }
    .h-6 { height: 1.5rem; }
    .h-7 { height: 1.75rem; }
    .h-8 { height: 2rem; }
    .h-9 { height: 2.25rem; }
    .h-10 { height: 2.5rem; }
    .h-11 { height: 2.75rem; }
    .h-12 { height: 3rem; }
    .h-14 { height: 3.5rem; }
    .h-16 { height: 4rem; }
    .h-20 { height: 5rem; }
    .h-48 { height: 12rem; }
    .h-64 { height: 16rem; }
    .h-full { height: 100%; }
    .h-screen { height: 100vh; }
    .min-h-screen { min-height: 100vh; }
    .min-w-0 { min-width: 0; }
    .min-w-\\[110px\\] { min-width: 110px; }
    .min-w-\\[500px\\] { min-width: 500px; }
    .min-w-\\[760px\\] { min-width: 760px; }
    .max-w-xs { max-width: 20rem; }
    .max-w-md { max-width: 28rem; }
    .max-w-xl { max-width: 36rem; }
    .max-w-3xl { max-width: 48rem; }
    .max-w-4xl { max-width: 56rem; }
    .max-w-7xl { max-width: 80rem; }
    .max-h-64 { max-height: 16rem; }
    .max-h-72 { max-height: 18rem; }
    .max-h-\\[90vh\\] { max-height: 90vh; }
    .aspect-video { aspect-ratio: 16 / 9; }

    /* 內外距 */
    .p-1\\.5 { padding: 0.375rem; }
    .p-2 { padding: 0.5rem; }
    .p-2\\.5 { padding: 0.625rem; }
    .p-3 { padding: 0.75rem; }
    .p-3\\.5 { padding: 0.875rem; }
    .p-4 { padding: 1rem; }
    .p-5 { padding: 1.25rem; }
    .p-6 { padding: 1.5rem; }
    .p-7 { padding: 1.75rem; }
    .p-8 { padding: 2rem; }
    .p-10 { padding: 2.5rem; }
    .p-12 { padding: 3rem; }
    .px-2 { padding-left: 0.5rem; padding-right: 0.5rem; }
    .px-2\\.5 { padding-left: 0.625rem; padding-right: 0.625rem; }
    .px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
    .px-3\\.5 { padding-left: 0.875rem; padding-right: 0.875rem; }
    .px-4 { padding-left: 1rem; padding-right: 1rem; }
    .px-5 { padding-left: 1.25rem; padding-right: 1.25rem; }
    .py-0\\.5 { padding-top: 0.125rem; padding-bottom: 0.125rem; }
    .py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }
    .py-1\\.5 { padding-top: 0.375rem; padding-bottom: 0.375rem; }
    .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
    .py-2\\.5 { padding-top: 0.625rem; padding-bottom: 0.625rem; }
    .py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
    .py-3\\.5 { padding-top: 0.875rem; padding-bottom: 0.875rem; }
    .py-4 { padding-top: 1rem; padding-bottom: 1rem; }
    .py-6 { padding-top: 1.5rem; padding-bottom: 1.5rem; }
    .py-12 { padding-top: 3rem; padding-bottom: 3rem; }
    .pt-1 { padding-top: 0.25rem; }
    .pt-2 { padding-top: 0.5rem; }
    .pt-3 { padding-top: 0.75rem; }
    .pb-2 { padding-bottom: 0.5rem; }
    .pb-3 { padding-bottom: 0.75rem; }
    .pb-24 { padding-bottom: 6rem; }
    .pl-9 { padding-left: 2.25rem; }
    .pl-10 { padding-left: 2.5rem; }
    .pr-3 { padding-right: 0.75rem; }
    .pr-4 { padding-right: 1rem; }
    .mx-auto { margin-left: auto; margin-right: auto; }
    .mt-0\\.5 { margin-top: 0.125rem; }
    .mt-1 { margin-top: 0.25rem; }
    .mt-1\\.5 { margin-top: 0.375rem; }
    .mt-2 { margin-top: 0.5rem; }
    .mt-3 { margin-top: 0.75rem; }
    .mb-1 { margin-bottom: 0.25rem; }
    .mb-2 { margin-bottom: 0.5rem; }
    .mb-3 { margin-bottom: 0.75rem; }
    .mb-4 { margin-bottom: 1rem; }
    .mr-1\\.5 { margin-right: 0.375rem; }
    .mr-2 { margin-right: 0.5rem; }
    .ml-2 { margin-left: 0.5rem; }

    /* 字體與文字 */
    .text-\\[10px\\] { font-size: 10px; }
    .text-\\[11px\\] { font-size: 11px; }
    .text-xs { font-size: 0.75rem; line-height: 1rem; }
    .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
    .text-base { font-size: 1rem; line-height: 1.5rem; }
    .text-lg { font-size: 1.125rem; line-height: 1.75rem; }
    .text-xl { font-size: 1.25rem; line-height: 1.75rem; }
    .text-2xl { font-size: 1.5rem; line-height: 2rem; }
    .text-3xl { font-size: 1.875rem; line-height: 2.25rem; }
    .text-5xl { font-size: 3rem; line-height: 1; }
    .font-medium { font-weight: 500; }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }
    .font-extrabold { font-weight: 800; }
    .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .text-left { text-align: left; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .uppercase { text-transform: uppercase; }
    .tracking-tight { letter-spacing: -0.025em; }
    .tracking-wide { letter-spacing: 0.025em; }
    .tracking-wider { letter-spacing: 0.05em; }
    .leading-snug { line-height: 1.375; }
    .truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .underline { text-decoration: underline; }
    .hover\\:underline:hover { text-decoration: underline; }
    .object-cover { object-fit: cover; }

    /* 圓角、框線與陰影 */
    .rounded { border-radius: 0.25rem; }
    .rounded-md { border-radius: 0.375rem; }
    .rounded-lg { border-radius: 0.5rem; }
    .rounded-xl { border-radius: 0.75rem; }
    .rounded-2xl { border-radius: 1rem; }
    .rounded-3xl { border-radius: 1.5rem; }
    .rounded-full { border-radius: 9999px; }
    .border { border-width: 1px; border-style: solid; border-color: var(--bf-border); }
    .border-0 { border-width: 0; }
    .border-2 { border-width: 2px; border-style: solid; }
    .border-b { border-bottom: 1px solid var(--bf-border); }
    .border-t { border-top: 1px solid var(--bf-border); }
    .border-r { border-right: 1px solid var(--bf-border); }
    .divide-y > * + * { border-top: 1px solid var(--bf-border); }
    .shadow-sm { box-shadow: 0 1px 2px rgba(0,0,0,0.06); }
    .shadow-md { box-shadow: 0 4px 12px rgba(0,0,0,0.10); }
    .shadow-lg { box-shadow: 0 10px 20px rgba(0,0,0,0.12); }
    .shadow-xl { box-shadow: 0 16px 32px rgba(0,0,0,0.16); }
    .shadow-2xl { box-shadow: 0 24px 48px rgba(0,0,0,0.22); }

    /* 色彩與漸層 */
    .text-white { color: #ffffff; }
    .text-slate-100 { color: #f1f5f9; }
    .text-slate-300 { color: #cbd5e1; }
    .text-slate-400 { color: #94a3b8; }
    .text-slate-500 { color: ${darkMode ? '#94a3b8' : '#64748b'}; }
    .text-slate-600 { color: ${darkMode ? '#cbd5e1' : '#475569'}; }
    .text-slate-700 { color: ${darkMode ? '#e2e8f0' : '#334155'}; }
    .text-amber-400 { color: #fbbf24; }
    .text-amber-600 { color: #d97706; }
    .text-amber-700 { color: ${darkMode ? '#fcd34d' : '#b45309'}; }
    .text-rose-500 { color: #f43f5e; }
    .text-rose-600 { color: ${darkMode ? '#fda4af' : '#e11d48'}; }
    .text-emerald-500 { color: #10b981; }
    .text-emerald-600 { color: ${darkMode ? '#34d399' : '#059669'}; }
    .text-emerald-700 { color: ${darkMode ? '#6ee7b7' : '#047857'}; }
    .text-teal-600 { color: ${darkMode ? '#2dd4bf' : '#0d9488'}; }
    .text-teal-700 { color: ${darkMode ? '#5eead4' : '#0f766e'}; }
    .text-indigo-600 { color: #4f46e5; }
    .text-indigo-700 { color: ${darkMode ? '#a5b4fc' : '#4338ca'}; }
    .text-sky-500 { color: #0ea5e9; }
    .text-sky-600 { color: #0284c7; }
    .text-sky-700 { color: ${darkMode ? '#7dd3fc' : '#0369a1'}; }
    .text-violet-700 { color: ${darkMode ? '#c4b5fd' : '#6d28d9'}; }
    .text-orange-700 { color: ${darkMode ? '#fdba74' : '#c2410c'}; }
    .text-cyan-700 { color: ${darkMode ? '#67e8f9' : '#0e7490'}; }
    .text-blue-700 { color: ${darkMode ? '#93c5fd' : '#1d4ed8'}; }
    .text-green-700 { color: ${darkMode ? '#86efac' : '#15803d'}; }

    .bg-white { background-color: #ffffff; }
    .bg-slate-200 { background-color: ${darkMode ? '#1e293b' : '#e2e8f0'}; }
    .bg-slate-900 { background-color: #0f172a; }
    .bg-slate-900\\/75 { background-color: rgba(15, 23, 42, 0.75); }
    .bg-slate-950\\/50 { background-color: rgba(2, 6, 23, 0.5); }
    .bg-slate-950\\/60 { background-color: rgba(2, 6, 23, 0.6); }
    .bg-slate-500\\/5 { background-color: rgba(100, 116, 139, 0.08); }
    .bg-slate-500\\/10 { background-color: rgba(100, 116, 139, 0.12); }
    .bg-slate-500\\/15 { background-color: rgba(100, 116, 139, 0.16); }
    .bg-slate-300\\/40 { background-color: rgba(148, 163, 184, 0.25); }
    .bg-slate-300\\/60 { background-color: rgba(148, 163, 184, 0.4); }
    .bg-amber-500\\/10 { background-color: rgba(245, 158, 11, 0.12); }
    .bg-amber-500\\/15 { background-color: rgba(245, 158, 11, 0.16); }
    .bg-amber-600 { background-color: #d97706; }
    .bg-rose-500 { background-color: #f43f5e; }
    .bg-rose-600 { background-color: #e11d48; }
    .bg-rose-500\\/10 { background-color: rgba(244, 63, 94, 0.12); }
    .bg-rose-500\\/15 { background-color: rgba(244, 63, 94, 0.16); }
    .bg-teal-500\\/15 { background-color: rgba(20, 184, 166, 0.16); }
    .bg-emerald-500\\/15 { background-color: rgba(16, 185, 129, 0.16); }
    .bg-sky-500\\/15 { background-color: rgba(14, 165, 233, 0.16); }
    .bg-indigo-500\\/15 { background-color: rgba(99, 102, 241, 0.16); }
    .bg-violet-500\\/15 { background-color: rgba(139, 92, 246, 0.16); }
    .bg-orange-500\\/15 { background-color: rgba(249, 115, 22, 0.16); }
    .bg-cyan-500\\/15 { background-color: rgba(6, 182, 212, 0.16); }
    .bg-blue-500\\/15 { background-color: rgba(59, 130, 246, 0.16); }
    .bg-green-500\\/15 { background-color: rgba(34, 197, 94, 0.16); }

    .border-amber-400 { border-color: #fbbf24; }
    .border-amber-500\\/30 { border-color: rgba(245, 158, 11, 0.35); }
    .border-amber-500\\/40 { border-color: rgba(245, 158, 11, 0.45); }
    .border-amber-600 { border-color: #d97706; }
    .border-rose-500 { border-color: #f43f5e; }
    .border-slate-200 { border-color: var(--bf-border); }
    .border-slate-300 { border-color: var(--bf-border); }

    /* 漸層卡片圖示與進度條 */
    .bg-gradient-to-br { background-image: linear-gradient(to bottom right, var(--tw-from, #b45309), var(--tw-to, #f97316)); }
    .bg-gradient-to-r { background-image: linear-gradient(to right, var(--tw-from, #b45309), var(--tw-to, #14b8a6)); }
    .from-amber-600 { --tw-from: #d97706; }
    .to-orange-500 { --tw-to: #f97316; }
    .from-teal-600 { --tw-from: #0d9488; }
    .to-emerald-500 { --tw-to: #10b981; }
    .from-indigo-600 { --tw-from: #4f46e5; }
    .to-blue-500 { --tw-to: #3b82f6; }
    .from-emerald-600 { --tw-from: #059669; }
    .to-green-500 { --tw-to: #22c55e; }
    .from-rose-600 { --tw-from: #e11d48; }
    .to-pink-500 { --tw-to: #ec4899; }
    .from-violet-600 { --tw-from: #7c3aed; }
    .to-purple-500 { --tw-to: #a855f7; }
    .from-sky-600 { --tw-from: #0284c7; }
    .to-cyan-500 { --tw-to: #06b6d4; }
    .from-amber-700 { --tw-from: #b45309; }
    .to-yellow-500 { --tw-to: #eab308; }
    .to-teal-500 { --tw-to: #14b8a6; }

    /* 互動與狀態 */
    .hover\\:bg-amber-500\\/5:hover { background-color: rgba(245, 158, 11, 0.07); }
    .hover\\:bg-amber-500\\/10:hover { background-color: rgba(245, 158, 11, 0.12); }
    .hover\\:bg-amber-500\\/25:hover { background-color: rgba(245, 158, 11, 0.25); }
    .hover\\:bg-rose-500\\/10:hover { background-color: rgba(244, 63, 94, 0.12); }
    .hover\\:bg-rose-500\\/15:hover { background-color: rgba(244, 63, 94, 0.18); }
    .hover\\:bg-rose-600:hover { background-color: #e11d48; }
    .hover\\:bg-slate-200\\/60:hover { background-color: rgba(148, 163, 184, 0.22); }
    .hover\\:bg-slate-500\\/5:hover { background-color: rgba(100, 116, 139, 0.08); }
    .hover\\:border-amber-500:hover { border-color: #f59e0b; }
    .hover\\:scale-105:hover { transform: scale(1.05); }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
    .transition { transition: all 0.2s ease; }
    .transition-all { transition: all 0.3s ease; }
    .transition-transform { transition: transform 0.3s ease; }

    /* 動畫 */
    @keyframes bfFadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes bfScaleIn { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
    @keyframes bfScan { 0%, 100% { top: 8%; } 50% { top: 90%; } }
    @keyframes bfSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes bfBounce { 0%, 100% { transform: translateY(-10%); } 50% { transform: translateY(0); } }
    @keyframes bfPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
    .bf-fade-in { animation: bfFadeIn 0.2s ease forwards; }
    .bf-scale-in { animation: bfScaleIn 0.22s ease forwards; }
    .bf-scan-line { animation: bfScan 2.2s ease-in-out infinite; }
    .animate-spin { animation: bfSpin 1s linear infinite; }
    .animate-bounce { animation: bfBounce 1s ease-in-out infinite; }
    .animate-pulse { animation: bfPulse 1.6s ease-in-out infinite; }

    /* 響應式斷點 RWD */
    @media (min-width: 640px) {
      .sm\\:p-5 { padding: 1.25rem; }
      .sm\\:p-6 { padding: 1.5rem; }
      .sm\\:p-9 { padding: 2.25rem; }
      .sm\\:px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }
      .sm\\:gap-4 { gap: 1rem; }
      .sm\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .sm\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .sm\\:col-span-2 { grid-column: span 2 / span 2; }
      .sm\\:flex-row { flex-direction: row; }
      .sm\\:items-center { align-items: center; }
      .sm\\:inline-flex { display: inline-flex; }
      .sm\\:w-6 { width: 1.5rem; }
      .sm\\:h-6 { height: 1.5rem; }
      .sm\\:w-12 { width: 3rem; }
      .sm\\:h-12 { height: 3rem; }
      .sm\\:h-20 { height: 5rem; }
      .sm\\:text-3xl { font-size: 1.875rem; line-height: 2.25rem; }
    }
    @media (min-width: 768px) {
      .md\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .md\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }
    @media (min-width: 1024px) {
      .lg\\:p-8 { padding: 2rem; }
      .lg\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .lg\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .lg\\:grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .lg\\:grid-cols-5 { grid-template-columns: repeat(5, minmax(0, 1fr)); }
      .lg\\:col-span-2 { grid-column: span 2 / span 2; }
      .lg\\:sticky { position: sticky; }
      .lg\\:translate-x-0 { transform: translateX(0); }
      .lg\\:hidden { display: none; }
    }
    @media (min-width: 1280px) {
      .xl\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }
  `;

  const navItems = [
    { id: 'dashboard', label: '首頁 Dashboard', icon: LayoutDashboard },
    { id: 'items', label: '物品管理', icon: Package },
    { id: 'boxes', label: '箱子管理', icon: Box },
    { id: 'categories', label: '分類管理', icon: Tags },
    { id: 'progress', label: '裝箱進度', icon: ClipboardCheck },
    { id: 'locations', label: '位置管理', icon: MapPin },
    { id: 'calendar', label: '打包行事曆', icon: CalendarIcon },
    { id: 'reports', label: '統計報表', icon: BarChart3 },
    { id: 'settings', label: '系統設定', icon: Settings },
  ];

  // 1) 初始化 Loading Overlay
  if (initializing) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <style>{embeddedStyles}</style>
        <div className="min-h-screen bf-app-bg flex flex-col items-center justify-center gap-4 p-6">
          <div className="w-16 h-16 rounded-2xl bf-btn-primary flex items-center justify-center shadow-xl animate-bounce">
            <Box className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-xl font-extrabold tracking-wide">箱序 BoxFlow 載入中...</h1>
          <p className="text-xs text-slate-500">正在初始化 Firebase 與雲端即時同步</p>
        </div>
      </div>
    );
  }

  // 2) 初始化嚴重錯誤畫面
  if (initError) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <style>{embeddedStyles}</style>
        <div className="min-h-screen bf-app-bg flex items-center justify-center p-6">
          <div className="bf-glass rounded-3xl p-8 max-w-md text-center space-y-4">
            <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
            <h2 className="text-lg font-bold">系統初始化失敗</h2>
            <p className="text-sm text-slate-500">{initError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bf-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold"
            >
              重新載入
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3) 登入畫面
  if (!isLoggedIn) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <style>{embeddedStyles}</style>
        <LoginScreen
          systemName={settings.systemName || '箱序 BoxFlow'}
          logoUrl={settings.logoUrl}
          onLogin={handleLogin}
          darkMode={darkMode}
          onToggleDark={() => setDarkMode((d) => !d)}
        />
      </div>
    );
  }

  const renderMainContent = () => {
    if (dataLoading && items.length === 0 && boxes.length === 0 && !permissionError) {
      return <SkeletonCards count={8} />;
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            items={items}
            boxes={boxes}
            activityLogs={activityLogs}
            darkMode={darkMode}
            onNavigate={setActiveTab}
            onOpenAddItem={() => {
              setEditingItem(null);
              setItemModalOpen(true);
            }}
            onOpenAddBox={() => {
              setEditingBox(null);
              setBoxModalOpen(true);
            }}
          />
        );
      case 'items':
        return (
          <ItemsView
            items={items}
            boxes={boxes}
            categories={categories}
            locations={locations}
            globalSearch={globalSearch}
            onAdd={() => {
              setEditingItem(null);
              setItemModalOpen(true);
            }}
            onEdit={(it) => {
              setEditingItem(it);
              setItemModalOpen(true);
            }}
            onDelete={(it) => setDeleteConfirm({ type: 'item', target: it })}
            onViewDetail={(it) => setDetailItem(it)}
            onMoveItem={(it) => {
              setMoveItemTarget(it);
              setMoveDestBoxId(it.boxId || '');
            }}
            onBatchUpdateStatus={handleBatchUpdateStatus}
            onOpenScanner={() => setScannerOpen(true)}
          />
        );
      case 'boxes':
        return (
          <BoxesView
            boxes={boxes}
            items={items}
            globalSearch={globalSearch}
            onAdd={() => {
              setEditingBox(null);
              setBoxModalOpen(true);
            }}
            onEdit={(b) => {
              setEditingBox(b);
              setBoxModalOpen(true);
            }}
            onDelete={(b) => {
              setDeleteBoxAction('unassign');
              setDeleteBoxTransferId('');
              setDeleteConfirm({ type: 'box', target: b });
            }}
            onSelectBox={(b) => setDetailBox(b)}
            onUpdateBoxStatus={handleUpdateBoxStatus}
            onPrintLabel={printSingleBoxLabel}
            onOpenScanner={() => setScannerOpen(true)}
          />
        );
      case 'categories':
        return (
          <CategoriesView
            categories={categories}
            items={items}
            locations={locations}
            onSaveCategory={handleSaveCategory}
            onDeleteCategory={handleDeleteCategory}
            addToast={addToast}
          />
        );
      case 'progress':
        return (
          <PackingProgressView
            items={items}
            boxes={boxes}
            packingRecords={packingRecords}
            onPackItem={handlePackItem}
            onUpdateBoxStatus={handleUpdateBoxStatus}
          />
        );
      case 'locations':
        return (
          <LocationsView
            locations={locations}
            boxes={boxes}
            items={items}
            onSaveLocation={handleSaveLocation}
            onDeleteLocation={(loc) => {
              if (String(loc.id).startsWith('default_loc_')) {
                addToast('預設範本位置尚未寫入資料庫，無須刪除', 'info');
                return;
              }
              setDeleteConfirm({ type: 'location', target: loc });
            }}
            addToast={addToast}
          />
        );
      case 'calendar':
        return (
          <CalendarView
            items={items}
            boxes={boxes}
            packingRecords={packingRecords}
            onAddEvent={handleAddCalendarEvent}
          />
        );
      case 'reports':
        return (
          <ReportsView
            items={items}
            boxes={boxes}
            categories={categories}
            addToast={addToast}
            onPrintPackingPDF={printPackingPDF}
            onPrintAllLabels={printAllLabels}
          />
        );
      case 'settings':
        return (
          <SettingsView
            settings={settings}
            darkMode={darkMode}
            onToggleDark={() => setDarkMode((d) => !d)}
            onSaveSettings={handleSaveSettings}
            onChangePassword={handleChangePassword}
            isOnline={isOnline}
            fbUser={fbUser}
            permissionError={permissionError}
            addToast={addToast}
          />
        );
      default:
        return (
          <div className="bf-glass rounded-3xl p-12 text-center space-y-4">
            <h2 className="text-5xl font-extrabold text-amber-600">404</h2>
            <p className="text-base font-bold">找不到此頁面</p>
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="bf-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold"
            >
              返回首頁 Dashboard
            </button>
          </div>
        );
    }
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <style>{embeddedStyles}</style>

      <div className="min-h-screen bf-app-bg flex">
        {/* 手機版側邊欄遮罩 */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* 左側導覽側邊欄 */}
        <aside
          className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bf-glass border-r flex flex-col transition-transform duration-300 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-5 flex items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-700/60">
            <div className="flex items-center gap-2.5 min-w-0">
              {settings.logoUrl ? (
                <img src={settings.logoUrl} alt="Logo" className="w-9 h-9 rounded-xl object-cover" />
              ) : (
                <div className="w-9 h-9 rounded-xl bf-btn-primary flex items-center justify-center shrink-0">
                  <Box className="w-5 h-5 text-white" />
                </div>
              )}
              <div className="min-w-0">
                <h1 className="font-extrabold text-sm truncate">{settings.systemName || '箱序 BoxFlow'}</h1>
                <p className="text-[11px] text-slate-500">物品裝箱管理</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    active
                      ? 'bf-btn-primary shadow-md'
                      : 'hover:bg-amber-500/10 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-200/60 dark:border-slate-700/60">
            <button
              type="button"
              onClick={() => {
                setIsLoggedIn(false);
                safeSetLS(LS_KEYS.AUTH, null);
                addToast('您已安全登出系統', 'info');
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 transition"
            >
              <LogOut className="w-4 h-4" /> 登出系統
            </button>
          </div>
        </aside>

        {/* 右側主內容區 */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* 頂部工具列 */}
          <header className="sticky top-0 z-20 bf-glass border-b px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl bf-btn-secondary"
                aria-label="開啟選單"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="快速全域搜尋物品或箱號..."
                  className="bf-input w-full pl-9 pr-3 py-2 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                  isOnline ? 'bg-emerald-500/15 text-emerald-600' : 'bg-rose-500/15 text-rose-500'
                }`}
              >
                {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                {isOnline ? '已連線' : '離線'}
              </span>
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="p-2.5 rounded-xl bf-btn-secondary"
                title="掃描箱號"
              >
                <QrCode className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className="p-2.5 rounded-xl bf-btn-secondary"
                title="切換深淺色模式"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </header>

          {/* 離線或 Firestore 權限提醒橫幅 */}
          {!isOnline && (
            <div className="bg-rose-600 text-white text-xs font-semibold px-4 py-2 text-center">
              目前網路已中斷，系統處於離線唯讀提示模式，網路恢復後將重新同步。
            </div>
          )}
          {permissionError && (
            <div className="bg-amber-600 text-white text-xs font-semibold px-4 py-2.5 flex flex-wrap items-center justify-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Firestore 目前拒絕讀寫（allow read, write: if false），請至「系統設定」複製安全規則並發布至 Firebase Console。</span>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="underline font-bold"
              >
                前往設定
              </button>
            </div>
          )}

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24">
            {renderMainContent()}
          </main>
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2">
        {fabOpen && (
          <div className="flex flex-col items-end gap-2 bf-scale-in">
            <button
              type="button"
              onClick={() => {
                setFabOpen(false);
                setEditingItem(null);
                setItemModalOpen(true);
              }}
              className="bf-glass px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg"
            >
              <Package className="w-4 h-4 text-amber-600" /> 新增物品
            </button>
            <button
              type="button"
              onClick={() => {
                setFabOpen(false);
                setEditingBox(null);
                setBoxModalOpen(true);
              }}
              className="bf-glass px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg"
            >
              <Box className="w-4 h-4 text-teal-600" /> 建立箱子
            </button>
            <button
              type="button"
              onClick={() => {
                setFabOpen(false);
                setScannerOpen(true);
              }}
              className="bf-glass px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg"
            >
              <QrCode className="w-4 h-4 text-indigo-600" /> 掃描箱號
            </button>
            <button
              type="button"
              onClick={() => {
                setFabOpen(false);
                setActiveTab('progress');
              }}
              className="bf-glass px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg"
            >
              <ClipboardCheck className="w-4 h-4 text-emerald-600" /> 快速裝箱
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={() => setFabOpen((v) => !v)}
          className="w-14 h-14 rounded-2xl bf-btn-primary shadow-2xl flex items-center justify-center"
          aria-label="快速操作選單"
        >
          {fabOpen ? <X className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
        </button>
      </div>

      {/* Toast 通知 */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto bf-glass rounded-xl px-4 py-3 shadow-xl flex items-center gap-2.5 text-sm font-semibold bf-scale-in"
          >
            {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
            {t.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />}
            {t.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
            {t.type === 'info' && <Info className="w-4 h-4 text-sky-500 shrink-0" />}
            <span className="leading-snug">{t.message}</span>
          </div>
        ))}
      </div>

      {/* 各種功能 Modal */}
      <ItemFormModal
        open={itemModalOpen}
        onClose={() => setItemModalOpen(false)}
        editingItem={editingItem}
        categories={categories}
        boxes={boxes}
        locations={locations}
        items={items}
        draft={itemDraft}
        onSaveDraft={setItemDraft}
        onSubmit={handleSaveItem}
      />

      <BoxFormModal
        open={boxModalOpen}
        onClose={() => setBoxModalOpen(false)}
        editingBox={editingBox}
        boxes={boxes}
        locations={locations}
        prefix={settings.boxCodePrefix}
        onSubmit={handleSaveBox}
      />

      <ScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        boxes={boxes}
        onSelectBox={(b) => setDetailBox(b)}
        addToast={addToast}
      />

      {/* 物品詳情 Modal */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.name || '物品詳情'}
        subtitle={`建立於 ${formatDateTime(detailItem?.createdAt)}`}
      >
        {detailItem && (
          <div className="space-y-4 text-sm">
            {detailItem.photoUrl && (
              <img
                src={detailItem.photoUrl}
                alt={detailItem.name}
                className="w-full h-48 object-cover rounded-xl border border-slate-200 dark:border-slate-700"
              />
            )}
            <div className="grid grid-cols-2 gap-3">
              <div><span className="text-slate-500 text-xs block">分類</span><strong>{detailItem.category}</strong></div>
              <div><span className="text-slate-500 text-xs block">數量</span><strong>{detailItem.quantity} {detailItem.unit}</strong></div>
              <div><span className="text-slate-500 text-xs block">所屬箱子</span><strong>{boxes.find((b) => b.id === detailItem.boxId)?.code || '未裝箱'}</strong></div>
              <div><span className="text-slate-500 text-xs block">存放位置</span><strong>{detailItem.location || '-'}</strong></div>
              <div><span className="text-slate-500 text-xs block">打包狀態</span><strong>{detailItem.status}</strong></div>
              <div><span className="text-slate-500 text-xs block">重要程度</span><strong>{detailItem.importance || '一般'}</strong></div>
              <div><span className="text-slate-500 text-xs block">估計價值</span><strong>{detailItem.price != null ? `$${detailItem.price}` : '-'}</strong></div>
              <div><span className="text-slate-500 text-xs block">重量 / 尺寸</span><strong>{detailItem.weight != null ? `${detailItem.weight} kg` : '-'} / {detailItem.dimensions || '-'}</strong></div>
            </div>
            {detailItem.notes && (
              <div className="p-3 rounded-xl bg-slate-500/5">
                <span className="text-xs text-slate-500 block mb-1">備註</span>
                <p>{detailItem.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* 移動物品至其他箱子 Modal */}
      <Modal
        open={Boolean(moveItemTarget)}
        onClose={() => setMoveItemTarget(null)}
        title="移動物品至箱子"
        subtitle={moveItemTarget ? `物品：${moveItemTarget.name}` : ''}
        size="sm"
      >
        <div className="space-y-4">
          <select
            value={moveDestBoxId}
            onChange={(e) => setMoveDestBoxId(e.target.value)}
            className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
          >
            <option value="">（移出箱子／改為未裝箱）</option>
            {boxes.map((b) => (
              <option key={b.id} value={b.id}>
                [{b.code}] {b.name}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setMoveItemTarget(null)} className="bf-btn-secondary px-4 py-2 rounded-xl text-sm">
              取消
            </button>
            <button
              type="button"
              onClick={async () => {
                const ok = await handlePackItem(moveItemTarget.id, moveDestBoxId);
                if (ok) setMoveItemTarget(null);
              }}
              className="bf-btn-primary px-5 py-2 rounded-xl text-sm font-bold"
            >
              確認移動
            </button>
          </div>
        </div>
      </Modal>

      {/* 箱子詳情與箱內物品管理 Modal */}
      <Modal
        open={Boolean(detailBox)}
        onClose={() => setDetailBox(null)}
        title={detailBox ? `[${detailBox.code}] ${detailBox.name}` : ''}
        subtitle={detailBox ? `目的地：${detailBox.destination || '未指定'} · 狀態：${detailBox.status}` : ''}
        size="lg"
      >
        {detailBox && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-500/5">
              <div className="space-y-1 text-sm">
                <p>類型：{detailBox.type} ｜ 存放位置：{detailBox.location || '-'}</p>
                <p>注意事項：{detailBox.caution || '無'}</p>
                <p className="text-xs text-slate-400">最後更新：{formatDateTime(detailBox.updatedAt || detailBox.createdAt)}</p>
              </div>
              <BoxCodeVisualQR code={detailBox.code} size={84} />
            </div>

            <div>
              <h4 className="text-sm font-bold mb-2">
                箱內物品清單（{items.filter((i) => i.boxId === detailBox.id).length} 件）
              </h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {items.filter((i) => i.boxId === detailBox.id).length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">此箱目前為空，可至「裝箱進度」或「物品管理」加入物品</p>
                ) : (
                  items
                    .filter((i) => i.boxId === detailBox.id)
                    .map((it) => (
                      <div key={it.id} className="p-3 rounded-xl border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between text-sm">
                        <div>
                          <span className="font-semibold">{it.name}</span>
                          <span className="text-xs text-slate-500 ml-2">
                            {it.category} · {it.quantity} {it.unit}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handlePackItem(it.id, '')}
                          className="text-xs text-rose-500 font-semibold hover:underline"
                        >
                          移出箱子
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* 二次確認刪除 Modal */}
      <Modal
        open={Boolean(deleteConfirm)}
        onClose={() => setDeleteConfirm(null)}
        title="確認刪除"
        size="sm"
      >
        {deleteConfirm && (
          <div className="space-y-4 text-sm">
            {deleteConfirm.type === 'item' && (
              <p>
                確定要永久刪除物品「<strong>{deleteConfirm.target.name}</strong>」嗎？此操作無法復原。
              </p>
            )}
            {deleteConfirm.type === 'box' && (
              <div className="space-y-3">
                <p>
                  確定要刪除箱子「<strong>{deleteConfirm.target.code} {deleteConfirm.target.name}</strong>」嗎？
                </p>
                {items.filter((i) => i.boxId === deleteConfirm.target.id).length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2 text-xs">
                    <p className="font-bold text-amber-700 dark:text-amber-300">
                      此箱尚有 {items.filter((i) => i.boxId === deleteConfirm.target.id).length} 件物品（系統不會刪除物品）：
                    </p>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={deleteBoxAction === 'unassign'}
                        onChange={() => setDeleteBoxAction('unassign')}
                      />
                      將箱內物品解除關聯（改為未裝箱）
                    </label>
                    {boxes.filter((b) => b.id !== deleteConfirm.target.id).length > 0 && (
                      <div className="space-y-1.5">
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            checked={deleteBoxAction === 'transfer'}
                            onChange={() => setDeleteBoxAction('transfer')}
                          />
                          移轉至其他箱子
                        </label>
                        {deleteBoxAction === 'transfer' && (
                          <select
                            value={deleteBoxTransferId}
                            onChange={(e) => setDeleteBoxTransferId(e.target.value)}
                            className="bf-input w-full px-2.5 py-1.5 rounded-lg text-xs"
                          >
                            <option value="">請選擇目標箱子</option>
                            {boxes
                              .filter((b) => b.id !== deleteConfirm.target.id)
                              .map((b) => (
                                <option key={b.id} value={b.id}>
                                  [{b.code}] {b.name}
                                </option>
                              ))}
                          </select>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            {(deleteConfirm.type === 'category' || deleteConfirm.type === 'location') && (
              <p>
                確定要刪除「<strong>{deleteConfirm.target.name}</strong>」嗎？
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="bf-btn-secondary px-4 py-2 rounded-xl text-sm"
              >
                取消
              </button>
              <button
                type="button"
                onClick={executeDelete}
                disabled={deleteConfirm.type === 'box' && deleteBoxAction === 'transfer' && !deleteBoxTransferId}
                className="px-5 py-2 rounded-xl text-sm font-bold bg-rose-500 text-white hover:bg-rose-600 transition disabled:opacity-50"
              >
                確認刪除
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
