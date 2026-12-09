import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  Package,
  Box,
  Tags,
  Users,
  History,
  UserCircle,
  Settings,
  LogOut,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Eye,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  HelpCircle,
  Menu,
  Lock,
  Unlock,
  KeyRound,
  Image as ImageIcon,
  GripVertical,
  Layers,
  List,
  ArrowRightLeft,
  Shield,
  User,
  Check,
  ZoomIn,
  Cloud,
  RefreshCw,
  FolderOpen,
  Calendar,
  MapPin,
  FileText,
  ChevronRight
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Legend
} from 'recharts';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';

// ============================================================================
// 1. Firebase 初始化設定（嚴格遵守安全與路徑規範，並提供本地降級支援）
// ============================================================================
const appId = typeof __app_id !== 'undefined' ? __app_id : 'boxflow-default-app';
let firebaseApp = null;
let auth = null;
let db = null;
let isFirebaseEnabled = false;

try {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    const firebaseConfig = JSON.parse(__firebase_config);
    firebaseApp = initializeApp(firebaseConfig);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
    isFirebaseEnabled = true;
  }
} catch (error) {
  console.warn('Firebase 初始化略過，將使用本地記憶體模式運行：', error);
  isFirebaseEnabled = false;
}

// ============================================================================
// 2. 系統預設資料（分類、狀態、示範帳號與初始範例資料）
// ============================================================================
const DEFAULT_CATEGORIES = [
  { id: 'cat-1', name: '衣物用品', type: 'both', status: 'active', color: '#6366f1', createdAt: '2026-01-01T08:00:00Z' },
  { id: 'cat-2', name: '書籍文件', type: 'both', status: 'active', color: '#3b82f6', createdAt: '2026-01-01T08:00:00Z' },
  { id: 'cat-3', name: '電子產品', type: 'both', status: 'active', color: '#06b6d4', createdAt: '2026-01-01T08:00:00Z' },
  { id: 'cat-4', name: '廚房用品', type: 'both', status: 'active', color: '#10b981', createdAt: '2026-01-01T08:00:00Z' },
  { id: 'cat-5', name: '生活用品', type: 'both', status: 'active', color: '#f59e0b', createdAt: '2026-01-01T08:00:00Z' },
  { id: 'cat-6', name: '家具用品', type: 'both', status: 'active', color: '#8b5cf6', createdAt: '2026-01-01T08:00:00Z' },
  { id: 'cat-7', name: '易碎物品', type: 'both', status: 'active', color: '#ef4444', createdAt: '2026-01-01T08:00:00Z' },
  { id: 'cat-8', name: '貴重物品', type: 'both', status: 'active', color: '#ec4899', createdAt: '2026-01-01T08:00:00Z' },
  { id: 'cat-9', name: '其他', type: 'both', status: 'active', color: '#64748b', createdAt: '2026-01-01T08:00:00Z' }
];

const DEFAULT_ITEM_STATUSES = [
  { id: 'unpacked', name: '未打包', description: '尚未開始整理', color: 'slate', visible: true },
  { id: 'packing', name: '打包中', description: '正在整理或裝箱', color: 'amber', visible: true },
  { id: 'completed', name: '已完成', description: '已完成裝箱', color: 'emerald', visible: true },
  { id: 'pending', name: '待確認', description: '需要再次確認物品或數量', color: 'rose', visible: true }
];

const DEFAULT_BOX_STATUSES = [
  { id: 'not_started', name: '未開始', description: '尚未裝入物品', color: 'slate', visible: true },
  { id: 'packing', name: '裝箱中', description: '正在放入物品', color: 'amber', visible: true },
  { id: 'completed', name: '已完成', description: '物品已整理完成', color: 'blue', visible: true },
  { id: 'sealed', name: '已封箱', description: '已封箱，不再進行一般新增操作', color: 'emerald', visible: true }
];

const nowIso = () => new Date().toISOString();
const thisMonthPrefix = new Date().toISOString().slice(0, 7); // YYYY-MM

