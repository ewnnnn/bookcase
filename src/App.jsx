import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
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
  Tooltip,
  CartesianGrid,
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
  Search,
  QrCode,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Printer,
  Download,
  Sun,
  Moon,
  Menu,
  X,
  LogOut,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronLeft,
  ChevronRight,
  ArrowRightLeft,
  Layers,
  Wifi,
  WifiOff,
  RefreshCw,
  Camera,
  Shield,
  FileText,
  Clock,
  TrendingUp,
  Archive,
  Truck,
  Copy,
} from 'lucide-react';

/* ============================================================================
 * 1. FIREBASE 初始化與設定
 * ========================================================================== */
const USER_PROVIDED_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBh9Um8hFFQ0vSimvmdpc7wY5aAbYDGUDU',
  authDomain: 'book-c8b96.firebaseapp.com',
  projectId: 'book-c8b96',
  storageBucket: 'book-c8b96.firebasestorage.app',
  messagingSenderId: '174756185156',
  appId: '1:174756185156:web:7c1fda17807d27e1ad6811',
  measurementId: 'G-G8B18SJWE5',
};

const firebaseConfig =
  typeof globalThis !== 'undefined' && globalThis.__firebase_config
    ? JSON.parse(globalThis.__firebase_config)
    : USER_PROVIDED_FIREBASE_CONFIG;

const appId =
  typeof globalThis !== 'undefined' && globalThis.__app_id
    ? globalThis.__app_id
    : 'boxflow-app';

const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

// 嚴格遵循 Firestore 路徑規範: /artifacts/{appId}/public/data/{collectionName}
const getColRef = (name) => collection(db, 'artifacts', appId, 'public', 'data', name);
const getDocRef = (name, id) => doc(db, 'artifacts', appId, 'public', 'data', name, id);

/* ============================================================================
 * 2. 系統常數與預設資料定義
 * ========================================================================== */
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
const IMPORTANCE_LEVELS = ['一般', '重要', '非常重要'];
const UNIT_OPTIONS = ['件', '個', '組', '本', '雙', '盒', '包', '台', '張', '瓶'];

const STATUS_COLORS = {
  尚未整理: '#94a3b8',
  尚未使用: '#94a3b8',
  待打包: '#f59e0b',
  整理中: '#f59e0b',
  打包中: '#3b82f6',
  裝箱中: '#3b82f6',
  待封箱: '#6366f1',
  已裝箱: '#06b6d4',
  已封箱: '#8b5cf6',
  待搬運: '#ec4899',
  搬運中: '#f97316',
  已抵達: '#14b8a6',
  已送達: '#14b8a6',
  已拆箱: '#84cc16',
  已完成: '#10b981',
};

const DEFAULT_CATEGORIES_SEED = [
  { name: '衣物', icon: '👕', color: '#3b82f6', description: '日常服飾、外套、鞋帽配件', defaultLocation: '臥室', notes: '建議使用真空壓縮袋防潮' },
  { name: '書籍', icon: '📚', color: '#8b5cf6', description: '各類書籍、雜誌與筆記本', defaultLocation: '客廳', notes: '書籍較重，請使用小箱分裝' },
  { name: '文件', icon: '📄', color: '#f59e0b', description: '證件、合約、帳單與重要資料', defaultLocation: '辦公室', notes: '請標註重要並隨身攜帶' },
  { name: '電子產品', icon: '💻', color: '#06b6d4', description: '電腦、手機、線材與3C配件', defaultLocation: '辦公室', notes: '需防震包材保護' },
  { name: '廚房用品', icon: '🍽️', color: '#ef4444', description: '鍋碗瓢盆、餐具與小家電', defaultLocation: '廚房', notes: '碗盤須以氣泡紙單獨包裹' },
  { name: '生活用品', icon: '🧴', color: '#10b981', description: '清潔沐浴、日用耗材', defaultLocation: '儲藏室', notes: '液體類請加強封口防漏' },
  { name: '易碎物品', icon: '🏺', color: '#ec4899', description: '玻璃、陶瓷、精密擺飾', defaultLocation: '客廳', notes: '箱外務必貼上易碎標籤' },
  { name: '貴重物品', icon: '💎', color: '#eab308', description: '珠寶、名錶、收藏品', defaultLocation: '臥室', notes: '建議親自保管搬運' },
  { name: '其他', icon: '📦', color: '#64748b', description: '其他未分類物品', defaultLocation: '儲藏室', notes: '' },
];

const DEFAULT_LOCATIONS_SEED = [
  { name: '原住所', color: '#64748b', description: '目前居住地址（出發地）' },
  { name: '新住所', color: '#10b981', description: '搬家目的地新居' },
  { name: '客廳', color: '#3b82f6', description: '公共起居空間' },
  { name: '臥室', color: '#8b5cf6', description: '主臥與次臥空間' },
  { name: '廚房', color: '#ef4444', description: '料理與餐廳區域' },
  { name: '儲藏室', color: '#f59e0b', description: '雜物與換季物品存放處' },
  { name: '辦公室', color: '#06b6d4', description: '書房與工作區域' },
];

const THEME_PRESETS = [
  { id: 'indigo', name: '箱序藍紫', primary: '#6366f1', accent: '#06b6d4' },
  { id: 'emerald', name: '森系青綠', primary: '#10b981', accent: '#0ea5e9' },
  { id: 'rose', name: '暖陽珊瑚', primary: '#f43f5e', accent: '#f59e0b' },
  { id: 'violet', name: '星雲紫羅蘭', primary: '#8b5cf6', accent: '#ec4899' },
];

/* ============================================================================
 * 3. 工具函式（日期、雜湊、CSV 匯出、QR 矩陣）
 * ========================================================================== */
async function hashPassword(plainText) {
  const input = String(plainText || '').trim();
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const data = new TextEncoder().encode(`boxflow_salt_v1::${input}`);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // 若非安全環境 fallback 至確定性雜湊
  }
  let h = 2166136261;
  const salted = `boxflow_salt_v1::${input}`;
  for (let i = 0; i < salted.length; i++) {
    h ^= salted.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fb_${(h >>> 0).toString(16)}`;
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
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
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

/**
 * 確定性 SVG QR Code 視覺產生器（附標準定位角與可列印高對比矩陣）
 */
function QRCodeSVG({ value = 'BF-001', size = 120, className = '' }) {
  const modules = 21;
  const grid = useMemo(() => {
    const matrix = Array.from({ length: modules }, () => Array(modules).fill(false));
    const drawFinder = (r0, c0) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          matrix[r0 + r][c0 + c] = isBorder || isCenter;
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, modules - 7);
    drawFinder(modules - 7, 0);

    // Timing patterns
    for (let i = 8; i < modules - 8; i++) {
      matrix[6][i] = i % 2 === 0;
      matrix[i][6] = i % 2 === 0;
    }

    // Seed PRNG from value
    let seed = 0x811c9dc5;
    const str = String(value || 'BOXFLOW');
    for (let i = 0; i < str.length; i++) {
      seed ^= str.charCodeAt(i);
      seed = Math.imul(seed, 0x01000193);
    }
    const nextBit = () => {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return (seed >>> 0) % 2 === 0;
    };

    const isReserved = (r, c) =>
      (r < 8 && c < 8) ||
      (r < 8 && c >= modules - 8) ||
      (r >= modules - 8 && c < 8) ||
      r === 6 ||
      c === 6;

    for (let r = 0; r < modules; r++) {
      for (let c = 0; c < modules; c++) {
        if (!isReserved(r, c)) {
          matrix[r][c] = nextBit();
        }
      }
    }
    return matrix;
  }, [value]);

  const cellSize = 10;
  const total = (modules + 2) * cellSize;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${total} ${total}`}
      className={className}
      role="img"
      aria-label={`QR Code for ${value}`}
    >
      <rect width={total} height={total} fill="#ffffff" rx="8" />
      {grid.map((row, r) =>
        row.map((on, c) =>
          on ? (
            <rect
              key={`${r}-${c}`}
              x={(c + 1) * cellSize}
              y={(r + 1) * cellSize}
              width={cellSize}
              height={cellSize}
              fill="#0f172a"
              rx="1.2"
            />
          ) : null
        )
      )}
    </svg>
  );
}

/**
 * 統計數字遞增動畫元件
 */
