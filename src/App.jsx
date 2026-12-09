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
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Package,
  Box,
  LayoutDashboard,
  Tags,
  MapPin,
  Calendar,
  BarChart3,
  Settings,
  ListChecks,
  Plus,
  Search,
  QrCode,
  Camera,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Edit2,
  Trash2,
  Eye,
  ArrowRightLeft,
  Printer,
  Download,
  CheckCircle2,
  AlertTriangle,
  Info,
  WifiOff,
  Wifi,
  RefreshCw,
  Lock,
  Copy,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  ShieldAlert,
  Gem,
  Clock,
  FileSpreadsheet,
  FileText,
  Layers,
  Compass,
} from 'lucide-react';

/* ============================================================================
 * 1. 常數設定與工具函式
 * ============================================================================ */

const DEFAULT_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBh9Um8hFFQ0vSimvmdpc7wY5aAbYDGUDU',
  authDomain: 'book-c8b96.firebaseapp.com',
  projectId: 'book-c8b96',
  storageBucket: 'book-c8b96.firebasestorage.app',
  messagingSenderId: '174756185156',
  appId: '1:174756185156:web:7c1fda17807d27e1ad6811',
  measurementId: 'G-G8B18SJWE5',
};

const STORAGE_KEYS = {
  AUTH: 'boxflow_auth_session_v2',
  DARK: 'boxflow_dark_mode_v2',
  ITEM_DRAFT: 'boxflow_item_draft_v2',
  FB_CONFIG: 'boxflow_fb_config_v2',
};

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

const BOX_TYPES = ['紙箱', '塑膠箱', '收納箱', '行李箱', '文件箱', '特殊箱', '其他'];
const UNITS = ['件', '個', '組', '本', '袋', '盒', '台', '雙', '套'];
const IMPORTANCE_LEVELS = ['一般', '重要', '非常重要'];

const DEFAULT_CATEGORIES = [
  { name: '衣物', icon: '👕', color: '#d97706', description: '四季服飾、外套、鞋帽', defaultLocation: '臥室' },
  { name: '書籍', icon: '📚', color: '#0f766e', description: '課本、小說、雜誌與筆記', defaultLocation: '書房' },
  { name: '文件', icon: '📄', color: '#2563eb', description: '重要證件、合約、帳單', defaultLocation: '書房' },
  { name: '電子產品', icon: '💻', color: '#7c3aed', description: '筆電、相機、線材與充電器', defaultLocation: '客廳' },
  { name: '廚房用品', icon: '🍳', color: '#e11d48', description: '鍋具、餐盤、杯具與小家電', defaultLocation: '廚房' },
  { name: '生活用品', icon: '🧴', color: '#059669', description: '盥洗、清潔與日用消耗品', defaultLocation: '儲藏室' },
  { name: '易碎物品', icon: '🏺', color: '#dc2626', description: '玻璃、陶瓷、紀念品', defaultLocation: '客廳' },
  { name: '貴重物品', icon: '💎', color: '#b45309', description: '珠寶、現金、重要收藏', defaultLocation: '臥室' },
  { name: '其他', icon: '📦', color: '#64748b', description: '其他未分類物品', defaultLocation: '倉庫' },
];

const DEFAULT_LOCATIONS = [
  { name: '原住所', color: '#d97706', description: '目前整理出發點' },
  { name: '新住所', color: '#059669', description: '搬遷目標地點' },
  { name: '客廳', color: '#2563eb', description: '公共起居區域' },
  { name: '臥室', color: '#7c3aed', description: '主要休憩空間' },
  { name: '書房', color: '#0f766e', description: '閱讀與工作空間' },
  { name: '廚房', color: '#e11d48', description: '烹飪與餐具收納區' },
  { name: '儲藏室', color: '#64748b', description: '備品與雜物暫存區' },
  { name: '倉庫', color: '#475569', description: '長期寄放空間' },
];

const THEME_PRESETS = {
  retro: {
    label: '復古暖紙',
    accent: '#b45309',
    accentSoft: '#fef3c7',
    bgLight: 'linear-gradient(135deg, #fbf7ef 0%, #f4ead8 52%, #efe4d0 100%)',
    bgDark: 'linear-gradient(135deg, #171411 0%, #1f1a15 55%, #161310 100%)',
  },
  sage: {
    label: '森語鼠尾草',
    accent: '#0f766e',
    accentSoft: '#ccfbf1',
    bgLight: 'linear-gradient(135deg, #f3faf7 0%, #e6f4ee 55%, #edf6f9 100%)',
    bgDark: 'linear-gradient(135deg, #0f1716 0%, #132220 55%, #0e1619 100%)',
  },
  indigo: {
    label: '靛青晨霧',
    accent: '#4338ca',
    accentSoft: '#e0e7ff',
    bgLight: 'linear-gradient(135deg, #f5f7ff 0%, #eaeeff 55%, #f4f2ff 100%)',
    bgDark: 'linear-gradient(135deg, #101322 0%, #171c33 55%, #121426 100%)',
  },
  rose: {
    label: '暮色陶紅',
    accent: '#be123c',
    accentSoft: '#ffe4e6',
    bgLight: 'linear-gradient(135deg, #fff6f6 0%, #fceaea 55%, #fdf2f8 100%)',
    bgDark: 'linear-gradient(135deg, #1c1115 0%, #26161c 55%, #1a1116 100%)',
  },
};

const CHART_COLORS = [
  '#b45309',
  '#0f766e',
  '#2563eb',
  '#7c3aed',
  '#e11d48',
  '#059669',
  '#d97706',
  '#0284c7',
  '#db2777',
  '#475569',
];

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

function getFirebaseConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.FB_CONFIG);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.apiKey && parsed.projectId) {
        return { ...DEFAULT_FIREBASE_CONFIG, ...parsed };
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_FIREBASE_CONFIG;
}

async function sha256Hex(text) {
  const str = String(text || '');
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(str);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fallback_${(h >>> 0).toString(16)}`;
}

function formatDate(ts, withTime = false) {
  if (!ts) return '—';
  const d = typeof ts === 'number' ? new Date(ts) : ts?.toDate ? ts.toDate() : new Date(ts);
  if (Number.isNaN(d.getTime())) return '—';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  if (!withTime) return `${y}-${m}-${day}`;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${hh}:${mm}`;
}

function getDateKey(ts) {
  if (!ts) return '';
  const d = typeof ts === 'number' ? new Date(ts) : ts?.toDate ? ts.toDate() : new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function generateBoxCode(prefix, boxes) {
  const cleanPrefix = (prefix || 'BF').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '') || 'BF';
  const existing = new Set((boxes || []).map((b) => String(b.code || '').toUpperCase()));
  let seq = (boxes?.length || 0) + 1;
  while (existing.has(`${cleanPrefix}-${String(seq).padStart(3, '0')}`)) {
    seq += 1;
  }
  return `${cleanPrefix}-${String(seq).padStart(3, '0')}`;
}