// ============================================================================
// 2.1 工具函式（日期格式化、自動編號、狀態標籤樣式、本地 SVG 圖片產生器與圖片壓縮）
// ============================================================================
const formatDate = (isoString) => {
  if (!isoString) return '-';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${yyyy}/${mm}/${dd} ${hh}:${min}`;
  } catch {
    return isoString;
  }
};

const generateNextId = (prefix, existingList = []) => {
  let maxNum = 0;
  existingList.forEach((item) => {
    const match = String(item.id || '').match(new RegExp(`^${prefix}-(\\d+)$`));
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  });
  return `${prefix}-${String(maxNum + 1).padStart(3, '0')}`;
};

const getStatusBadgeClasses = (color) => {
  switch (color) {
    case 'emerald':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'amber':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'blue':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'rose':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

// 產生零外部網路依賴的精緻立體插畫 Data URL（確保預設箱子與物品圖片 100% 載入）
const createIllustrationDataUrl = (title, subtitle, colorStart, colorEnd) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${colorStart}"/>
        <stop offset="100%" stop-color="${colorEnd}"/>
      </linearGradient>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="800" height="500" fill="url(#bg)"/>
    <rect width="800" height="500" fill="url(#grid)"/>
    <circle cx="680" cy="110" r="140" fill="rgba(255,255,255,0.07)"/>
    <circle cx="120" cy="420" r="110" fill="rgba(255,255,255,0.06)"/>
    <g transform="translate(400, 175)">
      <polygon points="0,-65 75,-25 75,55 0,95 -75,55 -75,-25" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.75)" stroke-width="3"/>
      <polyline points="-75,-25 0,15 75,-25" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="3"/>
      <line x1="0" y1="15" x2="0" y2="95" stroke="rgba(255,255,255,0.75)" stroke-width="3"/>
      <line x1="-37" y1="-45" x2="37" y2="-5" stroke="rgba(255,255,255,0.5)" stroke-width="2.5" stroke-dasharray="5,5"/>
    </g>
    <text x="400" y="335" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="bold" fill="#ffffff" text-anchor="middle">${title}</text>
    <text x="400" y="375" font-family="system-ui, -apple-system, sans-serif" font-size="18" fill="rgba(255,255,255,0.85)" text-anchor="middle">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const compressImageFile = (file) =>
  new Promise((resolve, reject) => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      reject(new Error('僅支援 JPG、JPEG、PNG、WEBP 格式'));
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('圖片讀取失敗'));
      img.src = event.target.result;
    };
    reader.onerror = () => reject(new Error('檔案讀取失敗'));
    reader.readAsDataURL(file);
  });

const DEFAULT_USERS = [
  {
    id: 'user-admin',
    name: '林管理 (系統管理者)',
    email: 'admin@boxflow.tw',
    password: 'admin123',
    role: 'admin',
    status: 'active',
    createdAt: '2026-01-05T09:00:00Z',
    updatedAt: '2026-01-05T09:00:00Z'
  },
  {
    id: 'user-01',
    name: '陳小明',
    email: 'user@boxflow.tw',
    password: 'user123',
    role: 'user',
    status: 'active',
    createdAt: '2026-02-10T10:30:00Z',
    updatedAt: '2026-02-10T10:30:00Z'
  },
  {
    id: 'user-02',
    name: '王美華',
    email: 'meihua@boxflow.tw',
    password: 'user123',
    role: 'user',
    status: 'active',
    createdAt: '2026-03-15T14:20:00Z',
    updatedAt: '2026-03-15T14:20:00Z'
  }
];

const DEFAULT_BOXES = [
  {
    id: 'BOX-001',
    boxName: '客廳電子設備箱',
    categoryId: 'cat-3',
    description: '放置路由器、線材與主機周邊設備，內層已鋪氣泡紙',
    location: '客廳靠牆區',
    status: 'sealed',
    images: [
      {
        id: 'img-box-001',
        name: 'BOX-001_客廳電子設備箱外觀.svg',
        url: createIllustrationDataUrl('BOX-001 客廳電子設備箱', '電子產品 ・ 客廳靠牆區（已封箱）', '#0891b2', '#1e3a8a'),
        uploadedBy: 'user-admin',
        uploadedByName: '林管理 (系統管理者)',
        uploadedAt: `${thisMonthPrefix}-02T09:18:00Z`
      }
    ],
    notes: '請勿重壓，怕潮濕',
    createdBy: 'user-admin',
    createdAt: `${thisMonthPrefix}-02T09:15:00Z`,
    updatedAt: `${thisMonthPrefix}-05T16:40:00Z`
  },
  {
    id: 'BOX-002',
    boxName: '秋冬衣物整理箱',
    categoryId: 'cat-1',
    description: '收納毛衣、厚外套與圍巾，使用真空壓縮袋',
    location: '主臥室衣櫃旁',
    status: 'packing',
    images: [
      {
        id: 'img-box-002',
        name: 'BOX-002_秋冬衣物整理箱外觀.svg',
        url: createIllustrationDataUrl('BOX-002 秋冬衣物整理箱', '衣物用品 ・ 主臥室衣櫃旁（裝箱中）', '#4f46e5', '#312e81'),
        uploadedBy: 'user-01',
        uploadedByName: '陳小明',
        uploadedAt: `${thisMonthPrefix}-03T11:05:00Z`
      }
    ],
    notes: '還差兩件羽絨外套未放入',
    createdBy: 'user-01',
    createdAt: `${thisMonthPrefix}-03T11:00:00Z`,
    updatedAt: `${thisMonthPrefix}-06T10:20:00Z`
  },
  {
    id: 'BOX-003',
    boxName: '廚房陶瓷餐具箱',
    categoryId: 'cat-7',
    description: '碗盤、馬克杯與玻璃保鮮盒',
    location: '廚房中島旁',
    status: 'completed',
    images: [
      {
        id: 'img-box-003',
        name: 'BOX-003_廚房陶瓷餐具箱外觀.svg',
        url: createIllustrationDataUrl('BOX-003 廚房陶瓷餐具箱', '易碎物品 ・ 廚房中島旁（已完成）', '#e11d48', '#881337'),
        uploadedBy: 'user-01',
        uploadedByName: '陳小明',
        uploadedAt: `${thisMonthPrefix}-04T14:35:00Z`
      }
    ],
    notes: '易碎物品！搬運請輕放並保持此面朝上',
    createdBy: 'user-01',
    createdAt: `${thisMonthPrefix}-04T14:30:00Z`,
    updatedAt: `${thisMonthPrefix}-07T15:00:00Z`
  },
  {
    id: 'BOX-004',
    boxName: '書房技術書籍與合約',
    categoryId: 'cat-2',
    description: '程式設計書籍、年度財務報表與重要合約資料夾',
    location: '書房書桌下',
    status: 'not_started',
    images: [
      {
        id: 'img-box-004',
        name: 'BOX-004_書房技術書籍與合約外觀.svg',
        url: createIllustrationDataUrl('BOX-004 書房技術書籍與合約', '書籍文件 ・ 書房書桌下（未開始）', '#2563eb', '#1e40af'),
        uploadedBy: 'user-admin',
        uploadedByName: '林管理 (系統管理者)',
        uploadedAt: `${thisMonthPrefix}-06T08:50:00Z`
      }
    ],
    notes: '重量較重，建議使用小箱分裝',
    createdBy: 'user-admin',
    createdAt: `${thisMonthPrefix}-06T08:45:00Z`,
    updatedAt: `${thisMonthPrefix}-06T08:45:00Z`
  }
];

const DEFAULT_ITEMS = [
  {
    id: 'ITEM-001',
    itemName: 'Wi-Fi 6 無線路由器組',
    categoryId: 'cat-3',
    description: '含主機、電源變壓器與兩條 Cat.6 網路線',
    quantity: 1,
    boxId: 'BOX-001',
    location: '客廳電視櫃',
    status: 'completed',
    images: [
      {
        id: 'img-item-001',
        name: 'WiFi6路由器.svg',
        url: createIllustrationDataUrl('ITEM-001 Wi-Fi 6 路由器', '電子產品 ・ 數量 1 件', '#0891b2', '#155e75'),
        uploadedBy: 'user-admin',
        uploadedByName: '林管理 (系統管理者)',
        uploadedAt: `${thisMonthPrefix}-02T09:22:00Z`
      }
    ],
    notes: '已貼標籤標示線材用途',
    order: 0,
    createdBy: 'user-admin',
    createdAt: `${thisMonthPrefix}-02T09:20:00Z`,
    updatedAt: `${thisMonthPrefix}-05T16:30:00Z`
  },
  {
    id: 'ITEM-002',
    itemName: '27吋螢幕電源與HDMI線材',
    categoryId: 'cat-3',
    description: '螢幕專用變壓器、DP線與HDMI線各一條',
    quantity: 3,
    boxId: 'BOX-001',
    location: '客廳書桌',
    status: 'completed',
    images: [
      {
        id: 'img-item-002',
        name: '螢幕電源與HDMI線材.svg',
        url: createIllustrationDataUrl('ITEM-002 螢幕電源與線材', '電子產品 ・ 數量 3 件', '#0284c7', '#075985'),
        uploadedBy: 'user-admin',
        uploadedByName: '林管理 (系統管理者)',
        uploadedAt: `${thisMonthPrefix}-02T10:12:00Z`
      }
    ],
    notes: '使用魔鬼氈束線帶綁妥',
    order: 1,
    createdBy: 'user-admin',
    createdAt: `${thisMonthPrefix}-02T10:10:00Z`,
    updatedAt: `${thisMonthPrefix}-05T16:35:00Z`
  },
  {
    id: 'ITEM-003',
    itemName: '羊毛針織毛衣組',
    categoryId: 'cat-1',
    description: '深藍、米白、灰色共五件冬季毛衣',
    quantity: 5,
    boxId: 'BOX-002',
    location: '主臥室',
    status: 'packing',
    images: [
      {
        id: 'img-item-003',
        name: '羊毛針織毛衣組.svg',
        url: createIllustrationDataUrl('ITEM-003 羊毛針織毛衣組', '衣物用品 ・ 數量 5 件', '#4f46e5', '#3730a3'),
        uploadedBy: 'user-01',
        uploadedByName: '陳小明',
        uploadedAt: `${thisMonthPrefix}-03T11:32:00Z`
      }
    ],
    notes: '已放入防潮包',
    order: 2,
    createdBy: 'user-01',
    createdAt: `${thisMonthPrefix}-03T11:30:00Z`,
    updatedAt: `${thisMonthPrefix}-06T10:15:00Z`
  },
  {
    id: 'ITEM-004',
    itemName: '手沖咖啡壺與陶瓷濾杯',
    categoryId: 'cat-7',
    description: '玻璃下壺與 V60 陶瓷濾杯，已層層包裹防撞泡棉',
    quantity: 2,
    boxId: 'BOX-003',
    location: '廚房流理台',
    status: 'completed',
    images: [
      {
        id: 'img-item-004',
        name: '手沖咖啡壺組.svg',
        url: createIllustrationDataUrl('ITEM-004 手沖咖啡壺組', '易碎物品 ・ 數量 2 件', '#e11d48', '#9f1239'),
        uploadedBy: 'user-01',
        uploadedByName: '陳小明',
        uploadedAt: `${thisMonthPrefix}-04T14:42:00Z`
      }
    ],
    notes: '易碎品務必注意',
    order: 3,
    createdBy: 'user-01',
    createdAt: `${thisMonthPrefix}-04T14:40:00Z`,
    updatedAt: `${thisMonthPrefix}-07T14:55:00Z`
  },
  {
    id: 'ITEM-005',
    itemName: '機械式鍵盤 (茶軸)',
    categoryId: 'cat-3',
    description: '藍牙雙模機械鍵盤，含原裝防塵蓋',
    quantity: 1,
    boxId: '',
    location: '書房桌面',
    status: 'unpacked',
    images: [
      {
        id: 'img-item-005',
        name: '機械式鍵盤.svg',
        url: createIllustrationDataUrl('ITEM-005 機械式鍵盤', '電子產品 ・ 尚未裝箱', '#0d9488', '#115e59'),
        uploadedBy: 'user-01',
        uploadedByName: '陳小明',
        uploadedAt: `${thisMonthPrefix}-07T09:05:00Z`
      }
    ],
    notes: '目前仍在使用中，搬遷前一天再打包',
    order: 4,
    createdBy: 'user-01',
    createdAt: `${thisMonthPrefix}-07T09:00:00Z`,
    updatedAt: `${thisMonthPrefix}-07T09:00:00Z`
  },
  {
    id: 'ITEM-006',
    itemName: '公司備用印章與保固卡資料夾',
    categoryId: 'cat-8',
    description: '內含家電保固卡、備份鑰匙與重要收據',
    quantity: 1,
    boxId: '',
    location: '書房抽屜',
    status: 'pending',
    images: [
      {
        id: 'img-item-006',
        name: '重要保固卡資料夾.svg',
        url: createIllustrationDataUrl('ITEM-006 保固卡資料夾', '貴重物品 ・ 待確認', '#db2777', '#831843'),
        uploadedBy: 'user-admin',
        uploadedByName: '林管理 (系統管理者)',
        uploadedAt: `${thisMonthPrefix}-08T13:18:00Z`
      }
    ],
    notes: '需再次核對是否漏掉冷氣保固書',
    order: 5,
    createdBy: 'user-admin',
    createdAt: `${thisMonthPrefix}-08T13:15:00Z`,
    updatedAt: `${thisMonthPrefix}-08T13:15:00Z`
  }
];

const DEFAULT_LOGS = [
  {
    id: 'LOG-001',
    userId: 'user-admin',
    userName: '林管理 (系統管理者)',
    action: '系統初始化',
    targetType: 'system',
    targetId: 'SYSTEM',
    description: '建立箱序 BoxFlow 預設分類、狀態與初始範例資料',
    createdAt: `${thisMonthPrefix}-01T08:00:00Z`
  },
  {
    id: 'LOG-002',
    userId: 'user-admin',
    userName: '林管理 (系統管理者)',
    action: '更新狀態',
    targetType: 'box',
    targetId: 'BOX-001',
    description: '將箱子「客廳電子設備箱」狀態更新為「已封箱」',
    createdAt: `${thisMonthPrefix}-05T16:40:00Z`
  },
  {
    id: 'LOG-003',
    userId: 'user-01',
    userName: '陳小明',
    action: '新增物品',
    targetType: 'item',
    targetId: 'ITEM-005',
    description: '新增物品「機械式鍵盤 (茶軸)」',
    createdAt: `${thisMonthPrefix}-07T09:00:00Z`
  }
];

// ============================================================================
// 4. 共用 UI 元件（安全圖片元件、Toast 提示、二次確認彈窗、圖片放大檢視器、圖片上傳元件）
// ============================================================================
const SafeImage = ({ src, alt, className, onClick, fallbackText }) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        onClick={onClick}
        className={`bg-gradient-to-br from-indigo-500 via-blue-600 to-slate-700 text-white flex flex-col items-center justify-center p-3 text-center select-none ${className}`}
      >
        <Box className="w-7 h-7 text-white/85 mb-1 shrink-0" />
        <span className="text-xs font-semibold leading-tight line-clamp-2 drop-shadow-xs">
          {fallbackText || alt || '箱序 BoxFlow'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || '圖片'}
      onClick={onClick}
      onError={() => setHasError(true)}
      className={className}
    />
  );
};

const ToastContainer = ({ toasts, removeToast }) => (
  <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
    {toasts.map((t) => (
      <div
        key={t.id}
        className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all animate-fade-in ${
          t.type === 'error'
            ? 'bg-rose-50 border-rose-200 text-rose-800'
            : t.type === 'warning'
            ? 'bg-amber-50 border-amber-200 text-amber-800'
            : 'bg-emerald-50 border-emerald-200 text-emerald-800'
        }`}
      >
        {t.type === 'error' ? (
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
        )}
        <span className="flex-1">{t.message}</span>
        <button onClick={() => removeToast(t.id)} className="text-slate-400 hover:text-slate-600 p-1">
          <X className="w-4 h-4" />
        </button>
      </div>
    ))}
  </div>
);

const ConfirmModal = ({ isOpen, title, message, confirmText = '確認刪除', danger = true, onConfirm, onCancel }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-100">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-full shrink-0 ${danger ? 'bg-rose-100 text-rose-600' : 'bg-indigo-100 text-indigo-600'}`}>
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-slate-900">{title}</h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-medium text-white rounded-xl transition-colors shadow-sm ${
              danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

const ImageLightbox = ({ image, onClose }) => {
  if (!image) return null;
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div className="relative max-w-4xl w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
        <SafeImage
          src={image.url}
          alt={image.name || '圖片預覽'}
          fallbackText={image.name || '圖片預覽'}
          className="max-h-[78vh] min-h-[260px] min-w-[300px] max-w-full rounded-xl shadow-2xl object-contain bg-slate-900"
        />
        <div className="mt-3 px-4 py-2 rounded-full bg-white/10 text-white/90 text-xs flex flex-wrap items-center gap-4 backdrop-blur-md">
          <span>上傳者：{image.uploadedByName || '系統使用者'}</span>
          <span>上傳時間：{formatDate(image.uploadedAt)}</span>
        </div>
      </div>
    </div>
  );
};