function AnimatedNumber({ value = 0, suffix = '' }) {
  const [display, setDisplay] = useState(0);
  const prevValueRef = useRef(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const duration = 550;
    const start = performance.now();
    const initial = prevValueRef.current;
    let rafId;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextVal = Math.round(initial + (target - initial) * eased);
      prevValueRef.current = nextVal;
      setDisplay(nextVal);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <span>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ============================================================================
 * 4. 通用 UI 元件（Modal、Toast、EmptyState、StatusBadge）
 * ========================================================================== */
function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || '#64748b';
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap"
      style={{
        backgroundColor: `${color}22`,
        color: color,
        border: `1px solid ${color}44`,
      }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      {status}
    </span>
  );
}

function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="bf-glass rounded-2xl p-10 text-center flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-slate-700">
      <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-bold mb-1">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-5">{description}</p>
      {actionLabel && onAction && (
        <button onClick={onAction} className="bf-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold">
          <Plus className="w-4 h-4" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}

function Modal({ isOpen, onClose, title, subtitle, maxWidth = 'max-w-2xl', children }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-sm bf-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} max-h-[92vh] flex flex-col rounded-2xl shadow-2xl bf-modal-card bf-scale-in overflow-hidden`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/80">
          <div>
            <h2 className="text-lg font-bold tracking-tight">{title}</h2>
            {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200/70 dark:hover:bg-slate-700/70 transition"
            aria-label="關閉視窗"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)] pointer-events-none no-print">
      {toasts.map((t) => {
        const iconMap = {
          success: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
          error: <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />,
          warning: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
          info: <Info className="w-5 h-5 text-sky-500 shrink-0" />,
        };
        return (
          <div
            key={t.id}
            className="pointer-events-auto bf-modal-card rounded-xl px-4 py-3 shadow-xl border border-slate-200/80 dark:border-slate-700/80 flex items-center gap-3 bf-slide-in"
          >
            {iconMap[t.type] || iconMap.info}
            <p className="text-sm font-medium flex-1">{t.message}</p>
            <button
              onClick={() => onRemove(t.id)}
              className="p-1 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60"
            >
              <X className="w-4 h-4 opacity-60" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * 5. 相機條碼／QR Code 掃描 Modal
 * ========================================================================== */
function ScannerModal({ isOpen, onClose, boxes, onFoundBox, addToast }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const scanTimerRef = useRef(null);
  const lastCodeRef = useRef({ code: '', time: 0 });

  const [facingMode, setFacingMode] = useState('environment');
  const [cameraError, setCameraError] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [searching, setSearching] = useState(false);

  const stopCamera = useCallback(() => {
    if (scanTimerRef.current) {
      clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const lookupCode = useCallback(
    (rawCode) => {
      const code = String(rawCode || '').trim();
      if (!code) {
        addToast('請輸入或掃描有效的箱號', 'warning');
        return;
      }
      const now = Date.now();
      if (lastCodeRef.current.code === code && now - lastCodeRef.current.time < 2500) {
        return;
      }
      lastCodeRef.current = { code, time: now };
      setSearching(true);

      setTimeout(() => {
        const matched = boxes.find(
          (b) =>
            b.boxCode?.toLowerCase() === code.toLowerCase() ||
            b.id === code ||
            code.includes(b.boxCode)
        );
        setSearching(false);
        if (matched) {
          stopCamera();
          onFoundBox(matched);
          onClose();
          addToast(`已找到箱子：${matched.boxCode}（${matched.name}）`, 'success');
        } else {
          addToast(`找不到箱號「${code}」，請重新掃描或確認箱號`, 'error');
        }
      }, 280);
    },
    [boxes, onFoundBox, onClose, stopCamera, addToast]
  );

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }

    let cancelled = false;
    const startCamera = async () => {
      setCameraError('');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('此瀏覽器或裝置不支援相機存取，請使用下方手動輸入箱號功能。');
        return;
      }
      try {
        stopCamera();
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode } },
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
        setCameraActive(true);

        // 若瀏覽器支援原生 BarcodeDetector，啟動自動掃描偵測
        if ('BarcodeDetector' in window) {
          const detector = new window.BarcodeDetector({
            formats: ['qr_code', 'code_128', 'code_39', 'ean_13'],
          });
          scanTimerRef.current = setInterval(async () => {
            if (!videoRef.current || videoRef.current.readyState < 2) return;
            try {
              const codes = await detector.detect(videoRef.current);
              if (codes && codes.length > 0 && codes[0].rawValue) {
                lookupCode(codes[0].rawValue);
              }
            } catch {
              // 忽略單幀偵測錯誤
            }
          }, 500);
        }
      } catch {
        setCameraError('無法開啟相機權限，請於瀏覽器設定允許相機，或改用手動輸入箱號。');
      }
    };

    startCamera();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [isOpen, facingMode, stopCamera, lookupCode]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    lookupCode(manualCode);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        stopCamera();
        onClose();
      }}
      title="掃描箱號／QR Code"
      subtitle="將箱子上的 QR Code 或條碼對準掃描框，或手動輸入箱號快速查詢"
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-[4/3] flex items-center justify-center border border-slate-700">
          {cameraError ? (
            <div className="p-6 text-center text-slate-300 space-y-2">
              <Camera className="w-10 h-10 mx-auto text-amber-400" />
              <p className="text-sm">{cameraError}</p>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {cameraActive && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-48 h-48 border-2 border-indigo-400 rounded-2xl relative shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]">
                    <div className="bf-scan-line" />
                  </div>
                </div>
              )}
              {searching && (
                <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center text-white gap-2">
                  <RefreshCw className="w-7 h-7 animate-spin text-indigo-400" />
                  <span className="text-sm font-medium">查詢箱子資料中...</span>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))}
            className="bf-btn-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4" />
            切換前後鏡頭
          </button>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {'BarcodeDetector' in window ? '已啟用自動條碼辨識' : '請手動輸入箱號查詢'}
          </span>
        </div>

        <form onSubmit={handleManualSubmit} className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            手動輸入箱號查詢
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="例如：BF-001"
              className="bf-input flex-1 px-3.5 py-2.5 rounded-xl text-sm"
            />
            <button
              type="submit"
              disabled={searching}
              className="bf-btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap"
            >
              查詢箱子
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

/* ============================================================================
 * 6. 列印與 PDF 匯出預覽 Modal（A4 裝箱清單 & 箱號標籤）
 * ========================================================================== */
function PrintPreviewModal({ payload, onClose, items, systemName }) {
  if (!payload) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      isOpen={Boolean(payload)}
      onClose={onClose}
      title={payload.title || '列印與 PDF 預覽'}
      subtitle="點擊「列印／存成 PDF」即可使用 A4 格式輸出"
      maxWidth="max-w-4xl"
    >
      <div className="space-y-4">
        <div className="flex justify-end gap-2 no-print">
          <button
            onClick={onClose}
            className="bf-btn-secondary px-4 py-2 rounded-xl text-sm font-semibold"
          >
            關閉
          </button>
          <button
            onClick={handlePrint}
            className="bf-btn-primary px-5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            列印／存成 PDF
          </button>
        </div>

        <div id="bf-print-area" className="bg-white text-slate-900 rounded-xl p-6 border border-slate-200 space-y-6">
          {payload.mode === 'labels' ? (
            <div>
              <div className="flex justify-between items-center border-b pb-3 mb-5">
                <h1 className="text-xl font-extrabold">{systemName} － 箱號標籤列印（A4）</h1>
                <span className="text-xs text-slate-500">列印時間：{formatDateTime(Date.now())}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {payload.boxes.map((box) => {
                  const boxItems = items.filter((i) => i.boxId === box.id);
                  return (
                    <div
                      key={box.id}
                      className="border-2 border-slate-800 rounded-xl p-4 flex items-center gap-4 break-inside-avoid"
                    >
                      <div className="shrink-0">
                        <QRCodeSVG value={box.boxCode} size={96} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0"
                            style={{ backgroundColor: box.color || '#6366f1' }}
                          />
                          <span className="text-2xl font-black tracking-wider">{box.boxCode}</span>
                        </div>
                        <p className="font-bold text-base truncate mt-0.5">{box.name}</p>
                        <p className="text-xs text-slate-600 mt-1">
                          目的地：<strong>{box.destination || '未指定'}</strong> ｜ 物品：{boxItems.length} 項
                        </p>
                        {box.precautions && (
                          <p className="text-xs text-rose-600 font-semibold mt-1">
                            注意：{box.precautions}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {payload.boxes.map((box, idx) => {
                const boxItems = items.filter((i) => i.boxId === box.id);
                return (
                  <div
                    key={box.id}
                    className={idx > 0 ? 'pt-6 border-t-2 border-dashed border-slate-300 break-before-page' : ''}
                  >
                    <div className="flex items-start justify-between gap-4 border-b-2 border-slate-900 pb-4 mb-4">
                      <div>
                        <p className="text-xs uppercase tracking-widest text-slate-500 font-bold">
                          {systemName} 裝箱內容清單
                        </p>
                        <h2 className="text-2xl font-black mt-1">
                          {box.boxCode} － {box.name}
                        </h2>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 mt-2">
                          <span>類型：{box.type}</span>
                          <span>狀態：{box.status}</span>
                          <span>目的地：{box.destination || '未設定'}</span>
                          <span>存放位置：{box.location || '未設定'}</span>
                        </div>
                        {box.precautions && (
                          <p className="mt-2 text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded inline-block">
                            注意事項：{box.precautions}
                          </p>
                        )}
                      </div>
                      <div className="text-center shrink-0">
                        <QRCodeSVG value={box.boxCode} size={86} />
                        <p className="text-[10px] font-mono mt-1">{box.boxCode}</p>
                      </div>
                    </div>

                    {boxItems.length === 0 ? (
                      <p className="text-sm text-slate-500 py-4">此箱目前尚未裝入任何物品。</p>
                    ) : (
                      <table className="w-full text-sm border-collapse">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-300 text-left">
                            <th className="py-2 px-3">#</th>
                            <th className="py-2 px-3">物品名稱</th>
                            <th className="py-2 px-3">分類</th>
                            <th className="py-2 px-3">數量</th>
                            <th className="py-2 px-3">標記</th>
                            <th className="py-2 px-3">備註</th>
                          </tr>
                        </thead>
                        <tbody>
                          {boxItems.map((it, i) => (
                            <tr key={it.id} className="border-b border-slate-200">
                              <td className="py-2 px-3 text-slate-500">{i + 1}</td>
                              <td className="py-2 px-3 font-semibold">{it.name}</td>
                              <td className="py-2 px-3">{it.category}</td>
                              <td className="py-2 px-3">
                                {it.quantity} {it.unit || '件'}
                              </td>
                              <td className="py-2 px-3 text-xs">
                                {it.isFragile ? '⚠️易碎 ' : ''}
                                {it.isValuable ? '💎貴重 ' : ''}
                                {it.importance !== '一般' ? `[${it.importance}]` : ''}
                              </td>
                              <td className="py-2 px-3 text-xs text-slate-600">{it.notes || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                    <div className="flex justify-between text-xs text-slate-500 mt-4 pt-2 border-t border-slate-200">
                      <span>物品種類：{boxItems.length} 項</span>
                      <span>總件數：{boxItems.reduce((s, x) => s + (Number(x.quantity) || 1), 0)} 件</span>
                      <span>輸出日期：{formatDateTime(Date.now())}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

/* ============================================================================
 * 7. 登入畫面元件
 * ========================================================================== */
function LoginView({ systemName, logoUrl, onLogin, darkMode, toggleDarkMode }) {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
        setError('密碼錯誤，請重新輸入（預設密碼為 1234）');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={toggleDarkMode}
          className="bf-glass p-2.5 rounded-xl hover:scale-105 transition"
          aria-label="切換深淺色模式"
        >
          {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
        </button>
      </div>

      <div className="w-full max-w-md bf-glass rounded-3xl p-8 shadow-2xl border border-white/20 dark:border-slate-700/60 bf-scale-in">
        <div className="flex flex-col items-center text-center mb-7">
          {logoUrl ? (
            <img src={logoUrl} alt={systemName} className="w-16 h-16 rounded-2xl object-cover shadow-lg mb-3" />
          ) : (
            <div className="w-16 h-16 rounded-2xl bf-gradient-bg text-white flex items-center justify-center shadow-lg mb-3">
              <Box className="w-9 h-9" />
            </div>
          )}
          <h1 className="text-2xl font-extrabold tracking-tight">{systemName}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            物品打包與裝箱管理系統
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5 text-slate-600 dark:text-slate-300">
              系統存取密碼
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="請輸入密碼（預設 1234）"
                className="bf-input w-full pl-10 pr-4 py-3 rounded-xl text-sm"
                autoFocus
              />
            </div>
            {error && <p className="text-xs text-rose-500 mt-1.5 font-medium">{error}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bf-btn-primary w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
            {loading ? '驗證中...' : '登入系統'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-200/70 dark:border-slate-700/70 text-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            預設密碼為 <code className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 font-bold">1234</code>，登入後可至系統設定修改。
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 8. 首頁 Dashboard 元件
 * ========================================================================== */
function DashboardView({
  items,
  boxes,
  categories,
  activityLogs,
  darkMode,
  onNavigate,
  onOpenNewItem,
  onOpenNewBox,
  onOpenScanner,
}) {
  const stats = useMemo(() => {
    const totalItems = items.length;
    const totalBoxes = boxes.length;
    const todayStr = formatDate(Date.now());
    const todayNewItems = items.filter((i) => formatDate(i.createdAt) === todayStr).length;
    const packedStatuses = ['已裝箱', '已封箱', '搬運中', '已抵達', '已拆箱', '已完成'];
    const packedItems = items.filter((i) => packedStatuses.includes(i.status) || Boolean(i.boxId)).length;
    const unpackedItems = totalItems - packedItems;
    const sealedBoxes = boxes.filter((b) =>
      ['已封箱', '待搬運', '搬運中', '已送達', '已拆箱', '已完成'].includes(b.status)
    ).length;
    const readyToMoveBoxes = boxes.filter((b) => b.status === '待搬運').length;
    const completionRate = totalItems > 0 ? Math.round((packedItems / totalItems) * 100) : 0;

    return {
      totalItems,
      totalBoxes,
      todayNewItems,
      packedItems,
      unpackedItems,
      sealedBoxes,
      readyToMoveBoxes,
      completionRate,
    };
  }, [items, boxes]);

  // 打包進度趨勢（近 7 天）
  const trendData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = formatDate(d.getTime());
      const added = items.filter((it) => formatDate(it.createdAt) === dateStr).length;
      const packed = items.filter(
        (it) =>
          formatDate(it.updatedAt || it.createdAt) === dateStr &&
          ['已裝箱', '已封箱', '搬運中', '已抵達', '已拆箱', '已完成'].includes(it.status)
      ).length;
      days.push({ date: dateStr.slice(5), 新增物品: added, 完成裝箱: packed });
    }
    return days;
  }, [items]);

  // 箱子狀態分布
  const boxStatusData = useMemo(() => {
    const counts = {};
    boxes.forEach((b) => {
      counts[b.status] = (counts[b.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: STATUS_COLORS[name] || '#6366f1',
    }));
  }, [boxes]);

  // 物品分類分布
  const categoryData = useMemo(() => {
    const counts = {};
    items.forEach((it) => {
      const key = it.category || '其他';
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({
        name,
        數量: count,
        color: categories.find((c) => c.name === name)?.color || '#6366f1',
      }))
      .sort((a, b) => b.數量 - a.數量)
      .slice(0, 8);
  }, [items, categories]);

  const row1Cards = [
    { label: '總物品數量', value: stats.totalItems, icon: Package, gradient: 'from-indigo-500 to-blue-500', onClick: () => onNavigate('items') },
    { label: '總箱子數量', value: stats.totalBoxes, icon: Box, gradient: 'from-violet-500 to-purple-500', onClick: () => onNavigate('boxes') },
    { label: '今日新增物品', value: stats.todayNewItems, icon: Plus, gradient: 'from-cyan-500 to-teal-500', onClick: () => onNavigate('items') },
    { label: '已完成裝箱數', value: stats.packedItems, icon: CheckCircle2, gradient: 'from-emerald-500 to-green-500', onClick: () => onNavigate('progress') },
  ];

  const row2Cards = [
    { label: '尚未打包物品', value: stats.unpackedItems, icon: Clock, gradient: 'from-amber-500 to-orange-500', onClick: () => onNavigate('progress') },
    { label: '已封箱數量', value: stats.sealedBoxes, icon: Archive, gradient: 'from-fuchsia-500 to-pink-500', onClick: () => onNavigate('boxes') },
    { label: '待搬運箱子', value: stats.readyToMoveBoxes, icon: Truck, gradient: 'from-rose-500 to-red-500', onClick: () => onNavigate('boxes') },
    { label: '整體打包完成率', value: stats.completionRate, suffix: '%', icon: TrendingUp, gradient: 'from-sky-500 to-indigo-500', onClick: () => onNavigate('reports') },
  ];

  const axisColor = darkMode ? '#94a3b8' : '#64748b';
  const gridColor = darkMode ? '#334155' : '#e2e8f0';

  return (
    <div className="space-y-6">
      {/* 快速操作歡迎列 */}
      <div className="bf-glass rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">打包進度總覽</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            所有統計數據均由雲端資料庫即時同步計算，讓搬家與收納井然有序。
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={onOpenNewItem} className="bf-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> 新增物品
          </button>
          <button onClick={onOpenNewBox} className="bf-btn-secondary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
            <Box className="w-4 h-4" /> 新增箱子
          </button>
          <button onClick={onOpenScanner} className="bf-btn-secondary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
            <QrCode className="w-4 h-4" /> 掃描箱號
          </button>
        </div>
      </div>

      {/* 第一排統計卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {row1Cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              onClick={c.onClick}
              className="bf-glass bf-card-hover rounded-2xl p-5 text-left flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{c.label}</p>
                <p className="text-3xl font-black mt-1.5 tracking-tight">
                  <AnimatedNumber value={c.value} suffix={c.suffix || ''} />
                </p>
              </div>
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${c.gradient} text-white flex items-center justify-center shadow-lg shrink-0`}>
                <Icon className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </div>

      {/* 第二排統計卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {row2Cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              onClick={c.onClick}
              className="bf-glass bf-card-hover rounded-2xl p-5 text-left flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{c.label}</p>
                <p className="text-3xl font-black mt-1.5 tracking-tight">
                  <AnimatedNumber value={c.value} suffix={c.suffix || ''} />
                </p>
              </div>
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${c.gradient} text-white flex items-center justify-center shadow-lg shrink-0`}>
                <Icon className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </div>

      {/* 圖表區 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 打包進度趨勢圖 */}
        <div className="bf-glass rounded-2xl p-5">
          <h3 className="text-base font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-500" />
            近 7 日打包進度趨勢
          </h3>
          {items.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-12">尚無物品資料，新增物品後將顯示趨勢圖</p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorAdded" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorPacked" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="date" stroke={axisColor} fontSize={12} />
                  <YAxis stroke={axisColor} fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? '#1e293b' : '#ffffff',
                      borderColor: gridColor,
                      borderRadius: '12px',
                    }}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="新增物品" stroke="#6366f1" fill="url(#colorAdded)" strokeWidth={2.5} />
                  <Area type="monotone" dataKey="完成裝箱" stroke="#10b981" fill="url(#colorPacked)" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 箱子狀態圓餅圖 */}
        <div className="bf-glass rounded-2xl p-5">
          <h3 className="text-base font-bold mb-4 flex items-center gap-2">
            <Box className="w-4 h-4 text-violet-500" />
            箱子狀態分布
          </h3>
          {boxStatusData.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-12">尚未建立箱子，建立箱子後將顯示分布圖</p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={boxStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {boxStatusData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? '#1e293b' : '#ffffff',
                      borderColor: gridColor,
                      borderRadius: '12px',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* 分類長條圖 & 最近操作紀錄 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bf-glass rounded-2xl p-5">
          <h3 className="text-base font-bold mb-4 flex items-center gap-2">
            <Tags className="w-4 h-4 text-cyan-500" />
            物品分類統計
          </h3>
          {categoryData.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-12">尚無物品分類數據</p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" stroke={axisColor} fontSize={12} />
                  <YAxis stroke={axisColor} fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? '#1e293b' : '#ffffff',
                      borderColor: gridColor,
                      borderRadius: '12px',
                    }}
                  />
                  <Bar dataKey="數量" radius={[8, 8, 0, 0]}>
                    {categoryData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bf-glass rounded-2xl p-5 flex flex-col">
          <h3 className="text-base font-bold mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            最近操作紀錄
          </h3>
          {activityLogs.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-12">尚無任何操作紀錄</p>
          ) : (
            <div className="space-y-2.5 overflow-y-auto max-h-64 pr-1">
              {activityLogs.slice(0, 10).map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60"
                >
                  <div className="min-w-0">
                    <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-500 mr-2">
                      {log.action}
                    </span>
                    <span className="text-sm font-medium break-words">{log.detail}</span>
                  </div>
                  <span className="text-[11px] text-slate-500 whitespace-nowrap shrink-0">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. 物品管理頁面與表單／詳情 Modal
 * ========================================================================== */
function ItemFormModal({
  isOpen,
  onClose,
  editingItem,
  boxes,
  categories,
  locations,
  items,
  draft,
  onSaveDraft,
  onClearDraft,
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
      specialHandling: false,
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
    if (!isOpen) return;
    if (editingItem) {
      setForm({
        ...emptyForm,
        ...editingItem,
        price: editingItem.price ?? '',
        weight: editingItem.weight ?? '',
      });
    } else if (draft) {
      setForm({ ...emptyForm, ...draft });
    } else {
      setForm(emptyForm);
    }
    setErrors({});
  }, [isOpen, editingItem, draft, emptyForm]);

  const updateField = (key, val) => {
    setForm((prev) => {
      const next = { ...prev, [key]: val };
      if (!editingItem) onSaveDraft(next);
      return next;
    });
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const e = {};
    const trimmedName = form.name.trim();
    if (!trimmedName) e.name = '物品名稱為必填欄位';
    // 防止重複建立相同物品（同名稱同箱子）
    const duplicate = items.find(
      (i) =>
        i.id !== editingItem?.id &&
        i.name.trim().toLowerCase() === trimmedName.toLowerCase() &&
        (i.boxId || '') === (form.boxId || '')
    );
    if (duplicate) e.name = '已存在相同名稱且位於同箱子的物品紀錄';
    if (!form.category) e.category = '請選擇物品分類';
    if (Number(form.quantity) <= 0 || Number.isNaN(Number(form.quantity))) {
      e.quantity = '數量必須大於 0';
    }
    if (form.price !== '' && Number(form.price) < 0) e.price = '價格不得為負數';
    if (form.weight !== '' && Number(form.weight) < 0) e.weight = '重量不得為負數';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (saving || !validate()) return;
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        photoUrl: form.photoUrl.trim(),
        category: form.category,
        quantity: Number(form.quantity),
        unit: form.unit.trim() || '件',
        description: form.description.trim(),
        price: form.price === '' ? null : Number(form.price),
        weight: form.weight === '' ? null : Number(form.weight),
        dimensions: form.dimensions.trim(),
        importance: form.importance,
        isFragile: Boolean(form.isFragile),
        isValuable: Boolean(form.isValuable),
        specialHandling: Boolean(form.specialHandling),
        boxId: form.boxId || '',
        location: form.location || '',
        status: form.boxId && form.status === '尚未整理' ? '已裝箱' : form.status,
        notes: form.notes.trim(),
      };
      await onSubmit(payload, editingItem);
      if (!editingItem) onClearDraft();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingItem ? '編輯物品資料' : '新增物品'}
      subtitle={editingItem ? '修改物品資訊將即時同步至所屬箱子' : '系統會自動暫存未送出的表單草稿'}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {!editingItem && draft && (
          <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs">
            <span className="text-amber-600 dark:text-amber-400 font-medium">已自動恢復上次未送出的草稿</span>
            <button
              type="button"
              onClick={() => {
                onClearDraft();
                setForm(emptyForm);
              }}
              className="underline font-bold text-amber-600 dark:text-amber-400"
            >
              清除草稿
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="bf-label">
              物品名稱 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="例如：冬季羽絨外套、陶瓷馬克杯"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
            {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="bf-label">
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
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="bf-label">
                數量 <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) => updateField('quantity', e.target.value)}
                className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
              {errors.quantity && <p className="text-xs text-rose-500 mt-1">{errors.quantity}</p>}
            </div>
            <div>
              <label className="bf-label">單位</label>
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

          <div>
            <label className="bf-label">所屬箱子</label>
            <select
              value={form.boxId}
              onChange={(e) => updateField('boxId', e.target.value)}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="">（尚未裝箱）</option>
              {boxes.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.boxCode} － {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="bf-label">存放位置</label>
            <select
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="">（未指定）</option>
              {locations.map((l) => (
                <option key={l.id || l.name} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="bf-label">打包狀態</label>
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

          <div>
            <label className="bf-label">重要程度</label>
            <select
              value={form.importance}
              onChange={(e) => updateField('importance', e.target.value)}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              {IMPORTANCE_LEVELS.map((lv) => (
                <option key={lv} value={lv}>
                  {lv}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="bf-label">估計價值（元）</label>
            <input
              type="number"
              min="0"
              step="any"
              value={form.price}
              onChange={(e) => updateField('price', e.target.value)}
              placeholder="選填"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
            {errors.price && <p className="text-xs text-rose-500 mt-1">{errors.price}</p>}
          </div>

          <div>
            <label className="bf-label">重量（kg）</label>
            <input
              type="number"
              min="0"
              step="any"
              value={form.weight}
              onChange={(e) => updateField('weight', e.target.value)}
              placeholder="選填"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
            {errors.weight && <p className="text-xs text-rose-500 mt-1">{errors.weight}</p>}
          </div>

          <div>
            <label className="bf-label">尺寸規格</label>
            <input
              type="text"
              value={form.dimensions}
              onChange={(e) => updateField('dimensions', e.target.value)}
              placeholder="例如：30x20x15 cm"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="bf-label">物品照片 URL</label>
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
              <span>⚠️ 易碎物品</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isValuable}
                onChange={(e) => updateField('isValuable', e.target.checked)}
                className="w-4 h-4 rounded accent-amber-500"
              />
              <span>💎 貴重物品</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.specialHandling}
                onChange={(e) => updateField('specialHandling', e.target.checked)}
                className="w-4 h-4 rounded accent-indigo-500"
              />
              <span>🛡️ 需特殊處理</span>
            </label>
          </div>

          <div className="sm:col-span-2">
            <label className="bf-label">備註說明</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="打包注意事項、配件說明等..."
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
          <button type="button" onClick={onClose} className="bf-btn-secondary px-4 py-2.5 rounded-xl text-sm font-semibold">
            取消
          </button>
          <button
            type="submit"
            disabled={saving}
            className="bf-btn-primary px-6 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
          >
            {saving && <RefreshCw className="w-4 h-4 animate-spin" />}
            {editingItem ? '儲存變更' : '新增物品'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ItemsView({
  items,
  boxes,
  categories,
  locations,
  globalSearch,
  onOpenNewItem,
  onEditItem,
  onDeleteItem,
  onMoveItemToBox,
  onBatchStatusUpdate,
}) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [locFilter, setLocFilter] = useState('');
  const [fragileOnly, setFragileOnly] = useState(false);
  const [valuableOnly, setValuableOnly] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt_desc');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [detailItem, setDetailItem] = useState(null);
  const [moveTargetItem, setMoveTargetItem] = useState(null);
  const [targetBoxId, setTargetBoxId] = useState('');
  const pageSize = 10;

  const boxMap = useMemo(() => {
    const m = {};
    boxes.forEach((b) => {
      m[b.id] = b;
    });
    return m;
  }, [boxes]);

  const filtered = useMemo(() => {
    const q = (search || globalSearch || '').trim().toLowerCase();
    return items
      .filter((it) => {
        const box = boxMap[it.boxId];
        if (q) {
          const hit =
            it.name?.toLowerCase().includes(q) ||
            it.category?.toLowerCase().includes(q) ||
            it.location?.toLowerCase().includes(q) ||
            it.notes?.toLowerCase().includes(q) ||
            box?.boxCode?.toLowerCase().includes(q) ||
            box?.name?.toLowerCase().includes(q);
          if (!hit) return false;
        }
        if (catFilter && it.category !== catFilter) return false;
        if (statusFilter && it.status !== statusFilter) return false;
        if (locFilter && it.location !== locFilter) return false;
        if (fragileOnly && !it.isFragile) return false;
        if (valuableOnly && !it.isValuable) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'createdAt_desc') return (b.createdAt || 0) - (a.createdAt || 0);
        if (sortBy === 'createdAt_asc') return (a.createdAt || 0) - (b.createdAt || 0);
        if (sortBy === 'name_asc') return (a.name || '').localeCompare(b.name || '');
        if (sortBy === 'qty_desc') return (Number(b.quantity) || 0) - (Number(a.quantity) || 0);
        return 0;
      });
  }, [items, search, globalSearch, catFilter, statusFilter, locFilter, fragileOnly, valuableOnly, sortBy, boxMap]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const clearFilters = () => {
    setSearch('');
    setCatFilter('');
    setStatusFilter('');
    setLocFilter('');
    setFragileOnly(false);
    setValuableOnly(false);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {/* 工具列 */}
      <div className="bf-glass rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="搜尋物品名稱、箱號、箱名、位置或備註..."
              className="bf-input w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={onOpenNewItem} className="bf-btn-primary px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> 新增物品
            </button>
          </div>
        </div>

        {/* 篩選列 */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={catFilter}
            onChange={(e) => {
              setCatFilter(e.target.value);
              setPage(1);
            }}
            className="bf-input px-3 py-2 rounded-xl text-xs"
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
            className="bf-input px-3 py-2 rounded-xl text-xs"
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
            className="bf-input px-3 py-2 rounded-xl text-xs"
          >
            <option value="">全部位置</option>
            {locations.map((l) => (
              <option key={l.id || l.name} value={l.name}>
                {l.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bf-input px-3 py-2 rounded-xl text-xs"
          >
            <option value="createdAt_desc">最新建立優先</option>
            <option value="createdAt_asc">最早建立優先</option>
            <option value="name_asc">名稱 A-Z</option>
            <option value="qty_desc">數量由多到少</option>
          </select>

          <button
            type="button"
            onClick={() => setFragileOnly((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
              fragileOnly
                ? 'bg-rose-500/15 border-rose-500 text-rose-500'
                : 'border-slate-300 dark:border-slate-700 text-slate-500'
            }`}
          >
            ⚠️ 易碎
          </button>

          <button
            type="button"
            onClick={() => setValuableOnly((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
              valuableOnly
                ? 'bg-amber-500/15 border-amber-500 text-amber-500'
                : 'border-slate-300 dark:border-slate-700 text-slate-500'
            }`}
          >
            💎 貴重
          </button>

          {(search || catFilter || statusFilter || locFilter || fragileOnly || valuableOnly) && (
            <button onClick={clearFilters} className="text-xs font-semibold text-indigo-500 hover:underline px-2">
              清除篩選
            </button>
          )}
        </div>

        {/* 批次操作列 */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
            <span className="text-xs font-bold text-indigo-500">已選取 {selectedIds.length} 件物品</span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={async () => {
                  await onBatchStatusUpdate(selectedIds, '已封箱');
                  setSelectedIds([]);
                }}
                className="bf-btn-secondary px-3 py-1.5 rounded-lg text-xs font-semibold"
              >
                批次標記「已封箱」
              </button>
              <button
                onClick={async () => {
                  await onBatchStatusUpdate(selectedIds, '已完成');
                  setSelectedIds([]);
                }}
                className="bf-btn-secondary px-3 py-1.5 rounded-lg text-xs font-semibold"
              >
                批次標記「已完成」
              </button>
              <button onClick={() => setSelectedIds([])} className="text-xs text-slate-500 px-2">
                取消選取
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 物品表格 */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="尚未找到符合條件的物品"
          description="點擊下方按鈕建立您的第一件物品，並指派分類與裝箱狀態。"
          actionLabel="立即新增物品"
          onAction={onOpenNewItem}
        />
      ) : (
        <div className="bf-glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-700/80 bg-slate-100/60 dark:bg-slate-800/50 text-xs uppercase text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4 w-10">
                    <input
                      type="checkbox"
                      checked={paged.length > 0 && paged.every((i) => selectedIds.includes(i.id))}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIds((prev) => Array.from(new Set([...prev, ...paged.map((i) => i.id)])));
                        } else {
                          setSelectedIds((prev) => prev.filter((id) => !paged.some((p) => p.id === id)));
                        }
                      }}
                      className="w-4 h-4 rounded accent-indigo-500"
                    />
                  </th>
                  <th className="py-3.5 px-4">物品名稱</th>
                  <th className="py-3.5 px-4">分類</th>
                  <th className="py-3.5 px-4">數量</th>
                  <th className="py-3.5 px-4">所屬箱子</th>
                  <th className="py-3.5 px-4">存放位置</th>
                  <th className="py-3.5 px-4">狀態</th>
                  <th className="py-3.5 px-4 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-700/60">
                {paged.map((it) => {
                  const box = boxMap[it.boxId];
                  return (
                    <tr key={it.id} className="hover:bg-indigo-500/5 transition">
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(it.id)}
                          onChange={() => toggleSelect(it.id)}
                          className="w-4 h-4 rounded accent-indigo-500"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {it.photoUrl ? (
                            <img
                              src={it.photoUrl}
                              alt={it.name}
                              className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                              <Package className="w-4 h-4" />
                            </div>
                          )}
                          <div>
                            <div className="font-bold flex items-center gap-1.5">
                              <span>{it.name}</span>
                              {it.isFragile && <span title="易碎">⚠️</span>}
                              {it.isValuable && <span title="貴重">💎</span>}
                            </div>
                            <div className="text-xs text-slate-500">{formatDate(it.createdAt)}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">{it.category}</td>
                      <td className="py-3 px-4 whitespace-nowrap font-semibold">
                        {it.quantity} {it.unit || '件'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {box ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-500 text-xs font-bold">
                            <Box className="w-3.5 h-3.5" />
                            {box.boxCode}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">未裝箱</span>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs">{it.location || '-'}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={it.status} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setDetailItem(it)}
                            className="p-2 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-700/70 text-slate-500 hover:text-indigo-500 transition"
                            title="查看詳情"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setMoveTargetItem(it);
                              setTargetBoxId(it.boxId || '');
                            }}
                            className="p-2 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-700/70 text-slate-500 hover:text-cyan-500 transition"
                            title="移動至其他箱子"
                          >
                            <ArrowRightLeft className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onEditItem(it)}
                            className="p-2 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-700/70 text-slate-500 hover:text-amber-500 transition"
                            title="編輯"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteItem(it)}
                            className="p-2 rounded-lg hover:bg-rose-500/15 text-slate-500 hover:text-rose-500 transition"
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

          {/* 分頁 */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200/70 dark:border-slate-700/70 text-xs">
            <span className="text-slate-500">
              共 {filtered.length} 件物品，第 {page} / {totalPages} 頁
            </span>
            <div className="flex items-center gap-1.5">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="bf-btn-secondary p-1.5 rounded-lg disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="bf-btn-secondary p-1.5 rounded-lg disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 物品詳情 Modal */}
      <Modal
        isOpen={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.name || '物品詳情'}
        subtitle={`建立日期：${formatDateTime(detailItem?.createdAt)}`}
        maxWidth="max-w-lg"
      >
        {detailItem && (
          <div className="space-y-4">
            {detailItem.photoUrl && (
              <img
                src={detailItem.photoUrl}
                alt={detailItem.name}
                className="w-full h-48 object-cover rounded-xl border border-slate-200 dark:border-slate-700"
              />
            )}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                <p className="text-xs text-slate-500">分類</p>
                <p className="font-bold mt-0.5">{detailItem.category}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                <p className="text-xs text-slate-500">數量</p>
                <p className="font-bold mt-0.5">
                  {detailItem.quantity} {detailItem.unit || '件'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                <p className="text-xs text-slate-500">所屬箱子</p>
                <p className="font-bold mt-0.5">
                  {boxMap[detailItem.boxId]
                    ? `${boxMap[detailItem.boxId].boxCode} (${boxMap[detailItem.boxId].name})`
                    : '尚未裝箱'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                <p className="text-xs text-slate-500">打包狀態</p>
                <div className="mt-1">
                  <StatusBadge status={detailItem.status} />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                <p className="text-xs text-slate-500">存放位置</p>
                <p className="font-bold mt-0.5">{detailItem.location || '未設定'}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                <p className="text-xs text-slate-500">重要程度</p>
                <p className="font-bold mt-0.5">{detailItem.importance || '一般'}</p>
              </div>
              {detailItem.price !== null && detailItem.price !== undefined && (
                <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                  <p className="text-xs text-slate-500">估計價值</p>
                  <p className="font-bold mt-0.5">NT$ {Number(detailItem.price).toLocaleString()}</p>
                </div>
              )}
              {detailItem.weight !== null && detailItem.weight !== undefined && (
                <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                  <p className="text-xs text-slate-500">重量</p>
                  <p className="font-bold mt-0.5">{detailItem.weight} kg</p>
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {detailItem.isFragile && (
                <span className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-500 text-xs font-bold">⚠️ 易碎物品</span>
              )}
              {detailItem.isValuable && (
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-500 text-xs font-bold">💎 貴重物品</span>
              )}
              {detailItem.specialHandling && (
                <span className="px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-500 text-xs font-bold">🛡️ 需特殊處理</span>
              )}
            </div>
            {detailItem.notes && (
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 text-sm">
                <p className="text-xs text-slate-500 mb-1">備註</p>
                <p>{detailItem.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* 快速移動物品至其他箱子 Modal */}
      <Modal
        isOpen={Boolean(moveTargetItem)}
        onClose={() => setMoveTargetItem(null)}
        title="移動物品至箱子"
        subtitle={`物品：${moveTargetItem?.name || ''}`}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <label className="bf-label">選擇目標箱子</label>
            <select
              value={targetBoxId}
              onChange={(e) => setTargetBoxId(e.target.value)}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="">（移出箱子／設為未裝箱）</option>
              {boxes.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.boxCode} － {b.name}（{b.status}）
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setMoveTargetItem(null)} className="bf-btn-secondary px-4 py-2 rounded-xl text-sm font-semibold">
              取消
            </button>
            <button
              onClick={async () => {
                await onMoveItemToBox(moveTargetItem, targetBoxId);
                setMoveTargetItem(null);
              }}
              className="bf-btn-primary px-5 py-2 rounded-xl text-sm font-bold"
            >
              確認移動
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ============================================================================
 * 10. 箱子管理頁面與表單／詳情 Modal
 * ========================================================================== */
function BoxFormModal({
  isOpen,
  onClose,
  editingBox,
  boxes,
  locations,
  boxCodePrefix,
  onSubmit,
}) {
  const generateUniqueCode = useCallback(() => {
    const prefix = (boxCodePrefix || 'BF').trim().toUpperCase();
    let num = boxes.length + 1;
    let candidate = `${prefix}-${String(num).padStart(3, '0')}`;
    const existing = new Set(boxes.map((b) => b.boxCode?.toUpperCase()));
    while (existing.has(candidate.toUpperCase())) {
      num++;
      candidate = `${prefix}-${String(num).padStart(3, '0')}`;
    }
    return candidate;
  }, [boxes, boxCodePrefix]);

  const [form, setForm] = useState({
    name: '',
    boxCode: '',
    type: '紙箱',
    color: '#6366f1',
    dimensions: '',
    capacity: '',
    destination: '',
    location: '',
    status: '尚未使用',
    precautions: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingBox) {
      setForm({
        name: editingBox.name || '',
        boxCode: editingBox.boxCode || '',
        type: editingBox.type || '紙箱',
        color: editingBox.color || '#6366f1',
        dimensions: editingBox.dimensions || '',
        capacity: editingBox.capacity ?? '',
        destination: editingBox.destination || '',
        location: editingBox.location || '',
        status: editingBox.status || '尚未使用',
        precautions: editingBox.precautions || '',
        notes: editingBox.notes || '',
      });
    } else {
      setForm({
        name: '',
        boxCode: generateUniqueCode(),
        type: '紙箱',
        color: '#6366f1',
        dimensions: '',
        capacity: '',
        destination: locations[1]?.name || locations[0]?.name || '',
        location: locations[0]?.name || '',
        status: '尚未使用',
        precautions: '',
        notes: '',
      });
    }
    setErrors({});
  }, [isOpen, editingBox, generateUniqueCode, locations]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = '箱子名稱為必填欄位';
    const code = form.boxCode.trim().toUpperCase();
    if (!code) e.boxCode = '箱號不可空白';
    const dup = boxes.find((b) => b.id !== editingBox?.id && b.boxCode?.toUpperCase() === code);
    if (dup) e.boxCode = `箱號「${code}」已存在，請更換其他箱號`;
    if (form.capacity !== '' && Number(form.capacity) < 0) e.capacity = '容量／承重不得為負數';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (saving || !validate()) return;
    setSaving(true);
    try {
      await onSubmit(
        {
          name: form.name.trim(),
          boxCode: form.boxCode.trim().toUpperCase(),
          type: form.type,
          color: form.color,
          dimensions: form.dimensions.trim(),
          capacity: form.capacity === '' ? null : Number(form.capacity),
          destination: form.destination.trim(),
          location: form.location.trim(),
          status: form.status,
          precautions: form.precautions.trim(),
          notes: form.notes.trim(),
        },
        editingBox
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingBox ? '編輯箱子資料' : '建立新箱子'}
      subtitle="系統會自動產生唯一箱號，您也可手動自訂"
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="bf-label">
              箱子名稱 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="例如：主臥冬季衣物箱"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
            {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="bf-label">
              箱號 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.boxCode}
              onChange={(e) => setForm({ ...form, boxCode: e.target.value })}
              placeholder="例如：BF-001"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm font-mono uppercase"
            />
            {errors.boxCode && <p className="text-xs text-rose-500 mt-1">{errors.boxCode}</p>}
          </div>

          <div>
            <label className="bf-label">箱子類型</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              {BOX_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="bf-label">識別標籤顏色</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="w-11 h-10 rounded-xl cursor-pointer border-0 bg-transparent"
              />
              <input
                type="text"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="bf-input flex-1 px-3 py-2 rounded-xl text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="bf-label">目的地</label>
            <select
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="">（未指定）</option>
              {locations.map((l) => (
                <option key={l.id || l.name} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="bf-label">目前存放位置</label>
            <select
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="">（未指定）</option>
              {locations.map((l) => (
                <option key={l.id || l.name} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="bf-label">箱子狀態</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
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
            <div>
              <label className="bf-label">尺寸</label>
              <input
                type="text"
                value={form.dimensions}
                onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                placeholder="45x35x30cm"
                className="bf-input w-full px-3 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="bf-label">承重(kg)</label>
              <input
                type="number"
                min="0"
                step="any"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                placeholder="20"
                className="bf-input w-full px-3 py-2.5 rounded-xl text-sm"
              />
              {errors.capacity && <p className="text-xs text-rose-500 mt-1">{errors.capacity}</p>}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="bf-label">注意事項（將顯示於標籤上）</label>
            <input
              type="text"
              value={form.precautions}
              onChange={(e) => setForm({ ...form, precautions: e.target.value })}
              placeholder="例如：內含易碎餐具，禁止重壓、請勿倒置"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="bf-label">備註</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="其他補充說明..."
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
          <button type="button" onClick={onClose} className="bf-btn-secondary px-4 py-2.5 rounded-xl text-sm font-semibold">
            取消
          </button>
          <button
            type="submit"
            disabled={saving}
            className="bf-btn-primary px-6 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
          >
            {saving && <RefreshCw className="w-4 h-4 animate-spin" />}
            {editingBox ? '儲存變更' : '建立箱子'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function BoxDetailModal({
  box,
  onClose,
  items,
  onUpdateStatus,
  onPackItem,
  onUnpackItem,
  onPrintList,
  onPrintLabel,
}) {
  const [selectedItemId, setSelectedItemId] = useState('');
  const boxItems = useMemo(() => items.filter((i) => i.boxId === box?.id), [items, box]);
  const unpackedItems = useMemo(() => items.filter((i) => !i.boxId), [items]);

  if (!box) return null;

  return (
    <Modal
      isOpen={Boolean(box)}
      onClose={onClose}
      title={`${box.boxCode} － ${box.name}`}
      subtitle={`建立日期：${formatDateTime(box.createdAt)} ｜ 最後更新：${formatDateTime(box.updatedAt)}`}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-5">
        {/* 上半部：基本資訊 + QR Code */}
        <div className="flex flex-col sm:flex-row gap-5 items-start justify-between p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-800/60">
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: box.color || '#6366f1' }}
              />
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700">
                {box.type}
              </span>
              <StatusBadge status={box.status} />
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-600 dark:text-slate-300 pt-1">
              <span>目的地：<strong>{box.destination || '未設定'}</strong></span>
              <span>存放位置：<strong>{box.location || '未設定'}</strong></span>
              <span>尺寸：<strong>{box.dimensions || '-'}</strong></span>
              <span>承重：<strong>{box.capacity ? `${box.capacity} kg` : '-'}</strong></span>
            </div>
            {box.precautions && (
              <p className="text-xs font-semibold text-rose-500 bg-rose-500/10 px-3 py-1.5 rounded-lg">
                ⚠️ 注意事項：{box.precautions}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <select
                value={box.status}
                onChange={(e) => onUpdateStatus(box, e.target.value)}
                className="bf-input px-3 py-1.5 rounded-xl text-xs font-semibold"
              >
                {BOX_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    變更狀態：{s}
                  </option>
                ))}
              </select>
              <button
                onClick={() => onPrintLabel(box)}
                className="bf-btn-secondary px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1"
              >
                <QrCode className="w-3.5 h-3.5" /> 列印標籤
              </button>
              <button
                onClick={() => onPrintList(box)}
                className="bf-btn-secondary px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1"
              >
                <Printer className="w-3.5 h-3.5" /> 列印清單
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center bg-white p-3 rounded-2xl shadow-sm shrink-0 self-center sm:self-start">
            <QRCodeSVG value={box.boxCode} size={108} />
            <span className="text-xs font-mono font-bold text-slate-800 mt-1.5">{box.boxCode}</span>
          </div>
        </div>

        {/* 快速加入未裝箱物品 */}
        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={selectedItemId}
            onChange={(e) => setSelectedItemId(e.target.value)}
            className="bf-input flex-1 px-3.5 py-2.5 rounded-xl text-sm"
          >
            <option value="">選擇尚未裝箱的物品加入此箱...</option>
            {unpackedItems.map((it) => (
              <option key={it.id} value={it.id}>
                {it.name}（{it.category} / {it.quantity} {it.unit || '件'}）
              </option>
            ))}
          </select>
          <button
            disabled={!selectedItemId}
            onClick={async () => {
              const target = unpackedItems.find((i) => i.id === selectedItemId);
              if (target) {
                await onPackItem(target, box.id);
                setSelectedItemId('');
              }
            }}
            className="bf-btn-primary px-4 py-2.5 rounded-xl text-sm font-bold disabled:opacity-40 whitespace-nowrap"
          >
            加入箱子
          </button>
        </div>

        {/* 箱內物品清單 */}
        <div>
          <h4 className="text-sm font-bold mb-2.5 flex items-center justify-between">
            <span>箱內物品清單（{boxItems.length} 項）</span>
            <span className="text-xs font-normal text-slate-500">
              總計 {boxItems.reduce((s, x) => s + (Number(x.quantity) || 1), 0)} 件
            </span>
          </h4>
          {boxItems.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-6 border border-dashed rounded-xl border-slate-300 dark:border-slate-700">
              此箱目前沒有物品，可由上方下拉選單加入物品。
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {boxItems.map((it) => (
                <div
                  key={it.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">
                      {it.name} {it.isFragile ? '⚠️' : ''} {it.isValuable ? '💎' : ''}
                    </p>
                    <p className="text-xs text-slate-500">
                      {it.category} ｜ {it.quantity} {it.unit || '件'}
                    </p>
                  </div>
                  <button
                    onClick={() => onUnpackItem(it)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition shrink-0"
                  >
                    移出箱子
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

function BoxesView({
  boxes,
  items,
  locations,
  globalSearch,
  onOpenNewBox,
  onEditBox,
  onDeleteBox,
  onViewBox,
  onUpdateBoxStatus,
  onOpenScanner,
  onPrintBoxLabel,
  onPrintAllLabels,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [destFilter, setDestFilter] = useState('');

  const filtered = useMemo(() => {
    const q = (search || globalSearch || '').trim().toLowerCase();
    return boxes
      .filter((b) => {
        if (q) {
          const hit =
            b.boxCode?.toLowerCase().includes(q) ||
            b.name?.toLowerCase().includes(q) ||
            b.destination?.toLowerCase().includes(q) ||
            b.location?.toLowerCase().includes(q) ||
            b.precautions?.toLowerCase().includes(q);
          if (!hit) return false;
        }
        if (statusFilter && b.status !== statusFilter) return false;
        if (destFilter && b.destination !== destFilter) return false;
        return true;
      })
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [boxes, search, globalSearch, statusFilter, destFilter]);

  return (
    <div className="space-y-5">
      <div className="bf-glass rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜尋箱號、箱子名稱、目的地或注意事項..."
              className="bf-input w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={onOpenScanner} className="bf-btn-secondary px-3.5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5">
              <QrCode className="w-4 h-4" /> 掃描箱號
            </button>
            {boxes.length > 0 && (
              <button onClick={onPrintAllLabels} className="bf-btn-secondary px-3.5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5">
                <Printer className="w-4 h-4" /> 列印所有標籤
              </button>
            )}
            <button onClick={onOpenNewBox} className="bf-btn-primary px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> 新增箱子
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bf-input px-3 py-2 rounded-xl text-xs"
          >
            <option value="">全部箱子狀態</option>
            {BOX_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={destFilter}
            onChange={(e) => setDestFilter(e.target.value)}
            className="bf-input px-3 py-2 rounded-xl text-xs"
          >
            <option value="">全部目的地</option>
            {locations.map((l) => (
              <option key={l.id || l.name} value={l.name}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Box}
          title="尚未建立任何箱子"
          description="建立您的第一個搬家或收納箱，系統會自動產生專屬箱號與 QR Code 標籤。"
          actionLabel="建立第一個箱子"
          onAction={onOpenNewBox}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((box) => {
            const boxItems = items.filter((i) => i.boxId === box.id);
            return (
              <div
                key={box.id}
                className="bf-glass bf-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4 border-t-4"
                style={{ borderTopColor: box.color || '#6366f1' }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-black text-indigo-500">{box.boxCode}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-700/70">
                        {box.type}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold mt-1 truncate">{box.name}</h3>
                    <div className="mt-2">
                      <StatusBadge status={box.status} />
                    </div>
                  </div>
                  <div
                    onClick={() => onViewBox(box)}
                    className="bg-white p-1.5 rounded-xl shadow-sm cursor-pointer shrink-0"
                    title="點擊查看箱子詳情"
                  >
                    <QRCodeSVG value={box.boxCode} size={64} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-100/70 dark:bg-slate-800/50 rounded-xl p-3">
                  <span>箱內物品：<strong>{boxItems.length} 項</strong></span>
                  <span>目的地：<strong>{box.destination || '-'}</strong></span>
                  <span>存放位置：<strong>{box.location || '-'}</strong></span>
                  <span>建立：<strong>{formatDate(box.createdAt)}</strong></span>
                </div>

                {box.precautions && (
                  <p className="text-xs text-rose-500 font-medium truncate">⚠️ {box.precautions}</p>
                )}

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                  <button
                    onClick={() => onViewBox(box)}
                    className="bf-btn-primary px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" /> 箱內清單
                  </button>
                  <div className="flex items-center gap-1">
                    {box.status !== '已封箱' && box.status !== '已完成' && (
                      <button
                        onClick={() => onUpdateBoxStatus(box, '已封箱')}
                        className="p-2 rounded-lg hover:bg-violet-500/15 text-slate-500 hover:text-violet-500 transition"
                        title="標記為已封箱"
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => onPrintBoxLabel(box)}
                      className="p-2 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-700/70 text-slate-500 hover:text-indigo-500 transition"
                      title="列印箱號標籤"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEditBox(box)}
                      className="p-2 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-700/70 text-slate-500 hover:text-amber-500 transition"
                      title="編輯"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteBox(box)}
                      className="p-2 rounded-lg hover:bg-rose-500/15 text-slate-500 hover:text-rose-500 transition"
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

/* ============================================================================
 * 11. 分類管理頁面
 * ========================================================================== */
function CategoriesView({ categories, items, locations, onSaveCategory, onDeleteCategory, onSeedCategories }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    icon: '📦',
    color: '#6366f1',
    description: '',
    defaultLocation: '',
    notes: '',
  });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reassignTo, setReassignTo] = useState('');

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', icon: '📦', color: '#6366f1', description: '', defaultLocation: '', notes: '' });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name || '',
      icon: cat.icon || '📦',
      color: cat.color || '#6366f1',
      description: cat.description || '',
      defaultLocation: cat.defaultLocation || '',
      notes: cat.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await onSaveCategory(
      {
        name: form.name.trim(),
        icon: form.icon.trim() || '📦',
        color: form.color,
        description: form.description.trim(),
        defaultLocation: form.defaultLocation,
        notes: form.notes.trim(),
      },
      editing
    );
    setModalOpen(false);
  };

  const affectedItemsCount = deleteTarget
    ? items.filter((i) => i.category === deleteTarget.name).length
    : 0;

  return (
    <div className="space-y-5">
      <div className="bf-glass rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">物品分類管理</h2>
          <p className="text-xs text-slate-500">自訂分類圖示、色彩與預設存放位置</p>
        </div>
        <div className="flex gap-2">
          {categories.length === 0 && (
            <button onClick={onSeedCategories} className="bf-btn-secondary px-4 py-2 rounded-xl text-xs font-bold">
              匯入預設分類
            </button>
          )}
          <button onClick={openNew} className="bf-btn-primary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> 新增分類
          </button>
        </div>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="尚未建立分類"
          description="您可以一鍵匯入系統預設分類，或自訂專屬分類。"
          actionLabel="一鍵匯入預設分類"
          onAction={onSeedCategories}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => {
            const count = items.filter((i) => i.category === cat.name).length;
            return (
              <div key={cat.id} className="bf-glass bf-card-hover rounded-2xl p-5 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
                      style={{ backgroundColor: `${cat.color || '#6366f1'}22` }}
                    >
                      {cat.icon || '📦'}
                    </div>
                    <div>
                      <h3 className="font-bold text-base">{cat.name}</h3>
                      <p className="text-xs text-slate-500">{count} 件物品</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(cat)} className="p-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-700/70">
                      <Edit2 className="w-4 h-4 text-slate-500" />
                    </button>
                    <button
                      onClick={() => {
                        setDeleteTarget(cat);
                        const fallback = categories.find((c) => c.id !== cat.id)?.name || '其他';
                        setReassignTo(fallback);
                      }}
                      className="p-1.5 rounded-lg hover:bg-rose-500/15"
                    >
                      <Trash2 className="w-4 h-4 text-rose-500" />
                    </button>
                  </div>
                </div>
                {cat.description && <p className="text-xs text-slate-500 dark:text-slate-400">{cat.description}</p>}
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                  <span>預設位置：{cat.defaultLocation || '未設定'}</span>
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color || '#6366f1' }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? '編輯分類' : '新增分類'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-4 gap-3">
            <div className="col-span-3">
              <label className="bf-label">分類名稱 *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="bf-label">圖示</label>
              <input
                type="text"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="bf-input w-full px-3 py-2.5 rounded-xl text-sm text-center"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="bf-label">代表顏色</label>
              <input
                type="color"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="w-full h-10 rounded-xl cursor-pointer bg-transparent"
              />
            </div>
            <div>
              <label className="bf-label">預設位置</label>
              <select
                value={form.defaultLocation}
                onChange={(e) => setForm({ ...form, defaultLocation: e.target.value })}
                className="bf-input w-full px-3 py-2.5 rounded-xl text-sm"
              >
                <option value="">（未設定）</option>
                {locations.map((l) => (
                  <option key={l.id || l.name} value={l.name}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="bf-label">分類說明</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="bf-btn-secondary px-4 py-2 rounded-xl text-sm">
              取消
            </button>
            <button type="submit" className="bf-btn-primary px-5 py-2 rounded-xl text-sm font-bold">
              儲存
            </button>
          </div>
        </form>
      </Modal>

      {/* 安全刪除分類（需移轉物品） */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="確認刪除分類"
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm">
              確定要刪除分類「<strong>{deleteTarget.name}</strong>」嗎？
            </p>
            {affectedItemsCount > 0 && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <p className="text-xs font-bold text-amber-600 dark:text-amber-400">
                  此分類目前有 {affectedItemsCount} 件物品使用中，刪除前必須將物品移轉至其他分類：
                </p>
                <select
                  value={reassignTo}
                  onChange={(e) => setReassignTo(e.target.value)}
                  className="bf-input w-full px-3 py-2 rounded-xl text-sm"
                >
                  {categories
                    .filter((c) => c.id !== deleteTarget.id)
                    .map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.icon} {c.name}
                      </option>
                    ))}
                  <option value="其他">📦 其他</option>
                </select>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteTarget(null)} className="bf-btn-secondary px-4 py-2 rounded-xl text-sm">
                取消
              </button>
              <button
                onClick={async () => {
                  await onDeleteCategory(deleteTarget, affectedItemsCount > 0 ? reassignTo : null);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-xl text-sm font-bold bg-rose-500 text-white hover:bg-rose-600 transition"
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

/* ============================================================================
 * 12. 裝箱進度管理頁面（含快速裝箱）
 * ========================================================================== */
function PackingProgressView({ items, boxes, onPackItem, onUpdateBoxStatus }) {
  const [selectedItemId, setSelectedItemId] = useState('');
  const [selectedBoxId, setSelectedBoxId] = useState('');
  const [packing, setPacking] = useState(false);

  const unpackedItems = useMemo(() => items.filter((i) => !i.boxId), [items]);
  const packedItems = useMemo(() => items.filter((i) => Boolean(i.boxId)), [items]);
  const pct = items.length > 0 ? Math.round((packedItems.length / items.length) * 100) : 0;

  const handleQuickPack = async (e) => {
    e.preventDefault();
    if (!selectedItemId || !selectedBoxId || packing) return;
    const item = unpackedItems.find((i) => i.id === selectedItemId);
    if (!item) return;
    setPacking(true);
    try {
      await onPackItem(item, selectedBoxId);
      setSelectedItemId('');
    } finally {
      setPacking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 整體進度條 */}
      <div className="bf-glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold">整體裝箱完成進度</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              已裝箱 {packedItems.length} 件 ／ 總計 {items.length} 件物品（尚餘 {unpackedItems.length} 件未裝箱）
            </p>
          </div>
          <span className="text-3xl font-black text-indigo-500">{pct}%</span>
        </div>
        <div className="w-full h-3.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bf-gradient-bg transition-all duration-500 rounded-full"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* 快速裝箱操作區 */}
      <div className="bf-glass rounded-2xl p-5">
        <h3 className="text-base font-bold mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-500" />
          快速裝箱作業
        </h3>
        <form onSubmit={handleQuickPack} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={selectedItemId}
            onChange={(e) => setSelectedItemId(e.target.value)}
            className="bf-input px-3.5 py-2.5 rounded-xl text-sm"
          >
            <option value="">1. 選擇尚未裝箱的物品（{unpackedItems.length}）</option>
            {unpackedItems.map((it) => (
              <option key={it.id} value={it.id}>
                {it.name}（{it.category} / {it.quantity} {it.unit || '件'}）
              </option>
            ))}
          </select>
          <select
            value={selectedBoxId}
            onChange={(e) => setSelectedBoxId(e.target.value)}
            className="bf-input px-3.5 py-2.5 rounded-xl text-sm"
          >
            <option value="">2. 選擇要放入的目標箱子</option>
            {boxes.map((b) => (
              <option key={b.id} value={b.id}>
                {b.boxCode} － {b.name}（{b.status}）
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={!selectedItemId || !selectedBoxId || packing}
            className="bf-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold disabled:opacity-40"
          >
            {packing ? '裝箱中...' : '確認放入箱子'}
          </button>
        </form>
      </div>

      {/* 各箱狀態流水線 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {boxes.map((box) => {
          const count = items.filter((i) => i.boxId === box.id).length;
          return (
            <div key={box.id} className="bf-glass rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-indigo-500">{box.boxCode}</span>
                  <h4 className="font-bold text-sm">{box.name}</h4>
                </div>
                <StatusBadge status={box.status} />
              </div>
              <p className="text-xs text-slate-500">
                箱內物品：<strong>{count} 項</strong> ｜ 目的地：<strong>{box.destination || '未設定'}</strong>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {['裝箱中', '已封箱', '待搬運', '搬運中', '已送達', '已完成'].map((st) => (
                  <button
                    key={st}
                    onClick={() => onUpdateBoxStatus(box, st)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                      box.status === st
                        ? 'bg-indigo-500 text-white'
                        : 'bg-slate-200/70 dark:bg-slate-800 hover:bg-indigo-500/15'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * 13. 位置與目的地管理頁面
 * ========================================================================== */
function LocationsView({ locations, boxes, items, onSaveLocation, onDeleteLocation, onSeedLocations }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', color: '#10b981', description: '' });
  const [inspectLoc, setInspectLoc] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await onSaveLocation(
      { name: form.name.trim(), color: form.color, description: form.description.trim() },
      editing
    );
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="bf-glass rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">位置與目的地管理</h2>
          <p className="text-xs text-slate-500">追蹤每個房間、倉庫與新住所的箱子及物品分布</p>
        </div>
        <div className="flex gap-2">
          {locations.length === 0 && (
            <button onClick={onSeedLocations} className="bf-btn-secondary px-4 py-2 rounded-xl text-xs font-bold">
              匯入預設位置
            </button>
          )}
          <button
            onClick={() => {
              setEditing(null);
              setForm({ name: '', color: '#10b981', description: '' });
              setModalOpen(true);
            }}
            className="bf-btn-primary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> 新增位置
          </button>
        </div>
      </div>

      {locations.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="尚未建立位置"
          description="新增原住所、新住所或各房間位置，方便快速定位箱子。"
          actionLabel="一鍵匯入預設位置"
          onAction={onSeedLocations}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {locations.map((loc) => {
            const locBoxes = boxes.filter((b) => b.location === loc.name || b.destination === loc.name);
            const locItems = items.filter((i) => i.location === loc.name);
            return (
              <div key={loc.id} className="bf-glass bf-card-hover rounded-2xl p-5 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: loc.color || '#10b981' }}
                    >
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base">{loc.name}</h3>
                      <p className="text-xs text-slate-500">
                        {locBoxes.length} 個關聯箱子 ｜ {locItems.length} 件物品
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setEditing(loc);
                        setForm({ name: loc.name, color: loc.color || '#10b981', description: loc.description || '' });
                        setModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-700/70"
                    >
                      <Edit2 className="w-4 h-4 text-slate-500" />
                    </button>
                    <button
                      onClick={() => onDeleteLocation(loc)}
                      className="p-1.5 rounded-lg hover:bg-rose-500/15"
                    >
                      <Trash2 className="w-4 h-4 text-rose-500" />
                    </button>
                  </div>
                </div>
                {loc.description && <p className="text-xs text-slate-500">{loc.description}</p>}
                <button
                  onClick={() => setInspectLoc(loc)}
                  className="bf-btn-secondary w-full py-2 rounded-xl text-xs font-semibold"
                >
                  查看此位置的箱子與物品
                </button>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? '編輯位置' : '新增位置'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="bf-label">位置名稱 *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="bf-label">標示顏色</label>
            <input
              type="color"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              className="w-full h-10 rounded-xl cursor-pointer bg-transparent"
            />
          </div>
          <div>
            <label className="bf-label">說明</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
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
        isOpen={Boolean(inspectLoc)}
        onClose={() => setInspectLoc(null)}
        title={`位置清單：${inspectLoc?.name || ''}`}
        maxWidth="max-w-xl"
      >
        {inspectLoc && (
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">關聯箱子</h4>
              {boxes.filter((b) => b.location === inspectLoc.name || b.destination === inspectLoc.name).length === 0 ? (
                <p className="text-xs text-slate-400">無關聯箱子</p>
              ) : (
                <div className="space-y-2">
                  {boxes
                    .filter((b) => b.location === inspectLoc.name || b.destination === inspectLoc.name)
                    .map((b) => (
                      <div key={b.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm">
                        <span>
                          <strong className="font-mono text-indigo-500 mr-2">{b.boxCode}</strong>
                          {b.name}
                        </span>
                        <StatusBadge status={b.status} />
                      </div>
                    ))}
                </div>
              )}
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">存放物品</h4>
              {items.filter((i) => i.location === inspectLoc.name).length === 0 ? (
                <p className="text-xs text-slate-400">無存放物品</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {items
                    .filter((i) => i.location === inspectLoc.name)
                    .map((i) => (
                      <div key={i.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm">
                        <span>
                          {i.name}（{i.quantity} {i.unit || '件'}）
                        </span>
                        <StatusBadge status={i.status} />
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ============================================================================
 * 14. 打包行事曆頁面
 * ========================================================================== */
function CalendarView({ items, boxes, packingRecords, onAddCustomEvent }) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(formatDate(Date.now()));
  const [eventModal, setEventModal] = useState(false);
  const [eventForm, setEventForm] = useState({ title: '', type: '搬運活動', date: formatDate(Date.now()), notes: '' });

  const eventsByDate = useMemo(() => {
    const map = {};
    const pushEvent = (dateStr, ev) => {
      if (!dateStr || dateStr === '-') return;
      if (!map[dateStr]) map[dateStr] = [];
      map[dateStr].push(ev);
    };

    items.forEach((it) => {
      pushEvent(formatDate(it.createdAt), {
        id: `it-${it.id}`,
        title: `新增物品：${it.name}`,
        color: '#3b82f6',
        type: '物品新增',
      });
    });

    boxes.forEach((b) => {
      pushEvent(formatDate(b.createdAt), {
        id: `bx-${b.id}`,
        title: `建立箱子：${b.boxCode} (${b.name})`,
        color: '#8b5cf6',
        type: '箱子建立',
      });
    });

    packingRecords.forEach((rec) => {
      pushEvent(rec.eventDate || formatDate(rec.createdAt), {
        id: `pr-${rec.id}`,
        title: rec.title || `${rec.type}：${rec.detail || ''}`,
        color: rec.type === '搬運活動' ? '#f97316' : '#10b981',
        type: rec.type || '打包紀錄',
      });
    });

    return map;
  }, [items, boxes, packingRecords]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarCells = [];
  for (let i = 0; i < firstDayOfWeek; i++) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    calendarCells.push({ day: d, dateStr });
  }

  const dayEvents = eventsByDate[selectedDate] || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bf-glass rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold">
            {year} 年 {month + 1} 月
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
              className="bf-btn-secondary p-2 rounded-xl"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                const now = new Date();
                setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                setSelectedDate(formatDate(now.getTime()));
              }}
              className="bf-btn-secondary px-3 py-1.5 rounded-xl text-xs font-bold"
            >
              今天
            </button>
            <button
              onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
              className="bf-btn-secondary p-2 rounded-xl"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-slate-500">
          {['日', '一', '二', '三', '四', '五', '六'].map((w) => (
            <div key={w} className="py-1.5">
              {w}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell, idx) => {
            if (!cell) return <div key={idx} className="h-16 sm:h-20" />;
            const evs = eventsByDate[cell.dateStr] || [];
            const isSelected = cell.dateStr === selectedDate;
            const isToday = cell.dateStr === formatDate(Date.now());
            return (
              <button
                key={cell.dateStr}
                onClick={() => setSelectedDate(cell.dateStr)}
                className={`h-16 sm:h-20 p-1.5 rounded-xl border text-left flex flex-col justify-between transition ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-500/15'
                    : 'border-slate-200/70 dark:border-slate-700/70 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <span
                  className={`text-xs font-bold inline-flex items-center justify-center w-6 h-6 rounded-full ${
                    isToday ? 'bg-indigo-500 text-white' : ''
                  }`}
                >
                  {cell.day}
                </span>
                <div className="flex flex-wrap gap-1">
                  {evs.slice(0, 4).map((ev) => (
                    <span
                      key={ev.id}
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: ev.color }}
                    />
                  ))}
                  {evs.length > 4 && <span className="text-[10px] text-slate-400">+{evs.length - 4}</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 當日事件詳情 */}
      <div className="bf-glass rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-slate-500">選取日期</p>
              <h3 className="text-lg font-extrabold">{selectedDate}</h3>
            </div>
            <button
              onClick={() => {
                setEventForm({ title: '', type: '搬運活動', date: selectedDate, notes: '' });
                setEventModal(true);
              }}
              className="bf-btn-primary px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> 新增日程
            </button>
          </div>

          {dayEvents.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-10">此日期尚無打包或搬運事件</p>
          ) : (
            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {dayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border-l-4"
                  style={{ borderLeftColor: ev.color }}
                >
                  <span className="text-[10px] font-bold uppercase opacity-70">{ev.type}</span>
                  <p className="text-sm font-semibold mt-0.5">{ev.title}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={eventModal}
        onClose={() => setEventModal(false)}
        title="新增打包／搬運日程"
        maxWidth="max-w-md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!eventForm.title.trim()) return;
            await onAddCustomEvent({
              title: eventForm.title.trim(),
              type: eventForm.type,
              eventDate: eventForm.date,
              notes: eventForm.notes.trim(),
            });
            setEventModal(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="bf-label">事件標題 *</label>
            <input
              type="text"
              required
              value={eventForm.title}
              onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
              placeholder="例如：搬家公司到府搬運、新家點交拆箱"
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="bf-label">類型</label>
              <select
                value={eventForm.type}
                onChange={(e) => setEventForm({ ...eventForm, type: e.target.value })}
                className="bf-input w-full px-3 py-2.5 rounded-xl text-sm"
              >
                <option value="搬運活動">搬運活動</option>
                <option value="打包計畫">打包計畫</option>
                <option value="封箱截止">封箱截止</option>
                <option value="預計抵達">預計抵達</option>
                <option value="拆箱作業">拆箱作業</option>
              </select>
            </div>
            <div>
              <label className="bf-label">日期</label>
              <input
                type="date"
                value={eventForm.date}
                onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                className="bf-input w-full px-3 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEventModal(false)} className="bf-btn-secondary px-4 py-2 rounded-xl text-sm">
              取消
            </button>
            <button type="submit" className="bf-btn-primary px-5 py-2 rounded-xl text-sm font-bold">
              儲存日程
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================================
 * 15. 統計報表與匯出頁面
 * ========================================================================== */
function ReportsView({ items, boxes, categories, locations, darkMode, onPrintPackingPDF, onPrintAllLabels, addToast }) {
  const boxMap = useMemo(() => {
    const m = {};
    boxes.forEach((b) => {
      m[b.id] = b;
    });
    return m;
  }, [boxes]);

  const locationData = useMemo(() => {
    const counts = {};
    boxes.forEach((b) => {
      const loc = b.destination || b.location || '未指定';
      counts[loc] = (counts[loc] || 0) + 1;
    });
    return Object.entries(counts).map(([name, 箱子數]) => ({ name, 箱子數 }));
  }, [boxes]);

  const handleExportItemsCSV = () => {
    exportCSV(
      'BoxFlow_物品清單',
      ['物品名稱', '分類', '數量', '單位', '所屬箱號', '存放位置', '打包狀態', '重要程度', '易碎', '貴重', '備註'],
      items.map((it) => [
        it.name,
        it.category,
        it.quantity,
        it.unit || '件',
        boxMap[it.boxId]?.boxCode || '未裝箱',
        it.location || '',
        it.status,
        it.importance || '一般',
        it.isFragile ? '是' : '否',
        it.isValuable ? '是' : '否',
        it.notes || '',
      ])
    );
    addToast('已匯出完整物品清單（Excel 相容 CSV）', 'success');
  };

  const handleExportBoxesCSV = () => {
    exportCSV(
      'BoxFlow_箱子清單',
      ['箱號', '箱子名稱', '類型', '箱內物品項數', '目的地', '存放位置', '狀態', '注意事項', '建立日期'],
      boxes.map((b) => [
        b.boxCode,
        b.name,
        b.type,
        items.filter((i) => i.boxId === b.id).length,
        b.destination || '',
        b.location || '',
        b.status,
        b.precautions || '',
        formatDate(b.createdAt),
      ])
    );
    addToast('已匯出箱子清單（Excel 相容 CSV）', 'success');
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

  const axisColor = darkMode ? '#94a3b8' : '#64748b';
  const gridColor = darkMode ? '#334155' : '#e2e8f0';

  return (
    <div className="space-y-6">
      <div className="bf-glass rounded-2xl p-5">
        <h2 className="text-lg font-extrabold mb-1">匯出與列印中心</h2>
        <p className="text-xs text-slate-500 mb-4">支援 Excel（UTF-8 CSV）、A4 裝箱清單 PDF 及箱號 QR Code 標籤列印</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <button onClick={handleExportItemsCSV} className="bf-btn-secondary p-4 rounded-xl text-left flex items-center gap-3 hover:border-indigo-500 transition">
            <Download className="w-5 h-5 text-emerald-500 shrink-0" />
            <div>
              <p className="text-sm font-bold">匯出完整物品清單 (Excel)</p>
              <p className="text-xs text-slate-500">共 {items.length} 筆物品資料</p>
            </div>
          </button>
          <button onClick={handleExportBoxesCSV} className="bf-btn-secondary p-4 rounded-xl text-left flex items-center gap-3 hover:border-indigo-500 transition">
            <Download className="w-5 h-5 text-blue-500 shrink-0" />
            <div>
              <p className="text-sm font-bold">匯出箱子清單 (Excel)</p>
              <p className="text-xs text-slate-500">共 {boxes.length} 個箱子</p>
            </div>
          </button>
          <button onClick={handleExportCategoryReport} className="bf-btn-secondary p-4 rounded-xl text-left flex items-center gap-3 hover:border-indigo-500 transition">
            <FileText className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <p className="text-sm font-bold">匯出分類統計報表</p>
              <p className="text-xs text-slate-500">各分類裝箱進度統計</p>
            </div>
          </button>
          <button onClick={onPrintPackingPDF} className="bf-btn-secondary p-4 rounded-xl text-left flex items-center gap-3 hover:border-indigo-500 transition">
            <Printer className="w-5 h-5 text-violet-500 shrink-0" />
            <div>
              <p className="text-sm font-bold">匯出裝箱清單 (A4 PDF)</p>
              <p className="text-xs text-slate-500">依箱號分頁含 QR Code</p>
            </div>
          </button>
          <button onClick={onPrintAllLabels} className="bf-btn-secondary p-4 rounded-xl text-left flex items-center gap-3 hover:border-indigo-500 transition">
            <QrCode className="w-5 h-5 text-rose-500 shrink-0" />
            <div>
              <p className="text-sm font-bold">列印所有箱號標籤</p>
              <p className="text-xs text-slate-500">可直接剪貼於實體紙箱</p>
            </div>
          </button>
        </div>
      </div>

      {/* 位置分布圖 */}
      <div className="bf-glass rounded-2xl p-5">
        <h3 className="text-base font-bold mb-4 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-emerald-500" />
          各位置／目的地箱子分布
        </h3>
        {locationData.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-12">尚無箱子位置資料</p>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locationData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="name" stroke={axisColor} fontSize={12} />
                <YAxis stroke={axisColor} fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: darkMode ? '#1e293b' : '#ffffff',
                    borderColor: gridColor,
                    borderRadius: '12px',
                  }}
                />
                <Bar dataKey="箱子數" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 16. 系統設定頁面
 * ========================================================================== */
function SettingsView({
  settings,
  onSaveSettings,
  onChangePassword,
  darkMode,
  toggleDarkMode,
  isOnline,
  user,
  addToast,
}) {
  const [form, setForm] = useState({
    systemName: settings.systemName || '箱序 BoxFlow',
    logoUrl: settings.logoUrl || '',
    themeId: settings.themeId || 'indigo',
    boxCodePrefix: settings.boxCodePrefix || 'BF',
  });
  const [pwdForm, setPwdForm] = useState({ current: '', next: '', confirm: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      systemName: settings.systemName || '箱序 BoxFlow',
      logoUrl: settings.logoUrl || '',
      themeId: settings.themeId || 'indigo',
      boxCodePrefix: settings.boxCodePrefix || 'BF',
    });
  }, [settings]);

  const handleSaveGeneral = async (e) => {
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
    if (!pwdForm.next.trim() || pwdForm.next.trim().length < 4) {
      addToast('新密碼長度至少需 4 碼', 'warning');
      return;
    }
    if (pwdForm.next.trim() !== pwdForm.confirm.trim()) {
      addToast('兩次輸入的新密碼不一致', 'error');
      return;
    }
    const ok = await onChangePassword(pwdForm.current.trim(), pwdForm.next.trim());
    if (ok) {
      setPwdForm({ current: '', next: '', confirm: '' });
    }
  };

  const recommendedRules = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /artifacts/{appId}/public/data/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 系統外觀與偏好設定 */}
      <form onSubmit={handleSaveGeneral} className="bf-glass rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-extrabold flex items-center gap-2">
          <Settings className="w-4 h-4 text-indigo-500" />
          系統基本與個人化設定
        </h3>
        <div>
          <label className="bf-label">系統名稱</label>
          <input
            type="text"
            value={form.systemName}
            onChange={(e) => setForm({ ...form, systemName: e.target.value })}
            className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
          />
        </div>
        <div>
          <label className="bf-label">自訂 Logo 圖片 URL（選填）</label>
          <input
            type="url"
            value={form.logoUrl}
            onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
            placeholder="https://..."
            className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
          />
        </div>
        <div>
          <label className="bf-label">預設箱號前綴規則（例如 BF → BF-001）</label>
          <input
            type="text"
            maxLength={6}
            value={form.boxCodePrefix}
            onChange={(e) => setForm({ ...form, boxCodePrefix: e.target.value })}
            className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm font-mono uppercase"
          />
        </div>
        <div>
          <label className="bf-label">主題色系</label>
          <div className="grid grid-cols-2 gap-2">
            {THEME_PRESETS.map((tp) => (
              <button
                key={tp.id}
                type="button"
                onClick={() => setForm({ ...form, themeId: tp.id })}
                className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition ${
                  form.themeId === tp.id
                    ? 'border-indigo-500 bg-indigo-500/10'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
              >
                <span className="w-4 h-4 rounded-full" style={{ backgroundColor: tp.primary }} />
                {tp.name}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between pt-2">
          <span className="text-sm font-semibold">深色模式</span>
          <button
            type="button"
            onClick={toggleDarkMode}
            className="bf-btn-secondary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            {darkMode ? '切換淺色模式' : '切換深色模式'}
          </button>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bf-btn-primary w-full py-2.5 rounded-xl text-sm font-bold"
        >
          {saving ? '同步儲存中...' : '儲存並同步至雲端'}
        </button>
      </form>

      {/* 密碼修改與 Firebase 狀態 */}
      <div className="space-y-6">
        <form onSubmit={handlePwdSubmit} className="bf-glass rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-extrabold flex items-center gap-2">
            <Lock className="w-4 h-4 text-rose-500" />
            修改登入密碼（SHA-256 雜湊保護）
          </h3>
          <div>
            <label className="bf-label">目前密碼</label>
            <input
              type="password"
              value={pwdForm.current}
              onChange={(e) => setPwdForm({ ...pwdForm, current: e.target.value })}
              className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="bf-label">新密碼（至少 4 碼）</label>
              <input
                type="password"
                value={pwdForm.next}
                onChange={(e) => setPwdForm({ ...pwdForm, next: e.target.value })}
                className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="bf-label">確認新密碼</label>
              <input
                type="password"
                value={pwdForm.confirm}
                onChange={(e) => setPwdForm({ ...pwdForm, confirm: e.target.value })}
                className="bf-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>
          <button type="submit" className="bf-btn-primary w-full py-2.5 rounded-xl text-sm font-bold">
            更新系統密碼
          </button>
        </form>

        <div className="bf-glass rounded-2xl p-6 space-y-3">
          <h3 className="text-base font-extrabold flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-500" />
            雲端同步狀態與安全規則建議
          </h3>
          <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
            <p>
              連線狀態：
              <strong className={isOnline ? 'text-emerald-500' : 'text-rose-500'}>
                {isOnline ? '即時同步中（線上）' : '已離線'}
              </strong>
            </p>
            <p>Firebase 專案 ID：<code className="font-mono">{firebaseConfig.projectId}</code></p>
            <p>驗證 UID：<code className="font-mono break-all">{user?.uid || '驗證中'}</code></p>
          </div>
          <div className="pt-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-500">建議 Firestore Rules（請勿設為 if false）</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(recommendedRules);
                  addToast('已複製 Firestore Rules', 'info');
                }}
                className="text-xs text-indigo-500 font-bold inline-flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" /> 複製
              </button>
            </div>
            <pre className="p-3 rounded-xl bg-slate-900 text-emerald-400 text-[11px] overflow-x-auto font-mono">
              {recommendedRules}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 17. 主應用程式 App
 * ========================================================================== */
export default function App() {
  // 認證與初始化狀態
  const [fbUser, setFbUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [initError, setInitError] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // 系統即時資料（來自 Firestore onSnapshot）
  const [settings, setSettings] = useState({
    systemName: '箱序 BoxFlow',
    logoUrl: '',
    themeId: 'indigo',
    boxCodePrefix: 'BF',
    passwordHash: '',
  });
  const [items, setItems] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [packingRecords, setPackingRecords] = useState([]);

  // UI 狀態
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [toasts, setToasts] = useState([]);
  const [fabOpen, setFabOpen] = useState(false);

  // Modal 與草稿狀態
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemDraft, setItemDraft] = useState(null);
  const [boxModalOpen, setBoxModalOpen] = useState(false);
  const [editingBox, setEditingBox] = useState(null);
  const [viewingBoxId, setViewingBoxId] = useState(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [printPayload, setPrintPayload] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  // 網路連線監聽
  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      addToast('網路已恢復，資料已自動重新同步', 'success');
    };
    const onOffline = () => {
      setIsOnline(false);
      addToast('目前處於離線狀態，變更將於連線恢復後同步', 'warning');
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [addToast]);

  // 步驟 1：Firebase Auth 初始化（嚴格遵守先驗證再查詢）
  useEffect(() => {
    let mounted = true;
    const initAuth = async () => {
      try {
        const customToken =
          typeof globalThis !== 'undefined' ? globalThis.__initial_auth_token : null;
        if (customToken) {
          await signInWithCustomToken(auth, customToken);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        if (mounted) {
          setInitError(`Firebase 驗證初始化失敗：${err.message}`);
          setInitializing(false);
        }
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      if (mounted) setFbUser(u);
    });
    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  // 步驟 2：Firestore 即時資料訂閱（僅在 fbUser 就緒後執行，且不使用複合查詢）
  useEffect(() => {
    if (!fbUser) return;
    let loadedFlags = { settings: false, items: false, boxes: false, categories: false, locations: false };
    const checkAllLoaded = () => {
      if (Object.values(loadedFlags).every(Boolean)) {
        setInitializing(false);
      }
    };

    const handleSnapErr = (label) => (err) => {
      setInitError(`無法讀取 ${label} 資料（請確認 Firestore 安全規則已允許已驗證讀寫）：${err.message}`);
      setInitializing(false);
    };

    const unsubSettings = onSnapshot(
      getDocRef('settings', 'main'),
      (snap) => {
        if (snap.exists()) {
          setSettings((prev) => ({ ...prev, ...snap.data() }));
        }
        loadedFlags.settings = true;
        checkAllLoaded();
      },
      handleSnapErr('系統設定')
    );

    const unsubItems = onSnapshot(
      getColRef('items'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setItems(list);
        loadedFlags.items = true;
        checkAllLoaded();
      },
      handleSnapErr('物品清單')
    );

    const unsubBoxes = onSnapshot(
      getColRef('boxes'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setBoxes(list);
        loadedFlags.boxes = true;
        checkAllLoaded();
      },
      handleSnapErr('箱子清單')
    );

    const unsubCategories = onSnapshot(
      getColRef('categories'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setCategories(list);
        loadedFlags.categories = true;
        checkAllLoaded();
      },
      handleSnapErr('分類資料')
    );

    const unsubLocations = onSnapshot(
      getColRef('locations'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setLocations(list);
        loadedFlags.locations = true;
        checkAllLoaded();
      },
      handleSnapErr('位置資料')
    );

    const unsubLogs = onSnapshot(
      getColRef('activity_logs'),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setActivityLogs(list);
      },
      () => {}
    );

    const unsubRecords = onSnapshot(
      getColRef('packing_records'),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setPackingRecords(list);
      },
      () => {}
    );

    return () => {
      unsubSettings();
      unsubItems();
      unsubBoxes();
      unsubCategories();
      unsubLocations();
      unsubLogs();
      unsubRecords();
    };
  }, [fbUser]);

  // 記錄操作日誌
  const logActivity = useCallback(async (action, detail, refId = '') => {
    if (!fbUser) return;
    try {
      await addDoc(getColRef('activity_logs'), {
        action,
        detail,
        refId,
        createdAt: Date.now(),
      });
    } catch {
      // 日誌寫入失敗不阻斷主流程
    }
  }, [fbUser]);

  // 登入驗證
  const handleLogin = async (plainPwd) => {
    const inputHash = await hashPassword(plainPwd);
    const defaultHash = await hashPassword('1234');
    const storedHash = settings.passwordHash || defaultHash;
    if (inputHash === storedHash) {
      setIsLoggedIn(true);
      addToast(`歡迎回到 ${settings.systemName || '箱序 BoxFlow'}！`, 'success');
      return true;
    }
    return false;
  };

  // 修改密碼
  const handleChangePassword = async (currentPwd, nextPwd) => {
    if (!fbUser) return false;
    const currentHash = await hashPassword(currentPwd);
    const defaultHash = await hashPassword('1234');
    const storedHash = settings.passwordHash || defaultHash;
    if (currentHash !== storedHash) {
      addToast('目前密碼不正確', 'error');
      return false;
    }
    try {
      const nextHash = await hashPassword(nextPwd);
      await setDoc(
        getDocRef('settings', 'main'),
        { ...settings, passwordHash: nextHash, updatedAt: Date.now() },
        { merge: true }
      );
      addToast('登入密碼已安全更新', 'success');
      return true;
    } catch (err) {
      addToast(`更新密碼失敗：${err.message}`, 'error');
      return false;
    }
  };

  // 儲存系統設定
  const handleSaveSettings = async (patch) => {
    if (!fbUser) return;
    try {
      await setDoc(
        getDocRef('settings', 'main'),
        { ...patch, updatedAt: Date.now() },
        { merge: true }
      );
      addToast('系統設定已儲存並同步', 'success');
    } catch (err) {
      addToast(`儲存設定失敗：${err.message}`, 'error');
    }
  };

  // 匯入預設分類與位置
  const handleSeedCategories = async () => {
    if (!fbUser) return;
    try {
      const batch = writeBatch(db);
      const now = Date.now();
      DEFAULT_CATEGORIES_SEED.forEach((c) => {
        const ref = doc(getColRef('categories'));
        batch.set(ref, { ...c, createdAt: now, updatedAt: now });
      });
      await batch.commit();
      addToast('已匯入預設物品分類', 'success');
    } catch (err) {
      addToast(`匯入失敗：${err.message}`, 'error');
    }
  };

  const handleSeedLocations = async () => {
    if (!fbUser) return;
    try {
      const batch = writeBatch(db);
      const now = Date.now();
      DEFAULT_LOCATIONS_SEED.forEach((l) => {
        const ref = doc(getColRef('locations'));
        batch.set(ref, { ...l, createdAt: now, updatedAt: now });
      });
      await batch.commit();
      addToast('已匯入預設存放位置', 'success');
    } catch (err) {
      addToast(`匯入失敗：${err.message}`, 'error');
    }
  };

  // 物品 CRUD
  const handleSaveItem = async (payload, existing) => {
    if (!fbUser) return;
    try {
      const now = Date.now();
      if (existing) {
        await updateDoc(getDocRef('items', existing.id), { ...payload, updatedAt: now });
        await logActivity('修改物品', `更新物品「${payload.name}」`, existing.id);
        addToast(`已更新物品「${payload.name}」`, 'success');
      } else {
        const ref = await addDoc(getColRef('items'), { ...payload, createdAt: now, updatedAt: now });
        await logActivity('新增物品', `建立物品「${payload.name}」`, ref.id);
        addToast(`已新增物品「${payload.name}」`, 'success');
      }
    } catch (err) {
      addToast(`儲存物品失敗：${err.message}`, 'error');
    }
  };

  const handleMoveItemToBox = async (item, newBoxId) => {
    if (!fbUser || !item) return;
    try {
      const box = boxes.find((b) => b.id === newBoxId);
      const nextStatus = newBoxId
        ? item.status === '尚未整理' || item.status === '待打包'
          ? '已裝箱'
          : item.status
        : '待打包';
      await updateDoc(getDocRef('items', item.id), {
        boxId: newBoxId || '',
        status: nextStatus,
        updatedAt: Date.now(),
      });
      await addDoc(getColRef('packing_records'), {
        type: newBoxId ? '裝箱作業' : '移出箱子',
        title: newBoxId
          ? `將「${item.name}」裝入 ${box?.boxCode || '箱子'}`
          : `將「${item.name}」移出箱子`,
        itemId: item.id,
        boxId: newBoxId || '',
        createdAt: Date.now(),
      });
      await logActivity(
        newBoxId ? '裝箱操作' : '移出箱子',
        newBoxId ? `物品「${item.name}」已放入 ${box?.boxCode || ''}` : `物品「${item.name}」已設為未裝箱`,
        item.id
      );
      addToast(newBoxId ? `已將「${item.name}」放入 ${box?.boxCode}` : `已將「${item.name}」移出箱子`, 'success');
    } catch (err) {
      addToast(`移動物品失敗：${err.message}`, 'error');
    }
  };

  const handleBatchStatusUpdate = async (ids, nextStatus) => {
    if (!fbUser || ids.length === 0) return;
    try {
      const batch = writeBatch(db);
      const now = Date.now();
      ids.forEach((id) => {
        batch.update(getDocRef('items', id), { status: nextStatus, updatedAt: now });
      });
      await batch.commit();
      await logActivity('批次更新', `將 ${ids.length} 件物品狀態更新為「${nextStatus}」`);
      addToast(`已批次更新 ${ids.length} 件物品為「${nextStatus}」`, 'success');
    } catch (err) {
      addToast(`批次更新失敗：${err.message}`, 'error');
    }
  };

  // 箱子 CRUD
  const handleSaveBox = async (payload, existing) => {
    if (!fbUser) return;
    try {
      const now = Date.now();
      if (existing) {
        await updateDoc(getDocRef('boxes', existing.id), { ...payload, updatedAt: now });
        await logActivity('修改箱子', `更新箱子 ${payload.boxCode}（${payload.name}）`, existing.id);
        addToast(`已更新箱子 ${payload.boxCode}`, 'success');
      } else {
        const ref = await addDoc(getColRef('boxes'), { ...payload, createdAt: now, updatedAt: now });
        await logActivity('新增箱子', `建立箱子 ${payload.boxCode}（${payload.name}）`, ref.id);
        addToast(`已建立新箱子 ${payload.boxCode}`, 'success');
      }
    } catch (err) {
      addToast(`儲存箱子失敗：${err.message}`, 'error');
    }
  };

  const handleUpdateBoxStatus = async (box, nextStatus) => {
    if (!fbUser || !box) return;
    try {
      await updateDoc(getDocRef('boxes', box.id), { status: nextStatus, updatedAt: Date.now() });
      await addDoc(getColRef('packing_records'), {
        type: '箱子狀態',
        title: `箱子 ${box.boxCode} 更新為「${nextStatus}」`,
        boxId: box.id,
        createdAt: Date.now(),
      });
      await logActivity('狀態更新', `箱子 ${box.boxCode} 變更為「${nextStatus}」`, box.id);
      addToast(`箱子 ${box.boxCode} 狀態已更新為「${nextStatus}」`, 'success');
    } catch (err) {
      addToast(`更新狀態失敗：${err.message}`, 'error');
    }
  };

  // 安全刪除確認執行（物品 / 箱子 / 位置）
  const executeDelete = async () => {
    if (!fbUser || !deleteConfirm) return;
    try {
      if (deleteConfirm.type === 'item') {
        await deleteDoc(getDocRef('items', deleteConfirm.target.id));
        await logActivity('刪除物品', `刪除物品「${deleteConfirm.target.name}」`, deleteConfirm.target.id);
        addToast(`已刪除物品「${deleteConfirm.target.name}」`, 'success');
      } else if (deleteConfirm.type === 'box') {
        // 刪除箱子時，先將箱內物品解除箱子關聯（絕不連帶刪除物品）
        const boxItems = items.filter((i) => i.boxId === deleteConfirm.target.id);
        const batch = writeBatch(db);
        const now = Date.now();
        boxItems.forEach((it) => {
          batch.update(getDocRef('items', it.id), { boxId: '', status: '待打包', updatedAt: now });
        });
        batch.delete(getDocRef('boxes', deleteConfirm.target.id));
        await batch.commit();
        await logActivity(
          '刪除箱子',
          `刪除箱子 ${deleteConfirm.target.boxCode}（已將 ${boxItems.length} 件物品安全移回未裝箱）`,
          deleteConfirm.target.id
        );
        addToast(`已刪除箱子 ${deleteConfirm.target.boxCode}，箱內物品已保留為未裝箱`, 'success');
      } else if (deleteConfirm.type === 'location') {
        await deleteDoc(getDocRef('locations', deleteConfirm.target.id));
        addToast(`已刪除位置「${deleteConfirm.target.name}」`, 'success');
      }
      setDeleteConfirm(null);
    } catch (err) {
      addToast(`刪除失敗：${err.message}`, 'error');
    }
  };

  // 分類與位置 CRUD
  const handleSaveCategory = async (payload, existing) => {
    if (!fbUser) return;
    try {
      const now = Date.now();
      if (existing) {
        await updateDoc(getDocRef('categories', existing.id), { ...payload, updatedAt: now });
        addToast(`已更新分類「${payload.name}」`, 'success');
      } else {
        await addDoc(getColRef('categories'), { ...payload, createdAt: now, updatedAt: now });
        addToast(`已新增分類「${payload.name}」`, 'success');
      }
    } catch (err) {
      addToast(`儲存分類失敗：${err.message}`, 'error');
    }
  };

  const handleDeleteCategory = async (cat, reassignTo) => {
    if (!fbUser) return;
    try {
      const batch = writeBatch(db);
      if (reassignTo) {
        const affected = items.filter((i) => i.category === cat.name);
        affected.forEach((it) => {
          batch.update(getDocRef('items', it.id), { category: reassignTo, updatedAt: Date.now() });
        });
      }
      batch.delete(getDocRef('categories', cat.id));
      await batch.commit();
      addToast(`已刪除分類「${cat.name}」`, 'success');
    } catch (err) {
      addToast(`刪除分類失敗：${err.message}`, 'error');
    }
  };

  const handleSaveLocation = async (payload, existing) => {
    if (!fbUser) return;
    try {
      const now = Date.now();
      if (existing) {
        await updateDoc(getDocRef('locations', existing.id), { ...payload, updatedAt: now });
        addToast(`已更新位置「${payload.name}」`, 'success');
      } else {
        await addDoc(getColRef('locations'), { ...payload, createdAt: now, updatedAt: now });
        addToast(`已新增位置「${payload.name}」`, 'success');
      }
    } catch (err) {
      addToast(`儲存位置失敗：${err.message}`, 'error');
    }
  };

  const handleAddCustomEvent = async (ev) => {
    if (!fbUser) return;
    try {
      await addDoc(getColRef('packing_records'), { ...ev, createdAt: Date.now() });
      addToast('已新增打包日程', 'success');
    } catch (err) {
      addToast(`新增日程失敗：${err.message}`, 'error');
    }
  };

  // 主題顏色
  const activeTheme = THEME_PRESETS.find((t) => t.id === settings.themeId) || THEME_PRESETS[0];
  const viewingBox = useMemo(() => boxes.find((b) => b.id === viewingBoxId) || null, [boxes, viewingBoxId]);

  const navItems = [
    { id: 'dashboard', label: '首頁看板', icon: LayoutDashboard },
    { id: 'items', label: '物品管理', icon: Package, badge: items.length },
    { id: 'boxes', label: '箱子管理', icon: Box, badge: boxes.length },
    { id: 'categories', label: '分類管理', icon: Tags },
    { id: 'progress', label: '裝箱進度', icon: Layers },
    { id: 'locations', label: '位置管理', icon: MapPin },
    { id: 'calendar', label: '打包行事曆', icon: Calendar },
    { id: 'reports', label: '統計報表', icon: BarChart3 },
    { id: 'settings', label: '系統設定', icon: Settings },
  ];

  // 所有樣式直接寫在 App.jsx 中
  const embeddedStyles = `
    :root {
      --bf-primary: ${activeTheme.primary};
      --bf-accent: ${activeTheme.accent};
      --bf-bg: ${darkMode ? '#0b1120' : '#f1f5f9'};
      --bf-text: ${darkMode ? '#f1f5f9' : '#0f172a'};
      --bf-glass: ${darkMode ? 'rgba(30, 41, 59, 0.72)' : 'rgba(255, 255, 255, 0.82)'};
      --bf-modal: ${darkMode ? '#1e293b' : '#ffffff'};
      --bf-border: ${darkMode ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.08)'};
      --bf-input-bg: ${darkMode ? 'rgba(15, 23, 42, 0.65)' : 'rgba(248, 250, 252, 0.95)'};
    }
    body {
      background: var(--bf-bg);
      color: var(--bf-text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans TC", "PingFang TC", sans-serif;
      margin: 0;
      overflow-x: hidden;
    }
    .bf-app-bg {
      background: ${
        darkMode
          ? 'radial-gradient(circle at 12% 10%, rgba(99,102,241,0.16), transparent 40%), radial-gradient(circle at 88% 85%, rgba(6,182,212,0.12), transparent 40%), #0b1120'
          : 'radial-gradient(circle at 12% 10%, rgba(99,102,241,0.12), transparent 42%), radial-gradient(circle at 88% 85%, rgba(6,182,212,0.10), transparent 42%), #f1f5f9'
      };
      color: var(--bf-text);
      min-height: 100vh;
    }
    .bf-glass {
      background: var(--bf-glass);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid var(--bf-border);
      box-shadow: 0 8px 28px rgba(15, 23, 42, ${darkMode ? '0.28' : '0.06'});
    }
    .bf-modal-card {
      background: var(--bf-modal);
      color: var(--bf-text);
      border: 1px solid var(--bf-border);
    }
    .bf-gradient-bg {
      background: linear-gradient(135deg, var(--bf-primary), var(--bf-accent));
    }
    .bf-btn-primary {
      background: linear-gradient(135deg, var(--bf-primary), var(--bf-accent));
      color: #ffffff;
      box-shadow: 0 6px 18px rgba(99, 102, 241, 0.28);
      transition: transform 0.16s ease, box-shadow 0.16s ease, opacity 0.16s ease;
    }
    .bf-btn-primary:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 10px 22px rgba(99, 102, 241, 0.36);
    }
    .bf-btn-primary:active:not(:disabled) {
      transform: scale(0.97);
    }
    .bf-btn-secondary {
      background: ${darkMode ? 'rgba(51, 65, 85, 0.65)' : 'rgba(255, 255, 255, 0.9)'};
      color: var(--bf-text);
      border: 1px solid var(--bf-border);
      transition: all 0.16s ease;
    }
    .bf-btn-secondary:hover:not(:disabled) {
      border-color: var(--bf-primary);
    }
    .bf-card-hover {
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .bf-card-hover:hover {
      transform: translateY(-3px);
      box-shadow: 0 14px 32px rgba(15, 23, 42, ${darkMode ? '0.42' : '0.1'});
    }
    .bf-input {
      background: var(--bf-input-bg);
      color: var(--bf-text);
      border: 1px solid var(--bf-border);
      outline: none;
      transition: border-color 0.16s ease, box-shadow 0.16s ease;
    }
    .bf-input:focus {
      border-color: var(--bf-primary);
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.18);
    }
    .bf-label {
      display: block;
      font-size: 0.75rem;
      font-weight: 600;
      margin-bottom: 0.35rem;
      opacity: 0.85;
    }
    @keyframes bfFadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes bfScaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
    @keyframes bfSlideIn { from { opacity: 0; transform: translateX(24px); } to { opacity: 1; transform: translateX(0); } }
    @keyframes bfScan { 0% { top: 6%; } 50% { top: 88%; } 100% { top: 6%; } }
    .bf-fade-in { animation: bfFadeIn 0.2s ease-out; }
    .bf-scale-in { animation: bfScaleIn 0.22s ease-out; }
    .bf-slide-in { animation: bfSlideIn 0.22s ease-out; }
    .bf-scan-line {
      position: absolute;
      left: 6%;
      right: 6%;
      height: 2px;
      background: linear-gradient(90deg, transparent, #6366f1, #06b6d4, transparent);
      box-shadow: 0 0 10px #06b6d4;
      animation: bfScan 2.2s ease-in-out infinite;
    }
    @media print {
      body * { visibility: hidden; }
      #bf-print-area, #bf-print-area * { visibility: visible; }
      #bf-print-area {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        border: none !important;
        padding: 0 !important;
      }
      .no-print { display: none !important; }
    }
  `;

  // 初始化全螢幕 Loading Overlay
  if (initializing) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <style>{embeddedStyles}</style>
        <div className="bf-app-bg min-h-screen flex flex-col items-center justify-center p-6 text-center">
          <div className="w-20 h-20 rounded-3xl bf-gradient-bg text-white flex items-center justify-center shadow-2xl mb-5 animate-bounce">
            <Box className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-black tracking-tight mb-2">箱序 BoxFlow 載入中...</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">正在初始化雲端資料庫與即時同步連線</p>
        </div>
      </div>
    );
  }

  // 初始化錯誤畫面
  if (initError) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <style>{embeddedStyles}</style>
        <div className="bf-app-bg min-h-screen flex items-center justify-center p-6">
          <div className="bf-glass rounded-3xl p-8 max-w-lg w-full text-center space-y-4">
            <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
            <h2 className="text-xl font-extrabold">資料庫連線失敗</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 break-words">{initError}</p>
            <button
              onClick={() => window.location.reload()}
              className="bf-btn-primary px-6 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> 重新載入
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 未登入顯示登入頁
  if (!isLoggedIn) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <style>{embeddedStyles}</style>
        <ToastContainer toasts={toasts} onRemove={(id) => setToasts((p) => p.filter((x) => x.id !== id))} />
        <div className="bf-app-bg">
          <LoginView
            systemName={settings.systemName || '箱序 BoxFlow'}
            logoUrl={settings.logoUrl}
            onLogin={handleLogin}
            darkMode={darkMode}
            toggleDarkMode={() => setDarkMode((d) => !d)}
          />
        </div>
      </div>
    );
  }

  const renderMainView = () => {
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
            onNavigate={setActiveTab}
            onOpenNewItem={() => {
              setEditingItem(null);
              setItemModalOpen(true);
            }}
            onOpenNewBox={() => {
              setEditingBox(null);
              setBoxModalOpen(true);
            }}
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
            globalSearch={globalSearch}
            onOpenNewItem={() => {
              setEditingItem(null);
              setItemModalOpen(true);
            }}
            onEditItem={(it) => {
              setEditingItem(it);
              setItemModalOpen(true);
            }}
            onDeleteItem={(it) => setDeleteConfirm({ type: 'item', target: it })}
            onMoveItemToBox={handleMoveItemToBox}
            onBatchStatusUpdate={handleBatchStatusUpdate}
          />
        );
      case 'boxes':
        return (
          <BoxesView
            boxes={boxes}
            items={items}
            locations={locations}
            globalSearch={globalSearch}
            onOpenNewBox={() => {
              setEditingBox(null);
              setBoxModalOpen(true);
            }}
            onEditBox={(b) => {
              setEditingBox(b);
              setBoxModalOpen(true);
            }}
            onDeleteBox={(b) => setDeleteConfirm({ type: 'box', target: b })}
            onViewBox={(b) => setViewingBoxId(b.id)}
            onUpdateBoxStatus={handleUpdateBoxStatus}
            onOpenScanner={() => setScannerOpen(true)}
            onPrintBoxLabel={(b) => setPrintPayload({ mode: 'labels', title: `箱號標籤：${b.boxCode}`, boxes: [b] })}
            onPrintAllLabels={() => setPrintPayload({ mode: 'labels', title: '列印所有箱號標籤', boxes })}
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
            onSeedCategories={handleSeedCategories}
          />
        );
      case 'progress':
        return (
          <PackingProgressView
            items={items}
            boxes={boxes}
            onPackItem={handleMoveItemToBox}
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
            onDeleteLocation={(loc) => setDeleteConfirm({ type: 'location', target: loc })}
            onSeedLocations={handleSeedLocations}
          />
        );
      case 'calendar':
        return (
          <CalendarView
            items={items}
            boxes={boxes}
            packingRecords={packingRecords}
            onAddCustomEvent={handleAddCustomEvent}
          />
        );
      case 'reports':
        return (
          <ReportsView
            items={items}
            boxes={boxes}
            categories={categories}
            locations={locations}
            darkMode={darkMode}
            onPrintPackingPDF={() => setPrintPayload({ mode: 'list', title: '完整裝箱內容清單（PDF）', boxes })}
            onPrintAllLabels={() => setPrintPayload({ mode: 'labels', title: '所有箱號標籤（A4）', boxes })}
            addToast={addToast}
          />
        );
      case 'settings':
        return (
          <SettingsView
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onChangePassword={handleChangePassword}
            darkMode={darkMode}
            toggleDarkMode={() => setDarkMode((d) => !d)}
            isOnline={isOnline}
            user={fbUser}
            addToast={addToast}
          />
        );
      default:
        return (
          <EmptyState
            icon={AlertTriangle}
            title="404 － 找不到此頁面"
            description="您所訪問的頁面不存在，請返回首頁看板繼續操作。"
            actionLabel="返回首頁"
            onAction={() => setActiveTab('dashboard')}
          />
        );
    }
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <style>{embeddedStyles}</style>
      <ToastContainer toasts={toasts} onRemove={(id) => setToasts((p) => p.filter((x) => x.id !== id))} />

      <div className="bf-app-bg flex min-h-screen">
        {/* 手機版側邊欄遮罩 */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* 左側導覽列 */}
        <aside
          className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bf-glass border-r flex flex-col justify-between transition-transform duration-200 no-print ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-4 overflow-y-auto flex-1">
            {/* 品牌標誌 */}
            <div className="flex items-center justify-between px-2 py-2 mb-5">
              <div className="flex items-center gap-3 min-w-0">
                {settings.logoUrl ? (
                  <img src={settings.logoUrl} alt="Logo" className="w-9 h-9 rounded-xl object-cover" />
                ) : (
                  <div className="w-9 h-9 rounded-xl bf-gradient-bg text-white flex items-center justify-center shadow-md shrink-0">
                    <Box className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <h1 className="font-black text-base truncate">{settings.systemName || '箱序 BoxFlow'}</h1>
                  <p className="text-[11px] text-slate-500 truncate">打包與裝箱管理</p>
                </div>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 導覽選單 */}
            <nav className="space-y-1">
              {navItems.map((nav) => {
                const Icon = nav.icon;
                const active = activeTab === nav.id;
                return (
                  <button
                    key={nav.id}
                    onClick={() => {
                      setActiveTab(nav.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                      active
                        ? 'bf-gradient-bg text-white shadow-md'
                        : 'hover:bg-indigo-500/10 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      {nav.label}
                    </span>
                    {nav.badge !== undefined && (
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                          active ? 'bg-white/25 text-white' : 'bg-slate-200/80 dark:bg-slate-700/80'
                        }`}
                      >
                        {nav.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* 側邊欄底部登出 */}
          <div className="p-4 border-t border-slate-200/60 dark:border-slate-700/60">
            <button
              onClick={() => {
                setIsLoggedIn(false);
                addToast('您已安全登出系統', 'info');
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 transition"
            >
              <LogOut className="w-4 h-4" /> 登出系統
            </button>
          </div>
        </aside>

        {/* 右側主內容區 */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* 離線警告橫幅 */}
          {!isOnline && (
            <div className="bg-amber-500 text-white text-xs font-bold py-2 px-4 text-center flex items-center justify-center gap-2 no-print">
              <WifiOff className="w-4 h-4" />
              目前處於離線狀態，變更將於網路恢復後重新同步
            </div>
          )}

          {/* 頂部 Header */}
          <header className="sticky top-0 z-30 bf-glass border-b px-4 sm:px-6 py-3 flex items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl bf-btn-secondary"
                aria-label="開啟選單"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="relative max-w-md flex-1 hidden sm:block">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="全域快速搜尋物品、箱號..."
                  className="bf-input w-full pl-10 pr-4 py-2 rounded-xl text-xs"
                />
              </div>
              <h2 className="sm:hidden font-extrabold text-base truncate">
                {navItems.find((n) => n.id === activeTab)?.label || '箱序 BoxFlow'}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`hidden md:inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                  isOnline ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'
                }`}
              >
                {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                {isOnline ? '雲端同步中' : '離線'}
              </span>
              <button
                onClick={() => setScannerOpen(true)}
                className="bf-btn-secondary p-2 rounded-xl"
                title="掃描箱號 QR Code"
              >
                <QrCode className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDarkMode((d) => !d)}
                className="bf-btn-secondary p-2 rounded-xl"
                title="切換深淺色模式"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
              </button>
            </div>
          </header>

          {/* 頁面主體 */}
          <main className="p-4 sm:p-6 flex-1 max-w-7xl w-full mx-auto pb-24">
            {renderMainView()}
          </main>
        </div>
      </div>

      {/* Floating Action Button (FAB) */}
      <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2 no-print">
        {fabOpen && (
          <div className="flex flex-col items-end gap-2 mb-1 bf-scale-in">
            <button
              onClick={() => {
                setFabOpen(false);
                setEditingItem(null);
                setItemModalOpen(true);
              }}
              className="bf-modal-card shadow-xl px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:scale-105 transition"
            >
              <Package className="w-4 h-4 text-indigo-500" /> 新增物品
            </button>
            <button
              onClick={() => {
                setFabOpen(false);
                setEditingBox(null);
                setBoxModalOpen(true);
              }}
              className="bf-modal-card shadow-xl px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:scale-105 transition"
            >
              <Box className="w-4 h-4 text-violet-500" /> 新增箱子
            </button>
            <button
              onClick={() => {
                setFabOpen(false);
                setScannerOpen(true);
              }}
              className="bf-modal-card shadow-xl px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:scale-105 transition"
            >
              <QrCode className="w-4 h-4 text-cyan-500" /> 掃描箱號
            </button>
            <button
              onClick={() => {
                setFabOpen(false);
                setActiveTab('progress');
              }}
              className="bf-modal-card shadow-xl px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:scale-105 transition"
            >
              <Layers className="w-4 h-4 text-emerald-500" /> 快速裝箱
            </button>
          </div>
        )}
        <button
          onClick={() => setFabOpen((o) => !o)}
          className="w-14 h-14 rounded-2xl bf-btn-primary flex items-center justify-center shadow-2xl"
          aria-label="快速操作選單"
        >
          <Plus className={`w-6 h-6 transition-transform duration-200 ${fabOpen ? 'rotate-45' : ''}`} />
        </button>
      </div>

      {/* 各類功能 Modal */}
      <ItemFormModal
        isOpen={itemModalOpen}
        onClose={() => setItemModalOpen(false)}
        editingItem={editingItem}
        boxes={boxes}
        categories={categories.length ? categories : DEFAULT_CATEGORIES_SEED}
        locations={locations.length ? locations : DEFAULT_LOCATIONS_SEED}
        items={items}
        draft={itemDraft}
        onSaveDraft={setItemDraft}
        onClearDraft={() => setItemDraft(null)}
        onSubmit={handleSaveItem}
      />

      <BoxFormModal
        isOpen={boxModalOpen}
        onClose={() => setBoxModalOpen(false)}
        editingBox={editingBox}
        boxes={boxes}
        locations={locations.length ? locations : DEFAULT_LOCATIONS_SEED}
        boxCodePrefix={settings.boxCodePrefix}
        onSubmit={handleSaveBox}
      />

      <BoxDetailModal
        box={viewingBox}
        onClose={() => setViewingBoxId(null)}
        items={items}
        onUpdateStatus={handleUpdateBoxStatus}
        onPackItem={handleMoveItemToBox}
        onUnpackItem={(it) => handleMoveItemToBox(it, '')}
        onPrintList={(b) => setPrintPayload({ mode: 'list', title: `裝箱清單：${b.boxCode}`, boxes: [b] })}
        onPrintLabel={(b) => setPrintPayload({ mode: 'labels', title: `箱號標籤：${b.boxCode}`, boxes: [b] })}
      />

      <ScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        boxes={boxes}
        onFoundBox={(b) => setViewingBoxId(b.id)}
        addToast={addToast}
      />

      <PrintPreviewModal
        payload={printPayload}
        onClose={() => setPrintPayload(null)}
        items={items}
        systemName={settings.systemName || '箱序 BoxFlow'}
      />

      {/* 二次刪除確認 Modal */}
      <Modal
        isOpen={Boolean(deleteConfirm)}
        onClose={() => setDeleteConfirm(null)}
        title="確認刪除操作"
        maxWidth="max-w-md"
      >
        {deleteConfirm && (
          <div className="space-y-4">
            {deleteConfirm.type === 'item' && (
              <p className="text-sm">
                確定要永久刪除物品「<strong>{deleteConfirm.target.name}</strong>」嗎？此操作無法復原。
              </p>
            )}
            {deleteConfirm.type === 'box' && (
              <div className="space-y-2 text-sm">
                <p>
                  確定要刪除箱子「<strong>{deleteConfirm.target.boxCode} － {deleteConfirm.target.name}</strong>」嗎？
                </p>
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-600 dark:text-amber-400">
                  此箱目前包含 <strong>{items.filter((i) => i.boxId === deleteConfirm.target.id).length}</strong> 項物品。
                  為防止資料遺失，刪除箱子不會刪除物品，所有箱內物品將會自動移回「未裝箱」狀態。
                </div>
              </div>
            )}
            {deleteConfirm.type === 'location' && (
              <p className="text-sm">
                確定要刪除位置「<strong>{deleteConfirm.target.name}</strong>」嗎？
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteConfirm(null)} className="bf-btn-secondary px-4 py-2 rounded-xl text-sm">
                取消
              </button>
              <button
                onClick={executeDelete}
                className="px-5 py-2 rounded-xl text-sm font-bold bg-rose-500 text-white hover:bg-rose-600 transition"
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