function exportToCSV(filename, headers, rows) {
  const escapeCell = (val) => {
    const s = val === null || val === undefined ? '' : String(val);
    if (s.includes('"') || s.includes(',') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/* 確定性圖形 QR 識別碼（純內嵌 SVG，不依賴外部圖片網址） */
function DeterministicQRCode({ value, size = 96 }) {
  const grid = 21;
  const cells = useMemo(() => {
    const str = String(value || 'BOXFLOW');
    let seed = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      seed ^= str.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }
    const matrix = Array.from({ length: grid }, () => Array(grid).fill(false));
    const drawFinder = (r0, c0) => {
      for (let r = 0; r < 7; r += 1) {
        for (let c = 0; c < 7; c += 1) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          matrix[r0 + r][c0 + c] = border || center;
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, grid - 7);
    drawFinder(grid - 7, 0);

    let s = seed >>> 0;
    for (let r = 0; r < grid; r += 1) {
      for (let c = 0; c < grid; c += 1) {
        const inFinder =
          (r < 8 && c < 8) || (r < 8 && c >= grid - 8) || (r >= grid - 8 && c < 8);
        if (inFinder) continue;
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        matrix[r][c] = ((s >>> 24) & 1) === 1;
      }
    }
    return matrix;
  }, [value]);

  const cellSize = size / grid;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ background: '#ffffff', padding: 4, borderRadius: 8, border: '1px solid #e2e8f0' }}
      aria-label={`QR Code ${value}`}
    >
      {cells.map((row, r) =>
        row.map((on, c) =>
          on ? (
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

function getStatusBadgeStyle(status) {
  switch (status) {
    case '已完成':
    case '已拆箱':
    case '已抵達':
    case '已送達':
      return { bg: 'rgba(16, 185, 129, 0.16)', color: '#059669' };
    case '已封箱':
    case '已裝箱':
      return { bg: 'rgba(37, 99, 235, 0.15)', color: '#2563eb' };
    case '搬運中':
    case '待搬運':
      return { bg: 'rgba(124, 58, 237, 0.15)', color: '#7c3aed' };
    case '打包中':
    case '裝箱中':
    case '整理中':
    case '待封箱':
      return { bg: 'rgba(217, 119, 6, 0.16)', color: '#b45309' };
    default:
      return { bg: 'rgba(100, 116, 139, 0.16)', color: '#475569' };
  }
}

/* ============================================================================
 * 2. 基礎通用 UI 元件
 * ============================================================================ */

function AnimatedNumber({ value, suffix = '' }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    const start = prevRef.current;
    const diff = target - start;
    if (diff === 0) {
      setDisplay(target);
      return undefined;
    }
    const duration = 420;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(start + diff * eased));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = target;
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target]);

  return (
    <span>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

function Modal({ open, onClose, title, subtitle, maxWidth = 640, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="bf-modal-backdrop" onClick={onClose}>
      <div
        className="bf-modal-panel bf-card"
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bf-modal-header">
          <div>
            <h3 className="bf-modal-title">{title}</h3>
            {subtitle && <p className="bf-muted bf-text-xs">{subtitle}</p>}
          </div>
          <button type="button" className="bf-icon-btn" onClick={onClose} aria-label="關閉">
            <X size={18} />
          </button>
        </div>
        <div className="bf-modal-body">{children}</div>
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="bf-empty-state bf-card">
      <div className="bf-empty-icon">
        <Icon size={28} />
      </div>
      <h4 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{title}</h4>
      <p className="bf-muted bf-text-sm" style={{ maxWidth: 360, margin: '0 auto 16px' }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button type="button" className="bf-btn bf-btn-primary" onClick={onAction}>
          <Plus size={16} /> {actionLabel}
        </button>
      )}
    </div>
  );
}

function SkeletonCards({ count = 4 }) {
  return (
    <div className="bf-grid-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="bf-card bf-skeleton-card">
          <div className="bf-skeleton-line" style={{ width: '45%', height: 14 }} />
          <div className="bf-skeleton-line" style={{ width: '65%', height: 28, marginTop: 12 }} />
          <div className="bf-skeleton-line" style={{ width: '35%', height: 12, marginTop: 10 }} />
        </div>
      ))}
    </div>
  );
}

/* ============================================================================
 * 3. 登入畫面
 * ============================================================================ */

function LoginScreen({ systemName, logoUrl, expectedHash, onLoginSuccess, darkMode, onToggleDark }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    const trimmed = password.trim();
    if (!trimmed) {
      setError('請輸入登入密碼');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const inputHash = await sha256Hex(trimmed);
      const defaultHash = await sha256Hex('1234');
      const target = expectedHash || defaultHash;
      if (inputHash === target) {
        localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify({ loggedIn: true, at: Date.now() }));
        onLoginSuccess();
      } else {
        setError('密碼不正確（預設密碼為 1234）');
      }
    } catch {
      setError('驗證過程發生錯誤，請重試');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bf-login-wrap">
      <div className="bf-login-card bf-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {logoUrl ? (
              <img
                src={logoUrl}
                alt="Logo"
                style={{ width: 42, height: 42, borderRadius: 12, objectFit: 'cover' }}
              />
            ) : (
              <div className="bf-brand-badge">
                <Box size={22} />
              </div>
            )}
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.2 }}>{systemName}</h1>
              <p className="bf-muted bf-text-xs">物品打包與裝箱管理系統</p>
            </div>
          </div>
          <button
            type="button"
            className="bf-icon-btn"
            onClick={onToggleDark}
            title={darkMode ? '切換淺色模式' : '切換深色模式'}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <p className="bf-muted bf-text-sm" style={{ marginBottom: 20 }}>
          請輸入管理密碼以進入儀表板與跨裝置雲端同步作業。
        </p>

        <form onSubmit={handleSubmit} className="bf-stack-md">
          <div className="bf-field">
            <label className="bf-label">
              管理密碼 <span className="bf-req">*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}
              />
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="預設密碼：1234"
                className="bf-input"
                style={{ paddingLeft: 36 }}
                autoFocus
              />
            </div>
            {error && <p className="bf-error-text">{error}</p>}
          </div>

          <button type="submit" className="bf-btn bf-btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? '驗證中...' : '登入箱序 BoxFlow'}
          </button>
        </form>

        <div className="bf-login-hint bf-text-xs bf-muted">
          預設密碼為 <strong>1234</strong>，登入後可於「系統設定」安全更新（採用 SHA-256 雜湊儲存）。
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. 物品新增 / 編輯表單 Modal
 * ============================================================================ */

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
  onGoSettings,
}) {
  const defaultCategory = categories[0]?.name || '其他';
  const emptyForm = useMemo(
    () => ({
      name: '',
      photoUrl: '',
      category: defaultCategory,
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
      location: '',
      status: '尚未整理',
      notes: '',
    }),
    [defaultCategory]
  );

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  const [showDraftBanner, setShowDraftBanner] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setSubmitError('');
    if (editingItem) {
      setShowDraftBanner(false);
      setForm({
        name: editingItem.name || '',
        photoUrl: editingItem.photoUrl || '',
        category: editingItem.category || defaultCategory,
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
      setShowDraftBanner(Boolean(draft && draft.name));
    }
  }, [open, editingItem, defaultCategory, emptyForm, draft]);

  const updateField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (!editingItem) {
        onSaveDraft(next);
      }
      return next;
    });
    setErrors((prev) => ({ ...prev, [key]: '' }));
    setSubmitError('');
  };

  const validate = () => {
    const nextErr = {};
    const name = form.name.trim();
    if (!name) nextErr.name = '請輸入物品名稱';
    if (!form.category.trim()) nextErr.category = '請選擇物品分類';

    const dup = items.find(
      (it) =>
        it.id !== editingItem?.id &&
        it.name.trim().toLowerCase() === name.toLowerCase() &&
        (it.boxId || '') === (form.boxId || '')
    );
    if (name && dup) {
      nextErr.name = '同一箱子或未裝箱清單中已有相同名稱的物品';
    }

    const qty = Number(form.quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      nextErr.quantity = '物品數量必須大於 0';
    }
    if (form.price !== '' && (Number.isNaN(Number(form.price)) || Number(form.price) < 0)) {
      nextErr.price = '價格不可為負數';
    }
    if (form.weight !== '' && (Number.isNaN(Number(form.weight)) || Number(form.weight) < 0)) {
      nextErr.weight = '重量不可為負數';
    }
    setErrors(nextErr);
    return Object.keys(nextErr).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || !validate()) return;
    setSaving(true);
    setSubmitError('');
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
      const res = await onSubmit(payload, editingItem);
      if (res?.ok) {
        if (!editingItem) onSaveDraft(null);
        onClose();
      } else if (res?.error) {
        setSubmitError(res.error);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingItem ? '編輯物品資料' : '新增物品'}
      subtitle="支援自動儲存草稿與即時表單驗證"
      maxWidth={720}
    >
      {showDraftBanner && (
        <div className="bf-alert bf-alert-info" style={{ marginBottom: 14 }}>
          <span>偵測到上次尚未送出的草稿「{draft?.name}」</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="bf-btn bf-btn-primary bf-btn-sm"
              onClick={() => {
                setForm({ ...emptyForm, ...draft });
                setShowDraftBanner(false);
              }}
            >
              恢復草稿
            </button>
            <button
              type="button"
              className="bf-btn bf-btn-secondary bf-btn-sm"
              onClick={() => {
                onSaveDraft(null);
                setShowDraftBanner(false);
              }}
            >
              清除
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bf-stack-md">
        <div className="bf-form-grid">
          <div className="bf-field">
            <label className="bf-label">
              物品名稱 <span className="bf-req">*</span>
            </label>
            <input
              type="text"
              className="bf-input"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="例如：陶瓷手沖壺、冬季羽絨衣"
            />
            {errors.name && <span className="bf-error-text">{errors.name}</span>}
          </div>

          <div className="bf-field">
            <label className="bf-label">
              物品分類 <span className="bf-req">*</span>
            </label>
            <select
              className="bf-input"
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id || c.name} value={c.name}>
                  {c.icon ? `${c.icon} ` : ''}
                  {c.name}
                </option>
              ))}
            </select>
            {errors.category && <span className="bf-error-text">{errors.category}</span>}
          </div>

          <div className="bf-field">
            <label className="bf-label">
              數量 <span className="bf-req">*</span>
            </label>
            <input
              type="number"
              min="1"
              className="bf-input"
              value={form.quantity}
              onChange={(e) => updateField('quantity', e.target.value)}
            />
            {errors.quantity && <span className="bf-error-text">{errors.quantity}</span>}
          </div>

          <div className="bf-field">
            <label className="bf-label">單位</label>
            <select
              className="bf-input"
              value={form.unit}
              onChange={(e) => updateField('unit', e.target.value)}
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          <div className="bf-field">
            <label className="bf-label">所屬箱子</label>
            <select
              className="bf-input"
              value={form.boxId}
              onChange={(e) => updateField('boxId', e.target.value)}
            >
              <option value="">尚未裝箱</option>
              {boxes.map((b) => (
                <option key={b.id} value={b.id}>
                  [{b.code}] {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="bf-field">
            <label className="bf-label">存放位置</label>
            <select
              className="bf-input"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
            >
              <option value="">未指定位置</option>
              {locations.map((loc) => (
                <option key={loc.id || loc.name} value={loc.name}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div className="bf-field">
            <label className="bf-label">打包狀態</label>
            <select
              className="bf-input"
              value={form.status}
              onChange={(e) => updateField('status', e.target.value)}
            >
              {ITEM_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="bf-field">
            <label className="bf-label">重要程度</label>
            <select
              className="bf-input"
              value={form.importance}
              onChange={(e) => updateField('importance', e.target.value)}
            >
              {IMPORTANCE_LEVELS.map((lv) => (
                <option key={lv} value={lv}>
                  {lv}
                </option>
              ))}
            </select>
          </div>

          <div className="bf-field">
            <label className="bf-label">估計價值（元）</label>
            <input
              type="number"
              min="0"
              className="bf-input"
              value={form.price}
              onChange={(e) => updateField('price', e.target.value)}
              placeholder="選填"
            />
            {errors.price && <span className="bf-error-text">{errors.price}</span>}
          </div>

          <div className="bf-field">
            <label className="bf-label">重量（kg）</label>
            <input
              type="number"
              min="0"
              step="0.1"
              className="bf-input"
              value={form.weight}
              onChange={(e) => updateField('weight', e.target.value)}
              placeholder="選填"
            />
            {errors.weight && <span className="bf-error-text">{errors.weight}</span>}
          </div>

          <div className="bf-field">
            <label className="bf-label">尺寸規格</label>
            <input
              type="text"
              className="bf-input"
              value={form.dimensions}
              onChange={(e) => updateField('dimensions', e.target.value)}
              placeholder="例如：30x20x15 cm"
            />
          </div>

          <div className="bf-field">
            <label className="bf-label">照片網址 URL</label>
            <input
              type="url"
              className="bf-input"
              value={form.photoUrl}
              onChange={(e) => updateField('photoUrl', e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="bf-field bf-col-span-2">
            <label className="bf-label">特殊標記</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, paddingTop: 4 }}>
              <label className="bf-checkbox-label">
                <input
                  type="checkbox"
                  checked={form.isFragile}
                  onChange={(e) => updateField('isFragile', e.target.checked)}
                />
                <span>易碎物品</span>
              </label>
              <label className="bf-checkbox-label">
                <input
                  type="checkbox"
                  checked={form.isValuable}
                  onChange={(e) => updateField('isValuable', e.target.checked)}
                />
                <span>貴重物品</span>
              </label>
              <label className="bf-checkbox-label">
                <input
                  type="checkbox"
                  checked={form.needsSpecialCare}
                  onChange={(e) => updateField('needsSpecialCare', e.target.checked)}
                />
                <span>需特殊處理</span>
              </label>
            </div>
          </div>

          <div className="bf-field bf-col-span-2">
            <label className="bf-label">物品描述與備註</label>
            <textarea
              rows={3}
              className="bf-input"
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="填寫防撞需求、配件清單或拆箱注意事項..."
            />
          </div>
        </div>

        {submitError && (
          <div className="bf-alert bf-alert-danger">
            <span>⚠️ {submitError}</span>
            {onGoSettings && (
              <button
                type="button"
                className="bf-link-btn"
                onClick={() => {
                  onClose();
                  onGoSettings();
                }}
              >
                前往系統設定修正規則 →
              </button>
            )}
          </div>
        )}

        <div className="bf-modal-footer">
          <button type="button" className="bf-btn bf-btn-secondary" onClick={onClose}>
            取消
          </button>
          <button type="submit" className="bf-btn bf-btn-primary" disabled={saving}>
            {saving ? '儲存中...' : editingItem ? '更新物品' : '新增物品'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ============================================================================
 * 5. 箱子新增 / 編輯表單 Modal
 * ============================================================================ */

function BoxFormModal({ open, onClose, editingBox, boxes, locations, prefix, onSubmit, onGoSettings }) {
  const [form, setForm] = useState({
    name: '',
    code: '',
    type: '紙箱',
    color: '#b45309',
    dimensions: '',
    capacity: '',
    destination: '',
    location: '',
    status: '尚未使用',
    caution: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setSubmitError('');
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
        code: generateBoxCode(prefix, boxes),
        type: '紙箱',
        color: '#b45309',
        dimensions: '',
        capacity: '',
        destination: locations[1]?.name || '',
        location: locations[0]?.name || '',
        status: '整理中',
        caution: '',
        notes: '',
      });
    }
  }, [open, editingBox, boxes, locations, prefix]);

  const validate = () => {
    const nextErr = {};
    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();
    if (!name) nextErr.name = '請輸入箱子名稱';
    if (!code) nextErr.code = '請輸入箱號';
    const dup = boxes.find(
      (b) => b.id !== editingBox?.id && String(b.code || '').toUpperCase() === code
    );
    if (code && dup) nextErr.code = `箱號 ${code} 已存在，請使用其他編號`;
    if (form.capacity !== '' && (Number.isNaN(Number(form.capacity)) || Number(form.capacity) < 0)) {
      nextErr.capacity = '容量或承重不可為負數';
    }
    setErrors(nextErr);
    return Object.keys(nextErr).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || !validate()) return;
    setSaving(true);
    setSubmitError('');
    try {
      const res = await onSubmit(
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
      if (res?.ok) {
        onClose();
      } else if (res?.error) {
        setSubmitError(res.error);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingBox ? `編輯箱子 ${editingBox.code}` : '新增裝箱箱子'}
      subtitle="自動產生唯一箱號並即時生成 QR Code 標籤"
      maxWidth={680}
    >
      <form onSubmit={handleSubmit} className="bf-stack-md">
        <div className="bf-form-grid">
          <div className="bf-field">
            <label className="bf-label">
              箱子名稱 <span className="bf-req">*</span>
            </label>
            <input
              type="text"
              className="bf-input"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="例如：客廳書籍一號箱、廚房易碎餐具"
            />
            {errors.name && <span className="bf-error-text">{errors.name}</span>}
          </div>

          <div className="bf-field">
            <label className="bf-label">
              箱號 <span className="bf-req">*</span>
            </label>
            <input
              type="text"
              className="bf-input"
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
            />
            {errors.code && <span className="bf-error-text">{errors.code}</span>}
          </div>

          <div className="bf-field">
            <label className="bf-label">箱子類型</label>
            <select
              className="bf-input"
              value={form.type}
              onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
            >
              {BOX_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="bf-field">
            <label className="bf-label">標籤顏色</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <input
                type="color"
                value={form.color}
                onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
                style={{ width: 44, height: 38, borderRadius: 8, border: 'none', cursor: 'pointer' }}
              />
              <span className="bf-text-xs bf-muted">{form.color}</span>
            </div>
          </div>

          <div className="bf-field">
            <label className="bf-label">目前存放位置</label>
            <select
              className="bf-input"
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
            >
              <option value="">未指定</option>
              {locations.map((loc) => (
                <option key={loc.id || loc.name} value={loc.name}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div className="bf-field">
            <label className="bf-label">搬運目的地</label>
            <select
              className="bf-input"
              value={form.destination}
              onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))}
            >
              <option value="">未指定</option>
              {locations.map((loc) => (
                <option key={loc.id || loc.name} value={loc.name}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div className="bf-field">
            <label className="bf-label">箱子狀態</label>
            <select
              className="bf-input"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            >
              {BOX_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="bf-field">
            <label className="bf-label">承重或容量上限（kg）</label>
            <input
              type="number"
              min="0"
              step="0.5"
              className="bf-input"
              value={form.capacity}
              onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))}
              placeholder="選填"
            />
            {errors.capacity && <span className="bf-error-text">{errors.capacity}</span>}
          </div>

          <div className="bf-field">
            <label className="bf-label">箱子尺寸</label>
            <input
              type="text"
              className="bf-input"
              value={form.dimensions}
              onChange={(e) => setForm((p) => ({ ...p, dimensions: e.target.value }))}
              placeholder="例如：50x40x35 cm"
            />
          </div>

          <div className="bf-field">
            <label className="bf-label">搬運注意事項</label>
            <input
              type="text"
              className="bf-input"
              value={form.caution}
              onChange={(e) => setForm((p) => ({ ...p, caution: e.target.value }))}
              placeholder="例如：內含易碎品、請勿重壓"
            />
          </div>

          <div className="bf-field bf-col-span-2">
            <label className="bf-label">備註</label>
            <textarea
              rows={2}
              className="bf-input"
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
            />
          </div>
        </div>

        {submitError && (
          <div className="bf-alert bf-alert-danger">
            <span>⚠️ {submitError}</span>
            {onGoSettings && (
              <button
                type="button"
                className="bf-link-btn"
                onClick={() => {
                  onClose();
                  onGoSettings();
                }}
              >
                前往系統設定修正規則 →
              </button>
            )}
          </div>
        )}

        <div className="bf-modal-footer">
          <button type="button" className="bf-btn bf-btn-secondary" onClick={onClose}>
            取消
          </button>
          <button type="submit" className="bf-btn bf-btn-primary" disabled={saving}>
            {saving ? '儲存中...' : editingBox ? '更新箱子' : '建立箱子'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ============================================================================
 * 6. 相機 QR Code / 箱號掃描 Modal
 * ============================================================================ */

function ScannerModal({ open, onClose, boxes, onFoundBox }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(0);
  const lastCodeRef = useRef({ code: '', at: 0 });

  const [facingMode, setFacingMode] = useState('environment');
  const [cameraError, setCameraError] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [searching, setSearching] = useState(false);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const lookupCode = useCallback(
    (raw) => {
      const normalized = String(raw || '').trim().toUpperCase().replace(/^BOXFLOW:/, '');
      if (!normalized) return;
      const now = Date.now();
      if (lastCodeRef.current.code === normalized && now - lastCodeRef.current.at < 2000) return;
      lastCodeRef.current = { code: normalized, at: now };

      setSearching(true);
      const found = boxes.find(
        (b) => String(b.code || '').toUpperCase() === normalized || b.id === normalized
      );
      setTimeout(() => {
        setSearching(false);
        if (found) {
          stopCamera();
          onFoundBox(found);
          onClose();
        } else {
          setCameraError(`找不到箱號「${normalized}」，請確認箱號後重試`);
        }
      }, 220);
    },
    [boxes, onFoundBox, onClose, stopCamera]
  );

  useEffect(() => {
    if (!open) {
      stopCamera();
      return undefined;
    }
    setCameraError('');
    let active = true;

    const startCamera = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('此瀏覽器不支援相機存取，請改用下方手動輸入箱號。');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        if ('BarcodeDetector' in window) {
          const detector = new window.BarcodeDetector({
            formats: ['qr_code', 'code_128', 'code_39', 'ean_13'],
          });
          const scanLoop = async () => {
            if (!active || !videoRef.current) return;
            try {
              if (videoRef.current.readyState === 4) {
                const results = await detector.detect(videoRef.current);
                if (results && results.length > 0 && results[0].rawValue) {
                  lookupCode(results[0].rawValue);
                }
              }
            } catch {
              // ignore frame decode error
            }
            rafRef.current = requestAnimationFrame(scanLoop);
          };
          rafRef.current = requestAnimationFrame(scanLoop);
        }
      } catch {
        setCameraError('無法開啟相機（未授權或裝置無鏡頭），請於下方手動輸入箱號查詢。');
      }
    };

    startCamera();
    return () => {
      active = false;
      stopCamera();
    };
  }, [open, facingMode, stopCamera, lookupCode]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    lookupCode(manualCode);
  };

  return (
    <Modal open={open} onClose={onClose} title="掃描箱號 / QR Code" subtitle="對準箱子標籤或手動輸入箱號快速查詢" maxWidth={520}>
      <div className="bf-stack-md">
        <div className="bf-scanner-box">
          <video ref={videoRef} playsInline muted className="bf-scanner-video" />
          <div className="bf-scanner-frame">
            <div className="bf-scanner-line" />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="bf-btn bf-btn-secondary bf-btn-sm"
            onClick={() => setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))}
          >
            <Camera size={15} /> 切換前後鏡頭
          </button>
          {searching && <span className="bf-text-xs bf-muted">查詢箱子資料中...</span>}
        </div>

        {cameraError && <div className="bf-alert bf-alert-warn">{cameraError}</div>}

        <form onSubmit={handleManualSubmit} style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            className="bf-input"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="手動輸入箱號，例如 BF-001"
          />
          <button type="submit" className="bf-btn bf-btn-primary">
            查詢
          </button>
        </form>
      </div>
    </Modal>
  );
}

/* ============================================================================
 * 7. 各分頁元件：Dashboard / 物品 / 箱子 / 分類 / 裝箱進度 / 位置 / 行事曆 / 報表 / 設定
 * ============================================================================ */

function DashboardView({ items, boxes, categories, locations, activityLogs, darkMode, onQuickAddItem, onQuickAddBox, onOpenScanner }) {
  const stats = useMemo(() => {
    const totalItems = items.reduce((sum, i) => sum + (Number(i.quantity) || 1), 0);
    const totalBoxes = boxes.length;
    const todayKey = getDateKey(Date.now());
    const todayAdded = items.filter((i) => getDateKey(i.createdAt) === todayKey).length;
    const packedItems = items.filter((i) =>
      ['已裝箱', '已封箱', '搬運中', '已抵達', '已拆箱', '已完成'].includes(i.status)
    ).length;
    const unpackedItems = items.length - packedItems;
    const sealedBoxes = boxes.filter((b) =>
      ['已封箱', '待搬運', '搬運中', '已送達', '已拆箱', '已完成'].includes(b.status)
    ).length;
    const pendingMoveBoxes = boxes.filter((b) => ['已封箱', '待搬運'].includes(b.status)).length;
    const completionRate = items.length === 0 ? 0 : Math.round((packedItems / items.length) * 100);
    return {
      totalItems,
      totalBoxes,
      todayAdded,
      packedItems,
      unpackedItems,
      sealedBoxes,
      pendingMoveBoxes,
      completionRate,
    };
  }, [items, boxes]);

  const boxStatusData = useMemo(() => {
    const map = {};
    boxes.forEach((b) => {
      map[b.status || '整理中'] = (map[b.status || '整理中'] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [boxes]);

  const categoryChartData = useMemo(() => {
    const map = {};
    items.forEach((it) => {
      const k = it.category || '其他';
      map[k] = (map[k] || 0) + (Number(it.quantity) || 1);
    });
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [items]);

  const statCards = [
    { label: '總物品數量', value: stats.totalItems, sub: `共 ${items.length} 筆品項`, color: '#b45309', icon: Package },
    { label: '總箱子數量', value: stats.totalBoxes, sub: `涵蓋 ${locations.length} 個位置`, color: '#0f766e', icon: Box },
    { label: '今日新增物品', value: stats.todayAdded, sub: '今日整理紀錄', color: '#2563eb', icon: Plus },
    { label: '已完成裝箱品項', value: stats.packedItems, sub: '已歸入指定箱號', color: '#059669', icon: CheckCircle2 },
    { label: '尚未打包品項', value: stats.unpackedItems, sub: '待整理與待裝箱', color: '#d97706', icon: Clock },
    { label: '已封箱箱子數', value: stats.sealedBoxes, sub: '完成封箱與後續階段', color: '#7c3aed', icon: Layers },
    { label: '待搬運箱子數', value: stats.pendingMoveBoxes, sub: '準備裝車搬運', color: '#e11d48', icon: Compass },
    { label: '整體打包完成率', value: stats.completionRate, suffix: '%', sub: `共 ${categories.length} 個分類`, color: '#0284c7', icon: BarChart3 },
  ];

  const tickColor = darkMode ? '#94a3b8' : '#64748b';
  const gridColor = darkMode ? 'rgba(148,163,184,0.14)' : 'rgba(100,116,139,0.14)';

  return (
    <div className="bf-stack-lg">
      <div className="bf-page-header">
        <div>
          <h2 className="bf-page-title">總覽看板 Dashboard</h2>
          <p className="bf-muted bf-text-sm">即時掌握所有物品、箱號與搬遷進度</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="bf-btn bf-btn-secondary" onClick={onOpenScanner}>
            <QrCode size={16} /> 掃描箱號
          </button>
          <button type="button" className="bf-btn bf-btn-secondary" onClick={onQuickAddBox}>
            <Box size={16} /> 新增箱子
          </button>
          <button type="button" className="bf-btn bf-btn-primary" onClick={onQuickAddItem}>
            <Plus size={16} /> 新增物品
          </button>
        </div>
      </div>

      <div className="bf-grid-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bf-card bf-stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p className="bf-muted bf-text-xs" style={{ fontWeight: 600 }}>
                    {card.label}
                  </p>
                  <div className="bf-stat-value" style={{ color: card.color }}>
                    <AnimatedNumber value={card.value} suffix={card.suffix || ''} />
                  </div>
                </div>
                <div
                  className="bf-stat-icon"
                  style={{ background: `${card.color}1f`, color: card.color }}
                >
                  <Icon size={20} />
                </div>
              </div>
              <p className="bf-muted bf-text-xs" style={{ marginTop: 8 }}>
                {card.sub}
              </p>
            </div>
          );
        })}
      </div>

      <div className="bf-grid-2">
        <div className="bf-card bf-panel">
          <h3 className="bf-panel-title">箱子狀態分布</h3>
          {boxStatusData.length === 0 ? (
            <p className="bf-muted bf-text-sm" style={{ padding: '40px 0', textAlign: 'center' }}>
              尚未建立箱子資料
            </p>
          ) : (
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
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

        <div className="bf-card bf-panel">
          <h3 className="bf-panel-title">各分類物品數量統計</h3>
          {categoryChartData.length === 0 ? (
            <p className="bf-muted bf-text-sm" style={{ padding: '40px 0', textAlign: 'center' }}>
              尚未建立物品資料
            </p>
          ) : (
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
                <BarChart data={categoryChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" tick={{ fill: tickColor, fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: tickColor, fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="件數" fill="#b45309" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="bf-card bf-panel">
        <h3 className="bf-panel-title">最近操作紀錄</h3>
        {activityLogs.length === 0 ? (
          <p className="bf-muted bf-text-sm">尚無操作紀錄，新增物品或箱子後將即時顯示於此。</p>
        ) : (
          <div className="bf-activity-list">
            {activityLogs.slice(0, 8).map((log) => (
              <div key={log.id} className="bf-activity-item">
                <div>
                  <span className="bf-badge" style={{ background: 'rgba(180,83,9,0.14)', color: '#b45309', marginRight: 8 }}>
                    {log.action}
                  </span>
                  <span className="bf-text-sm">{log.detail}</span>
                </div>
                <span className="bf-muted bf-text-xs">{formatDate(log.createdAt, true)}</span>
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
  onAdd,
  onEdit,
  onDelete,
  onMoveBox,
  onBatchStatus,
  onOpenScanner,
}) {
  const [searchText, setSearchText] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [boxFilter, setBoxFilter] = useState('');
  const [locFilter, setLocFilter] = useState('');
  const [onlyFragile, setOnlyFragile] = useState(false);
  const [onlyValuable, setOnlyValuable] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [weightMax, setWeightMax] = useState('');
  const [sortBy, setSortBy] = useState('createdAt_desc');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [detailItem, setDetailItem] = useState(null);
  const [movingItem, setMovingItem] = useState(null);
  const [targetBoxId, setTargetBoxId] = useState('');
  const [batchTargetStatus, setBatchTargetStatus] = useState('已裝箱');

  const pageSize = 10;
  const boxMap = useMemo(() => {
    const m = {};
    boxes.forEach((b) => {
      m[b.id] = b;
    });
    return m;
  }, [boxes]);

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = items.filter((it) => {
      const box = it.boxId ? boxMap[it.boxId] : null;
      if (q) {
        const hay = `${it.name} ${it.category} ${it.notes || ''} ${it.location || ''} ${box?.code || ''} ${box?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (catFilter && it.category !== catFilter) return false;
      if (statusFilter && it.status !== statusFilter) return false;
      if (boxFilter === '__UNPACKED__' && it.boxId) return false;
      if (boxFilter && boxFilter !== '__UNPACKED__' && it.boxId !== boxFilter) return false;
      if (locFilter && it.location !== locFilter) return false;
      if (onlyFragile && !it.isFragile) return false;
      if (onlyValuable && !it.isValuable) return false;
      if (dateFrom && getDateKey(it.createdAt) < dateFrom) return false;
      if (dateTo && getDateKey(it.createdAt) > dateTo) return false;
      if (priceMin !== '' && (Number(it.price) || 0) < Number(priceMin)) return false;
      if (priceMax !== '' && (Number(it.price) || 0) > Number(priceMax)) return false;
      if (weightMax !== '' && (Number(it.weight) || 0) > Number(weightMax)) return false;
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'name_asc') return a.name.localeCompare(b.name, 'zh-Hant');
      if (sortBy === 'qty_desc') return (Number(b.quantity) || 0) - (Number(a.quantity) || 0);
      if (sortBy === 'createdAt_asc') return (a.createdAt || 0) - (b.createdAt || 0);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
    return list;
  }, [
    items,
    boxMap,
    searchText,
    catFilter,
    statusFilter,
    boxFilter,
    locFilter,
    onlyFragile,
    onlyValuable,
    dateFrom,
    dateTo,
    priceMin,
    priceMax,
    weightMax,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const resetFilters = () => {
    setSearchText('');
    setCatFilter('');
    setStatusFilter('');
    setBoxFilter('');
    setLocFilter('');
    setOnlyFragile(false);
    setOnlyValuable(false);
    setDateFrom('');
    setDateTo('');
    setPriceMin('');
    setPriceMax('');
    setWeightMax('');
    setPage(1);
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="bf-stack-md">
      <div className="bf-page-header">
        <div>
          <h2 className="bf-page-title">物品管理</h2>
          <p className="bf-muted bf-text-sm">共 {filtered.length} 筆符合條件的物品</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="bf-btn bf-btn-secondary" onClick={onOpenScanner}>
            <QrCode size={16} /> 掃描箱號
          </button>
          <button type="button" className="bf-btn bf-btn-primary" onClick={onAdd}>
            <Plus size={16} /> 新增物品
          </button>
        </div>
      </div>

      <div className="bf-card bf-panel bf-stack-sm">
        <div className="bf-filter-row">
          <div style={{ position: 'relative', flex: '1 1 220px' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
            <input
              type="text"
              className="bf-input"
              style={{ paddingLeft: 34 }}
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setPage(1);
              }}
              placeholder="搜尋物品名稱、箱號、分類或備註..."
            />
          </div>
          <select className="bf-input bf-filter-select" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="">全部分類</option>
            {categories.map((c) => (
              <option key={c.id || c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <select className="bf-input bf-filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">全部狀態</option>
            {ITEM_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <select className="bf-input bf-filter-select" value={boxFilter} onChange={(e) => setBoxFilter(e.target.value)}>
            <option value="">全部箱子</option>
            <option value="__UNPACKED__">僅未裝箱</option>
            {boxes.map((b) => (
              <option key={b.id} value={b.id}>
                [{b.code}] {b.name}
              </option>
            ))}
          </select>
          <select className="bf-input bf-filter-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="createdAt_desc">最新建立</option>
            <option value="createdAt_asc">最早建立</option>
            <option value="name_asc">名稱 A-Z</option>
            <option value="qty_desc">數量由多到少</option>
          </select>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
            <label className="bf-checkbox-label">
              <input type="checkbox" checked={onlyFragile} onChange={(e) => setOnlyFragile(e.target.checked)} />
              <span>僅看易碎</span>
            </label>
            <label className="bf-checkbox-label">
              <input type="checkbox" checked={onlyValuable} onChange={(e) => setOnlyValuable(e.target.checked)} />
              <span>僅看貴重</span>
            </label>
            <button type="button" className="bf-btn bf-btn-secondary bf-btn-sm" onClick={() => setShowAdvanced((s) => !s)}>
              <SlidersHorizontal size={14} /> {showAdvanced ? '收合進階篩選' : '進階篩選'}
            </button>
          </div>
          <button type="button" className="bf-link-btn" onClick={resetFilters}>
            清除篩選
          </button>
        </div>

        {showAdvanced && (
          <div className="bf-filter-row" style={{ paddingTop: 8, borderTop: '1px solid var(--bf-border)' }}>
            <select className="bf-input bf-filter-select" value={locFilter} onChange={(e) => setLocFilter(e.target.value)}>
              <option value="">全部位置</option>
              {locations.map((l) => (
                <option key={l.id || l.name} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>
            <input type="date" className="bf-input bf-filter-select" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} title="起始日期" />
            <input type="date" className="bf-input bf-filter-select" value={dateTo} onChange={(e) => setDateTo(e.target.value)} title="結束日期" />
            <input type="number" min="0" className="bf-input bf-filter-select" value={priceMin} onChange={(e) => setPriceMin(e.target.value)} placeholder="最低價值" />
            <input type="number" min="0" className="bf-input bf-filter-select" value={priceMax} onChange={(e) => setPriceMax(e.target.value)} placeholder="最高價值" />
            <input type="number" min="0" step="0.1" className="bf-input bf-filter-select" value={weightMax} onChange={(e) => setWeightMax(e.target.value)} placeholder="重量上限(kg)" />
          </div>
        )}
      </div>

      {selectedIds.length > 0 && (
        <div className="bf-alert bf-alert-info">
          <span>已勾選 {selectedIds.length} 項物品</span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              className="bf-input"
              style={{ width: 'auto', padding: '6px 10px' }}
              value={batchTargetStatus}
              onChange={(e) => setBatchTargetStatus(e.target.value)}
            >
              {ITEM_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="bf-btn bf-btn-primary bf-btn-sm"
              onClick={async () => {
                await onBatchStatus(selectedIds, batchTargetStatus);
                setSelectedIds([]);
              }}
            >
              批次更新狀態
            </button>
            <button type="button" className="bf-btn bf-btn-secondary bf-btn-sm" onClick={() => setSelectedIds([])}>
              取消勾選
            </button>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={Package}
          title="尚未建立任何物品"
          description="點擊下方按鈕開始建立第一件個人物品，並可即時分配到對應箱號。"
          actionLabel="新增第一件物品"
          onAction={onAdd}
        />
      ) : paged.length === 0 ? (
        <EmptyState
          icon={Search}
          title="找不到符合條件的物品"
          description="請嘗試調整搜尋關鍵字或清除篩選條件。"
          actionLabel="清除篩選"
          onAction={resetFilters}
        />
      ) : (
        <div className="bf-card bf-table-wrap">
          <table className="bf-table">
            <thead>
              <tr>
                <th style={{ width: 38 }}>
                  <input
                    type="checkbox"
                    checked={paged.length > 0 && paged.every((i) => selectedIds.includes(i.id))}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedIds(paged.map((i) => i.id));
                      else setSelectedIds([]);
                    }}
                  />
                </th>
                <th>物品名稱</th>
                <th>分類</th>
                <th>數量</th>
                <th>所屬箱子</th>
                <th>存放位置</th>
                <th>狀態</th>
                <th style={{ textAlign: 'right' }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((it) => {
                const box = it.boxId ? boxMap[it.boxId] : null;
                const badge = getStatusBadgeStyle(it.status);
                return (
                  <tr key={it.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(it.id)}
                        onChange={() => toggleSelect(it.id)}
                      />
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span>{it.name}</span>
                        {it.isFragile && (
                          <span title="易碎品" style={{ color: '#e11d48', display: 'inline-flex' }}>
                            <ShieldAlert size={14} />
                          </span>
                        )}
                        {it.isValuable && (
                          <span title="貴重品" style={{ color: '#d97706', display: 'inline-flex' }}>
                            <Gem size={14} />
                          </span>
                        )}
                      </div>
                      {it.notes && <div className="bf-muted bf-text-xs">{it.notes.slice(0, 36)}</div>}
                    </td>
                    <td>{it.category || '其他'}</td>
                    <td>
                      {it.quantity} {it.unit || '件'}
                    </td>
                    <td>
                      {box ? (
                        <span className="bf-badge" style={{ background: `${box.color || '#b45309'}1f`, color: box.color || '#b45309' }}>
                          {box.code} · {box.name}
                        </span>
                      ) : (
                        <span className="bf-muted bf-text-xs">未裝箱</span>
                      )}
                    </td>
                    <td>{it.location || '—'}</td>
                    <td>
                      <span className="bf-badge" style={{ background: badge.bg, color: badge.color }}>
                        {it.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                        <button type="button" className="bf-icon-btn" title="詳情" onClick={() => setDetailItem(it)}>
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          className="bf-icon-btn"
                          title="移動至其他箱子"
                          onClick={() => {
                            setMovingItem(it);
                            setTargetBoxId(it.boxId || '');
                          }}
                        >
                          <ArrowRightLeft size={15} />
                        </button>
                        <button type="button" className="bf-icon-btn" title="編輯" onClick={() => onEdit(it)}>
                          <Edit2 size={15} />
                        </button>
                        <button type="button" className="bf-icon-btn bf-danger-icon" title="刪除" onClick={() => onDelete(it)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div className="bf-pagination">
              <span className="bf-muted bf-text-xs">
                第 {safePage} / {totalPages} 頁（共 {filtered.length} 筆）
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="bf-btn bf-btn-secondary bf-btn-sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={14} /> 上一頁
                </button>
                <button
                  type="button"
                  className="bf-btn bf-btn-secondary bf-btn-sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  下一頁 <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 物品詳情 Modal */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.name || '物品詳情'}
        subtitle={`建立於 ${formatDate(detailItem?.createdAt, true)}`}
        maxWidth={560}
      >
        {detailItem && (
          <div className="bf-stack-md">
            {detailItem.photoUrl && (
              <img
                src={detailItem.photoUrl}
                alt={detailItem.name}
                style={{ width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 12 }}
              />
            )}
            <div className="bf-detail-grid">
              <div><span className="bf-muted bf-text-xs">分類</span><div>{detailItem.category}</div></div>
              <div><span className="bf-muted bf-text-xs">數量</span><div>{detailItem.quantity} {detailItem.unit}</div></div>
              <div><span className="bf-muted bf-text-xs">打包狀態</span><div>{detailItem.status}</div></div>
              <div><span className="bf-muted bf-text-xs">重要程度</span><div>{detailItem.importance || '一般'}</div></div>
              <div>
                <span className="bf-muted bf-text-xs">所屬箱子</span>
                <div>{detailItem.boxId && boxMap[detailItem.boxId] ? `[${boxMap[detailItem.boxId].code}] ${boxMap[detailItem.boxId].name}` : '未裝箱'}</div>
              </div>
              <div><span className="bf-muted bf-text-xs">存放位置</span><div>{detailItem.location || '未指定'}</div></div>
              <div><span className="bf-muted bf-text-xs">估計價值</span><div>{detailItem.price != null ? `$${detailItem.price}` : '—'}</div></div>
              <div><span className="bf-muted bf-text-xs">重量 / 尺寸</span><div>{detailItem.weight != null ? `${detailItem.weight} kg` : '—'} / {detailItem.dimensions || '—'}</div></div>
            </div>
            <div>
              <span className="bf-muted bf-text-xs">備註</span>
              <p className="bf-text-sm" style={{ marginTop: 4 }}>{detailItem.notes || '無備註'}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* 移動箱子 Modal */}
      <Modal
        open={Boolean(movingItem)}
        onClose={() => setMovingItem(null)}
        title="移動物品至其他箱子"
        subtitle={movingItem ? `物品：${movingItem.name}` : ''}
        maxWidth={440}
      >
        {movingItem && (
          <div className="bf-stack-md">
            <div className="bf-field">
              <label className="bf-label">選擇目標箱子</label>
              <select className="bf-input" value={targetBoxId} onChange={(e) => setTargetBoxId(e.target.value)}>
                <option value="">移出箱子（設為未裝箱）</option>
                {boxes.map((b) => (
                  <option key={b.id} value={b.id}>
                    [{b.code}] {b.name}（{b.status}）
                  </option>
                ))}
              </select>
            </div>
            <div className="bf-modal-footer">
              <button type="button" className="bf-btn bf-btn-secondary" onClick={() => setMovingItem(null)}>
                取消
              </button>
              <button
                type="button"
                className="bf-btn bf-btn-primary"
                onClick={async () => {
                  await onMoveBox(movingItem, targetBoxId);
                  setMovingItem(null);
                }}
              >
                確認移動
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function BoxesView({
  boxes,
  items,
  onAdd,
  onEdit,
  onDelete,
  onUpdateStatus,
  onMoveItemToBox,
  onOpenScanner,
  onPrintBox,
  selectedBox,
  onSelectBox,
}) {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [addingItemId, setAddingItemId] = useState('');

  const itemsByBox = useMemo(() => {
    const map = {};
    items.forEach((it) => {
      if (it.boxId) {
        if (!map[it.boxId]) map[it.boxId] = [];
        map[it.boxId].push(it);
      }
    });
    return map;
  }, [items]);

  const unpackedItems = useMemo(() => items.filter((it) => !it.boxId), [items]);

  const filteredBoxes = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return boxes.filter((b) => {
      if (statusFilter && b.status !== statusFilter) return false;
      if (!q) return true;
      return `${b.code} ${b.name} ${b.destination || ''} ${b.location || ''} ${b.caution || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [boxes, searchText, statusFilter]);

  const currentBox = selectedBox ? boxes.find((b) => b.id === selectedBox.id) || selectedBox : null;
  const currentBoxItems = currentBox ? itemsByBox[currentBox.id] || [] : [];

  return (
    <div className="bf-stack-md">
      <div className="bf-page-header">
        <div>
          <h2 className="bf-page-title">箱子管理</h2>
          <p className="bf-muted bf-text-sm">管理箱號、QR Code 標籤、箱內清單與搬運狀態</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="bf-btn bf-btn-secondary" onClick={onOpenScanner}>
            <QrCode size={16} /> 掃描箱號
          </button>
          <button type="button" className="bf-btn bf-btn-primary" onClick={onAdd}>
            <Plus size={16} /> 新增箱子
          </button>
        </div>
      </div>

      <div className="bf-card bf-panel">
        <div className="bf-filter-row">
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
            <input
              type="text"
              className="bf-input"
              style={{ paddingLeft: 34 }}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="搜尋箱號、名稱、目的地或注意事項..."
            />
          </div>
          <select className="bf-input bf-filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">全部狀態</option>
            {BOX_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {boxes.length === 0 ? (
        <EmptyState
          icon={Box}
          title="尚未建立任何箱子"
          description="建立第一個箱子後，系統會自動產生唯一箱號與可列印的 QR Code 標籤。"
          actionLabel="建立第一個箱子"
          onAction={onAdd}
        />
      ) : (
        <div className="bf-grid-3">
          {filteredBoxes.map((b) => {
            const boxItems = itemsByBox[b.id] || [];
            const totalQty = boxItems.reduce((s, it) => s + (Number(it.quantity) || 1), 0);
            const badge = getStatusBadgeStyle(b.status);
            return (
              <div key={b.id} className="bf-card bf-box-card" style={{ borderTop: `4px solid ${b.color || '#b45309'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span className="bf-code-pill">{b.code}</span>
                      <span className="bf-badge" style={{ background: badge.bg, color: badge.color }}>
                        {b.status}
                      </span>
                    </div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{b.name}</h3>
                    <p className="bf-muted bf-text-xs">
                      類型：{b.type} · 品項：{boxItems.length} 筆（共 {totalQty} 件）
                    </p>
                    <p className="bf-muted bf-text-xs">
                      位置：{b.location || '未定'} → 目的地：{b.destination || '未定'}
                    </p>
                  </div>
                  <div style={{ flexShrink: 0 }}>
                    <DeterministicQRCode value={`BOXFLOW:${b.code}`} size={68} />
                  </div>
                </div>

                {b.caution && (
                  <div className="bf-caution-strip">
                    <AlertTriangle size={13} /> {b.caution}
                  </div>
                )}

                <div className="bf-box-actions">
                  <button type="button" className="bf-btn bf-btn-primary bf-btn-sm" onClick={() => onSelectBox(b)}>
                    <Eye size={14} /> 箱內清單
                  </button>
                  <button type="button" className="bf-btn bf-btn-secondary bf-btn-sm" onClick={() => onPrintBox(b)}>
                    <Printer size={14} /> 標籤
                  </button>
                  <button type="button" className="bf-icon-btn" title="編輯" onClick={() => onEdit(b)}>
                    <Edit2 size={15} />
                  </button>
                  <button type="button" className="bf-icon-btn bf-danger-icon" title="刪除" onClick={() => onDelete(b)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 箱子詳情與箱內物品管理 Modal */}
      <Modal
        open={Boolean(currentBox)}
        onClose={() => onSelectBox(null)}
        title={currentBox ? `[${currentBox.code}] ${currentBox.name}` : ''}
        subtitle={currentBox ? `目的地：${currentBox.destination || '未指定'} · 建立於 ${formatDate(currentBox.createdAt)}` : ''}
        maxWidth={680}
      >
        {currentBox && (
          <div className="bf-stack-md">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <DeterministicQRCode value={`BOXFLOW:${currentBox.code}`} size={86} />
                <div className="bf-stack-xs">
                  <div className="bf-text-sm"><strong>類型：</strong>{currentBox.type}</div>
                  <div className="bf-text-sm"><strong>存放位置：</strong>{currentBox.location || '未指定'}</div>
                  <div className="bf-text-sm"><strong>注意事項：</strong>{currentBox.caution || '無'}</div>
                </div>
              </div>
              <div className="bf-field" style={{ minWidth: 160 }}>
                <label className="bf-label">快速更新箱子狀態</label>
                <select
                  className="bf-input"
                  value={currentBox.status}
                  onChange={(e) => onUpdateStatus(currentBox, e.target.value)}
                >
                  {BOX_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bf-card bf-panel" style={{ padding: 12 }}>
              <label className="bf-label" style={{ marginBottom: 6, display: 'block' }}>
                將未裝箱物品加入此箱
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <select
                  className="bf-input"
                  value={addingItemId}
                  onChange={(e) => setAddingItemId(e.target.value)}
                >
                  <option value="">選擇未裝箱物品（共 {unpackedItems.length} 筆）</option>
                  {unpackedItems.map((it) => (
                    <option key={it.id} value={it.id}>
                      {it.name}（{it.quantity} {it.unit} · {it.category}）
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="bf-btn bf-btn-primary"
                  disabled={!addingItemId}
                  onClick={async () => {
                    const target = items.find((i) => i.id === addingItemId);
                    if (target) {
                      await onMoveItemToBox(target, currentBox.id);
                      setAddingItemId('');
                    }
                  }}
                >
                  加入
                </button>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>
                箱內物品清單（{currentBoxItems.length} 筆）
              </h4>
              {currentBoxItems.length === 0 ? (
                <p className="bf-muted bf-text-sm">此箱目前為空，可從上方選擇未裝箱物品放入。</p>
              ) : (
                <div className="bf-stack-xs">
                  {currentBoxItems.map((it) => (
                    <div key={it.id} className="bf-activity-item">
                      <div>
                        <strong>{it.name}</strong>{' '}
                        <span className="bf-muted bf-text-xs">
                          ({it.quantity} {it.unit} · {it.category})
                        </span>
                      </div>
                      <button
                        type="button"
                        className="bf-btn bf-btn-secondary bf-btn-sm"
                        onClick={() => onMoveItemToBox(it, '')}
                      >
                        移出箱子
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bf-modal-footer">
              <button type="button" className="bf-btn bf-btn-secondary" onClick={() => onPrintBox(currentBox)}>
                <Printer size={15} /> 列印箱號標籤與清單
              </button>
              <button type="button" className="bf-btn bf-btn-primary" onClick={() => onSelectBox(null)}>
                完成
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function CategoriesView({ categories, items, locations, onSaveCategory, onDeleteCategory }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', icon: '📦', color: '#b45309', description: '', defaultLocation: '' });

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', icon: '📦', color: '#b45309', description: '', defaultLocation: '' });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name || '',
      icon: cat.icon || '📦',
      color: cat.color || '#b45309',
      description: cat.description || '',
      defaultLocation: cat.defaultLocation || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const res = await onSaveCategory(
      {
        name: form.name.trim(),
        icon: form.icon.trim() || '📦',
        color: form.color,
        description: form.description.trim(),
        defaultLocation: form.defaultLocation,
      },
      editing
    );
    if (res?.ok) setModalOpen(false);
  };

  return (
    <div className="bf-stack-md">
      <div className="bf-page-header">
        <div>
          <h2 className="bf-page-title">分類管理</h2>
          <p className="bf-muted bf-text-sm">自訂物品分類圖示、代表色與預設存放位置</p>
        </div>
        <button type="button" className="bf-btn bf-btn-primary" onClick={openNew}>
          <Plus size={16} /> 新增分類
        </button>
      </div>

      <div className="bf-grid-3">
        {categories.map((cat) => {
          const count = items.filter((i) => i.category === cat.name).length;
          return (
            <div key={cat.id || cat.name} className="bf-card bf-panel" style={{ borderLeft: `4px solid ${cat.color || '#b45309'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ fontSize: 26 }}>{cat.icon || '📦'}</span>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 700 }}>{cat.name}</h3>
                    <span className="bf-muted bf-text-xs">共 {count} 筆物品</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button type="button" className="bf-icon-btn" onClick={() => openEdit(cat)}>
                    <Edit2 size={14} />
                  </button>
                  <button type="button" className="bf-icon-btn bf-danger-icon" onClick={() => onDeleteCategory(cat, count)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p className="bf-muted bf-text-xs" style={{ marginTop: 10 }}>
                {cat.description || '無分類說明'}
              </p>
              {cat.defaultLocation && (
                <p className="bf-text-xs" style={{ marginTop: 6 }}>
                  預設位置：<strong>{cat.defaultLocation}</strong>
                </p>
              )}
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? '編輯分類' : '新增分類'} maxWidth={460}>
        <form onSubmit={handleSubmit} className="bf-stack-md">
          <div className="bf-field">
            <label className="bf-label">分類名稱 <span className="bf-req">*</span></label>
            <input type="text" className="bf-input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
          </div>
          <div className="bf-form-grid">
            <div className="bf-field">
              <label className="bf-label">代表圖示 (Emoji)</label>
              <input type="text" className="bf-input" value={form.icon} onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))} />
            </div>
            <div className="bf-field">
              <label className="bf-label">代表顏色</label>
              <input type="color" value={form.color} onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))} style={{ width: '100%', height: 38, borderRadius: 8, border: 'none' }} />
            </div>
          </div>
          <div className="bf-field">
            <label className="bf-label">預設存放位置</label>
            <select className="bf-input" value={form.defaultLocation} onChange={(e) => setForm((p) => ({ ...p, defaultLocation: e.target.value }))}>
              <option value="">不指定</option>
              {locations.map((l) => (
                <option key={l.id || l.name} value={l.name}>{l.name}</option>
              ))}
            </select>
          </div>
          <div className="bf-field">
            <label className="bf-label">說明</label>
            <textarea rows={2} className="bf-input" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="bf-modal-footer">
            <button type="button" className="bf-btn bf-btn-secondary" onClick={() => setModalOpen(false)}>取消</button>
            <button type="submit" className="bf-btn bf-btn-primary">儲存分類</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function PackingProgressView({ items, boxes, packingRecords, onMoveItemToBox, onUpdateBoxStatus }) {
  const [selectedItemId, setSelectedItemId] = useState('');
  const [selectedBoxId, setSelectedBoxId] = useState('');

  const unpacked = useMemo(() => items.filter((i) => !i.boxId), [items]);
  const packedCount = items.length - unpacked.length;
  const pct = items.length === 0 ? 0 : Math.round((packedCount / items.length) * 100);

  const stageCounts = useMemo(() => {
    return BOX_STATUSES.map((st) => ({
      status: st,
      count: boxes.filter((b) => b.status === st).length,
    }));
  }, [boxes]);

  return (
    <div className="bf-stack-lg">
      <div className="bf-page-header">
        <div>
          <h2 className="bf-page-title">裝箱進度與快速裝箱</h2>
          <p className="bf-muted bf-text-sm">追蹤整體打包完成度並快速將未裝箱物品歸入箱號</p>
        </div>
      </div>

      <div className="bf-card bf-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h3 className="bf-panel-title" style={{ marginBottom: 0 }}>整體裝箱進度</h3>
          <strong style={{ fontSize: 20, color: 'var(--bf-accent)' }}>{pct}%</strong>
        </div>
        <div className="bf-progress-track">
          <div className="bf-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="bf-muted bf-text-xs" style={{ marginTop: 8 }}>
          已裝箱 {packedCount} 筆 / 未裝箱 {unpacked.length} 筆（共 {items.length} 筆物品）
        </p>
      </div>

      <div className="bf-card bf-panel bf-stack-md">
        <h3 className="bf-panel-title">快速裝箱作業</h3>
        <div className="bf-filter-row">
          <select className="bf-input" style={{ flex: 1 }} value={selectedItemId} onChange={(e) => setSelectedItemId(e.target.value)}>
            <option value="">1. 選擇尚未裝箱的物品（{unpacked.length} 筆）</option>
            {unpacked.map((it) => (
              <option key={it.id} value={it.id}>
                {it.name}（{it.quantity} {it.unit} · {it.category}）
              </option>
            ))}
          </select>
          <select className="bf-input" style={{ flex: 1 }} value={selectedBoxId} onChange={(e) => setSelectedBoxId(e.target.value)}>
            <option value="">2. 選擇目標箱子（{boxes.length} 個）</option>
            {boxes.map((b) => (
              <option key={b.id} value={b.id}>
                [{b.code}] {b.name}（{b.status}）
              </option>
            ))}
          </select>
          <button
            type="button"
            className="bf-btn bf-btn-primary"
            disabled={!selectedItemId || !selectedBoxId}
            onClick={async () => {
              const target = items.find((i) => i.id === selectedItemId);
              if (target) {
                await onMoveItemToBox(target, selectedBoxId);
                setSelectedItemId('');
              }
            }}
          >
            確認裝箱
          </button>
        </div>
      </div>

      <div className="bf-card bf-panel">
        <h3 className="bf-panel-title">箱子流水線狀態</h3>
        <div className="bf-grid-4">
          {stageCounts.map((s) => (
            <div key={s.status} className="bf-mini-stat">
              <span className="bf-muted bf-text-xs">{s.status}</span>
              <strong style={{ fontSize: 20 }}>{s.count}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="bf-card bf-panel">
        <h3 className="bf-panel-title">快速封箱與狀態推進</h3>
        {boxes.length === 0 ? (
          <p className="bf-muted bf-text-sm">尚未建立箱子</p>
        ) : (
          <div className="bf-stack-xs">
            {boxes.map((b) => (
              <div key={b.id} className="bf-activity-item">
                <div>
                  <span className="bf-code-pill" style={{ marginRight: 8 }}>{b.code}</span>
                  <strong>{b.name}</strong>
                </div>
                <select
                  className="bf-input"
                  style={{ width: 140, padding: '6px 10px' }}
                  value={b.status}
                  onChange={(e) => onUpdateBoxStatus(b, e.target.value)}
                >
                  {BOX_STATUSES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}
      </div>

      {packingRecords.length > 0 && (
        <div className="bf-card bf-panel">
          <h3 className="bf-panel-title">打包與搬運狀態紀錄</h3>
          <div className="bf-stack-xs">
            {packingRecords.slice(0, 10).map((rec) => (
              <div key={rec.id} className="bf-activity-item">
                <span className="bf-text-sm">{rec.summary}</span>
                <span className="bf-muted bf-text-xs">{formatDate(rec.createdAt, true)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function LocationsView({ locations, boxes, items, onSaveLocation, onDeleteLocation }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', color: '#0f766e', description: '' });

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', color: '#0f766e', description: '' });
    setModalOpen(true);
  };

  const openEdit = (loc) => {
    setEditing(loc);
    setForm({ name: loc.name || '', color: loc.color || '#0f766e', description: loc.description || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const res = await onSaveLocation(
      { name: form.name.trim(), color: form.color, description: form.description.trim() },
      editing
    );
    if (res?.ok) setModalOpen(false);
  };

  return (
    <div className="bf-stack-md">
      <div className="bf-page-header">
        <div>
          <h2 className="bf-page-title">位置與目的地管理</h2>
          <p className="bf-muted bf-text-sm">快速檢視各房間、倉庫或搬運目的地的箱子與物品數量</p>
        </div>
        <button type="button" className="bf-btn bf-btn-primary" onClick={openNew}>
          <Plus size={16} /> 新增位置
        </button>
      </div>

      <div className="bf-grid-3">
        {locations.map((loc) => {
          const locBoxes = boxes.filter((b) => b.location === loc.name || b.destination === loc.name);
          const locItems = items.filter((i) => i.location === loc.name);
          return (
            <div key={loc.id || loc.name} className="bf-card bf-panel" style={{ borderTop: `4px solid ${loc.color || '#0f766e'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={18} style={{ color: loc.color || '#0f766e' }} />
                  <h3 style={{ fontSize: 15, fontWeight: 700 }}>{loc.name}</h3>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button type="button" className="bf-icon-btn" onClick={() => openEdit(loc)}><Edit2 size={14} /></button>
                  <button type="button" className="bf-icon-btn bf-danger-icon" onClick={() => onDeleteLocation(loc)}><Trash2 size={14} /></button>
                </div>
              </div>
              <p className="bf-muted bf-text-xs" style={{ margin: '8px 0 12px' }}>{loc.description || '無位置說明'}</p>
              <div style={{ display: 'flex', gap: 10 }}>
                <span className="bf-badge" style={{ background: 'rgba(15,118,110,0.14)', color: '#0f766e' }}>
                  相關箱子：{locBoxes.length}
                </span>
                <span className="bf-badge" style={{ background: 'rgba(37,99,235,0.14)', color: '#2563eb' }}>
                  物品：{locItems.length}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? '編輯位置' : '新增位置'} maxWidth={440}>
        <form onSubmit={handleSubmit} className="bf-stack-md">
          <div className="bf-field">
            <label className="bf-label">位置名稱 <span className="bf-req">*</span></label>
            <input type="text" className="bf-input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
          </div>
          <div className="bf-field">
            <label className="bf-label">識別顏色</label>
            <input type="color" value={form.color} onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))} style={{ width: 64, height: 38, borderRadius: 8, border: 'none' }} />
          </div>
          <div className="bf-field">
            <label className="bf-label">說明</label>
            <textarea rows={2} className="bf-input" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="bf-modal-footer">
            <button type="button" className="bf-btn bf-btn-secondary" onClick={() => setModalOpen(false)}>取消</button>
            <button type="submit" className="bf-btn bf-btn-primary">儲存位置</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function CalendarView({ items, boxes, packingRecords }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState(() => getDateKey(Date.now()));

  const eventsByDay = useMemo(() => {
    const map = {};
    const push = (dateKey, ev) => {
      if (!dateKey) return;
      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push(ev);
    };
    items.forEach((it) => push(getDateKey(it.createdAt), { type: 'item', color: '#2563eb', text: `新增物品：${it.name}` }));
    boxes.forEach((b) => push(getDateKey(b.updatedAt || b.createdAt), { type: 'box', color: '#059669', text: `箱子 [${b.code}]：${b.status}` }));
    packingRecords.forEach((r) => push(getDateKey(r.createdAt), { type: 'record', color: '#b45309', text: r.summary }));
    return map;
  }, [items, boxes, packingRecords]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ day: d, key, events: eventsByDay[key] || [] });
  }

  const dayEvents = eventsByDay[selectedDay] || [];

  return (
    <div className="bf-stack-md">
      <div className="bf-page-header">
        <div>
          <h2 className="bf-page-title">打包行事曆</h2>
          <p className="bf-muted bf-text-sm">檢視每日整理、封箱與搬運事件時間軸</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button type="button" className="bf-btn bf-btn-secondary bf-btn-sm" onClick={() => setCursor(new Date(year, month - 1, 1))}>
            <ChevronLeft size={15} /> 上個月
          </button>
          <strong style={{ minWidth: 110, textAlign: 'center' }}>{year} 年 {month + 1} 月</strong>
          <button type="button" className="bf-btn bf-btn-secondary bf-btn-sm" onClick={() => setCursor(new Date(year, month + 1, 1))}>
            下個月 <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="bf-grid-2">
        <div className="bf-card bf-panel">
          <div className="bf-cal-grid bf-cal-head">
            {['日', '一', '二', '三', '四', '五', '六'].map((w) => (
              <div key={w} className="bf-muted bf-text-xs" style={{ textAlign: 'center', fontWeight: 700 }}>{w}</div>
            ))}
          </div>
          <div className="bf-cal-grid">
            {cells.map((cell, idx) =>
              cell ? (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelectedDay(cell.key)}
                  className={`bf-cal-cell ${selectedDay === cell.key ? 'bf-cal-active' : ''}`}
                >
                  <span>{cell.day}</span>
                  {cell.events.length > 0 && (
                    <div style={{ display: 'flex', gap: 3, marginTop: 4, justifyContent: 'center' }}>
                      {cell.events.slice(0, 3).map((ev, eIdx) => (
                        <span key={eIdx} style={{ width: 6, height: 6, borderRadius: '50%', background: ev.color }} />
                      ))}
                    </div>
                  )}
                </button>
              ) : (
                <div key={`empty-${idx}`} />
              )
            )}
          </div>
        </div>

        <div className="bf-card bf-panel">
          <h3 className="bf-panel-title">{selectedDay} 當日事件（{dayEvents.length} 筆）</h3>
          {dayEvents.length === 0 ? (
            <p className="bf-muted bf-text-sm">該日期目前沒有打包或異動紀錄。</p>
          ) : (
            <div className="bf-stack-xs">
              {dayEvents.map((ev, idx) => (
                <div key={idx} className="bf-activity-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: ev.color, flexShrink: 0 }} />
                    <span className="bf-text-sm">{ev.text}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ReportsView({ items, boxes, darkMode, onPrintAllLabels, onPrintPackingList }) {
  const tickColor = darkMode ? '#94a3b8' : '#64748b';
  const gridColor = darkMode ? 'rgba(148,163,184,0.14)' : 'rgba(100,116,139,0.14)';

  const trendData = useMemo(() => {
    const map = {};
    items.forEach((it) => {
      const k = getDateKey(it.createdAt);
      if (k) map[k] = (map[k] || 0) + 1;
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, count]) => ({ date: date.slice(5), count }));
  }, [items]);

  const locationData = useMemo(() => {
    const map = {};
    boxes.forEach((b) => {
      const k = b.location || '未指定';
      map[k] = (map[k] || 0) + 1;
    });
    return Object.entries(map).map(([name, boxesCount]) => ({ name, boxesCount }));
  }, [boxes]);

  const boxMap = useMemo(() => {
    const m = {};
    boxes.forEach((b) => { m[b.id] = b; });
    return m;
  }, [boxes]);

  const handleExportItems = () => {
    exportToCSV(
      `BoxFlow_物品清單_${getDateKey(Date.now())}.csv`,
      ['物品名稱', '分類', '數量', '單位', '所屬箱號', '存放位置', '打包狀態', '易碎', '貴重', '備註'],
      items.map((i) => [
        i.name,
        i.category,
        i.quantity,
        i.unit || '件',
        i.boxId && boxMap[i.boxId] ? boxMap[i.boxId].code : '未裝箱',
        i.location || '',
        i.status,
        i.isFragile ? '是' : '否',
        i.isValuable ? '是' : '否',
        i.notes || '',
      ])
    );
  };

  const handleExportBoxes = () => {
    exportToCSV(
      `BoxFlow_箱子清單_${getDateKey(Date.now())}.csv`,
      ['箱號', '箱子名稱', '類型', '箱內品項數', '存放位置', '目的地', '狀態', '注意事項'],
      boxes.map((b) => [
        b.code,
        b.name,
        b.type,
        items.filter((i) => i.boxId === b.id).length,
        b.location || '',
        b.destination || '',
        b.status,
        b.caution || '',
      ])
    );
  };

  const handleExportProgress = () => {
    const rows = ITEM_STATUSES.map((st) => {
      const cnt = items.filter((i) => i.status === st).length;
      const pct = items.length ? `${Math.round((cnt / items.length) * 100)}%` : '0%';
      return [st, cnt, pct];
    });
    exportToCSV(`BoxFlow_打包進度報表_${getDateKey(Date.now())}.csv`, ['打包狀態', '物品筆數', '佔比'], rows);
  };

  return (
    <div className="bf-stack-lg">
      <div className="bf-page-header">
        <div>
          <h2 className="bf-page-title">統計報表與匯出列印</h2>
          <p className="bf-muted bf-text-sm">支援 Excel (UTF-8 CSV)、A4 裝箱清單與箱號 QR 標籤列印</p>
        </div>
      </div>

      <div className="bf-card bf-panel">
        <h3 className="bf-panel-title">快速匯出與 A4 列印工具</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="bf-btn bf-btn-primary" onClick={handleExportItems}>
            <FileSpreadsheet size={16} /> 匯出物品清單 (Excel/CSV)
          </button>
          <button type="button" className="bf-btn bf-btn-secondary" onClick={handleExportBoxes}>
            <Download size={16} /> 匯出箱子清單 (Excel/CSV)
          </button>
          <button type="button" className="bf-btn bf-btn-secondary" onClick={handleExportProgress}>
            <FileText size={16} /> 匯出打包進度報表
          </button>
          <button type="button" className="bf-btn bf-btn-secondary" onClick={onPrintPackingList}>
            <Printer size={16} /> 列印 A4 裝箱總清單 (PDF)
          </button>
          <button type="button" className="bf-btn bf-btn-secondary" onClick={onPrintAllLabels}>
            <QrCode size={16} /> 列印全部箱號 QR 標籤
          </button>
        </div>
      </div>

      <div className="bf-grid-2">
        <div className="bf-card bf-panel">
          <h3 className="bf-panel-title">每日打包新增趨勢</h3>
          {trendData.length === 0 ? (
            <p className="bf-muted bf-text-sm" style={{ textAlign: 'center', padding: '40px 0' }}>尚無趨勢資料</p>
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <AreaChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="date" tick={{ fill: tickColor, fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: tickColor, fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="count" name="新增筆數" stroke="#b45309" fill="rgba(180,83,9,0.2)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bf-card bf-panel">
          <h3 className="bf-panel-title">各存放位置箱數分布</h3>
          {locationData.length === 0 ? (
            <p className="bf-muted bf-text-sm" style={{ textAlign: 'center', padding: '40px 0' }}>尚無位置分布資料</p>
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={locationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" tick={{ fill: tickColor, fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: tickColor, fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="boxesCount" name="箱子數" fill="#0f766e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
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
  authError,
  permissionError,
  onRetryAuth,
  addToast,
}) {
  const [form, setForm] = useState(settings);
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings(form);
    } finally {
      setSaving(false);
    }
  };

  const handlePwdSubmit = async (e) => {
    e.preventDefault();
    if (newPwd.trim().length < 4) {
      addToast('新密碼長度至少需 4 碼', 'error');
      return;
    }
    if (newPwd !== confirmPwd) {
      addToast('兩次輸入的密碼不一致', 'error');
      return;
    }
    await onChangePassword(newPwd.trim());
    setNewPwd('');
    setConfirmPwd('');
  };

  const copyRules = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(SUGGESTED_FIRESTORE_RULES);
      addToast('已複製建議 Firestore 安全規則', 'success');
    }
  };

  return (
    <div className="bf-stack-lg">
      <div className="bf-page-header">
        <div>
          <h2 className="bf-page-title">系統設定與雲端狀態</h2>
          <p className="bf-muted bf-text-sm">調整個人化主題、箱號規則、管理密碼與 Firebase 連線檢測</p>
        </div>
      </div>

      <div className="bf-grid-2">
        <form onSubmit={handleSave} className="bf-card bf-panel bf-stack-md">
          <h3 className="bf-panel-title">外觀與基本設定</h3>
          <div className="bf-field">
            <label className="bf-label">系統顯示名稱</label>
            <input
              type="text"
              className="bf-input"
              value={form.systemName || ''}
              onChange={(e) => setForm((p) => ({ ...p, systemName: e.target.value }))}
            />
          </div>
          <div className="bf-field">
            <label className="bf-label">個人 Logo URL（選填）</label>
            <input
              type="url"
              className="bf-input"
              value={form.logoUrl || ''}
              onChange={(e) => setForm((p) => ({ ...p, logoUrl: e.target.value }))}
              placeholder="https://..."
            />
          </div>
          <div className="bf-field">
            <label className="bf-label">預設箱號前綴</label>
            <input
              type="text"
              className="bf-input"
              value={form.boxCodePrefix || 'BF'}
              onChange={(e) => setForm((p) => ({ ...p, boxCodePrefix: e.target.value.toUpperCase() }))}
            />
          </div>
          <div className="bf-field">
            <label className="bf-label">介面配色主題</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {Object.entries(THEME_PRESETS).map(([key, th]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, theme: key }))}
                  className={`bf-btn bf-btn-sm ${form.theme === key ? 'bf-btn-primary' : 'bf-btn-secondary'}`}
                >
                  {th.label}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="bf-text-sm">深色模式</span>
            <button type="button" className="bf-btn bf-btn-secondary bf-btn-sm" onClick={onToggleDark}>
              {darkMode ? <Sun size={14} /> : <Moon size={14} />} {darkMode ? '目前：深色' : '目前：淺色'}
            </button>
          </div>
          <button type="submit" className="bf-btn bf-btn-primary" disabled={saving}>
            {saving ? '同步中...' : '儲存並同步至 Firestore'}
          </button>
        </form>

        <div className="bf-stack-md">
          <form onSubmit={handlePwdSubmit} className="bf-card bf-panel bf-stack-md">
            <h3 className="bf-panel-title">修改管理密碼</h3>
            <div className="bf-field">
              <label className="bf-label">新密碼（至少 4 碼）</label>
              <input type="password" className="bf-input" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} />
            </div>
            <div className="bf-field">
              <label className="bf-label">再次確認新密碼</label>
              <input type="password" className="bf-input" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} />
            </div>
            <button type="submit" className="bf-btn bf-btn-primary">更新安全雜湊密碼</button>
          </form>

          <div className="bf-card bf-panel bf-stack-sm">
            <h3 className="bf-panel-title">Firebase 連線與寫入權限檢測</h3>
            <p className="bf-text-xs bf-muted">專案 ID：<strong>{DEFAULT_FIREBASE_CONFIG.projectId}</strong></p>
            <p className="bf-text-xs">
              網路狀態：{isOnline ? <strong style={{ color: '#059669' }}>連線正常</strong> : <strong style={{ color: '#e11d48' }}>離線</strong>}
            </p>
            <p className="bf-text-xs">
              步驟 1（Firebase Auth 匿名登入）：
              {fbUser ? (
                <strong style={{ color: '#059669' }}> 已連線 ({fbUser.uid.slice(0, 8)}...)</strong>
              ) : (
                <strong style={{ color: '#e11d48' }}>
                  {' '}未啟用{authError ? `（${authError}）` : ''} — 請到 Firebase Console → Authentication → Sign-in method 啟用「匿名」
                </strong>
              )}
            </p>
            <p className="bf-text-xs">
              步驟 2（Firestore 安全規則）：
              {permissionError ? (
                <strong style={{ color: '#e11d48' }}> 寫入被拒（請複製下方規則並發布至 Firestore 規則）</strong>
              ) : (
                <strong style={{ color: '#059669' }}> 權限正常</strong>
              )}
            </p>
            {!fbUser && (
              <button type="button" className="bf-btn bf-btn-secondary bf-btn-sm" onClick={onRetryAuth}>
                <RefreshCw size={14} /> 重新檢查匿名驗證
              </button>
            )}
            <pre className="bf-code-block">{SUGGESTED_FIRESTORE_RULES}</pre>
            <button type="button" className="bf-btn bf-btn-secondary bf-btn-sm" onClick={copyRules}>
              <Copy size={14} /> 一鍵複製建議 Firestore Rules
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 8. 主應用程式 App
 * ============================================================================ */

export default function App() {
  const [db, setDb] = useState(null);
  const [fbUser, setFbUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [initError, setInitError] = useState('');
  const [initializing, setInitializing] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [permissionError, setPermissionError] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.AUTH);
      return Boolean(raw && JSON.parse(raw)?.loggedIn);
    } catch {
      return false;
    }
  });

  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.DARK) === 'true';
    } catch {
      return false;
    }
  });

  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [settings, setSettings] = useState({
    systemName: '箱序 BoxFlow',
    logoUrl: '',
    theme: 'retro',
    boxCodePrefix: 'BF',
    passwordHash: '',
  });
  const [items, setItems] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [locations, setLocations] = useState(DEFAULT_LOCATIONS);
  const [activityLogs, setActivityLogs] = useState([]);
  const [packingRecords, setPackingRecords] = useState([]);

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [boxModalOpen, setBoxModalOpen] = useState(false);
  const [editingBox, setEditingBox] = useState(null);
  const [selectedBox, setSelectedBox] = useState(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [printMode, setPrintMode] = useState(null); // { type: 'singleBox' | 'allLabels' | 'packingList', box?: object }

  const [itemDraft, setItemDraft] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ITEM_DRAFT);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DARK, String(darkMode));
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      if (itemDraft) localStorage.setItem(STORAGE_KEYS.ITEM_DRAFT, JSON.stringify(itemDraft));
      else localStorage.removeItem(STORAGE_KEYS.ITEM_DRAFT);
    } catch {
      // ignore
    }
  }, [itemDraft]);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      addToast('網路已恢復連線，雲端資料同步中', 'success');
    };
    const onOffline = () => {
      setIsOnline(false);
      addToast('目前處於離線狀態，變更將暫緩寫入', 'warn');
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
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
          setAuthError('');
          setInitializing(false);
        } else {
          try {
            const cred = await signInAnonymously(auth);
            setFbUser(cred.user);
            setAuthError('');
          } catch (err) {
            setFbUser(null);
            setAuthError(err?.code || err?.message || '匿名登入未啟用');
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
    if (!db) return undefined;
    setDataLoading(true);
    const unsubs = [];

    const handleSnapErr = (err) => {
      if (err?.code === 'permission-denied') {
        setPermissionError(true);
      }
      setDataLoading(false);
    };

    unsubs.push(
      onSnapshot(
        doc(db, 'settings', 'main'),
        (snap) => {
          if (snap.exists()) {
            setSettings((prev) => ({ ...prev, ...snap.data() }));
          }
          setPermissionError(false);
        },
        handleSnapErr
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'items'), orderBy('createdAt', 'desc')),
        (snap) => {
          setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          setDataLoading(false);
          setPermissionError(false);
        },
        handleSnapErr
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'boxes'), orderBy('createdAt', 'desc')),
        (snap) => {
          setBoxes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        handleSnapErr
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'categories'),
        (snap) => {
          if (!snap.empty) {
            setCategories(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          }
        },
        handleSnapErr
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'locations'),
        (snap) => {
          if (!snap.empty) {
            setLocations(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          }
        },
        handleSnapErr
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'activity_logs'), orderBy('createdAt', 'desc'), limit(40)),
        (snap) => {
          setActivityLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        handleSnapErr
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'packing_records'), orderBy('createdAt', 'desc'), limit(40)),
        (snap) => {
          setPackingRecords(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        handleSnapErr
      )
    );

    return () => unsubs.forEach((u) => u());
  }, [db, fbUser]);

  const guardWrite = () => {
    if (!isOnline) {
      addToast('目前離線，無法寫入雲端資料庫', 'error');
      return false;
    }
    if (!db) {
      addToast('資料庫尚未完成初始化', 'error');
      return false;
    }
    return true;
  };

  const formatWriteError = (err, fallbackLabel) => {
    if (err?.code === 'permission-denied') {
      setPermissionError(true);
      return !fbUser
        ? 'Firestore 拒絕寫入：請先至 Firebase Console 開啟「匿名登入」並更新 Firestore 安全規則'
        : 'Firestore 權限不足（目前規則禁止讀寫），請至「系統設定」複製並發布安全規則';
    }
    return `${fallbackLabel}：${err?.message || '未知錯誤'}`;
  };

  const logActivity = async (action, detail, targetId = '') => {
    if (!db) return;
    try {
      await addDoc(collection(db, 'activity_logs'), {
        action,
        detail,
        targetId,
        createdAt: Date.now(),
      });
    } catch {
      // ignore log error
    }
  };

  const handleRetryAuth = async () => {
    try {
      const app = getApps().length ? getApp() : initializeApp(getFirebaseConfig());
      const auth = getAuth(app);
      const cred = await signInAnonymously(auth);
      setFbUser(cred.user);
      setAuthError('');
      setPermissionError(false);
      addToast('Firebase 匿名驗證已成功連線！', 'success');
    } catch (err) {
      const msg = err?.code || err?.message || '驗證失敗';
      setAuthError(msg);
      addToast(`匿名驗證失敗（${msg}），請確認 Firebase Console 已啟用匿名登入`, 'error');
    }
  };

  // 物品 CRUD
  const handleSaveItem = async (payload, editing) => {
    if (!guardWrite()) return { ok: false, error: '目前離線或資料庫尚未就緒' };
    try {
      const now = Date.now();
      if (editing) {
        await updateDoc(doc(db, 'items', editing.id), { ...payload, updatedAt: now });
        await logActivity('修改物品', `更新「${payload.name}」`, editing.id);
        addToast('物品已更新', 'success');
      } else {
        const ref = await addDoc(collection(db, 'items'), { ...payload, createdAt: now, updatedAt: now });
        await logActivity('新增物品', `建立「${payload.name}」`, ref.id);
        addToast('物品已成功新增', 'success');
      }
      setPermissionError(false);
      return { ok: true };
    } catch (err) {
      const msg = formatWriteError(err, '物品儲存失敗');
      addToast(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const handleMoveItemToBox = async (item, newBoxId) => {
    if (!guardWrite()) return;
    try {
      const targetBox = boxes.find((b) => b.id === newBoxId);
      const nextStatus = newBoxId
        ? item.status === '尚未整理' || item.status === '待打包'
          ? '已裝箱'
          : item.status
        : '待打包';
      await updateDoc(doc(db, 'items', item.id), {
        boxId: newBoxId || '',
        status: nextStatus,
        updatedAt: Date.now(),
      });
      const summary = targetBox
        ? `將「${item.name}」裝入箱子 [${targetBox.code}] ${targetBox.name}`
        : `將「${item.name}」移出箱子（改為未裝箱）`;
      await addDoc(collection(db, 'packing_records'), { summary, itemId: item.id, boxId: newBoxId || '', createdAt: Date.now() });
      await logActivity(newBoxId ? '裝箱操作' : '移出箱子', summary, item.id);
      addToast(summary, 'success');
    } catch (err) {
      addToast(formatWriteError(err, '移動物品失敗'), 'error');
    }
  };

  const handleBatchStatus = async (ids, status) => {
    if (!guardWrite() || ids.length === 0) return;
    try {
      const batch = writeBatch(db);
      const now = Date.now();
      ids.forEach((id) => batch.update(doc(db, 'items', id), { status, updatedAt: now }));
      await batch.commit();
      await logActivity('批次更新', `將 ${ids.length} 件物品狀態更新為「${status}」`);
      addToast(`已批次更新 ${ids.length} 件物品為「${status}」`, 'success');
    } catch (err) {
      addToast(formatWriteError(err, '批次更新失敗'), 'error');
    }
  };

  // 箱子 CRUD
  const handleSaveBox = async (payload, editing) => {
    if (!guardWrite()) return { ok: false, error: '目前離線或資料庫尚未就緒' };
    try {
      const now = Date.now();
      if (editing) {
        await updateDoc(doc(db, 'boxes', editing.id), { ...payload, updatedAt: now });
        await logActivity('修改箱子', `更新箱子 [${payload.code}] ${payload.name}`, editing.id);
        addToast('箱子資料已更新', 'success');
      } else {
        const ref = await addDoc(collection(db, 'boxes'), { ...payload, createdAt: now, updatedAt: now });
        await logActivity('新增箱子', `建立箱子 [${payload.code}] ${payload.name}`, ref.id);
        addToast(`已建立箱子 ${payload.code}`, 'success');
      }
      setPermissionError(false);
      return { ok: true };
    } catch (err) {
      const msg = formatWriteError(err, '箱子儲存失敗');
      addToast(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const handleUpdateBoxStatus = async (box, nextStatus) => {
    if (!guardWrite()) return;
    try {
      await updateDoc(doc(db, 'boxes', box.id), { status: nextStatus, updatedAt: Date.now() });
      const summary = `箱子 [${box.code}] ${box.name} 狀態變更為「${nextStatus}」`;
      await addDoc(collection(db, 'packing_records'), { summary, boxId: box.id, status: nextStatus, createdAt: Date.now() });
      await logActivity('更新箱子狀態', summary, box.id);
      addToast(summary, 'success');
    } catch (err) {
      addToast(formatWriteError(err, '更新狀態失敗'), 'error');
    }
  };

  // 分類 CRUD
  const handleSaveCategory = async (payload, editing) => {
    if (!guardWrite()) return { ok: false };
    try {
      const now = Date.now();
      if (editing?.id) {
        await updateDoc(doc(db, 'categories', editing.id), { ...payload, updatedAt: now });
        addToast('分類已更新', 'success');
      } else {
        await addDoc(collection(db, 'categories'), { ...payload, createdAt: now, updatedAt: now });
        addToast('分類已新增', 'success');
      }
      return { ok: true };
    } catch (err) {
      addToast(formatWriteError(err, '分類儲存失敗'), 'error');
      return { ok: false };
    }
  };

  const handleDeleteCategory = (cat, usedCount) => {
    if (usedCount > 0) {
      addToast(`「${cat.name}」仍有 ${usedCount} 筆物品使用，請先移轉分類後再刪除`, 'warn');
      return;
    }
    if (!cat.id) {
      addToast('預設分類尚未同步至雲端，可先新增自訂分類', 'info');
      return;
    }
    setConfirmDelete({ type: 'category', target: cat });
  };

  // 位置 CRUD
  const handleSaveLocation = async (payload, editing) => {
    if (!guardWrite()) return { ok: false };
    try {
      const now = Date.now();
      if (editing?.id) {
        await updateDoc(doc(db, 'locations', editing.id), { ...payload, updatedAt: now });
        addToast('位置已更新', 'success');
      } else {
        await addDoc(collection(db, 'locations'), { ...payload, createdAt: now, updatedAt: now });
        addToast('位置已新增', 'success');
      }
      return { ok: true };
    } catch (err) {
      addToast(formatWriteError(err, '位置儲存失敗'), 'error');
      return { ok: false };
    }
  };

  const handleDeleteLocation = (loc) => {
    if (!loc.id) {
      addToast('此為內建預設位置，新增自訂位置後即可自由刪除', 'info');
      return;
    }
    setConfirmDelete({ type: 'location', target: loc });
  };

  // 執行二次確認刪除（刪除箱子時安全解除箱內物品關聯，不誤刪物品）
  const executeDelete = async () => {
    if (!confirmDelete || !guardWrite()) return;
    const { type, target } = confirmDelete;
    try {
      if (type === 'item') {
        await deleteDoc(doc(db, 'items', target.id));
        await logActivity('刪除物品', `刪除「${target.name}」`, target.id);
        addToast(`已刪除物品「${target.name}」`, 'success');
      } else if (type === 'box') {
        const inside = items.filter((i) => i.boxId === target.id);
        const batch = writeBatch(db);
        const now = Date.now();
        inside.forEach((it) => {
          batch.update(doc(db, 'items', it.id), { boxId: '', status: '待打包', updatedAt: now });
        });
        batch.delete(doc(db, 'boxes', target.id));
        await batch.commit();
        await logActivity('刪除箱子', `刪除箱子 [${target.code}]，並將 ${inside.length} 件物品安全移回未裝箱`, target.id);
        addToast(`已刪除箱子 ${target.code}（箱內 ${inside.length} 件物品已保留並設為未裝箱）`, 'success');
      } else if (type === 'category') {
        await deleteDoc(doc(db, 'categories', target.id));
        addToast(`已刪除分類「${target.name}」`, 'success');
      } else if (type === 'location') {
        await deleteDoc(doc(db, 'locations', target.id));
        addToast(`已刪除位置「${target.name}」`, 'success');
      }
      setConfirmDelete(null);
    } catch (err) {
      addToast(formatWriteError(err, '刪除失敗'), 'error');
    }
  };

  // 系統設定
  const handleSaveSettings = async (nextSettings) => {
    if (!guardWrite()) return;
    try {
      await setDoc(doc(db, 'settings', 'main'), { ...nextSettings, updatedAt: Date.now() }, { merge: true });
      setSettings((prev) => ({ ...prev, ...nextSettings }));
      addToast('系統設定已同步儲存', 'success');
    } catch (err) {
      addToast(formatWriteError(err, '設定儲存失敗'), 'error');
    }
  };

  const handleChangePassword = async (plainPwd) => {
    if (!guardWrite()) return;
    try {
      const passwordHash = await sha256Hex(plainPwd);
      await setDoc(doc(db, 'settings', 'main'), { passwordHash, updatedAt: Date.now() }, { merge: true });
      setSettings((prev) => ({ ...prev, passwordHash }));
      addToast('登入密碼已安全更新', 'success');
    } catch (err) {
      addToast(formatWriteError(err, '密碼更新失敗'), 'error');
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.AUTH);
    } catch {
      // ignore
    }
    setIsLoggedIn(false);
    addToast('已安全登出', 'info');
  };

  const triggerPrint = (mode) => {
    setPrintMode(mode);
    setTimeout(() => {
      window.print();
    }, 180);
  };

  const themeObj = THEME_PRESETS[settings.theme] || THEME_PRESETS.retro;

  const navItems = [
    { id: 'dashboard', label: '首頁看板', icon: LayoutDashboard },
    { id: 'items', label: '物品管理', icon: Package },
    { id: 'boxes', label: '箱子管理', icon: Box },
    { id: 'categories', label: '分類管理', icon: Tags },
    { id: 'progress', label: '裝箱進度', icon: ListChecks },
    { id: 'locations', label: '位置管理', icon: MapPin },
    { id: 'calendar', label: '打包行事曆', icon: Calendar },
    { id: 'reports', label: '統計報表', icon: BarChart3 },
    { id: 'settings', label: '系統設定', icon: Settings },
  ];

  const renderPage = () => {
    if (dataLoading && items.length === 0 && boxes.length === 0 && !permissionError) {
      return <SkeletonCards count={8} />;
    }
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            items={items}
            boxes={boxes}
            categories={categories}
            locations={locations}
            activityLogs={activityLogs}
            darkMode={darkMode}
            onQuickAddItem={() => { setEditingItem(null); setItemModalOpen(true); }}
            onQuickAddBox={() => { setEditingBox(null); setBoxModalOpen(true); }}
            onOpenScanner={() => setScannerOpen(true)}
          />
        );
      case 'items':
        return (
          <ItemsView
            items={items}
            boxes={boxes}
            categories={categories}
            locations={locations}
            onAdd={() => { setEditingItem(null); setItemModalOpen(true); }}
            onEdit={(it) => { setEditingItem(it); setItemModalOpen(true); }}
            onDelete={(it) => setConfirmDelete({ type: 'item', target: it })}
            onMoveBox={handleMoveItemToBox}
            onBatchStatus={handleBatchStatus}
            onOpenScanner={() => setScannerOpen(true)}
          />
        );
      case 'boxes':
        return (
          <BoxesView
            boxes={boxes}
            items={items}
            onAdd={() => { setEditingBox(null); setBoxModalOpen(true); }}
            onEdit={(b) => { setEditingBox(b); setBoxModalOpen(true); }}
            onDelete={(b) => setConfirmDelete({ type: 'box', target: b })}
            onUpdateStatus={handleUpdateBoxStatus}
            onMoveItemToBox={handleMoveItemToBox}
            onOpenScanner={() => setScannerOpen(true)}
            onPrintBox={(b) => triggerPrint({ type: 'singleBox', box: b })}
            selectedBox={selectedBox}
            onSelectBox={setSelectedBox}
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
          />
        );
      case 'progress':
        return (
          <PackingProgressView
            items={items}
            boxes={boxes}
            packingRecords={packingRecords}
            onMoveItemToBox={handleMoveItemToBox}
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
            onDeleteLocation={handleDeleteLocation}
          />
        );
      case 'calendar':
        return <CalendarView items={items} boxes={boxes} packingRecords={packingRecords} />;
      case 'reports':
        return (
          <ReportsView
            items={items}
            boxes={boxes}
            darkMode={darkMode}
            onPrintAllLabels={() => triggerPrint({ type: 'allLabels' })}
            onPrintPackingList={() => triggerPrint({ type: 'packingList' })}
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
            authError={authError}
            permissionError={permissionError}
            onRetryAuth={handleRetryAuth}
            addToast={addToast}
          />
        );
      default:
        return (
          <EmptyState
            icon={AlertTriangle}
            title="404 找不到此頁面"
            description="您造訪的頁面不存在，請返回箱序 BoxFlow 首頁。"
            actionLabel="返回首頁"
            onAction={() => setActiveTab('dashboard')}
          />
        );
    }
  };

  return (
    <div className={`bf-root ${darkMode ? 'bf-dark' : 'bf-light'}`}>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Noto Sans TC', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.5; }
        button, input, select, textarea { font: inherit; color: inherit; }

        .bf-root {
          --bf-accent: ${themeObj.accent};
          --bf-accent-soft: ${themeObj.accentSoft};
          min-height: 100vh;
          transition: background 0.25s ease, color 0.25s ease;
        }
        .bf-light {
          --bf-bg: ${themeObj.bgLight};
          --bf-card: rgba(255, 252, 245, 0.82);
          --bf-card-solid: #fffdf8;
          --bf-border: rgba(146, 122, 92, 0.22);
          --bf-text: #1f2421;
          --bf-muted: #646b65;
          --bf-input-bg: rgba(255, 255, 255, 0.9);
          --bf-shadow: 0 10px 28px -12px rgba(68, 48, 22, 0.16);
          background: var(--bf-bg);
          color: var(--bf-text);
        }
        .bf-dark {
          --bf-bg: ${themeObj.bgDark};
          --bf-card: rgba(30, 29, 27, 0.78);
          --bf-card-solid: #1e1d1b;
          --bf-border: rgba(255, 248, 235, 0.12);
          --bf-text: #f3f0ea;
          --bf-muted: #a19e96;
          --bf-input-bg: rgba(18, 17, 16, 0.85);
          --bf-shadow: 0 14px 32px -12px rgba(0, 0, 0, 0.55);
          background: var(--bf-bg);
          color: var(--bf-text);
        }

        .bf-card {
          background: var(--bf-card);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid var(--bf-border);
          border-radius: 16px;
          box-shadow: var(--bf-shadow);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .bf-stat-card { padding: 18px; }
        .bf-stat-card:hover { transform: translateY(-2px); }
        .bf-stat-value { font-size: 28px; font-weight: 800; margin-top: 4px; letter-spacing: -0.02em; }
        .bf-stat-icon { width: 42px; height: 42px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

        .bf-panel { padding: 20px; }
        .bf-panel-title { font-size: 16px; font-weight: 700; margin-bottom: 14px; }
        .bf-muted { color: var(--bf-muted); }
        .bf-text-xs { font-size: 12px; }
        .bf-text-sm { font-size: 14px; }
        .bf-req { color: #e11d48; }
        .bf-error-text { color: #e11d48; font-size: 12px; margin-top: 2px; }

        .bf-stack-xs { display: flex; flex-direction: column; gap: 6px; }
        .bf-stack-sm { display: flex; flex-direction: column; gap: 10px; }
        .bf-stack-md { display: flex; flex-direction: column; gap: 16px; }
        .bf-stack-lg { display: flex; flex-direction: column; gap: 22px; }

        .bf-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
        .bf-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
        .bf-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
        .bf-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
        .bf-col-span-2 { grid-column: span 2; }
        .bf-detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }

        .bf-layout { display: flex; min-height: 100vh; }
        .bf-sidebar {
          width: 248px;
          flex-shrink: 0;
          position: sticky;
          top: 0;
          height: 100vh;
          display: flex;
          flex-direction: column;
          padding: 18px 14px;
          border-right: 1px solid var(--bf-border);
          background: var(--bf-card);
          backdrop-filter: blur(18px);
          z-index: 40;
          transition: transform 0.24s ease;
        }
        .bf-sidebar-backdrop { display: none; }
        .bf-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .bf-topbar {
          position: sticky;
          top: 0;
          z-index: 30;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 24px;
          border-bottom: 1px solid var(--bf-border);
          background: var(--bf-card);
          backdrop-filter: blur(14px);
        }
        .bf-content { padding: 24px; max-width: 1380px; width: 100%; margin: 0 auto; flex: 1; }
        .bf-mobile-menu-btn { display: none; }

        .bf-brand-badge {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          background: var(--bf-accent);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .bf-nav-list { display: flex; flex-direction: column; gap: 4px; margin-top: 18px; flex: 1; overflow-y: auto; }
        .bf-nav-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 10px 12px;
          border-radius: 12px;
          border: none;
          background: transparent;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          text-align: left;
          transition: background 0.16s ease, color 0.16s ease;
        }
        .bf-nav-btn:hover { background: rgba(128, 128, 128, 0.12); }
        .bf-nav-btn.bf-nav-active { background: var(--bf-accent); color: #fff; }

        .bf-page-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
        .bf-page-title { font-size: 22px; font-weight: 800; letter-spacing: -0.01em; }

        .bf-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 9px 15px;
          border-radius: 11px;
          border: 1px solid transparent;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.14s ease, opacity 0.15s ease, background 0.15s ease;
        }
        .bf-btn:active { transform: scale(0.97); }
        .bf-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .bf-btn-sm { padding: 6px 11px; font-size: 13px; border-radius: 9px; }
        .bf-btn-primary { background: var(--bf-accent); color: #fff; }
        .bf-btn-primary:hover:not(:disabled) { opacity: 0.92; }
        .bf-btn-secondary { background: var(--bf-input-bg); border-color: var(--bf-border); }
        .bf-btn-secondary:hover:not(:disabled) { background: rgba(128, 128, 128, 0.12); }
        .bf-btn-danger { background: #e11d48; color: #fff; }
        .bf-link-btn { background: none; border: none; color: var(--bf-accent); font-size: 13px; font-weight: 700; cursor: pointer; text-decoration: underline; }

        .bf-icon-btn {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          border: 1px solid var(--bf-border);
          background: var(--bf-input-bg);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .bf-icon-btn:hover { background: rgba(128, 128, 128, 0.16); }
        .bf-danger-icon:hover { color: #e11d48; border-color: rgba(225, 29, 72, 0.45); }

        .bf-field { display: flex; flex-direction: column; gap: 5px; }
        .bf-label { font-size: 13px; font-weight: 600; }
        .bf-input {
          width: 100%;
          padding: 9px 12px;
          border-radius: 10px;
          border: 1px solid var(--bf-border);
          background: var(--bf-input-bg);
          font-size: 14px;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .bf-input:focus { border-color: var(--bf-accent); box-shadow: 0 0 0 3px rgba(180, 83, 9, 0.18); }
        .bf-checkbox-label { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; cursor: pointer; }

        .bf-filter-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
        .bf-filter-select { width: auto; min-width: 130px; flex: 0 1 155px; }

        .bf-table-wrap { overflow-x: auto; }
        .bf-table { width: 100%; border-collapse: collapse; min-width: 720px; }
        .bf-table th, .bf-table td { padding: 12px 14px; text-align: left; border-bottom: 1px solid var(--bf-border); font-size: 14px; }
        .bf-table th { font-size: 12px; font-weight: 700; color: var(--bf-muted); }
        .bf-table tr:last-child td { border-bottom: none; }
        .bf-pagination { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-top: 1px solid var(--bf-border); flex-wrap: wrap; gap: 8px; }

        .bf-badge { display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 700; white-space: nowrap; }
        .bf-code-pill { display: inline-flex; padding: 2px 8px; border-radius: 7px; font-size: 12px; font-weight: 800; background: rgba(180, 83, 9, 0.14); color: var(--bf-accent); font-family: monospace; }

        .bf-box-card { padding: 18px; display: flex; flex-direction: column; gap: 12px; }
        .bf-caution-strip { display: flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 8px; background: rgba(225, 29, 72, 0.1); color: #e11d48; font-size: 12px; font-weight: 600; }
        .bf-box-actions { display: flex; align-items: center; gap: 6px; padding-top: 8px; border-top: 1px solid var(--bf-border); flex-wrap: wrap; }

        .bf-activity-list { display: flex; flex-direction: column; gap: 8px; }
        .bf-activity-item { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 10px; background: var(--bf-input-bg); border: 1px solid var(--bf-border); }

        .bf-progress-track { width: 100%; height: 12px; border-radius: 999px; background: rgba(128, 128, 128, 0.18); overflow: hidden; }
        .bf-progress-fill { height: 100%; border-radius: 999px; background: var(--bf-accent); transition: width 0.4s ease; }
        .bf-mini-stat { padding: 12px; border-radius: 12px; background: var(--bf-input-bg); border: 1px solid var(--bf-border); display: flex; flex-direction: column; gap: 4px; }

        .bf-cal-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; }
        .bf-cal-head { margin-bottom: 8px; }
        .bf-cal-cell {
          min-height: 54px;
          padding: 6px 4px;
          border-radius: 10px;
          border: 1px solid var(--bf-border);
          background: var(--bf-input-bg);
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          font-size: 13px;
          font-weight: 600;
        }
        .bf-cal-active { border-color: var(--bf-accent); background: rgba(180, 83, 9, 0.14); color: var(--bf-accent); }

        .bf-alert { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; padding: 12px 14px; border-radius: 12px; font-size: 13px; font-weight: 600; }
        .bf-alert-info { background: rgba(37, 99, 235, 0.12); color: #2563eb; border: 1px solid rgba(37, 99, 235, 0.25); }
        .bf-alert-warn { background: rgba(217, 119, 6, 0.14); color: #b45309; border: 1px solid rgba(217, 119, 6, 0.3); }
        .bf-alert-danger { background: rgba(225, 29, 72, 0.12); color: #e11d48; border: 1px solid rgba(225, 29, 72, 0.3); }

        .bf-code-block {
          background: rgba(15, 23, 42, 0.9);
          color: #e2e8f0;
          padding: 12px;
          border-radius: 10px;
          font-size: 11px;
          overflow-x: auto;
          line-height: 1.5;
        }

        .bf-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(10, 12, 16, 0.58);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          z-index: 200;
          animation: bfFadeIn 0.16s ease;
        }
        .bf-modal-panel { width: 100%; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; background: var(--bf-card-solid); }
        .bf-modal-header { display: flex; justify-content: space-between; align-items: flex-start; padding: 16px 20px; border-bottom: 1px solid var(--bf-border); }
        .bf-modal-title { font-size: 17px; font-weight: 800; }
        .bf-modal-body { padding: 18px 20px; overflow-y: auto; }
        .bf-modal-footer { display: flex; justify-content: flex-end; gap: 8px; padding-top: 12px; border-top: 1px solid var(--bf-border); }

        .bf-scanner-box { position: relative; width: 100%; height: 240px; border-radius: 14px; overflow: hidden; background: #0f172a; }
        .bf-scanner-video { width: 100%; height: 100%; object-fit: cover; }
        .bf-scanner-frame { position: absolute; inset: 28px 56px; border: 2px solid #f59e0b; border-radius: 12px; overflow: hidden; pointer-events: none; }
        .bf-scanner-line { width: 100%; height: 2px; background: #f59e0b; box-shadow: 0 0 10px #f59e0b; animation: bfScan 2s linear infinite; }

        .bf-login-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .bf-login-card { width: 100%; max-width: 420px; padding: 28px; }
        .bf-login-hint { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--bf-border); text-align: center; }

        .bf-loading-overlay { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
        .bf-spinner { width: 42px; height: 42px; border-radius: 50%; border: 4px solid rgba(180, 83, 9, 0.22); border-top-color: var(--bf-accent); animation: bfSpin 0.8s linear infinite; }

        .bf-empty-state { padding: 44px 20px; text-align: center; }
        .bf-empty-icon { width: 56px; height: 56px; border-radius: 16px; background: rgba(180, 83, 9, 0.14); color: var(--bf-accent); display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; }

        .bf-skeleton-card { padding: 18px; }
        .bf-skeleton-line { border-radius: 8px; background: rgba(148, 163, 184, 0.22); animation: bfPulse 1.4s ease-in-out infinite; }

        .bf-toast-layer { position: fixed; top: 16px; right: 16px; z-index: 9999; display: flex; flex-direction: column; gap: 8px; max-width: 340px; width: calc(100vw - 32px); pointer-events: none; }
        .bf-toast { pointer-events: auto; padding: 11px 14px; border-radius: 12px; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; box-shadow: 0 12px 28px rgba(0, 0, 0, 0.25); color: #fff; animation: bfFadeIn 0.18s ease; }
        .bf-toast-success { background: #059669; }
        .bf-toast-error { background: #e11d48; }
        .bf-toast-warn { background: #d97706; }
        .bf-toast-info { background: #2563eb; }

        .bf-fab-wrap { position: fixed; right: 22px; bottom: 22px; z-index: 90; display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
        .bf-fab-main { width: 54px; height: 54px; border-radius: 50%; border: none; background: var(--bf-accent); color: #fff; box-shadow: 0 12px 26px rgba(180, 83, 9, 0.42); display: flex; align-items: center; justify-content: center; cursor: pointer; }

        .bf-print-only { display: none; }

        @keyframes bfSpin { to { transform: rotate(360deg); } }
        @keyframes bfFadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bfScan { 0% { transform: translateY(0); } 100% { transform: translateY(180px); } }
        @keyframes bfPulse { 0%, 100% { opacity: 0.45; } 50% { opacity: 0.9; } }

        @media (max-width: 1100px) {
          .bf-grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .bf-grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 820px) {
          .bf-sidebar {
            position: fixed;
            left: 0;
            top: 0;
            bottom: 0;
            transform: translateX(-100%);
            background: var(--bf-card-solid);
          }
          .bf-sidebar.bf-sidebar-open { transform: translateX(0); }
          .bf-sidebar-backdrop { display: block; position: fixed; inset: 0; background: rgba(0, 0, 0, 0.45); z-index: 35; }
          .bf-mobile-menu-btn { display: inline-flex; }
          .bf-grid-2, .bf-grid-3, .bf-form-grid, .bf-detail-grid { grid-template-columns: minmax(0, 1fr); }
          .bf-col-span-2 { grid-column: span 1; }
          .bf-content { padding: 16px; }
          .bf-topbar { padding: 10px 14px; }
        }

        @media print {
          .bf-no-print { display: none !important; }
          .bf-print-only { display: block !important; background: #fff; color: #000; padding: 16px; }
          .bf-print-label-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
          .bf-print-label { border: 2px solid #111; border-radius: 10px; padding: 14px; break-inside: avoid; }
        }
      `}</style>

      {/* Toast 通知層（最高層級，不被 Modal 遮擋） */}
      <div className="bf-toast-layer bf-no-print">
        {toasts.map((t) => (
          <div key={t.id} className={`bf-toast bf-toast-${t.type}`}>
            {t.type === 'success' && <CheckCircle2 size={16} />}
            {t.type === 'error' && <AlertTriangle size={16} />}
            {t.type === 'warn' && <AlertTriangle size={16} />}
            {t.type === 'info' && <Info size={16} />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* 1. 初始化 Loading 畫面 */}
      {initializing ? (
        <div className="bf-loading-overlay">
          <div className="bf-spinner" />
          <h2 style={{ fontSize: 18, fontWeight: 800 }}>箱序 BoxFlow 載入中...</h2>
          <p className="bf-muted bf-text-sm">正在初始化雲端連線與同步設定</p>
        </div>
      ) : initError ? (
        <div className="bf-loading-overlay">
          <AlertTriangle size={36} color="#e11d48" />
          <h3>初始化失敗：{initError}</h3>
          <button type="button" className="bf-btn bf-btn-primary" onClick={() => window.location.reload()}>
            重新載入
          </button>
        </div>
      ) : !isLoggedIn ? (
        <LoginScreen
          systemName={settings.systemName || '箱序 BoxFlow'}
          logoUrl={settings.logoUrl}
          expectedHash={settings.passwordHash}
          onLoginSuccess={() => {
            setIsLoggedIn(true);
            addToast('歡迎回來，已成功登入箱序 BoxFlow！', 'success');
          }}
          darkMode={darkMode}
          onToggleDark={() => setDarkMode((d) => !d)}
        />
      ) : (
        <>
          <div className="bf-layout bf-no-print">
            {sidebarOpen && <div className="bf-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}

            {/* 左側導覽側邊欄 */}
            <aside className={`bf-sidebar ${sidebarOpen ? 'bf-sidebar-open' : ''}`}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {settings.logoUrl ? (
                    <img src={settings.logoUrl} alt="Logo" style={{ width: 38, height: 38, borderRadius: 10, objectFit: 'cover' }} />
                  ) : (
                    <div className="bf-brand-badge">
                      <Box size={20} />
                    </div>
                  )}
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15, lineHeight: 1.2 }}>{settings.systemName || '箱序 BoxFlow'}</div>
                    <div className="bf-muted bf-text-xs">裝箱管理系統</div>
                  </div>
                </div>
                <button type="button" className="bf-icon-btn bf-mobile-menu-btn" onClick={() => setSidebarOpen(false)}>
                  <X size={16} />
                </button>
              </div>

              <nav className="bf-nav-list">
                {navItems.map((nav) => {
                  const Icon = nav.icon;
                  return (
                    <button
                      key={nav.id}
                      type="button"
                      className={`bf-nav-btn ${activeTab === nav.id ? 'bf-nav-active' : ''}`}
                      onClick={() => {
                        setActiveTab(nav.id);
                        setSidebarOpen(false);
                      }}
                    >
                      <Icon size={17} />
                      <span>{nav.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div style={{ paddingTop: 12, borderTop: '1px solid var(--bf-border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="bf-text-xs bf-muted" style={{ display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 4 }}>
                  {isOnline ? <Wifi size={14} color="#059669" /> : <WifiOff size={14} color="#e11d48" />}
                  <span>{isOnline ? '雲端即時同步中' : '離線模式'}</span>
                </div>
                <button type="button" className="bf-btn bf-btn-secondary bf-btn-sm" onClick={handleLogout}>
                  <LogOut size={14} /> 登出系統
                </button>
              </div>
            </aside>

            {/* 右側主內容區 */}
            <div className="bf-main">
              <header className="bf-topbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button type="button" className="bf-icon-btn bf-mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
                    <Menu size={18} />
                  </button>
                  <strong style={{ fontSize: 15 }}>
                    {navItems.find((n) => n.id === activeTab)?.label || '箱序 BoxFlow'}
                  </strong>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button type="button" className="bf-icon-btn" title="掃描箱號" onClick={() => setScannerOpen(true)}>
                    <QrCode size={17} />
                  </button>
                  <button
                    type="button"
                    className="bf-icon-btn"
                    title={darkMode ? '淺色模式' : '深色模式'}
                    onClick={() => setDarkMode((d) => !d)}
                  >
                    {darkMode ? <Sun size={17} /> : <Moon size={17} />}
                  </button>
                </div>
              </header>

              <main className="bf-content">
                {!isOnline && (
                  <div className="bf-alert bf-alert-warn" style={{ marginBottom: 16 }}>
                    <span>⚠️ 目前為離線狀態，待網路恢復後將自動重新同步雲端資料。</span>
                  </div>
                )}

                {permissionError && (
                  <div className="bf-alert bf-alert-danger" style={{ marginBottom: 16 }}>
                    <span>
                      🔒 Firestore 讀寫被拒：請至 Firebase Console 開啟「匿名登入」並發布安全規則，否則無法新增或同步資料。
                    </span>
                    <button type="button" className="bf-link-btn" onClick={() => setActiveTab('settings')}>
                      立即前往系統設定查看步驟 →
                    </button>
                  </div>
                )}

                {renderPage()}
              </main>
            </div>
          </div>

          {/* 浮動快速操作按鈕 FAB */}
          <div className="bf-fab-wrap bf-no-print">
            {fabOpen && (
              <div className="bf-stack-xs" style={{ alignItems: 'flex-end' }}>
                <button
                  type="button"
                  className="bf-btn bf-btn-secondary bf-btn-sm"
                  onClick={() => {
                    setFabOpen(false);
                    setScannerOpen(true);
                  }}
                >
                  <QrCode size={15} /> 掃描箱號
                </button>
                <button
                  type="button"
                  className="bf-btn bf-btn-secondary bf-btn-sm"
                  onClick={() => {
                    setFabOpen(false);
                    setEditingBox(null);
                    setBoxModalOpen(true);
                  }}
                >
                  <Box size={15} /> 新增箱子
                </button>
                <button
                  type="button"
                  className="bf-btn bf-btn-primary bf-btn-sm"
                  onClick={() => {
                    setFabOpen(false);
                    setEditingItem(null);
                    setItemModalOpen(true);
                  }}
                >
                  <Package size={15} /> 新增物品
                </button>
              </div>
            )}
            <button
              type="button"
              className="bf-fab-main"
              onClick={() => setFabOpen((o) => !o)}
              aria-label="快速新增"
            >
              {fabOpen ? <X size={24} /> : <Plus size={24} />}
            </button>
          </div>

          {/* 物品 / 箱子 / 掃描 / 刪除確認 Modal */}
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
            onGoSettings={() => setActiveTab('settings')}
          />

          <BoxFormModal
            open={boxModalOpen}
            onClose={() => setBoxModalOpen(false)}
            editingBox={editingBox}
            boxes={boxes}
            locations={locations}
            prefix={settings.boxCodePrefix}
            onSubmit={handleSaveBox}
            onGoSettings={() => setActiveTab('settings')}
          />

          <ScannerModal
            open={scannerOpen}
            onClose={() => setScannerOpen(false)}
            boxes={boxes}
            onFoundBox={(box) => {
              setActiveTab('boxes');
              setSelectedBox(box);
              addToast(`已找到箱子 [${box.code}] ${box.name}`, 'success');
            }}
          />

          <Modal
            open={Boolean(confirmDelete)}
            onClose={() => setConfirmDelete(null)}
            title="確認刪除操作"
            maxWidth={440}
          >
            {confirmDelete && (
              <div className="bf-stack-md">
                {confirmDelete.type === 'item' && (
                  <p className="bf-text-sm">
                    確定要永久刪除物品「<strong>{confirmDelete.target.name}</strong>」嗎？此操作無法復原。
                  </p>
                )}
                {confirmDelete.type === 'box' && (
                  <div className="bf-stack-sm">
                    <p className="bf-text-sm">
                      確定要刪除箱子「<strong>[{confirmDelete.target.code}] {confirmDelete.target.name}</strong>」嗎？
                    </p>
                    <div className="bf-alert bf-alert-info">
                      <span>
                        安全保護：此箱內目前有 {items.filter((i) => i.boxId === confirmDelete.target.id).length}{' '}
                        件物品，刪除箱子後物品不會被刪除，將自動轉為「未裝箱」。
                      </span>
                    </div>
                  </div>
                )}
                {confirmDelete.type === 'category' && (
                  <p className="bf-text-sm">確定要刪除分類「<strong>{confirmDelete.target.name}</strong>」嗎？</p>
                )}
                {confirmDelete.type === 'location' && (
                  <p className="bf-text-sm">確定要刪除位置「<strong>{confirmDelete.target.name}</strong>」嗎？</p>
                )}
                <div className="bf-modal-footer">
                  <button type="button" className="bf-btn bf-btn-secondary" onClick={() => setConfirmDelete(null)}>
                    取消
                  </button>
                  <button type="button" className="bf-btn bf-btn-danger" onClick={executeDelete}>
                    確認刪除
                  </button>
                </div>
              </div>
            )}
          </Modal>

          {/* A4 列印專用區塊 */}
          <div className="bf-print-only">
            {printMode?.type === 'singleBox' && printMode.box && (
              <div className="bf-print-label">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h1 style={{ fontSize: 28, marginBottom: 4 }}>{printMode.box.code}</h1>
                    <h2 style={{ fontSize: 18 }}>{printMode.box.name}</h2>
                    <p>目的地：{printMode.box.destination || '未指定'} ｜ 狀態：{printMode.box.status}</p>
                    {printMode.box.caution && <p><strong>注意事項：{printMode.box.caution}</strong></p>}
                  </div>
                  <DeterministicQRCode value={`BOXFLOW:${printMode.box.code}`} size={110} />
                </div>
                <hr style={{ margin: '12px 0' }} />
                <h3>箱內物品清單</h3>
                <ul>
                  {items
                    .filter((i) => i.boxId === printMode.box.id)
                    .map((i) => (
                      <li key={i.id}>
                        {i.name} — {i.quantity} {i.unit}（{i.category}）
                      </li>
                    ))}
                </ul>
              </div>
            )}

            {printMode?.type === 'allLabels' && (
              <div className="bf-print-label-grid">
                {boxes.map((b) => (
                  <div key={b.id} className="bf-print-label">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: 24, fontWeight: 800 }}>{b.code}</div>
                        <div style={{ fontSize: 16, fontWeight: 700 }}>{b.name}</div>
                        <div style={{ fontSize: 12 }}>目的地：{b.destination || '未指定'}</div>
                        {b.caution && <div style={{ fontSize: 12, fontWeight: 700 }}>⚠ {b.caution}</div>}
                      </div>
                      <DeterministicQRCode value={`BOXFLOW:${b.code}`} size={86} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {printMode?.type === 'packingList' && (
              <div>
                <h1 style={{ marginBottom: 12 }}>{settings.systemName || '箱序 BoxFlow'} — 裝箱總清單</h1>
                {boxes.map((b) => (
                  <div key={b.id} className="bf-print-label" style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <strong>[{b.code}] {b.name}</strong>（{b.status} · 目的地：{b.destination || '未指定'}）
                      </div>
                      <DeterministicQRCode value={`BOXFLOW:${b.code}`} size={64} />
                    </div>
                    <ul style={{ marginTop: 8, paddingLeft: 18 }}>
                      {items
                        .filter((i) => i.boxId === b.id)
                        .map((i) => (
                          <li key={i.id}>
                            {i.name} × {i.quantity} {i.unit}（{i.category}）
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