const MultiImageUploader = ({ images = [], onChange, currentUser, onToast, onPreview }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (images.length + files.length > 6) {
      onToast('單一項目最多可上傳 6 張圖片', 'warning');
      return;
    }

    setUploading(true);
    setProgress(15);

    const newImages = [];
    for (let i = 0; i < files.length; i++) {
      try {
        const dataUrl = await compressImageFile(files[i]);
        newImages.push({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: files[i].name,
          url: dataUrl,
          uploadedBy: currentUser?.id || 'unknown',
          uploadedByName: currentUser?.name || '使用者',
          uploadedAt: nowIso()
        });
        setProgress(Math.round(((i + 1) / files.length) * 100));
      } catch (err) {
        onToast(`${files[i].name}：${err.message}`, 'error');
      }
    }

    if (newImages.length > 0) {
      onChange([...images, ...newImages]);
      onToast(`成功上傳 ${newImages.length} 張圖片`, 'success');
    }

    setTimeout(() => {
      setUploading(false);
      setProgress(0);
    }, 300);

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemove = (imgId) => {
    onChange(images.filter((img) => img.id !== imgId));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-semibold text-slate-700">
          圖片紀錄 <span className="text-xs font-normal text-slate-400">(支援 JPG/PNG/WEBP，可拍照或選取多張，最多6張)</span>
        </label>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
          選擇 / 拍攝圖片
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          multiple
          onChange={handleFiles}
          className="hidden"
        />
      </div>

      {uploading && (
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
          <div
            className="bg-indigo-600 h-2 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {images.length > 0 ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {images.map((img) => (
            <div key={img.id} className="group relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
              <SafeImage
                src={img.url}
                alt={img.name}
                fallbackText={img.name}
                className="w-full h-full object-cover cursor-pointer transition-transform group-hover:scale-105"
                onClick={() => onPreview(img)}
              />
              <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/30 transition-colors flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => onPreview(img)}
                  className="p-1.5 bg-white/90 text-slate-700 rounded-lg hover:bg-white shadow-sm"
                  title="放大檢視"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(img.id)}
                  className="p-1.5 bg-rose-500 text-white rounded-lg hover:bg-rose-600 shadow-sm"
                  title="刪除圖片"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-200 hover:border-indigo-300 rounded-xl p-6 text-center cursor-pointer transition-colors bg-slate-50/50"
        >
          <ImageIcon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-500">點擊此處上傳物品或裝箱照片</p>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 5. 登入畫面元件（支援帳號密碼驗證、帳號停用檢查、快速體驗角色切換）
// ============================================================================
const LoginView = ({ users, onLogin, isCloudReady }) => {
  const [email, setEmail] = useState('admin@boxflow.tw');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      setError('找不到此帳號，請確認電子郵件是否正確');
      return;
    }
    if (found.password !== password) {
      setError('密碼錯誤，請重新輸入');
      return;
    }
    if (found.status !== 'active') {
      setError('此帳號已被系統管理者停用，請聯繫管理人員');
      return;
    }
    onLogin(found);
  };

  const quickFill = (role) => {
    setError('');
    if (role === 'admin') {
      setEmail('admin@boxflow.tw');
      setPassword('admin123');
    } else {
      setEmail('user@boxflow.tw');
      setPassword('user123');
    }
  };

  return (
    <div
      className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(circle at 18% 20%, rgba(79, 70, 229, 0.35), transparent 42%), radial-gradient(circle at 82% 80%, rgba(14, 165, 233, 0.25), transparent 45%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 100% 100%, 36px 36px, 36px 36px'
      }}
    >
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 bg-white rounded-3xl shadow-2xl overflow-hidden relative z-10">
        {/* 左側品牌視覺與立體裝箱背景圖層 */}
        <div className="relative bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-800 p-8 sm:p-10 text-white flex flex-col justify-between overflow-hidden">
          {/* 裝飾性立體紙箱與倉儲網格背景 SVG */}
          <svg
            className="absolute -right-10 -bottom-10 w-80 h-80 text-white/10 pointer-events-none select-none"
            viewBox="0 0 240 240"
            fill="none"
          >
            <path d="M120 20L210 70V170L120 220L30 170V70L120 20Z" stroke="currentColor" strokeWidth="4" fill="currentColor" fillOpacity="0.15" />
            <path d="M120 20V120M120 120L210 70M120 120L30 70M120 120V220" stroke="currentColor" strokeWidth="3.5" />
            <path d="M75 45L165 95" stroke="currentColor" strokeWidth="3" strokeDasharray="6 6" />
          </svg>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20">
                <Box className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">箱序 BoxFlow</h1>
                <p className="text-xs text-indigo-100">物品打包與裝箱管理系統</p>
              </div>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold leading-snug mb-4">
              讓每一次搬遷與倉儲整理，都井然有序。
            </h2>
            <p className="text-sm text-indigo-100/90 leading-relaxed mb-6">
              透過雲端裝箱紀錄、多圖外觀備份、即時狀態追蹤與權限管理，徹底告別物品遺失與找不到箱子的困擾。
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/15">
                <div className="font-semibold mb-0.5">物品有紀錄</div>
                <div className="text-indigo-100/80">自動編號與多圖存證</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/15">
                <div className="font-semibold mb-0.5">箱子有編號</div>
                <div className="text-indigo-100/80">箱內清單一目了然</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/15">
                <div className="font-semibold mb-0.5">狀態可追蹤</div>
                <div className="text-indigo-100/80">儀表板視覺化進度</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/15">
                <div className="font-semibold mb-0.5">管理有權限</div>
                <div className="text-indigo-100/80">角色分權與操作日誌</div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-8 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-indigo-100">
            <span className="flex items-center gap-1.5">
              <Cloud className="w-4 h-4" />
              {isCloudReady ? '雲端資料庫已連線' : '本地示範模式'}
            </span>
            <span>v1.0.0</span>
          </div>
        </div>

        {/* 右側登入表單 */}
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-slate-900">歡迎回來</h3>
            <p className="text-sm text-slate-500 mt-1">請登入您的帳號以進入管理平台</p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">帳號 (Email)</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@boxflow.tw"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">密碼</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="請輸入密碼"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-md shadow-indigo-200 transition-all text-sm mt-2"
            >
              登入系統
            </button>
          </form>

          {/* 快速測試帳號按鈕 */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-xs font-medium text-slate-400 mb-3 text-center">快速填入測試帳號</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => quickFill('admin')}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 text-xs font-medium text-slate-700 transition-colors"
              >
                <Shield className="w-4 h-4 text-indigo-600" />
                管理者帳號
              </button>
              <button
                type="button"
                onClick={() => quickFill('user')}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 text-xs font-medium text-slate-700 transition-colors"
              >
                <User className="w-4 h-4 text-emerald-600" />
                一般使用者
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 6. 系統儀表板模組（8項統計卡片 + 4種Recharts圖表 + 完成度進度條 + 最近新增）
// ============================================================================
const DashboardView = ({ items, boxes, categories, itemStatuses, boxStatuses, currentUser, onNavigate }) => {
  const isAdmin = currentUser.role === 'admin';
  const currentMonth = new Date().toISOString().slice(0, 7);

  // 統計項目計算
  const stats = useMemo(() => {
    const totalItems = items.length;
    const totalBoxes = boxes.length;
    const unpackedCount = items.filter((i) => i.status === 'unpacked').length;
    const packingCount = items.filter((i) => i.status === 'packing').length;
    const completedCount = items.filter((i) => i.status === 'completed').length;
    const pendingCount = items.filter((i) => i.status === 'pending').length;
    const monthItems = items.filter((i) => (i.createdAt || '').startsWith(currentMonth)).length;
    const monthCompletedBoxes = boxes.filter(
      (b) => (b.status === 'completed' || b.status === 'sealed') && (b.updatedAt || b.createdAt || '').startsWith(currentMonth)
    ).length;
    const completionRate = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

    return {
      totalItems,
      totalBoxes,
      unpackedCount,
      packingCount,
      completedCount,
      pendingCount,
      monthItems,
      monthCompletedBoxes,
      completionRate
    };
  }, [items, boxes, currentMonth]);

  // 圖表 1：物品分類比例圓餅圖
  const categoryPieData = useMemo(() => {
    const counts = {};
    items.forEach((item) => {
      counts[item.categoryId] = (counts[item.categoryId] || 0) + 1;
    });
    return categories
      .map((cat) => ({
        name: cat.name,
        value: counts[cat.id] || 0,
        color: cat.color || '#6366f1'
      }))
      .filter((d) => d.value > 0);
  }, [items, categories]);

  // 圖表 2：裝箱狀態統計圖
  const boxStatusData = useMemo(() => {
    return boxStatuses
      .filter((s) => s.visible)
      .map((s) => ({
        name: s.name,
        數量: boxes.filter((b) => b.status === s.id).length
      }));
  }, [boxes, boxStatuses]);

  // 圖表 3：每月打包數量趨勢圖（近6個月）
  const monthlyTrendData = useMemo(() => {
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = `${d.getMonth() + 1}月`;
      const added = items.filter((it) => (it.createdAt || '').startsWith(key)).length;
      const packed = items.filter((it) => it.status === 'completed' && (it.updatedAt || it.createdAt || '').startsWith(key)).length;
      months.push({ name: label, 新增物品: added, 完成打包: packed });
    }
    return months;
  }, [items]);

  // 圖表 4：各箱子物品數量統計
  const itemsPerBoxData = useMemo(() => {
    return boxes.slice(0, 8).map((b) => ({
      name: b.id,
      fullName: b.boxName,
      物品數: items.filter((i) => i.boxId === b.id).length
    }));
  }, [boxes, items]);

  const recentItems = useMemo(() => {
    return [...items]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
  }, [items]);

  const statCards = [
    { label: '物品總數', value: stats.totalItems, icon: Package, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: '已建立箱子總數', value: stats.totalBoxes, icon: Box, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: '尚未打包物品', value: stats.unpackedCount, icon: Clock, color: 'text-slate-600', bg: 'bg-slate-100' },
    { label: '打包中物品', value: stats.packingCount, icon: RefreshCw, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: '已完成打包物品', value: stats.completedCount, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: '待確認物品', value: stats.pendingCount, icon: HelpCircle, color: 'text-rose-600', bg: 'bg-rose-50' },
    { label: '本月新增物品', value: stats.monthItems, icon: Calendar, color: 'text-violet-600', bg: 'bg-violet-50' },
    { label: '本月完成裝箱', value: stats.monthCompletedBoxes, icon: Check, color: 'text-teal-600', bg: 'bg-teal-50' }
  ];

  return (
    <div className="space-y-6">
      {/* 頂部歡迎列與整體進度 */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {isAdmin ? '系統整體統計儀表板' : `${currentUser.name} 的個人打包儀表板`}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {isAdmin ? '即時掌握全平台所有物品、裝箱狀態與作業進度' : '即時掌握您建立的物品紀錄與裝箱完成比例'}
          </p>
        </div>
        <div className="w-full md:w-72 bg-slate-50 rounded-xl p-4 border border-slate-100">
          <div className="flex items-center justify-between text-sm mb-1.5">
            <span className="font-medium text-slate-700">打包完成比例</span>
            <span className="font-bold text-indigo-600">{stats.completionRate}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
          <p className="text-xs text-slate-400 mt-1.5">
            已完成 {stats.completedCount} / 共 {stats.totalItems} 件物品
          </p>
        </div>
      </div>

      {/* 8 項統計卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4"
            >
              <div className={`w-12 h-12 rounded-xl ${card.bg} ${card.color} flex items-center justify-center shrink-0`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 truncate">{card.label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-0.5">{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4 大圖表區 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 圖表 1: 物品分類比例圓餅圖 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 mb-4">物品分類比例</h3>
          <div className="h-64">
            {categoryPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {categoryPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">尚無物品分類資料</div>
            )}
          </div>
        </div>

        {/* 圖表 2: 裝箱狀態統計圖 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 mb-4">裝箱狀態統計</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={boxStatusData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="數量" fill="#4f46e5" radius={[8, 8, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 圖表 3: 每月打包數量趨勢圖 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 mb-4">每月打包數量趨勢</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAdded" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorPacked" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area type="monotone" dataKey="新增物品" stroke="#6366f1" fillOpacity={1} fill="url(#colorAdded)" />
                <Area type="monotone" dataKey="完成打包" stroke="#10b981" fillOpacity={1} fill="url(#colorPacked)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 圖表 4: 各箱子物品數量統計 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 mb-4">各箱子物品數量統計</h3>
          <div className="h-64">
            {itemsPerBoxData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={itemsPerBoxData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(val, name, props) => [`${val} 件`, props.payload.fullName]}
                  />
                  <Bar dataKey="物品數" fill="#0ea5e9" radius={[8, 8, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">尚無箱子資料</div>
            )}
          </div>
        </div>
      </div>

      {/* 最近新增物品列表 */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-800">最近新增物品紀錄</h3>
          <button
            onClick={() => onNavigate('items')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
          >
            查看全部 <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        {recentItems.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-500">
                  <th className="py-2.5 px-3 font-medium">編號</th>
                  <th className="py-2.5 px-3 font-medium">物品名稱</th>
                  <th className="py-2.5 px-3 font-medium">分類</th>
                  <th className="py-2.5 px-3 font-medium">所屬箱號</th>
                  <th className="py-2.5 px-3 font-medium">打包狀態</th>
                  <th className="py-2.5 px-3 font-medium">建立時間</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {recentItems.map((item) => {
                  const cat = categories.find((c) => c.id === item.categoryId);
                  const st = itemStatuses.find((s) => s.id === item.status);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 font-mono text-xs text-slate-500">{item.id}</td>
                      <td className="py-3 px-3 font-medium text-slate-800">{item.itemName}</td>
                      <td className="py-3 px-3 text-xs text-slate-600">{cat?.name || '未分類'}</td>
                      <td className="py-3 px-3">
                        {item.boxId ? (
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-mono text-xs font-medium">
                            {item.boxId}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">未裝箱</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadgeClasses(st?.color)}`}>
                          {st?.name || item.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500">{formatDate(item.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-400 text-center py-8">目前尚未建立任何物品資料</p>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 7. 物品資料管理模組（CRUD、搜尋篩選、分類分組、拖曳排序、詳細檢視、多圖上傳）
// ============================================================================
const ItemsView = ({
  items,
  allItemsForId,
  boxes,
  categories,
  itemStatuses,
  users,
  currentUser,
  onSaveItem,
  onDeleteItem,
  onReorderItems,
  onToast,
  onPreviewImage
}) => {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterBox, setFilterBox] = useState('all');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'grouped'

  // 彈窗狀態
  const [editingItem, setEditingItem] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [detailItem, setDetailItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // 拖曳排序狀態
  const [draggedItemId, setDraggedItemId] = useState(null);

  // 表單欄位
  const [formData, setFormData] = useState({
    itemName: '',
    categoryId: '',
    description: '',
    quantity: 1,
    boxId: '',
    location: '',
    status: 'unpacked',
    images: [],
    notes: ''
  });

  const activeCategories = categories.filter((c) => c.status === 'active');

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      itemName: '',
      categoryId: activeCategories[0]?.id || '',
      description: '',
      quantity: 1,
      boxId: '',
      location: '',
      status: 'unpacked',
      images: [],
      notes: ''
    });
    setIsFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      itemName: item.itemName,
      categoryId: item.categoryId,
      description: item.description || '',
      quantity: item.quantity || 1,
      boxId: item.boxId || '',
      location: item.location || '',
      status: item.status || 'unpacked',
      images: item.images || [],
      notes: item.notes || ''
    });
    setIsFormOpen(true);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.itemName.trim()) {
      onToast('請輸入物品名稱', 'error');
      return;
    }

    // 檢查目標箱子是否已封箱
    if (formData.boxId) {
      const targetBox = boxes.find((b) => b.id === formData.boxId);
      if (targetBox && targetBox.status === 'sealed' && (!editingItem || editingItem.boxId !== formData.boxId)) {
        onToast(`箱子 ${targetBox.id} 已封箱，無法放入新物品`, 'warning');
        return;
      }
    }

    const timestamp = nowIso();
    const payload = editingItem
      ? {
          ...editingItem,
          ...formData,
          quantity: Number(formData.quantity) || 1,
          updatedAt: timestamp
        }
      : {
          id: generateNextId('ITEM', allItemsForId),
          ...formData,
          quantity: Number(formData.quantity) || 1,
          order: allItemsForId.length,
          createdBy: currentUser.id,
          createdAt: timestamp,
          updatedAt: timestamp
        };

    onSaveItem(payload, !editingItem);
    setIsFormOpen(false);
  };

  // 篩選與排序後的物品
  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...items]
      .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999))
      .filter((item) => {
        if (filterCategory !== 'all' && item.categoryId !== filterCategory) return false;
        if (filterStatus !== 'all' && item.status !== filterStatus) return false;
        if (filterBox === 'unboxed' && item.boxId) return false;
        if (filterBox !== 'all' && filterBox !== 'unboxed' && item.boxId !== filterBox) return false;
        if (q) {
          const catName = categories.find((c) => c.id === item.categoryId)?.name || '';
          const match =
            item.itemName.toLowerCase().includes(q) ||
            item.id.toLowerCase().includes(q) ||
            catName.toLowerCase().includes(q) ||
            (item.location || '').toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      });
  }, [items, search, filterCategory, filterStatus, filterBox, categories]);

  // 依分類分組
  const groupedItems = useMemo(() => {
    const groups = {};
    filteredItems.forEach((item) => {
      const catId = item.categoryId || 'uncategorized';
      if (!groups[catId]) groups[catId] = [];
      groups[catId].push(item);
    });
    return groups;
  }, [filteredItems]);

  // 拖曳事件處理
  const handleDrop = (targetId) => {
    if (!draggedItemId || draggedItemId === targetId) return;
    const list = [...filteredItems];
    const fromIndex = list.findIndex((i) => i.id === draggedItemId);
    const toIndex = list.findIndex((i) => i.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;
    const [moved] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, moved);
    onReorderItems(list);
    setDraggedItemId(null);
  };

  const renderItemRow = (item) => {
    const cat = categories.find((c) => c.id === item.categoryId);
    const st = itemStatuses.find((s) => s.id === item.status);
    const creator = users.find((u) => u.id === item.createdBy);
    const thumb = item.images && item.images.length > 0 ? item.images[0] : null;

    return (
      <tr
        key={item.id}
        draggable={viewMode === 'list'}
        onDragStart={() => setDraggedItemId(item.id)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={() => handleDrop(item.id)}
        className={`hover:bg-slate-50/80 transition-colors ${draggedItemId === item.id ? 'opacity-40 bg-indigo-50' : ''}`}
      >
        {viewMode === 'list' && (
          <td className="py-3 pl-3 pr-1 w-8 text-slate-300 cursor-grab active:cursor-grabbing" title="拖曳排序">
            <GripVertical className="w-4 h-4" />
          </td>
        )}
        <td className="py-3 px-3">
          <div className="flex items-center gap-3">
            {thumb ? (
              <SafeImage
                src={thumb.url}
                alt={item.itemName}
                fallbackText={item.id}
                onClick={() => onPreviewImage(thumb)}
                className="w-11 h-11 rounded-xl object-cover border border-slate-200 cursor-pointer shrink-0 hover:opacity-90"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-400 shrink-0">
                <Package className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-slate-400">{item.id}</span>
                {item.images?.length > 1 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                    +{item.images.length}圖
                  </span>
                )}
              </div>
              <p className="font-semibold text-slate-800 truncate max-w-[180px] sm:max-w-[240px]">{item.itemName}</p>
            </div>
          </div>
        </td>
        <td className="py-3 px-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat?.color || '#64748b' }} />
            {cat?.name || '未分類'}
          </span>
        </td>
        <td className="py-3 px-3 text-sm font-medium text-slate-700">{item.quantity}</td>
        <td className="py-3 px-3">
          {item.boxId ? (
            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-mono text-xs font-semibold">
              {item.boxId}
            </span>
          ) : (
            <span className="text-xs text-slate-400">尚未指定</span>
          )}
        </td>
        <td className="py-3 px-3 text-xs text-slate-600">{item.location || '-'}</td>
        <td className="py-3 px-3">
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusBadgeClasses(st?.color)}`}>
            {st?.name || item.status}
          </span>
        </td>
        <td className="py-3 px-3 text-xs text-slate-500 hidden xl:table-cell">{creator?.name || '未知'}</td>
        <td className="py-3 px-3 text-right">
          <div className="flex items-center justify-end gap-1">
            <button
              onClick={() => setDetailItem(item)}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              title="查看詳細資料"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => openEditModal(item)}
              className="p-2 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
              title="編輯物品"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDeleteTarget(item)}
              className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              title="刪除物品"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-5">
      {/* 標題與新增按鈕 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">物品資料管理</h2>
          <p className="text-sm text-slate-500 mt-0.5">共 {filteredItems.length} 筆物品紀錄（列表模式支援拖曳排序）</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-white border border-slate-200 rounded-xl p-1 flex items-center">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <List className="w-3.5 h-3.5" /> 列表
            </button>
            <button
              onClick={() => setViewMode('grouped')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                viewMode === 'grouped' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> 依分類分組
            </button>
          </div>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" /> 新增物品
          </button>
        </div>
      </div>

      {/* 搜尋與多條件篩選列 */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜尋名稱、編號、分類或位置..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 outline-none"
        >
          <option value="all">所有分類</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 outline-none"
        >
          <option value="all">所有打包狀態</option>
          {itemStatuses.filter((s) => s.visible).map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <select
          value={filterBox}
          onChange={(e) => setFilterBox(e.target.value)}
          className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 outline-none"
        >
          <option value="all">所有箱號</option>
          <option value="unboxed">尚未裝箱</option>
          {boxes.map((b) => (
            <option key={b.id} value={b.id}>{b.id} - {b.boxName}</option>
          ))}
        </select>
      </div>

      {/* 物品內容顯示區 */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-700">找不到符合條件的物品</h3>
          <p className="text-sm text-slate-400 mt-1">請嘗試調整搜尋條件，或點擊右上角新增物品。</p>
        </div>
      ) : viewMode === 'list' ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs text-slate-500">
                  <th className="py-3 pl-3 pr-1 w-8"></th>
                  <th className="py-3 px-3 font-semibold">物品名稱 / 編號</th>
                  <th className="py-3 px-3 font-semibold">分類</th>
                  <th className="py-3 px-3 font-semibold">數量</th>
                  <th className="py-3 px-3 font-semibold">所屬箱號</th>
                  <th className="py-3 px-3 font-semibold">存放位置</th>
                  <th className="py-3 px-3 font-semibold">打包狀態</th>
                  <th className="py-3 px-3 font-semibold hidden xl:table-cell">建立人員</th>
                  <th className="py-3 px-3 font-semibold text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map(renderItemRow)}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedItems).map(([catId, groupList]) => {
            const cat = categories.find((c) => c.id === catId);
            return (
              <div key={catId} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-5 py-3 bg-slate-50/90 border-b border-slate-200/70 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat?.color || '#64748b' }} />
                    <h3 className="font-bold text-slate-800 text-sm">{cat?.name || '未分類'}</h3>
                  </div>
                  <span className="text-xs font-medium text-slate-500 bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
                    {groupList.length} 件物品
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <tbody className="divide-y divide-slate-100">
                      {groupList.map(renderItemRow)}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 新增 / 編輯物品彈窗 */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-8 overflow-hidden border border-slate-100">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-900">
                {editingItem ? `編輯物品 (${editingItem.id})` : '新增物品資料'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">物品名稱 *</label>
                  <input
                    type="text"
                    required
                    value={formData.itemName}
                    onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                    placeholder="例如：冬季厚外套、陶瓷馬克杯"
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">物品分類</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 outline-none"
                  >
                    {activeCategories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">物品數量</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">打包狀態</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 outline-none"
                  >
                    {itemStatuses.filter((s) => s.visible).map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">所屬箱號</label>
                  <select
                    value={formData.boxId}
                    onChange={(e) => setFormData({ ...formData, boxId: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 outline-none"
                  >
                    <option value="">尚未指定箱子</option>
                    {boxes.map((b) => (
                      <option key={b.id} value={b.id} disabled={b.status === 'sealed' && editingItem?.boxId !== b.id}>
                        {b.id} - {b.boxName} {b.status === 'sealed' ? '(已封箱)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">存放位置</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="例如：客廳、主臥室、倉庫"
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">物品描述</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="詳細記錄物品外觀、規格或配件..."
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">備註</label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="其他注意事項（如易碎、怕潮等）"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
                />
              </div>

              <MultiImageUploader
                images={formData.images}
                onChange={(imgs) => setFormData({ ...formData, images: imgs })}
                currentUser={currentUser}
                onToast={onToast}
                onPreview={onPreviewImage}
              />

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
                >
                  {editingItem ? '儲存變更' : '建立物品'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 物品詳細資料檢視彈窗 */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-100">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div>
                <span className="font-mono text-xs text-indigo-600 font-semibold">{detailItem.id}</span>
                <h3 className="text-lg font-bold text-slate-900">{detailItem.itemName}</h3>
              </div>
              <button onClick={() => setDetailItem(null)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-sm">
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl">
                <div>
                  <span className="text-xs text-slate-400 block">物品分類</span>
                  <span className="font-semibold text-slate-800">
                    {categories.find((c) => c.id === detailItem.categoryId)?.name || '未分類'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">打包狀態</span>
                  <span className="font-semibold text-slate-800">
                    {itemStatuses.find((s) => s.id === detailItem.status)?.name || detailItem.status}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">所屬箱號</span>
                  <span className="font-semibold text-indigo-600 font-mono">
                    {detailItem.boxId || '尚未裝箱'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">數量 / 位置</span>
                  <span className="font-semibold text-slate-800">
                    {detailItem.quantity} 件 ・ {detailItem.location || '未標註'}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase mb-1">物品描述</h4>
                <p className="text-slate-700 leading-relaxed">{detailItem.description || '無詳細說明'}</p>
              </div>

              {detailItem.notes && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase mb-1">備註</h4>
                  <p className="text-amber-800 bg-amber-50 border border-amber-200/70 rounded-xl p-3 text-xs">
                    {detailItem.notes}
                  </p>
                </div>
              )}

              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase mb-2">
                  物品圖片 ({detailItem.images?.length || 0})
                </h4>
                {detailItem.images?.length > 0 ? (
                  <div className="grid grid-cols-3 gap-3">
                    {detailItem.images.map((img) => (
                      <SafeImage
                        key={img.id}
                        src={img.url}
                        alt={img.name}
                        fallbackText={detailItem.itemName}
                        onClick={() => onPreviewImage(img)}
                        className="aspect-square w-full object-cover rounded-xl border border-slate-200 cursor-pointer hover:opacity-90"
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">尚未上傳圖片</p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs text-slate-400 flex flex-wrap justify-between gap-2">
                <span>建立人員：{users.find((u) => u.id === detailItem.createdBy)?.name || '未知'}</span>
                <span>建立：{formatDate(detailItem.createdAt)}</span>
                <span>更新：{formatDate(detailItem.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 刪除確認彈窗 */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="確定要刪除此物品嗎？"
        message={`刪除「${deleteTarget?.itemName} (${deleteTarget?.id})」後將無法復原，並會同步記錄於系統操作日誌。`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteItem(deleteTarget);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};

// ============================================================================
// 8. 裝箱管理模組（卡片顯示、新增/編輯/刪除箱子、箱內物品加入與移出、圖片檢視）
// ============================================================================
const BoxesView = ({
  boxes,
  allBoxesForId,
  items,
  categories,
  boxStatuses,
  itemStatuses,
  users,
  currentUser,
  onSaveBox,
  onDeleteBox,
  onAssignItemToBox,
  onToast,
  onPreviewImage
}) => {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBox, setEditingBox] = useState(null);
  const [activeBoxDetail, setActiveBoxDetail] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedItemToAdd, setSelectedItemToAdd] = useState('');

  const [formData, setFormData] = useState({
    boxName: '',
    categoryId: '',
    description: '',
    location: '',
    status: 'not_started',
    images: [],
    notes: ''
  });

  const activeCategories = categories.filter((c) => c.status === 'active');

  const openCreateModal = () => {
    setEditingBox(null);
    setFormData({
      boxName: '',
      categoryId: activeCategories[0]?.id || '',
      description: '',
      location: '',
      status: 'not_started',
      images: [],
      notes: ''
    });
    setIsFormOpen(true);
  };

  const openEditModal = (box, e) => {
    if (e) e.stopPropagation();
    setEditingBox(box);
    setFormData({
      boxName: box.boxName,
      categoryId: box.categoryId,
      description: box.description || '',
      location: box.location || '',
      status: box.status || 'not_started',
      images: box.images || [],
      notes: box.notes || ''
    });
    setIsFormOpen(true);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.boxName.trim()) {
      onToast('請輸入箱子名稱', 'error');
      return;
    }
    const timestamp = nowIso();
    const payload = editingBox
      ? { ...editingBox, ...formData, updatedAt: timestamp }
      : {
          id: generateNextId('BOX', allBoxesForId),
          ...formData,
          createdBy: currentUser.id,
          createdAt: timestamp,
          updatedAt: timestamp
        };
    onSaveBox(payload, !editingBox);
    setIsFormOpen(false);
  };

  const filteredBoxes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return boxes.filter((box) => {
      if (filterCategory !== 'all' && box.categoryId !== filterCategory) return false;
      if (filterStatus !== 'all' && box.status !== filterStatus) return false;
      if (q) {
        const boxItems = items.filter((i) => i.boxId === box.id);
        const matchBox =
          box.id.toLowerCase().includes(q) ||
          box.boxName.toLowerCase().includes(q) ||
          (box.description || '').toLowerCase().includes(q) ||
          (box.location || '').toLowerCase().includes(q);
        const matchItem = boxItems.some((i) => i.itemName.toLowerCase().includes(q));
        if (!matchBox && !matchItem) return false;
      }
      return true;
    });
  }, [boxes, items, search, filterCategory, filterStatus]);

  // 取得目前開啟詳細檢視的即時箱子物件
  const currentDetailBox = activeBoxDetail ? boxes.find((b) => b.id === activeBoxDetail.id) : null;
  const detailBoxItems = currentDetailBox ? items.filter((i) => i.boxId === currentDetailBox.id) : [];
  const availableItemsToAdd = currentDetailBox ? items.filter((i) => i.boxId !== currentDetailBox.id) : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">裝箱管理</h2>
          <p className="text-sm text-slate-500 mt-0.5">以箱子為單位管理物品清單，點擊卡片即可管理箱內物品</p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> 新增箱子
        </button>
      </div>

      {/* 搜尋與篩選 */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜尋箱號、名稱或箱內物品..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 outline-none"
        >
          <option value="all">所有箱子分類</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 outline-none"
        >
          <option value="all">所有箱子狀態</option>
          {boxStatuses.filter((s) => s.visible).map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      {/* 箱子卡片網格 */}
      {filteredBoxes.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center">
          <Box className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-700">尚無符合條件的箱子</h3>
          <p className="text-sm text-slate-400 mt-1">點擊右上角「新增箱子」開始建立裝箱紀錄。</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredBoxes.map((box) => {
            const cat = categories.find((c) => c.id === box.categoryId);
            const st = boxStatuses.find((s) => s.id === box.status);
            const boxItems = items.filter((i) => i.boxId === box.id);
            const cover = box.images && box.images.length > 0 ? box.images[0] : null;

            return (
              <div
                key={box.id}
                onClick={() => {
                  setActiveBoxDetail(box);
                  setSelectedItemToAdd('');
                }}
                className="group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all overflow-hidden cursor-pointer flex flex-col"
              >
                {/* 封面圖或佔位 */}
                <div className="h-40 bg-slate-100 relative overflow-hidden flex items-center justify-center">
                  {cover ? (
                    <SafeImage
                      src={cover.url}
                      alt={box.boxName}
                      fallbackText={`${box.id} ${box.boxName}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-100 to-indigo-50/60 flex flex-col items-center justify-center text-slate-400">
                      <Box className="w-11 h-11 text-indigo-300" />
                      <span className="text-xs mt-1.5 font-medium text-slate-500">尚未上傳箱子外觀照</span>
                    </div>
                  )}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-900/75 text-white font-mono text-xs font-bold backdrop-blur-sm">
                      {box.id}
                    </span>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold border shadow-sm ${getStatusBadgeClasses(st?.color)}`}>
                      {st?.name || box.status}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => openEditModal(box, e)}
                      className="p-1.5 bg-white/95 text-slate-700 hover:text-amber-600 rounded-lg shadow-sm"
                      title="編輯箱子"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(box);
                      }}
                      className="p-1.5 bg-white/95 text-slate-700 hover:text-rose-600 rounded-lg shadow-sm"
                      title="刪除箱子"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 卡片資訊 */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-bold text-slate-900 text-base truncate">{box.boxName}</h3>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2 min-h-[2rem]">
                      {box.description || '無箱子說明'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {box.location || '未標註'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Tags className="w-3.5 h-3.5 text-slate-400" />
                        {cat?.name || '未分類'}
                      </span>
                    </div>
                    <span className="font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                      {boxItems.length} 件物品
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 新增 / 編輯箱子彈窗 */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-8 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-900">
                {editingBox ? `編輯箱子 (${editingBox.id})` : '建立新箱子'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">箱子名稱 *</label>
                  <input
                    type="text"
                    required
                    value={formData.boxName}
                    onChange={(e) => setFormData({ ...formData, boxName: e.target.value })}
                    placeholder="例如：主臥冬季衣物箱"
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">箱子分類</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 outline-none"
                  >
                    {activeCategories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">箱子狀態</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 outline-none"
                  >
                    {boxStatuses.filter((s) => s.visible).map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">存放位置</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="例如：客廳入口、倉庫A架"
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">箱子說明</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="箱子用途及主要內容物說明..."
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">特殊注意事項 (備註)</label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="例如：此面朝上、易碎勿壓"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
                />
              </div>

              <MultiImageUploader
                images={formData.images}
                onChange={(imgs) => setFormData({ ...formData, images: imgs })}
                currentUser={currentUser}
                onToast={onToast}
                onPreview={onPreviewImage}
              />

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
                >
                  {editingBox ? '儲存變更' : '建立箱子'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 箱子詳細內容與物品清單管理彈窗 */}
      {currentDetailBox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden flex flex-col max-h-[88vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-mono text-xs font-bold">
                  {currentDetailBox.id}
                </span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{currentDetailBox.boxName}</h3>
                  <p className="text-xs text-slate-500">
                    存放位置：{currentDetailBox.location || '未標註'} ・ 建立者：{users.find((u) => u.id === currentDetailBox.createdBy)?.name || '未知'}
                  </p>
                </div>
              </div>
              <button onClick={() => setActiveBoxDetail(null)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* 箱子外觀圖片 */}
              {currentDetailBox.images?.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase mb-2">箱子外觀照片</h4>
                  <div className="flex gap-3 overflow-x-auto pb-1">
                    {currentDetailBox.images.map((img) => (
                      <SafeImage
                        key={img.id}
                        src={img.url}
                        alt={img.name}
                        fallbackText={currentDetailBox.boxName}
                        onClick={() => onPreviewImage(img)}
                        className="w-28 h-24 rounded-xl object-cover border border-slate-200 cursor-pointer shrink-0 hover:opacity-90"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* 加入物品到此箱子 */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/70">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <ArrowRightLeft className="w-4 h-4 text-indigo-600" />
                    將物品加入此箱子
                  </h4>
                  {currentDetailBox.status === 'sealed' && (
                    <span className="text-xs text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full font-medium">
                      已封箱（鎖定新增）
                    </span>
                  )}
                </div>
                {currentDetailBox.status === 'sealed' ? (
                  <p className="text-xs text-slate-500">此箱子目前為「已封箱」狀態，如需放入新物品請先編輯箱子狀態。</p>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={selectedItemToAdd}
                      onChange={(e) => setSelectedItemToAdd(e.target.value)}
                      className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white outline-none"
                    >
                      <option value="">選擇要放入此箱子的物品...</option>
                      {availableItemsToAdd.map((it) => (
                        <option key={it.id} value={it.id}>
                          {it.id} - {it.itemName} {it.boxId ? `(目前於 ${it.boxId})` : '(尚未裝箱)'}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!selectedItemToAdd}
                      onClick={() => {
                        if (selectedItemToAdd) {
                          onAssignItemToBox(selectedItemToAdd, currentDetailBox.id);
                          setSelectedItemToAdd('');
                        }
                      }}
                      className="px-4 py-2 bg-indigo-600 disabled:bg-slate-300 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors"
                    >
                      加入箱子
                    </button>
                  </div>
                )}
              </div>

              {/* 箱內物品清單 */}
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-3">
                  箱內物品清單 ({detailBoxItems.length} 件)
                </h4>
                {detailBoxItems.length === 0 ? (
                  <div className="text-center py-8 bg-slate-50/70 rounded-xl border border-dashed border-slate-200 text-sm text-slate-400">
                    此箱子目前尚未裝入任何物品
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {detailBoxItems.map((it) => {
                      const st = itemStatuses.find((s) => s.id === it.status);
                      return (
                        <div
                          key={it.id}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200/80 hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {it.images?.[0] ? (
                              <SafeImage
                                src={it.images[0].url}
                                alt={it.itemName}
                                fallbackText={it.id}
                                onClick={() => onPreviewImage(it.images[0])}
                                className="w-12 h-12 rounded-lg object-cover border border-slate-200 cursor-pointer shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                                <Package className="w-5 h-5" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs text-slate-400">{it.id}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${getStatusBadgeClasses(st?.color)}`}>
                                  {st?.name}
                                </span>
                              </div>
                              <p className="font-semibold text-slate-800 text-sm truncate">{it.itemName}</p>
                              <p className="text-xs text-slate-400">數量：{it.quantity}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => onAssignItemToBox(it.id, '')}
                            className="px-3 py-1.5 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors shrink-0"
                          >
                            移出箱子
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 刪除確認彈窗 */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="確定要刪除此箱子嗎？"
        message={`刪除「${deleteTarget?.boxName} (${deleteTarget?.id})」後，箱內原有物品將會變為「尚未裝箱」狀態。`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteBox(deleteTarget);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};

// ============================================================================
// 9. 分類與狀態管理模組（僅管理者可用）
// ============================================================================
const CategoriesAndStatusView = ({
  categories,
  itemStatuses,
  boxStatuses,
  onSaveCategory,
  onDeleteCategory,
  onUpdateStatuses,
  onToast
}) => {
  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState('#6366f1');
  const [editingCat, setEditingCat] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleCatSubmit = (e) => {
    e.preventDefault();
    if (!catName.trim()) {
      onToast('請輸入分類名稱', 'error');
      return;
    }
    if (editingCat) {
      onSaveCategory({ ...editingCat, name: catName.trim(), color: catColor }, false);
      setEditingCat(null);
    } else {
      onSaveCategory(
        {
          id: `cat-${Date.now()}`,
          name: catName.trim(),
          type: 'both',
          status: 'active',
          color: catColor,
          createdAt: nowIso()
        },
        true
      );
    }
    setCatName('');
    setCatColor('#6366f1');
  };

  const handleStatusChange = (type, id, field, value) => {
    if (type === 'item') {
      const updated = itemStatuses.map((s) => (s.id === id ? { ...s, [field]: value } : s));
      onUpdateStatuses('item', updated);
    } else {
      const updated = boxStatuses.map((s) => (s.id === id ? { ...s, [field]: value } : s));
      onUpdateStatuses('box', updated);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">分類與狀態管理</h2>
        <p className="text-sm text-slate-500 mt-0.5">管理者可自訂物品分類、打包狀態名稱與顯示設定</p>
      </div>

      {/* 物品分類管理 */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-5">
        <h3 className="text-base font-bold text-slate-800">物品與箱子分類管理</h3>

        <form onSubmit={handleCatSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="輸入新分類名稱..."
            className="flex-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
          />
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-500">代表色：</label>
            <input
              type="color"
              value={catColor}
              onChange={(e) => setCatColor(e.target.value)}
              className="w-10 h-9 rounded-lg border border-slate-200 cursor-pointer p-0.5"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            {editingCat ? '儲存分類' : '新增分類'}
          </button>
          {editingCat && (
            <button
              type="button"
              onClick={() => {
                setEditingCat(null);
                setCatName('');
              }}
              className="px-4 py-2 bg-slate-100 text-slate-600 text-sm font-medium rounded-xl"
            >
              取消
            </button>
          )}
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/80 hover:border-indigo-200 bg-slate-50/40"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: cat.color || '#6366f1' }} />
                <span className="font-semibold text-sm text-slate-800">{cat.name}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setEditingCat(cat);
                    setCatName(cat.name);
                    setCatColor(cat.color || '#6366f1');
                  }}
                  className="p-1.5 text-slate-400 hover:text-amber-600 rounded-lg"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteTarget(cat)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 狀態設定 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 物品打包狀態 */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-800">物品打包狀態設定</h3>
          <div className="space-y-3">
            {itemStatuses.map((st) => (
              <div key={st.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                <input
                  type="text"
                  value={st.name}
                  onChange={(e) => handleStatusChange('item', st.id, 'name', e.target.value)}
                  className="w-28 px-2.5 py-1.5 text-sm font-semibold border border-slate-200 rounded-lg bg-white"
                />
                <input
                  type="text"
                  value={st.description}
                  onChange={(e) => handleStatusChange('item', st.id, 'description', e.target.value)}
                  className="flex-1 px-2.5 py-1.5 text-xs text-slate-600 border border-slate-200 rounded-lg bg-white"
                />
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={st.visible}
                    onChange={(e) => handleStatusChange('item', st.id, 'visible', e.target.checked)}
                    className="rounded text-indigo-600"
                  />
                  顯示
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* 箱子狀態 */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-800">箱子狀態設定</h3>
          <div className="space-y-3">
            {boxStatuses.map((st) => (
              <div key={st.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                <input
                  type="text"
                  value={st.name}
                  onChange={(e) => handleStatusChange('box', st.id, 'name', e.target.value)}
                  className="w-28 px-2.5 py-1.5 text-sm font-semibold border border-slate-200 rounded-lg bg-white"
                />
                <input
                  type="text"
                  value={st.description}
                  onChange={(e) => handleStatusChange('box', st.id, 'description', e.target.value)}
                  className="flex-1 px-2.5 py-1.5 text-xs text-slate-600 border border-slate-200 rounded-lg bg-white"
                />
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={st.visible}
                    onChange={(e) => handleStatusChange('box', st.id, 'visible', e.target.checked)}
                    className="rounded text-indigo-600"
                  />
                  顯示
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="確定要刪除此分類嗎？"
        message={`即將刪除分類「${deleteTarget?.name}」，已套用此分類的物品將會顯示為未分類。`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteCategory(deleteTarget);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};

// ============================================================================
// 10. 使用者管理模組（僅管理者可用：新增、編輯、角色修改、啟用停用、重設密碼、查看紀錄）
// ============================================================================
const UsersManagementView = ({ users, items, boxes, currentUser, onSaveUser, onToast }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [inspectUser, setInspectUser] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
    status: 'active'
  });

  const openCreate = () => {
    setEditingUser(null);
    setFormData({ name: '', email: '', password: 'user123', role: 'user', status: 'active' });
    setIsModalOpen(true);
  };

  const openEdit = (u) => {
    setEditingUser(u);
    setFormData({ name: u.name, email: u.email, password: u.password, role: u.role, status: u.status });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      onToast('請填寫完整的名稱與 Email', 'error');
      return;
    }
    const dup = users.find(
      (u) => u.email.toLowerCase() === formData.email.trim().toLowerCase() && u.id !== editingUser?.id
    );
    if (dup) {
      onToast('此 Email 帳號已存在', 'error');
      return;
    }
    const ts = nowIso();
    const payload = editingUser
      ? { ...editingUser, ...formData, updatedAt: ts }
      : {
          id: `user-${Date.now()}`,
          ...formData,
          createdAt: ts,
          updatedAt: ts
        };
    onSaveUser(payload, !editingUser);
    setIsModalOpen(false);
  };

  const toggleStatus = (u) => {
    if (u.id === currentUser.id) {
      onToast('無法停用目前正在使用的管理者帳號', 'warning');
      return;
    }
    onSaveUser({ ...u, status: u.status === 'active' ? 'disabled' : 'active', updatedAt: nowIso() }, false);
  };

  const resetPassword = (u) => {
    onSaveUser({ ...u, password: 'boxflow123', updatedAt: nowIso() }, false);
    onToast(`已將 ${u.name} 的密碼重設為 boxflow123`, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">使用者帳號管理</h2>
          <p className="text-sm text-slate-500 mt-0.5">管理所有平台成員角色權限、帳號狀態與檢視個別紀錄</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> 新增使用者
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/80 text-xs text-slate-500">
                <th className="py-3 px-4 font-semibold">使用者</th>
                <th className="py-3 px-4 font-semibold">角色權限</th>
                <th className="py-3 px-4 font-semibold">狀態</th>
                <th className="py-3 px-4 font-semibold">建立物品 / 箱子</th>
                <th className="py-3 px-4 font-semibold">建立日期</th>
                <th className="py-3 px-4 font-semibold text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {users.map((u) => {
                const uItems = items.filter((i) => i.createdBy === u.id).length;
                const uBoxes = boxes.filter((b) => b.createdBy === u.id).length;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{u.name}</div>
                      <div className="text-xs text-slate-400">{u.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          u.role === 'admin'
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {u.role === 'admin' ? <Shield className="w-3 h-3" /> : <User className="w-3 h-3" />}
                        {u.role === 'admin' ? '管理者' : '一般使用者'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          u.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {u.status === 'active' ? '啟用中' : '已停用'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <button
                        onClick={() => setInspectUser(u)}
                        className="text-indigo-600 hover:underline font-medium"
                      >
                        {uItems} 物品 / {uBoxes} 箱子
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEdit(u)}
                          className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                          title="編輯資料與角色"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => resetPassword(u)}
                          className="p-2 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg"
                          title="重設密碼為 boxflow123"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => toggleStatus(u)}
                          className={`p-2 rounded-lg ${
                            u.status === 'active'
                              ? 'text-slate-500 hover:text-rose-600 hover:bg-rose-50'
                              : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={u.status === 'active' ? '停用帳號' : '啟用帳號'}
                        >
                          {u.status === 'active' ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 新增 / 編輯使用者彈窗 */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingUser ? '編輯使用者資料' : '新增使用者帳號'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">姓名 *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Email 帳號 *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                />
              </div>
              {!editingUser && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">初始密碼 *</label>
                  <input
                    type="text"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">角色權限</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white outline-none"
                  >
                    <option value="user">一般使用者</option>
                    <option value="admin">管理者</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">帳號狀態</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white outline-none"
                  >
                    <option value="active">啟用</option>
                    <option value="disabled">停用</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl"
                >
                  儲存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 檢視個別使用者建立的物品與箱子紀錄 */}
      {inspectUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[82vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-base font-bold text-slate-900">{inspectUser.name} 的建立紀錄</h3>
                <p className="text-xs text-slate-500">{inspectUser.email}</p>
              </div>
              <button onClick={() => setInspectUser(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              <div>
                <h4 className="font-bold text-slate-800 mb-2">建立的箱子 ({boxes.filter((b) => b.createdBy === inspectUser.id).length})</h4>
                <div className="space-y-1.5">
                  {boxes.filter((b) => b.createdBy === inspectUser.id).map((b) => (
                    <div key={b.id} className="flex justify-between p-2.5 bg-slate-50 rounded-lg text-xs">
                      <span className="font-semibold text-slate-700">{b.id} - {b.boxName}</span>
                      <span className="text-slate-400">{b.location || '-'}</span>
                    </div>
                  ))}
                  {boxes.filter((b) => b.createdBy === inspectUser.id).length === 0 && (
                    <p className="text-xs text-slate-400">無箱子紀錄</p>
                  )}
                </div>
              </div>
              <div>
                <h4 className="font-bold text-slate-800 mb-2">建立的物品 ({items.filter((i) => i.createdBy === inspectUser.id).length})</h4>
                <div className="space-y-1.5">
                  {items.filter((i) => i.createdBy === inspectUser.id).map((i) => (
                    <div key={i.id} className="flex justify-between p-2.5 bg-slate-50 rounded-lg text-xs">
                      <span className="font-semibold text-slate-700">{i.id} - {i.itemName} (x{i.quantity})</span>
                      <span className="font-mono text-indigo-600">{i.boxId || '未裝箱'}</span>
                    </div>
                  ))}
                  {items.filter((i) => i.createdBy === inspectUser.id).length === 0 && (
                    <p className="text-xs text-slate-400">無物品紀錄</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 11. 操作紀錄模組（管理者可查全系統，個人檔案可查個人紀錄）
// ============================================================================
const ActivityLogsView = ({ logs }) => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...logs]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .filter((l) => {
        if (filterType !== 'all' && l.targetType !== filterType) return false;
        if (q) {
          return (
            (l.description || '').toLowerCase().includes(q) ||
            (l.userName || '').toLowerCase().includes(q) ||
            (l.action || '').toLowerCase().includes(q)
          );
        }
        return true;
      });
  }, [logs, search, filterType]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">系統操作紀錄</h2>
        <p className="text-sm text-slate-500 mt-0.5">完整追蹤系統內的新增、修改、刪除與裝箱異動歷程</p>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜尋操作者、動作或內容說明..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white outline-none"
        >
          <option value="all">所有模組</option>
          <option value="item">物品管理</option>
          <option value="box">裝箱管理</option>
          <option value="category">分類與狀態</option>
          <option value="user">使用者帳號</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filtered.map((log) => (
            <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/70">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-slate-800">{log.userName}</span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-medium">
                      {log.action}
                    </span>
                    <span className="font-mono text-xs text-slate-400">{log.targetId}</span>
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">{log.description}</p>
                </div>
              </div>
              <span className="text-xs text-slate-400 shrink-0 pl-11 sm:pl-0">{formatDate(log.createdAt)}</span>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="p-10 text-center text-sm text-slate-400">尚無符合條件的操作紀錄</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 12. 個人資料與密碼修改模組（支援修改姓名、修改密碼、查看個人打包進度與紀錄）
// ============================================================================
const ProfileView = ({ currentUser, myItems, myBoxes, myLogs, onUpdateProfile, onToast }) => {
  const [name, setName] = useState(currentUser.name);
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  const completedCount = myItems.filter((i) => i.status === 'completed').length;
  const progress = myItems.length > 0 ? Math.round((completedCount / myItems.length) * 100) : 0;

  const handleSaveName = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      onToast('名稱不得為空', 'error');
      return;
    }
    onUpdateProfile({ ...currentUser, name: name.trim(), updatedAt: nowIso() }, '已更新個人名稱');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (oldPwd !== currentUser.password) {
      onToast('目前密碼輸入錯誤', 'error');
      return;
    }
    if (newPwd.length < 4) {
      onToast('新密碼長度至少需 4 個字元', 'error');
      return;
    }
    if (newPwd !== confirmPwd) {
      onToast('兩次輸入的新密碼不一致', 'error');
      return;
    }
    onUpdateProfile({ ...currentUser, password: newPwd, updatedAt: nowIso() }, '登入密碼已成功更新');
    setOldPwd('');
    setNewPwd('');
    setConfirmPwd('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">個人資料管理</h2>
        <p className="text-sm text-slate-500 mt-0.5">檢視個人打包進度、修改顯示名稱與登入密碼</p>
      </div>

      {/* 個人打包概況卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <p className="text-xs text-slate-500">個人建立物品</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{myItems.length} 件</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <p className="text-xs text-slate-500">個人建立箱子</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{myBoxes.length} 箱</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-500">個人打包完成度</span>
            <span className="font-bold text-indigo-600">{progress}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5">
            <div className="bg-indigo-600 h-2.5 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 基本資料修改 */}
        <form onSubmit={handleSaveName} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-800">基本資料</h3>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">登入帳號 (Email)</label>
            <input
              type="text"
              disabled
              value={currentUser.email}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 text-slate-500 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">系統角色</label>
            <input
              type="text"
              disabled
              value={currentUser.role === 'admin' ? '系統管理者' : '一般使用者'}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 text-slate-500 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">顯示名稱</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl"
          >
            儲存名稱
          </button>
        </form>

        {/* 修改登入密碼 */}
        <form onSubmit={handleChangePassword} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-800">修改登入密碼</h3>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">目前密碼</label>
            <input
              type="password"
              required
              value={oldPwd}
              onChange={(e) => setOldPwd(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">新密碼</label>
            <input
              type="password"
              required
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">確認新密碼</label>
            <input
              type="password"
              required
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl"
          >
            更新密碼
          </button>
        </form>
      </div>

      {/* 個人近期操作紀錄 */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
        <h3 className="text-base font-bold text-slate-800 mb-3">個人近期操作紀錄</h3>
        <div className="divide-y divide-slate-100">
          {myLogs.slice(0, 8).map((l) => (
            <div key={l.id} className="py-2.5 flex justify-between items-center text-sm gap-2">
              <div>
                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-xs font-medium mr-2">{l.action}</span>
                <span className="text-slate-700">{l.description}</span>
              </div>
              <span className="text-xs text-slate-400 shrink-0">{formatDate(l.createdAt)}</span>
            </div>
          ))}
          {myLogs.length === 0 && <p className="text-xs text-slate-400 py-4">尚無個人操作紀錄</p>}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 13. 系統設定模組
// ============================================================================
const SettingsView = ({ isCloudReady, currentUser, onResetDemoData }) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">系統設定</h2>
        <p className="text-sm text-slate-500 mt-0.5">檢視箱序 BoxFlow 系統架構狀態與資料維護選項</p>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-800">雲端資料同步狀態</h3>
            <p className="text-xs text-slate-500 mt-0.5">即時儲存物品、裝箱清單、圖片紀錄與操作日誌</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
              isCloudReady ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            {isCloudReady ? '已連線雲端資料庫' : '本地記憶體模式'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xs text-slate-400 block">系統名稱</span>
            <span className="font-bold text-slate-800">箱序 BoxFlow</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xs text-slate-400 block">核心概念</span>
            <span className="font-semibold text-slate-700">物品有紀錄、箱子有編號、狀態可追蹤、管理有權限</span>
          </div>
        </div>

        {currentUser.role === 'admin' && (
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-slate-800 text-sm">重設示範資料</h4>
              <p className="text-xs text-slate-500 mt-0.5">將系統恢復為預設的分類、範例物品與箱子資料（僅管理者可執行）</p>
            </div>
            <button
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors self-start sm:self-auto"
            >
              恢復預設示範資料
            </button>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={confirmReset}
        title="確定要恢復預設示範資料嗎？"
        message="此操作將會寫入預設的分類、箱子與物品示範資料，確定要繼續嗎？"
        confirmText="確認恢復"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          onResetDemoData();
          setConfirmReset(false);
        }}
      />
    </div>
  );
};

// ============================================================================
// 14. 主應用程式元件 (App)
// ============================================================================
export default function App() {
  // Firebase 連線驗證狀態
  const [fbUser, setFbUser] = useState(null);
  const [isCloudReady, setIsCloudReady] = useState(false);
  const [isLoading, setIsLoading] = useState(isFirebaseEnabled);

  // 應用程式核心資料集合
  const [users, setUsers] = useState(DEFAULT_USERS);
  const [items, setItems] = useState(DEFAULT_ITEMS);
  const [boxes, setBoxes] = useState(DEFAULT_BOXES);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [itemStatuses, setItemStatuses] = useState(DEFAULT_ITEM_STATUSES);
  const [boxStatuses, setBoxStatuses] = useState(DEFAULT_BOX_STATUSES);
  const [logs, setLogs] = useState(DEFAULT_LOGS);

  // 當前登入使用者與介面導覽狀態
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  // (1) Firebase 匿名/Token 驗證初始化（RULE 3）
  useEffect(() => {
    if (!isFirebaseEnabled || !auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Firebase Auth 失敗，改用本地模式：', err);
        setIsLoading(false);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setFbUser(u);
      if (u) setIsCloudReady(true);
    });
    return () => unsubscribe();
  }, []);

  // 輔助函式：寫入單筆文件到 Firestore（RULE 1 嚴格路徑）
  const saveCloudDoc = async (colName, docId, data) => {
    if (!isCloudReady || !db || !fbUser) return;
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', colName, docId), data);
    } catch (err) {
      console.error(`寫入 ${colName}/${docId} 失敗：`, err);
    }
  };

  const deleteCloudDoc = async (colName, docId) => {
    if (!isCloudReady || !db || !fbUser) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', colName, docId));
    } catch (err) {
      console.error(`刪除 ${colName}/${docId} 失敗：`, err);
    }
  };

  // 首次初始化雲端預設資料
  const seedInitialCloudData = async () => {
    if (!db || !fbUser) return;
    const tasks = [
      ...DEFAULT_USERS.map((u) => saveCloudDoc('users', u.id, u)),
      ...DEFAULT_CATEGORIES.map((c) => saveCloudDoc('categories', c.id, c)),
      ...DEFAULT_BOXES.map((b) => saveCloudDoc('boxes', b.id, b)),
      ...DEFAULT_ITEMS.map((i) => saveCloudDoc('items', i.id, i)),
      ...DEFAULT_LOGS.map((l) => saveCloudDoc('activityLogs', l.id, l)),
      saveCloudDoc('settings', 'statuses', { itemStatuses: DEFAULT_ITEM_STATUSES, boxStatuses: DEFAULT_BOX_STATUSES })
    ];
    await Promise.all(tasks);
  };

  // (2) 監聽 Firestore 集合資料（RULE 1, RULE 2, RULE 3）
  useEffect(() => {
    if (!isFirebaseEnabled || !db || !fbUser) return;

    let seededCheckDone = false;
    const unsubs = [];

    const subscribeCol = (colName, setter, checkSeed = false) => {
      const colRef = collection(db, 'artifacts', appId, 'public', 'data', colName);
      const unsub = onSnapshot(
        colRef,
        (snap) => {
          if (snap.empty && checkSeed && !seededCheckDone) {
            seededCheckDone = true;
            seedInitialCloudData();
          } else if (!snap.empty) {
            const list = snap.docs.map((d) => d.data());
            setter(list);
          }
          setIsLoading(false);
        },
        (err) => {
          console.error(`讀取 ${colName} 發生錯誤：`, err);
          setIsLoading(false);
        }
      );
      unsubs.push(unsub);
    };

    subscribeCol('users', setUsers, true);
    subscribeCol('items', setItems);
    subscribeCol('boxes', setBoxes);
    subscribeCol('categories', setCategories);
    subscribeCol('activityLogs', setLogs);

    // 監聽狀態設定
    const settingsRef = collection(db, 'artifacts', appId, 'public', 'data', 'settings');
    const unsubSettings = onSnapshot(
      settingsRef,
      (snap) => {
        const statusDoc = snap.docs.find((d) => d.id === 'statuses');
        if (statusDoc) {
          const data = statusDoc.data();
          if (data.itemStatuses) setItemStatuses(data.itemStatuses);
          if (data.boxStatuses) setBoxStatuses(data.boxStatuses);
        }
      },
      (err) => console.error('讀取 settings 錯誤：', err)
    );
    unsubs.push(unsubSettings);

    return () => unsubs.forEach((u) => u());
  }, [fbUser]);

  // 記錄系統操作日誌
  const recordLog = (action, targetType, targetId, description) => {
    if (!currentUser) return;
    const newLog = {
      id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId: currentUser.id,
      userName: currentUser.name,
      action,
      targetType,
      targetId,
      description,
      createdAt: nowIso()
    };
    setLogs((prev) => [newLog, ...prev]);
    saveCloudDoc('activityLogs', newLog.id, newLog);
  };

  // 依角色權限隔離可見資料（管理者看全部，一般使用者只看自己建立的資料）
  const isAdmin = currentUser?.role === 'admin';
  const visibleItems = useMemo(
    () => (isAdmin ? items : items.filter((i) => i.createdBy === currentUser?.id)),
    [items, isAdmin, currentUser]
  );
  const visibleBoxes = useMemo(
    () => (isAdmin ? boxes : boxes.filter((b) => b.createdBy === currentUser?.id)),
    [boxes, isAdmin, currentUser]
  );
  const myLogs = useMemo(
    () => logs.filter((l) => l.userId === currentUser?.id),
    [logs, currentUser]
  );

  // ---- CRUD 操作處理函式 ----
  const handleSaveItem = (itemData, isNew) => {
    setItems((prev) => (isNew ? [...prev, itemData] : prev.map((i) => (i.id === itemData.id ? itemData : i))));
    saveCloudDoc('items', itemData.id, itemData);
    recordLog(isNew ? '新增物品' : '編輯物品', 'item', itemData.id, `${isNew ? '新增' : '更新'}物品「${itemData.itemName}」`);
    addToast(isNew ? `已新增物品 ${itemData.id}` : `已儲存物品 ${itemData.id} 的變更`);
  };

  const handleDeleteItem = (item) => {
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    deleteCloudDoc('items', item.id);
    recordLog('刪除物品', 'item', item.id, `刪除物品「${item.itemName}」`);
    addToast(`已刪除物品 ${item.itemName}`);
  };

  const handleReorderItems = (reorderedVisible) => {
    const orderMap = {};
    reorderedVisible.forEach((it, idx) => {
      orderMap[it.id] = idx;
    });
    setItems((prev) =>
      prev.map((it) => {
        if (orderMap[it.id] !== undefined) {
          const updated = { ...it, order: orderMap[it.id] };
          saveCloudDoc('items', updated.id, updated);
          return updated;
        }
        return it;
      })
    );
    addToast('已更新物品排序');
  };

  const handleSaveBox = (boxData, isNew) => {
    setBoxes((prev) => (isNew ? [...prev, boxData] : prev.map((b) => (b.id === boxData.id ? boxData : b))));
    saveCloudDoc('boxes', boxData.id, boxData);
    recordLog(isNew ? '新增箱子' : '編輯箱子', 'box', boxData.id, `${isNew ? '建立' : '更新'}箱子「${boxData.boxName}」`);
    addToast(isNew ? `已建立箱子 ${boxData.id}` : `已更新箱子 ${boxData.id}`);
  };

  const handleDeleteBox = (box) => {
    setBoxes((prev) => prev.filter((b) => b.id !== box.id));
    deleteCloudDoc('boxes', box.id);
    // 釋放箱內物品的箱號
    setItems((prev) =>
      prev.map((it) => {
        if (it.boxId === box.id) {
          const updated = { ...it, boxId: '', updatedAt: nowIso() };
          saveCloudDoc('items', updated.id, updated);
          return updated;
        }
        return it;
      })
    );
    recordLog('刪除箱子', 'box', box.id, `刪除箱子「${box.boxName}」並清空箱內關聯`);
    addToast(`已刪除箱子 ${box.boxName}`);
  };

  const handleAssignItemToBox = (itemId, targetBoxId) => {
    const targetItem = items.find((i) => i.id === itemId);
    if (!targetItem) return;
    const updated = {
      ...targetItem,
      boxId: targetBoxId,
      status: targetBoxId && targetItem.status === 'unpacked' ? 'packing' : targetItem.status,
      updatedAt: nowIso()
    };
    setItems((prev) => prev.map((i) => (i.id === itemId ? updated : i)));
    saveCloudDoc('items', updated.id, updated);
    recordLog(
      targetBoxId ? '裝箱作業' : '移出箱子',
      'box',
      targetBoxId || targetItem.boxId,
      targetBoxId
        ? `將物品「${targetItem.itemName}」放入箱子 ${targetBoxId}`
        : `將物品「${targetItem.itemName}」移出箱子 ${targetItem.boxId}`
    );
    addToast(targetBoxId ? `已將物品放入 ${targetBoxId}` : '已將物品移出箱子');
  };

  const handleSaveCategory = (catData, isNew) => {
    setCategories((prev) => (isNew ? [...prev, catData] : prev.map((c) => (c.id === catData.id ? catData : c))));
    saveCloudDoc('categories', catData.id, catData);
    recordLog(isNew ? '新增分類' : '編輯分類', 'category', catData.id, `${isNew ? '新增' : '更新'}分類「${catData.name}」`);
    addToast(isNew ? '已新增分類' : '已更新分類');
  };

  const handleDeleteCategory = (cat) => {
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    deleteCloudDoc('categories', cat.id);
    recordLog('刪除分類', 'category', cat.id, `刪除分類「${cat.name}」`);
    addToast(`已刪除分類 ${cat.name}`);
  };

  const handleUpdateStatuses = (type, updatedList) => {
    const nextItemSt = type === 'item' ? updatedList : itemStatuses;
    const nextBoxSt = type === 'box' ? updatedList : boxStatuses;
    if (type === 'item') setItemStatuses(updatedList);
    else setBoxStatuses(updatedList);
    saveCloudDoc('settings', 'statuses', { itemStatuses: nextItemSt, boxStatuses: nextBoxSt });
  };

  const handleSaveUser = (userData, isNew) => {
    setUsers((prev) => (isNew ? [...prev, userData] : prev.map((u) => (u.id === userData.id ? userData : u))));
    saveCloudDoc('users', userData.id, userData);
    if (currentUser && currentUser.id === userData.id) {
      setCurrentUser(userData);
    }
    recordLog(isNew ? '新增帳號' : '更新帳號', 'user', userData.id, `${isNew ? '建立' : '更新'}使用者「${userData.name}」`);
    addToast(isNew ? '已建立新使用者帳號' : '已更新使用者資料');
  };

  const handleUpdateProfile = (updatedUser, msg) => {
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    setCurrentUser(updatedUser);
    saveCloudDoc('users', updatedUser.id, updatedUser);
    recordLog('個人資料', 'user', updatedUser.id, msg);
    addToast(msg);
  };

  const handleResetDemoData = async () => {
    setCategories(DEFAULT_CATEGORIES);
    setItemStatuses(DEFAULT_ITEM_STATUSES);
    setBoxStatuses(DEFAULT_BOX_STATUSES);
    setBoxes(DEFAULT_BOXES);
    setItems(DEFAULT_ITEMS);
    setLogs(DEFAULT_LOGS);
    if (isCloudReady) {
      await seedInitialCloudData();
    }
    addToast('已恢復預設示範資料');
  };

  // 載入畫面
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-sm font-medium text-slate-500">正在連線至箱序 BoxFlow 雲端系統...</p>
      </div>
    );
  }

  // 未登入強制導向登入頁（SRS 3.1）
  if (!currentUser) {
    return (
      <>
        <LoginView
          users={users}
          isCloudReady={isCloudReady}
          onLogin={(user) => {
            setCurrentUser(user);
            setActiveTab('dashboard');
            addToast(`歡迎回來，${user.name}`);
          }}
        />
        <ToastContainer toasts={toasts} removeToast={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
      </>
    );
  }

  // 左側導覽選單（依權限動態顯示）
  const navItems = [
    { id: 'dashboard', label: '系統儀表板', icon: LayoutDashboard, adminOnly: false },
    { id: 'items', label: '物品管理', icon: Package, adminOnly: false },
    { id: 'boxes', label: '裝箱管理', icon: Box, adminOnly: false },
    { id: 'categories', label: '分類與狀態管理', icon: Tags, adminOnly: true },
    { id: 'users', label: '使用者管理', icon: Users, adminOnly: true },
    { id: 'logs', label: '操作紀錄', icon: History, adminOnly: true },
    { id: 'profile', label: '個人資料', icon: UserCircle, adminOnly: false },
    { id: 'settings', label: '系統設定', icon: Settings, adminOnly: false }
  ].filter((item) => !item.adminOnly || isAdmin);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            items={visibleItems}
            boxes={visibleBoxes}
            categories={categories}
            itemStatuses={itemStatuses}
            boxStatuses={boxStatuses}
            currentUser={currentUser}
            onNavigate={setActiveTab}
          />
        );
      case 'items':
        return (
          <ItemsView
            items={visibleItems}
            allItemsForId={items}
            boxes={visibleBoxes}
            categories={categories}
            itemStatuses={itemStatuses}
            users={users}
            currentUser={currentUser}
            onSaveItem={handleSaveItem}
            onDeleteItem={handleDeleteItem}
            onReorderItems={handleReorderItems}
            onToast={addToast}
            onPreviewImage={setPreviewImage}
          />
        );
      case 'boxes':
        return (
          <BoxesView
            boxes={visibleBoxes}
            allBoxesForId={boxes}
            items={visibleItems}
            categories={categories}
            boxStatuses={boxStatuses}
            itemStatuses={itemStatuses}
            users={users}
            currentUser={currentUser}
            onSaveBox={handleSaveBox}
            onDeleteBox={handleDeleteBox}
            onAssignItemToBox={handleAssignItemToBox}
            onToast={addToast}
            onPreviewImage={setPreviewImage}
          />
        );
      case 'categories':
        return isAdmin ? (
          <CategoriesAndStatusView
            categories={categories}
            itemStatuses={itemStatuses}
            boxStatuses={boxStatuses}
            onSaveCategory={handleSaveCategory}
            onDeleteCategory={handleDeleteCategory}
            onUpdateStatuses={handleUpdateStatuses}
            onToast={addToast}
          />
        ) : null;
      case 'users':
        return isAdmin ? (
          <UsersManagementView
            users={users}
            items={items}
            boxes={boxes}
            currentUser={currentUser}
            onSaveUser={handleSaveUser}
            onToast={addToast}
          />
        ) : null;
      case 'logs':
        return isAdmin ? <ActivityLogsView logs={logs} /> : null;
      case 'profile':
        return (
          <ProfileView
            currentUser={currentUser}
            myItems={items.filter((i) => i.createdBy === currentUser.id)}
            myBoxes={boxes.filter((b) => b.createdBy === currentUser.id)}
            myLogs={myLogs}
            onUpdateProfile={handleUpdateProfile}
            onToast={addToast}
          />
        );
      case 'settings':
        return (
          <SettingsView
            isCloudReady={isCloudReady}
            currentUser={currentUser}
            onResetDemoData={handleResetDemoData}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-800">
      {/* 手機版側邊欄遮罩 */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* 左側側邊導覽列 */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-slate-900 text-slate-200 flex flex-col transition-transform duration-300 ease-in-out shrink-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* 品牌 Logo */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-900/40">
              <Box className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white text-base leading-tight">箱序 BoxFlow</h1>
              <p className="text-[10px] text-slate-400">物品打包與裝箱系統</p>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 導覽選單項目 */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/50'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 底部使用者資訊與登出 */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-3 mb-3 px-1">
            <div className="w-9 h-9 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 flex items-center justify-center font-bold text-sm shrink-0">
              {currentUser.name.slice(0, 1)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{currentUser.name}</p>
              <p className="text-[11px] text-slate-400 truncate">
                {isAdmin ? '系統管理者' : '一般使用者'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setCurrentUser(null);
              setMobileMenuOpen(false);
              addToast('您已安全登出系統');
            }}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-800 hover:bg-rose-600/90 text-slate-300 hover:text-white text-xs font-semibold transition-colors"
          >
            <LogOut className="w-4 h-4" /> 登出系統
          </button>
        </div>
      </aside>

      {/* 右側主要內容區 */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 頂部 Header (行動版選單切換 + 狀態列) */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-bold text-slate-800">
              {navItems.find((n) => n.id === activeTab)?.label || '箱序 BoxFlow'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                isCloudReady ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isCloudReady ? 'bg-emerald-500' : 'bg-slate-400'}`} />
              {isCloudReady ? '雲端同步中' : '本地模式'}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
              {isAdmin ? '管理者權限' : '一般使用者'}
            </span>
          </div>
        </header>

        {/* 主內容渲染區域 */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderContent()}
        </main>
      </div>

      {/* 全螢幕圖片放大檢視器 */}
      <ImageLightbox image={previewImage} onClose={() => setPreviewImage(null)} />

      {/* 全域 Toast 通知 */}
      <ToastContainer toasts={toasts} removeToast={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
    </div>
  );
}
