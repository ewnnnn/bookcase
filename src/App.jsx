import React, { useState, useEffect, useMemo } from 'react';
import {
  PackageCheck, Mail, Lock, ArrowRight, Menu, LayoutDashboard,
  package as PackageIcon, Package, Boxes, Tags, users as UsersIcon, Users,
  History, UserCog, LogOut, Plus, PackagePlus, PieChart, BarChart2,
  TrendingUp, Layers, Clock, Loader, CheckCircle2, AlertCircle,
  CalendarPlus, Search, GripVertical, Image as ImageIcon, Eye, Edit3,
  Trash2, Camera, X, ImagePlus, MapPin, ListChecks, PlusCircle,
  CheckSquare, Box, UserPlus, Activity, User, KeyRound, AlertTriangle,
  PackageX, Edit2
} from 'lucide-react';

// ==================== 內嵌自訂 CSS 樣式系統 ====================
const customStyles = `
  :root {
    --color-primary: #2563eb;
    --color-primary-hover: #1d4ed8;
    --color-primary-light: #eff6ff;
    --color-surface: #ffffff;
    --color-bg-main: #f8fafc;
    --color-border: #e2e8f0;
    --color-text-main: #1e293b;
    --shadow-card: 0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.03);
    --shadow-card-hover: 0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.04);
    --transition-smooth: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .login-hero-bg {
    background: radial-gradient(circle at top right, #1e3a8a 0%, #0f172a 45%, #020617 100%);
    position: relative;
    overflow: hidden;
  }
  .login-hero-bg::before {
    content: '';
    position: absolute;
    width: 480px;
    height: 480px;
    background: radial-gradient(circle, rgba(37, 99, 235, 0.25) 0%, transparent 70%);
    top: -120px;
    right: -100px;
    border-radius: 50%;
    pointer-events: none;
  }
  .glass-panel {
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.6);
  }
  .boxflow-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: 1.25rem;
    box-shadow: var(--shadow-card);
    transition: var(--transition-smooth);
  }
  .boxflow-card:hover {
    box-shadow: var(--shadow-card-hover);
    transform: translateY(-2px);
    border-color: #cbd5e1;
  }
  @keyframes shimmerProgress {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
  .progress-bar-animated {
    background: linear-gradient(90deg, #34d399 0%, #6ee7b7 50%, #10b981 100%);
    background-size: 200% 100%;
    animation: shimmerProgress 3s infinite linear;
  }
  @keyframes modalFadeScale {
    from { opacity: 0; transform: scale(0.96) translateY(8px); }
    to { opacity: 1; transform: scale(1) translateY(0); }
  }
  .modal-animate {
    animation: modalFadeScale 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
`;

// ==================== 預設資料庫初始資料 ====================
const INITIAL_ITEM_STATUSES = [
  { id: 'unpacked', name: '未打包', color: 'bg-slate-100 text-slate-700 border-slate-200', badge: '#64748b', desc: '尚未開始整理' },
  { id: 'packing', name: '打包中', color: 'bg-blue-100 text-blue-700 border-blue-200', badge: '#3b82f6', desc: '正在整理或裝箱' },
  { id: 'completed', name: '已完成', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', badge: '#10b981', desc: '已完成裝箱' },
  { id: 'pending', name: '待確認', color: 'bg-amber-100 text-amber-700 border-amber-200', badge: '#f59e0b', desc: '需要再次確認物品或數量' }
];

const INITIAL_BOX_STATUSES = [
  { id: 'not_started', name: '未開始', color: 'bg-slate-100 text-slate-700', hex: '#94a3b8', desc: '尚未裝入物品' },
  { id: 'in_progress', name: '裝箱中', color: 'bg-blue-100 text-blue-700', hex: '#3b82f6', desc: '正在放入物品' },
  { id: 'completed', name: '已完成', color: 'bg-emerald-100 text-emerald-700', hex: '#10b981', desc: '物品已整理完成' },
  { id: 'sealed', name: '已封箱', color: 'bg-purple-100 text-purple-700', hex: '#8b5cf6', desc: '已封箱，不再進行一般新增操作' }
];

const INITIAL_CATEGORIES = [
  { categoryId: 'CAT-01', categoryName: '衣物用品', color: '#3b82f6', status: 'active', createdAt: '2026-01-10' },
  { categoryId: 'CAT-02', categoryName: '書籍文件', color: '#8b5cf6', status: 'active', createdAt: '2026-01-10' },
  { categoryId: 'CAT-03', categoryName: '電子產品', color: '#06b6d4', status: 'active', createdAt: '2026-01-10' },
  { categoryId: 'CAT-04', categoryName: '廚房用品', color: '#f59e0b', status: 'active', createdAt: '2026-01-10' },
  { categoryId: 'CAT-05', categoryName: '生活用品', color: '#10b981', status: 'active', createdAt: '2026-01-10' },
  { categoryId: 'CAT-06', categoryName: '家具用品', color: '#ec4899', status: 'active', createdAt: '2026-01-10' },
  { categoryId: 'CAT-07', categoryName: '易碎物品', color: '#f43f5e', status: 'active', createdAt: '2026-01-10' },
  { categoryId: 'CAT-08', categoryName: '貴重物品', color: '#eab308', status: 'active', createdAt: '2026-01-10' },
  { categoryId: 'CAT-09', categoryName: '其他', color: '#64748b', status: 'active', createdAt: '2026-01-10' }
];

const INITIAL_USERS = [
  { uid: 'USR-001', name: '林管理 (Admin)', email: 'admin@boxflow.io', password: 'admin123', role: 'admin', status: 'active', createdAt: '2026-01-01 09:00', updatedAt: '2026-01-01 09:00' },
  { uid: 'USR-002', name: '陳小美', email: 'user@boxflow.io', password: 'user123', role: 'user', status: 'active', createdAt: '2026-02-15 14:20', updatedAt: '2026-02-15 14:20' },
  { uid: 'USR-003', name: '王大明', email: 'wang@boxflow.io', password: 'user123', role: 'user', status: 'active', createdAt: '2026-03-01 10:15', updatedAt: '2026-03-01 10:15' }
];

const INITIAL_BOXES = [
  {
    boxId: 'BOX-2026-001',
    boxName: '主臥室冬季衣物箱 A',
    categoryId: 'CAT-01',
    description: '收納厚外套、毛衣與圍巾等冬季換季衣物',
    location: '主臥室衣櫃旁',
    status: 'completed',
    images: [{ imageUrl: 'https://placehold.co/600x400/e2e8f0/1e293b?text=BOX-001+衣物箱外觀', uploadedBy: '林管理 (Admin)', uploadedAt: '2026-12-01 10:30' }],
    notes: '內附防潮包兩入，可直接疊放',
    createdBy: 'USR-001',
    createdAt: '2026-12-01 10:30',
    updatedAt: '2026-12-05 16:00'
  },
  {
    boxId: 'BOX-2026-002',
    boxName: '書房3C與電腦周邊箱',
    categoryId: 'CAT-03',
    description: '包含機械鍵盤、螢幕支架、各類充電線材與備用路由器',
    location: '書房書桌下',
    status: 'in_progress',
    images: [{ imageUrl: 'https://placehold.co/600x400/dbeafe/1e40af?text=BOX-002+電子設備箱', uploadedBy: '陳小美', uploadedAt: '2026-12-03 14:15' }],
    notes: '精密電子儀器，請勿重壓並防摔',
    createdBy: 'USR-002',
    createdAt: '2026-12-03 14:15',
    updatedAt: '2026-12-08 11:20'
  },
  {
    boxId: 'BOX-2026-003',
    boxName: '廚房玻璃器皿與手沖咖啡組',
    categoryId: 'CAT-07',
    description: '手沖壺、玻璃分享壺、陶瓷馬克杯組',
    location: '客廳中島旁',
    status: 'sealed',
    images: [{ imageUrl: 'https://placehold.co/600x400/ffe4e6/9f1239?text=BOX-003+易碎品已封箱', uploadedBy: '林管理 (Admin)', uploadedAt: '2026-12-04 09:45' }],
    notes: '已使用氣泡紙雙層包裹並貼上易碎標籤',
    createdBy: 'USR-001',
    createdAt: '2026-12-04 09:45',
    updatedAt: '2026-12-06 18:10'
  },
  {
    boxId: 'BOX-2026-004',
    boxName: '客廳設計類藏書與文件',
    categoryId: 'CAT-02',
    description: '平面設計年鑑、建築雜誌與年度保單資料夾',
    location: '書房走道',
    status: 'not_started',
    images: [],
    notes: '書籍較重，建議使用小型加強紙箱',
    createdBy: 'USR-002',
    createdAt: '2026-12-09 15:00',
    updatedAt: '2026-12-09 15:00'
  }
];

const INITIAL_ITEMS = [
  {
    itemId: 'ITM-1001',
    itemName: '極地防風羽絨長外套',
    categoryId: 'CAT-01',
    description: '深藍色 L 號，含可拆式毛領',
    quantity: 2,
    boxId: 'BOX-2026-001',
    location: '主臥室衣櫃旁',
    status: 'completed',
    images: [{ imageUrl: 'https://placehold.co/600x400/eff6ff/1d4ed8?text=羽絨外套實拍', uploadedBy: '林管理 (Admin)', uploadedAt: '2026-12-01 10:35' }],
    notes: '已使用真空壓縮袋收納',
    createdBy: 'USR-001',
    createdAt: '2026-12-01 10:35',
    updatedAt: '2026-12-05 16:00'
  },
  {
    itemId: 'ITM-1002',
    itemName: '美麗諾羊毛針織毛衣',
    categoryId: 'CAT-01',
    description: '米白色與燕麥色各一件',
    quantity: 2,
    boxId: 'BOX-2026-001',
    location: '主臥室衣櫃旁',
    status: 'completed',
    images: [],
    notes: '折疊放置於箱子上層',
    createdBy: 'USR-001',
    createdAt: '2026-12-01 10:40',
    updatedAt: '2026-12-05 16:00'
  },
  {
    itemId: 'ITM-1003',
    itemName: '客製化無線機械鍵盤',
    categoryId: 'CAT-03',
    description: '75% 配列茶軸，附原廠硬殼收納盒與傳輸線',
    quantity: 1,
    boxId: 'BOX-2026-002',
    location: '書房書桌下',
    status: 'packing',
    images: [{ imageUrl: 'https://placehold.co/600x400/f0fdf4/15803d?text=無線機械鍵盤', uploadedBy: '陳小美', uploadedAt: '2026-12-03 14:20' }],
    notes: '電源開關已關閉',
    createdBy: 'USR-002',
    createdAt: '2026-12-03 14:20',
    updatedAt: '2026-12-08 11:20'
  },
  {
    itemId: 'ITM-1004',
    itemName: '雙螢幕氣壓式懸臂支架',
    categoryId: 'CAT-03',
    description: '鋁合金銀色，含桌夾配件與六角扳手',
    quantity: 1,
    boxId: 'BOX-2026-002',
    location: '書房書桌下',
    status: 'pending',
    images: [],
    notes: '需確認 VESA 螺絲包是否一併放入',
    createdBy: 'USR-002',
    createdAt: '2026-12-04 16:10',
    updatedAt: '2026-12-08 11:25'
  },
  {
    itemId: 'ITM-1005',
    itemName: '日本HARIO耐熱玻璃手沖壺組',
    categoryId: 'CAT-07',
    description: '含 V60 陶瓷濾杯與 600ml 雲朵壺',
    quantity: 1,
    boxId: 'BOX-2026-003',
    location: '客廳中島旁',
    status: 'completed',
    images: [{ imageUrl: 'https://placehold.co/600x400/fff1f2/be123c?text=玻璃手沖壺組', uploadedBy: '林管理 (Admin)', uploadedAt: '2026-12-04 09:50' }],
    notes: '易碎品，已完整氣泡紙包裝',
    createdBy: 'USR-001',
    createdAt: '2026-12-04 09:50',
    updatedAt: '2026-12-06 18:10'
  },
  {
    itemId: 'ITM-1006',
    itemName: '2025 亞洲平面設計年鑑',
    categoryId: 'CAT-02',
    description: '精裝版硬殼畫冊，共兩冊',
    quantity: 2,
    boxId: '',
    location: '客廳書架第二層',
    status: 'unpacked',
    images: [],
    notes: '尚未裝箱，預計放入 BOX-2026-004',
    createdBy: 'USR-002',
    createdAt: '2026-12-08 19:30',
    updatedAt: '2026-12-08 19:30'
  },
  {
    itemId: 'ITM-1007',
    itemName: '戴森無線吸塵器主機與吸頭組',
    categoryId: 'CAT-05',
    description: '含軟質碳纖維滾筒吸頭與壁掛充電座',
    quantity: 1,
    boxId: '',
    location: '儲藏室',
    status: 'unpacked',
    images: [{ imageUrl: 'https://placehold.co/600x400/f8fafc/334155?text=無線吸塵器組', uploadedBy: '林管理 (Admin)', uploadedAt: '2026-12-09 09:15' }],
    notes: '集塵筒已清空清潔',
    createdBy: 'USR-001',
    createdAt: '2026-12-09 09:15',
    updatedAt: '2026-12-09 09:15'
  }
];

const INITIAL_LOGS = [
  { logId: 'LOG-001', userId: 'USR-001', userName: '林管理 (Admin)', action: '建立箱子', targetType: 'Box', targetId: 'BOX-2026-001', description: '建立箱子「主臥室冬季衣物箱 A」', createdAt: '2026-12-01 10:30' },
  { logId: 'LOG-002', userId: 'USR-002', userName: '陳小美', action: '新增物品', targetType: 'Item', targetId: 'ITM-1003', description: '新增物品「客製化無線機械鍵盤」並指定裝入 BOX-2026-002', createdAt: '2026-12-03 14:20' },
  { logId: 'LOG-003', userId: 'USR-001', userName: '林管理 (Admin)', action: '更新箱子狀態', targetType: 'Box', targetId: 'BOX-2026-003', description: '將箱子「廚房玻璃器皿與手沖咖啡組」狀態更新為【已封箱】', createdAt: '2026-12-06 18:10' },
  { logId: 'LOG-004', userId: 'USR-001', userName: '林管理 (Admin)', action: '新增物品', targetType: 'Item', targetId: 'ITM-1007', description: '新增物品「戴森無線吸塵器主機與吸頭組」', createdAt: '2026-12-09 09:15' }
];

function formatNow() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export default function App() {
  // 核心資料狀態
  const [currentUser, setCurrentUser] = useState(null);
  const [currentRoute, setCurrentRoute] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const [itemStatuses, setItemStatuses] = useState(INITIAL_ITEM_STATUSES);
  const [boxStatuses, setBoxStatuses] = useState(INITIAL_BOX_STATUSES);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [boxes, setBoxes] = useState(INITIAL_BOXES);
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [activityLogs, setActivityLogs] = useState(INITIAL_LOGS);

  // 登入表單狀態
  const [loginEmail, setLoginEmail] = useState('admin@boxflow.io');
  const [loginPassword, setLoginPassword] = useState('admin123');

  // 篩選狀態
  const [itemFilters, setItemFilters] = useState({ search: '', category: 'all', status: 'all', box: 'all', groupByCategory: false });
  const [boxFilters, setBoxFilters] = useState({ search: '', category: 'all', status: 'all' });
  const [draggedItemId, setDraggedItemId] = useState(null);

  // 彈窗狀態 (Modals)
  const [itemModalData, setItemModalData] = useState(null); // null 或 { isEdit, form }
  const [viewItemData, setViewItemData] = useState(null);
  const [boxModalData, setBoxModalData] = useState(null);
  const [viewBoxId, setViewBoxId] = useState(null);
  const [quickAddItemId, setQuickAddItemId] = useState('');
  const [lightboxData, setLightboxData] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [userModalData, setUserModalData] = useState(null);
  const [quickRenameModal, setQuickRenameModal] = useState(null);

  // 注入 CSS
  useEffect(() => {
    const styleEl = document.createElement('style');
    styleEl.innerHTML = customStyles;
    document.head.appendChild(styleEl);
    return () => document.head.removeChild(styleEl);
  }, []);

  // 通知 Toast 函式
  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  // 操作紀錄寫入
  const addLog = (action, targetType, targetId, description, userOverride = null) => {
    const actor = userOverride || currentUser;
    if (!actor) return;
    setActivityLogs(prev => [{
      logId: `LOG-${String(prev.length + 1).padStart(3, '0')}`,
      userId: actor.uid,
      userName: actor.name,
      action,
      targetType,
      targetId,
      description,
      createdAt: formatNow()
    }, ...prev]);
  };

  // 查詢輔助
  const getCategoryObj = (catId) => categories.find(c => c.categoryId === catId) || { categoryName: '未分類', color: '#64748b' };
  const getItemStatusObj = (stId) => itemStatuses.find(s => s.id === stId) || itemStatuses[0];
  const getBoxStatusObj = (stId) => boxStatuses.find(s => s.id === stId) || boxStatuses[0];
  const getUserName = (uid) => users.find(u => u.uid === uid)?.name || '未知使用者';

  // 權限過濾資料
  const accessibleItems = useMemo(() => {
    if (!currentUser) return [];
    return currentUser.role === 'admin' ? items : items.filter(i => i.createdBy === currentUser.uid);
  }, [currentUser, items]);

  const accessibleBoxes = useMemo(() => {
    if (!currentUser) return [];
    return currentUser.role === 'admin' ? boxes : boxes.filter(b => b.createdBy === currentUser.uid);
  }, [currentUser, boxes]);

  // ==================== 登入與登出 ====================
  const handleLogin = (e) => {
    e.preventDefault();
    const user = users.find(u => u.email.toLowerCase() === loginEmail.trim().toLowerCase() && u.password === loginPassword);
    if (!user) {
      showToast('帳號或密碼錯誤，請重新確認！', 'error');
      return;
    }
    if (user.status !== 'active') {
      showToast('此帳號已被系統管理者停用，請聯繫管理員。', 'error');
      return;
    }
    setCurrentUser(user);
    setCurrentRoute('dashboard');
    addLog('系統登入', 'Auth', user.uid, `${user.name} 登入系統`, user);
    showToast(`歡迎回來，${user.name}！`, 'success');
  };

  const handleLogout = () => {
    if (currentUser) {
      addLog('系統登出', 'Auth', currentUser.uid, `${currentUser.name} 登出系統`);
    }
    setCurrentUser(null);
    showToast('您已安全登出系統', 'info');
  };

  // ==================== 圖片上傳處理 (Canvas 壓縮) ====================
  const handleImageFiles = (files, callback) => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    Array.from(files).forEach(file => {
      if (!validTypes.includes(file.type)) {
        showToast(`檔案 ${file.name} 格式不符（僅支援 JPG/PNG/WEBP）`, 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          let width = img.width;
          let height = img.height;
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const compressedUrl = canvas.toDataURL('image/jpeg', 0.8);
          callback({
            imageUrl: compressedUrl,
            uploadedBy: currentUser.name,
            uploadedAt: formatNow()
          });
          showToast(`圖片「${file.name}」上傳成功`, 'success');
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  // ==================== 渲染登入畫面 ====================
  if (!currentUser) {
    return (
      <div className="login-hero-bg min-h-screen flex items-center justify-center p-4 text-slate-800">
        {/* Toast 通知 */}
        <ToastContainer toasts={toasts} />

        <div className="glass-panel rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative z-10 modal-animate">
          <div className="p-8">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="bg-blue-600 text-white p-3 rounded-xl shadow-lg shadow-blue-600/30">
                <PackageCheck className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">箱序 BoxFlow</h1>
                <p className="text-xs text-slate-500 font-medium">物品打包與裝箱管理系統</p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">電子郵件 / 帳號</label>
                <div className="relative">
                  <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
                    placeholder="輸入您的帳號"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">密碼</label>
                <div className="relative">
                  <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
                    placeholder="輸入密碼"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition flex items-center justify-center gap-2"
              >
                <span>登入系統</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <p className="text-xs text-slate-500 text-center mb-3">快速體驗帳號（點擊自動填入）</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setLoginEmail('admin@boxflow.io'); setLoginPassword('admin123'); }}
                  className="p-2 text-left border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 rounded-xl transition"
                >
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span> 系統管理者
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">admin@boxflow.io</div>
                </button>
                <button
                  type="button"
                  onClick={() => { setLoginEmail('user@boxflow.io'); setLoginPassword('user123'); }}
                  className="p-2 text-left border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 rounded-xl transition"
                >
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> 一般使用者
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">user@boxflow.io</div>
                </button>
              </div>
            </div>
          </div>
          <div className="bg-slate-50 px-8 py-3 text-center border-t border-slate-100">
            <p className="text-[11px] text-slate-400">核心概念：物品有紀錄、箱子有編號、狀態可追蹤、管理有權限</p>
          </div>
        </div>
      </div>
    );
  }

  // ==================== 主系統畫面設定 ====================
  const isAdmin = currentUser.role === 'admin';
  const menuItems = [
    { id: 'dashboard', label: '系統儀表板', icon: LayoutDashboard, show: true },
    { id: 'items', label: '物品資料管理', icon: Package, show: true },
    { id: 'boxes', label: '裝箱管理', icon: Boxes, show: true },
    { id: 'categories', label: '分類與狀態管理', icon: Tags, show: isAdmin },
    { id: 'users', label: '使用者管理', icon: Users, show: isAdmin },
    { id: 'logs', label: '系統操作紀錄', icon: History, show: true },
    { id: 'profile', label: '個人資料與密碼', icon: UserCog, show: true }
  ];

  const pageMeta = {
    dashboard: { title: '系統首頁與統計儀表板', sub: isAdmin ? '全系統物品打包進度與空間數據總覽' : '個人物品打包進度與裝箱數據總覽' },
    items: { title: '物品資料管理', sub: '管理物品明細、圖片紀錄、狀態追蹤與拖曳排序' },
    boxes: { title: '裝箱管理', sub: '以箱為單位規劃裝箱內容、外觀拍照與封箱狀態' },
    categories: { title: '分類與狀態管理', sub: '自訂系統物品分類標籤與打包/箱子狀態名稱' },
    users: { title: '使用者帳號與權限管理', sub: '管理系統成員帳號狀態、角色權限與密碼重設' },
    logs: { title: '系統操作紀錄', sub: '完整稽核追蹤新增、修改、刪除與狀態變更歷程' },
    profile: { title: '個人資料與安全設定', sub: '檢視個人統計數據、修改顯示名稱與登入密碼' }
  };

  // 統計數據計算
  const totalItemsCount = accessibleItems.reduce((sum, i) => sum + Number(i.quantity || 1), 0);
  const unpackedCount = accessibleItems.filter(i => i.status === 'unpacked').length;
  const packingCount = accessibleItems.filter(i => i.status === 'packing').length;
  const completedCount = accessibleItems.filter(i => i.status === 'completed').length;
  const pendingCount = accessibleItems.filter(i => i.status === 'pending').length;
  const monthNewItems = accessibleItems.filter(i => i.createdAt.startsWith('2026-12')).length;
  const monthCompletedBoxes = accessibleBoxes.filter(b => b.createdAt.startsWith('2026-12') && (b.status === 'completed' || b.status === 'sealed')).length;
  const completionRate = accessibleItems.length > 0 ? Math.round((completedCount / accessibleItems.length) * 100) : 0;

  // 開啟新增/編輯物品表單
  const openItemModal = (item = null) => {
    setItemModalData({
      isEdit: Boolean(item),
      form: item
        ? { ...item, images: [...(item.images || [])] }
        : {
            itemId: '',
            itemName: '',
            categoryId: categories[0]?.categoryId || 'CAT-01',
            quantity: 1,
            status: 'unpacked',
            boxId: '',
            location: '',
            description: '',
            notes: '',
            images: []
          }
    });
  };

  // 開啟新增/編輯箱子表單
  const openBoxModal = (box = null) => {
    setBoxModalData({
      isEdit: Boolean(box),
      form: box
        ? { ...box, images: [...(box.images || [])] }
        : {
            boxId: '',
            boxName: '',
            categoryId: categories[0]?.categoryId || 'CAT-01',
            status: 'not_started',
            location: '',
            description: '',
            notes: '',
            images: []
          }
    });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-800">
      <ToastContainer toasts={toasts} />

      {/* 手機版頂部導覽列 */}
      <header className="md:hidden bg-slate-900 text-white p-4 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <PackageCheck className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight">箱序 BoxFlow</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-lg hover:bg-slate-800">
          <Menu className="w-6 h-6" />
        </button>
      </header>

      {/* 側邊導覽列 */}
      <aside className={`fixed inset-y-0 left-0 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition duration-200 ease-in-out z-40 w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 shadow-xl`}>
        <div>
          <div className="p-6 hidden md:flex items-center gap-3 border-b border-slate-800">
            <div className="bg-blue-600 text-white p-2 rounded-xl shadow-lg shadow-blue-600/30">
              <PackageCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">箱序 BoxFlow</h1>
              <p className="text-[11px] text-slate-400">雲端打包與裝箱平台</p>
            </div>
          </div>

          <div className="p-4 mx-3 mt-4 bg-slate-800/60 rounded-xl border border-slate-700/50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
              {currentUser.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <div className="text-sm font-semibold text-white truncate">{currentUser.name}</div>
              <div className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium mt-0.5 ${isAdmin ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                {isAdmin ? '系統管理者' : '一般使用者'}
              </div>
            </div>
          </div>

          <nav className="p-3 space-y-1 mt-2">
            {menuItems.filter(m => m.show).map(item => {
              const Icon = item.icon;
              const active = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { setCurrentRoute(item.id); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    active ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>登出系統</span>
          </button>
        </div>
      </aside>

      {mobileMenuOpen && (
        <div onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 bg-slate-900/60 z-30 md:hidden" />
      )}

      {/* 右側主要內容區 */}
      <main className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{pageMeta[currentRoute]?.title}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{pageMeta[currentRoute]?.sub}</p>
          </div>
          <div className="flex items-center gap-2">
            {(currentRoute === 'dashboard' || currentRoute === 'items') && (
              <button
                onClick={() => openItemModal()}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-sm flex items-center gap-2 transition"
              >
                <Plus className="w-4 h-4" />
                <span>新增物品</span>
              </button>
            )}
            {(currentRoute === 'dashboard' || currentRoute === 'boxes') && (
              <button
                onClick={() => openBoxModal()}
                className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-sm flex items-center gap-2 transition"
              >
                <PackagePlus className="w-4 h-4" />
                <span>建立箱子</span>
              </button>
            )}
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
          {/* 1. 系統儀表板 */}
          {currentRoute === 'dashboard' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div>
                    <div className="text-blue-100 text-xs font-semibold uppercase tracking-wider mb-1">整體打包完成率</div>
                    <h3 className="text-2xl sm:text-3xl font-bold">
                      {completionRate}% <span className="text-base font-normal text-blue-100">({completedCount} / {accessibleItems.length} 項物品已完成裝箱)</span>
                    </h3>
                  </div>
                  <div className="flex gap-3 text-xs">
                    <div className="bg-white/15 px-4 py-2.5 rounded-xl">
                      <div className="text-blue-100">本月新增物品</div>
                      <div className="text-xl font-bold mt-0.5">{monthNewItems} <span className="text-xs font-normal">筆</span></div>
                    </div>
                    <div className="bg-white/15 px-4 py-2.5 rounded-xl">
                      <div className="text-blue-100">本月完成裝箱</div>
                      <div className="text-xl font-bold mt-0.5">{monthCompletedBoxes} <span className="text-xs font-normal">箱</span></div>
                    </div>
                  </div>
                </div>
                <div className="w-full bg-blue-950/40 h-3 rounded-full overflow-hidden">
                  <div className="progress-bar-animated h-full rounded-full transition-all duration-500" style={{ width: `${completionRate}%` }} />
                </div>
              </div>

              {/* 8大統計卡片 */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <StatCard label="物品總筆數 / 總件數" value={`${accessibleItems.length} 筆 (${totalItemsCount}件)`} icon={Package} color="bg-blue-50 text-blue-600" />
                <StatCard label="已建立箱子總數" value={`${accessibleBoxes.length} 箱`} icon={Boxes} color="bg-indigo-50 text-indigo-600" />
                <StatCard label="尚未打包物品" value={`${unpackedCount} 筆`} icon={Clock} color="bg-slate-100 text-slate-600" />
                <StatCard label="打包中物品" value={`${packingCount} 筆`} icon={Loader} color="bg-sky-50 text-sky-600" />
                <StatCard label="已完成打包物品" value={`${completedCount} 筆`} icon={CheckCircle2} color="bg-emerald-50 text-emerald-600" />
                <StatCard label="待確認物品數量" value={`${pendingCount} 筆`} icon={AlertCircle} color="bg-amber-50 text-amber-600" />
                <StatCard label="本月新增物品" value={`${monthNewItems} 筆`} icon={CalendarPlus} color="bg-violet-50 text-violet-600" />
                <StatCard label="本月完成裝箱" value={`${monthCompletedBoxes} 箱`} icon={PackageCheck} color="bg-teal-50 text-teal-600" />
              </div>

              {/* 視覺化統計圖表 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <PieChart className="w-4 h-4 text-blue-600" /> 物品分類比例統計
                  </h4>
                  <div className="space-y-3">
                    {categories.map(cat => {
                      const count = accessibleItems.filter(i => i.categoryId === cat.categoryId).length;
                      if (count === 0) return null;
                      const pct = Math.round((count / accessibleItems.length) * 100);
                      return (
                        <div key={cat.categoryId} className="space-y-1">
                          <div className="flex justify-between text-xs font-medium">
                            <span className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                              {cat.categoryName}
                            </span>
                            <span className="text-slate-500">{count} 項 ({pct}%)</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: cat.color }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-indigo-600" /> 箱子狀態分佈與各箱容量統計
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
                    {boxStatuses.map(st => {
                      const cnt = accessibleBoxes.filter(b => b.status === st.id).length;
                      return (
                        <div key={st.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                          <div className="text-xs text-slate-500">{st.name}</div>
                          <div className="text-xl font-bold text-slate-800 mt-1">{cnt}</div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="space-y-2.5">
                    {accessibleBoxes.map(b => {
                      const cnt = items.filter(i => i.boxId === b.boxId).reduce((s, x) => s + Number(x.quantity || 1), 0);
                      const barPct = Math.min(100, cnt * 15);
                      return (
                        <div key={b.boxId} className="flex items-center gap-3 text-xs">
                          <span className="font-mono text-slate-500 w-28 shrink-0">{b.boxId}</span>
                          <div className="flex-1 bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div className="bg-amber-500 h-full rounded-full" style={{ width: `${barPct}%` }} />
                          </div>
                          <span className="font-bold text-slate-700 w-12 text-right">{cnt} 件</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 最近更新物品列表 */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-800">最近更新物品紀錄</h4>
                  <button onClick={() => setCurrentRoute('items')} className="text-xs text-blue-600 hover:text-blue-800 font-medium">查看全部物品 →</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/80 text-slate-500 text-xs border-b border-slate-200">
                        <th className="py-3 px-4 font-medium">物品編號</th>
                        <th className="py-3 px-4 font-medium">物品名稱</th>
                        <th className="py-3 px-4 font-medium">分類</th>
                        <th className="py-3 px-4 font-medium">所屬箱號</th>
                        <th className="py-3 px-4 font-medium">狀態</th>
                        <th className="py-3 px-4 font-medium">建立人員</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {accessibleItems.slice(0, 5).map(item => {
                        const st = getItemStatusObj(item.status);
                        return (
                          <tr key={item.itemId} className="hover:bg-slate-50/80 transition">
                            <td className="py-3 px-4 font-mono text-xs text-slate-500">{item.itemId}</td>
                            <td className="py-3 px-4 font-medium text-slate-800">{item.itemName}</td>
                            <td className="py-3 px-4"><span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs">{getCategoryObj(item.categoryId).categoryName}</span></td>
                            <td className="py-3 px-4 font-mono text-xs text-blue-600">{item.boxId || <span className="text-slate-400">未裝箱</span>}</td>
                            <td className="py-3 px-4"><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${st.color}`}>{st.name}</span></td>
                            <td className="py-3 px-4 text-xs text-slate-500">{getUserName(item.createdBy)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2. 物品資料管理 */}
          {currentRoute === 'items' && (
            <ItemsManagementView
              items={accessibleItems}
              boxes={accessibleBoxes}
              categories={categories}
              itemStatuses={itemStatuses}
              filters={itemFilters}
              setFilters={setItemFilters}
              getCategoryObj={getCategoryObj}
              getItemStatusObj={getItemStatusObj}
              onOpenItemModal={openItemModal}
              onViewItem={setViewItemData}
              onViewBox={(bId) => { setViewBoxId(bId); setQuickAddItemId(''); }}
              onOpenLightbox={(url, cap) => setLightboxData({ url, cap })}
              onQuickStatusChange={(itemId, newStatus) => {
                const target = items.find(i => i.itemId === itemId);
                if (!target) return;
                setItems(prev => prev.map(i => i.itemId === itemId ? { ...i, status: newStatus, updatedAt: formatNow() } : i));
                const stName = getItemStatusObj(newStatus).name;
                addLog('變更物品狀態', 'Item', itemId, `將「${target.itemName}」狀態變更為【${stName}】`);
                showToast(`已更新狀態為「${stName}」`, 'success');
              }}
              onDeleteItem={(item) => {
                setConfirmDialog({
                  title: '確認刪除物品？',
                  message: `確定要永久刪除「${item.itemName} (${item.itemId})」嗎？此動作無法復原。`,
                  onConfirm: () => {
                    setItems(prev => prev.filter(i => i.itemId !== item.itemId));
                    addLog('刪除物品', 'Item', item.itemId, `刪除物品「${item.itemName}」`);
                    showToast('物品已刪除', 'info');
                    setConfirmDialog(null);
                  }
                });
              }}
              onReorder={(fromId, toId) => {
                if (!fromId || fromId === toId) return;
                setItems(prev => {
                  const list = [...prev];
                  const fromIdx = list.findIndex(i => i.itemId === fromId);
                  const toIdx = list.findIndex(i => i.itemId === toId);
                  if (fromIdx > -1 && toIdx > -1) {
                    const [moved] = list.splice(fromIdx, 1);
                    list.splice(toIdx, 0, moved);
                  }
                  return list;
                });
                showToast('已更新物品排列順序', 'info');
              }}
            />
          )}

          {/* 3. 裝箱管理 */}
          {currentRoute === 'boxes' && (
            <BoxesManagementView
              boxes={accessibleBoxes}
              items={items}
              categories={categories}
              boxStatuses={boxStatuses}
              filters={boxFilters}
              setFilters={setBoxFilters}
              getCategoryObj={getCategoryObj}
              getBoxStatusObj={getBoxStatusObj}
              getUserName={getUserName}
              onOpenBoxModal={openBoxModal}
              onViewBox={(bId) => { setViewBoxId(bId); setQuickAddItemId(''); }}
              onDeleteBox={(box) => {
                setConfirmDialog({
                  title: '確認刪除箱子？',
                  message: `刪除「${box.boxName} (${box.boxId})」後，箱內原有物品將自動轉為「未裝箱」狀態。確定要刪除嗎？`,
                  onConfirm: () => {
                    setItems(prev => prev.map(i => i.boxId === box.boxId ? { ...i, boxId: '', status: 'unpacked' } : i));
                    setBoxes(prev => prev.filter(b => b.boxId !== box.boxId));
                    addLog('刪除箱子', 'Box', box.boxId, `刪除箱子「${box.boxName}」`);
                    showToast('箱子已刪除，原箱內物品已轉為未裝箱', 'info');
                    setConfirmDialog(null);
                  }
                });
              }}
            />
          )}

          {/* 4. 分類與狀態管理 (管理者專用) */}
          {currentRoute === 'categories' && isAdmin && (
            <CategoriesManagementView
              categories={categories}
              items={items}
              itemStatuses={itemStatuses}
              boxStatuses={boxStatuses}
              onAddCategory={(name, color) => {
                const newId = `CAT-${String(categories.length + 1).padStart(2, '0')}`;
                setCategories(prev => [...prev, { categoryId: newId, categoryName: name, color, status: 'active', createdAt: formatNow().split(' ')[0] }]);
                addLog('新增分類', 'Category', newId, `新增系統分類「${name}」`);
                showToast(`已新增分類「${name}」`, 'success');
              }}
              onRenameCategory={(cat) => {
                setQuickRenameModal({
                  title: '修改分類名稱',
                  initialValue: cat.categoryName,
                  onSave: (val) => {
                    setCategories(prev => prev.map(c => c.categoryId === cat.categoryId ? { ...c, categoryName: val } : c));
                    addLog('修改分類', 'Category', cat.categoryId, `修改分類名稱為「${val}」`);
                    showToast('分類名稱已更新', 'success');
                    setQuickRenameModal(null);
                  }
                });
              }}
              onDeleteCategory={(cat) => {
                const usedCount = items.filter(i => i.categoryId === cat.categoryId).length;
                if (usedCount > 0) {
                  showToast(`此分類尚有 ${usedCount} 項物品使用中，無法直接刪除！`, 'error');
                  return;
                }
                setConfirmDialog({
                  title: '刪除分類？',
                  message: `確定要刪除「${cat.categoryName}」分類嗎？`,
                  onConfirm: () => {
                    setCategories(prev => prev.filter(c => c.categoryId !== cat.categoryId));
                    addLog('刪除分類', 'Category', cat.categoryId, `刪除分類「${cat.categoryName}」`);
                    showToast('分類已刪除', 'info');
                    setConfirmDialog(null);
                  }
                });
              }}
              onRenameStatus={(type, idx, currentName) => {
                setQuickRenameModal({
                  title: '修改狀態顯示名稱',
                  initialValue: currentName,
                  onSave: (val) => {
                    if (type === 'item') {
                      setItemStatuses(prev => prev.map((s, i) => i === idx ? { ...s, name: val } : s));
                    } else {
                      setBoxStatuses(prev => prev.map((s, i) => i === idx ? { ...s, name: val } : s));
                    }
                    addLog('修改狀態設定', 'Settings', type, `將狀態名稱更新為「${val}」`);
                    showToast('狀態顯示名稱已更新', 'success');
                    setQuickRenameModal(null);
                  }
                });
              }}
            />
          )}

          {/* 5. 使用者管理 (管理者專用) */}
          {currentRoute === 'users' && isAdmin && (
            <UsersManagementView
              users={users}
              items={items}
              boxes={boxes}
              currentUser={currentUser}
              onOpenUserModal={(u = null) => {
                setUserModalData({
                  isEdit: Boolean(u),
                  form: u ? { ...u, password: '' } : { uid: '', name: '', email: '', role: 'user', status: 'active', password: '' }
                });
              }}
              onToggleStatus={(u) => {
                const nextStatus = u.status === 'active' ? 'disabled' : 'active';
                setUsers(prev => prev.map(x => x.uid === u.uid ? { ...x, status: nextStatus, updatedAt: formatNow() } : x));
                const label = nextStatus === 'active' ? '啟用' : '停用';
                addLog(`${label}帳號`, 'User', u.uid, `將使用者「${u.name}」狀態設為${label}`);
                showToast(`已${label}帳號「${u.name}」`, 'info');
              }}
            />
          )}

          {/* 6. 系統操作紀錄 */}
          {currentRoute === 'logs' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">系統操作稽核紀錄</h3>
                  <p className="text-xs text-slate-500">{isAdmin ? '顯示全系統所有操作異動日誌' : '顯示您的個人操作異動日誌'}</p>
                </div>
                <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-medium">
                  共 {(isAdmin ? activityLogs : activityLogs.filter(l => l.userId === currentUser.uid)).length} 筆紀錄
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {(isAdmin ? activityLogs : activityLogs.filter(l => l.userId === currentUser.uid)).map(log => (
                  <div key={log.logId} className="p-4 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 p-2 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                        <Activity className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800">{log.action}</span>
                          <span className="font-mono text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded">{log.targetId}</span>
                        </div>
                        <p className="text-slate-600 text-xs mt-0.5">{log.description}</p>
                      </div>
                    </div>
                    <div className="text-xs text-slate-400 sm:text-right pl-11 sm:pl-0">
                      <div className="font-medium text-slate-600">{log.userName}</div>
                      <div>{log.createdAt}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. 個人資料與密碼設定 */}
          {currentRoute === 'profile' && (
            <ProfileView
              currentUser={currentUser}
              myItems={items.filter(i => i.createdBy === currentUser.uid)}
              myBoxes={boxes.filter(b => b.createdBy === currentUser.uid)}
              onUpdateName={(newName) => {
                setCurrentUser(prev => ({ ...prev, name: newName, updatedAt: formatNow() }));
                setUsers(prev => prev.map(u => u.uid === currentUser.uid ? { ...u, name: newName, updatedAt: formatNow() } : u));
                addLog('修改個人資料', 'User', currentUser.uid, `更新個人顯示名稱為「${newName}」`);
                showToast('個人名稱已更新！', 'success');
              }}
              onUpdatePassword={(oldPwd, newPwd, confirmPwd) => {
                if (oldPwd !== currentUser.password) {
                  showToast('目前密碼輸入錯誤！', 'error');
                  return false;
                }
                if (newPwd !== confirmPwd) {
                  showToast('兩次輸入的新密碼不一致！', 'error');
                  return false;
                }
                setCurrentUser(prev => ({ ...prev, password: newPwd, updatedAt: formatNow() }));
                setUsers(prev => prev.map(u => u.uid === currentUser.uid ? { ...u, password: newPwd, updatedAt: formatNow() } : u));
                addLog('修改密碼', 'User', currentUser.uid, '使用者自行變更登入密碼');
                showToast('密碼已成功更新！下次登入請使用新密碼', 'success');
                return true;
              }}
            />
          )}
        </div>
      </main>

      {/* ==================== 通用彈窗群組 ==================== */}

      {/* 1. 新增/編輯物品 Modal */}
      {itemModalData && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden my-8 modal-animate">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {itemModalData.isEdit ? `編輯物品 (${itemModalData.form.itemId})` : '新增物品資料'}
              </h3>
              <button onClick={() => setItemModalData(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = itemModalData.form;
                const now = formatNow();
                if (itemModalData.isEdit) {
                  setItems(prev => prev.map(i => i.itemId === f.itemId ? { ...f, updatedAt: now } : i));
                  addLog('編輯物品', 'Item', f.itemId, `修改物品「${f.itemName}」資料`);
                  showToast('物品資料已更新！', 'success');
                } else {
                  const newId = `ITM-${1001 + items.length + Math.floor(Math.random() * 90)}`;
                  setItems(prev => [{ ...f, itemId: newId, createdBy: currentUser.uid, createdAt: now, updatedAt: now }, ...prev]);
                  addLog('新增物品', 'Item', newId, `建立新物品「${f.itemName}」`);
                  showToast(`已成功新增物品 (${newId})`, 'success');
                }
                setItemModalData(null);
              }}
              className="p-6 space-y-4 max-h-[80vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">物品名稱 <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={itemModalData.form.itemName}
                    onChange={(e) => setItemModalData({ ...itemModalData, form: { ...itemModalData.form, itemName: e.target.value } })}
                    placeholder="例如：冬季羽絨外套"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">物品分類 <span className="text-rose-500">*</span></label>
                  <select
                    value={itemModalData.form.categoryId}
                    onChange={(e) => setItemModalData({ ...itemModalData, form: { ...itemModalData.form, categoryId: e.target.value } })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white outline-none"
                  >
                    {categories.map(c => <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">數量 <span className="text-rose-500">*</span></label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={itemModalData.form.quantity}
                    onChange={(e) => setItemModalData({ ...itemModalData, form: { ...itemModalData.form, quantity: parseInt(e.target.value, 10) || 1 } })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">打包狀態</label>
                  <select
                    value={itemModalData.form.status}
                    onChange={(e) => setItemModalData({ ...itemModalData, form: { ...itemModalData.form, status: e.target.value } })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white outline-none"
                  >
                    {itemStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">所屬箱號</label>
                  <select
                    value={itemModalData.form.boxId}
                    onChange={(e) => setItemModalData({ ...itemModalData, form: { ...itemModalData.form, boxId: e.target.value } })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white outline-none"
                  >
                    <option value="">-- 尚未指定箱號 --</option>
                    {accessibleBoxes.map(b => {
                      const isSealed = b.status === 'sealed' && itemModalData.form.boxId !== b.boxId;
                      return (
                        <option key={b.boxId} value={b.boxId} disabled={isSealed}>
                          {b.boxId} - {b.boxName} {isSealed ? '(已封箱)' : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">目前存放位置</label>
                  <input
                    type="text"
                    value={itemModalData.form.location}
                    onChange={(e) => setItemModalData({ ...itemModalData, form: { ...itemModalData.form, location: e.target.value } })}
                    placeholder="例如：主臥室衣櫃、客廳"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">物品詳細描述</label>
                <textarea
                  rows="2"
                  value={itemModalData.form.description}
                  onChange={(e) => setItemModalData({ ...itemModalData, form: { ...itemModalData.form, description: e.target.value } })}
                  placeholder="描述品牌、尺寸、顏色或材質..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">備註事項</label>
                <input
                  type="text"
                  value={itemModalData.form.notes}
                  onChange={(e) => setItemModalData({ ...itemModalData, form: { ...itemModalData.form, notes: e.target.value } })}
                  placeholder="例如：易碎請小心輕放、需防潮"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">物品圖片（支援 JPG, PNG, WEBP，可多張上傳或拍照）</label>
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:border-blue-500 transition bg-slate-50/50">
                  <input
                    type="file"
                    id="react-item-img"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      handleImageFiles(e.target.files, (newImg) => {
                        setItemModalData(prev => ({
                          ...prev,
                          form: { ...prev.form, images: [...prev.form.images, newImg] }
                        }));
                      });
                      e.target.value = '';
                    }}
                  />
                  <label htmlFor="react-item-img" className="cursor-pointer flex flex-col items-center justify-center gap-1">
                    <Camera className="w-8 h-8 text-blue-500" />
                    <span className="text-sm font-medium text-slate-700">點擊選擇圖片或開啟相機拍照</span>
                  </label>
                </div>
                {itemModalData.form.images?.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-3">
                    {itemModalData.form.images.map((img, idx) => (
                      <div key={idx} className="relative rounded-xl overflow-hidden border border-slate-200 aspect-square bg-slate-100">
                        <img src={img.imageUrl} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setItemModalData(prev => ({
                            ...prev,
                            form: { ...prev.form, images: prev.form.images.filter((_, i) => i !== idx) }
                          }))}
                          className="absolute top-1.5 right-1.5 bg-rose-600 text-white p-1 rounded-full shadow-md"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-3">
                <button type="button" onClick={() => setItemModalData(null)} className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium">取消</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm">儲存物品資料</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. 物品詳細檢視 Modal */}
      {viewItemData && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden my-8 modal-animate">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-blue-100 text-blue-800 text-xs font-mono font-bold rounded-lg">{viewItemData.itemId}</span>
                <h3 className="text-lg font-bold text-slate-900">{viewItemData.itemName}</h3>
              </div>
              <button onClick={() => setViewItemData(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-sm">
                <div><span className="text-xs text-slate-400 block">物品分類</span><span className="font-semibold">{getCategoryObj(viewItemData.categoryId).categoryName}</span></div>
                <div><span className="text-xs text-slate-400 block">數量</span><span className="font-semibold">{viewItemData.quantity} 件</span></div>
                <div>
                  <span className="text-xs text-slate-400 block">打包狀態</span>
                  <span className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${getItemStatusObj(viewItemData.status).color}`}>
                    {getItemStatusObj(viewItemData.status).name}
                  </span>
                </div>
                <div><span className="text-xs text-slate-400 block">所屬箱號</span><span className="font-semibold text-blue-600">{viewItemData.boxId || '尚未裝箱'}</span></div>
                <div><span className="text-xs text-slate-400 block">存放位置</span><span className="font-semibold">{viewItemData.location || '未填寫'}</span></div>
                <div><span className="text-xs text-slate-400 block">建立人員</span><span className="font-semibold">{getUserName(viewItemData.createdBy)}</span></div>
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <h5 className="text-xs font-bold text-slate-500 uppercase mb-1">物品詳細描述</h5>
                  <p className="text-slate-700 bg-white p-3 rounded-xl border border-slate-200">{viewItemData.description || '無詳細描述'}</p>
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-500 uppercase mb-1">備註事項</h5>
                  <p className="text-slate-700 bg-amber-50/50 p-3 rounded-xl border border-amber-200/60">{viewItemData.notes || '無特殊備註'}</p>
                </div>
              </div>
              <div>
                <h5 className="text-xs font-bold text-slate-500 uppercase mb-2">物品照片紀錄 ({viewItemData.images?.length || 0} 張)</h5>
                {viewItemData.images?.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {viewItemData.images.map((img, i) => (
                      <div
                        key={i}
                        onClick={() => setLightboxData({ url: img.imageUrl, cap: `上傳者：${img.uploadedBy} | 時間：${img.uploadedAt}` })}
                        className="group relative rounded-xl overflow-hidden border border-slate-200 aspect-video bg-slate-100 cursor-zoom-in"
                      >
                        <img src={img.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition" />
                        <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] px-2 py-1 truncate">
                          {img.uploadedBy} • {img.uploadedAt}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-slate-400 bg-slate-50 p-6 rounded-xl text-center border border-dashed border-slate-200">此物品尚未上傳任何照片</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. 新增/編輯箱子 Modal */}
      {boxModalData && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden my-8 modal-animate">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {boxModalData.isEdit ? `編輯箱子 (${boxModalData.form.boxId})` : '建立新箱子'}
              </h3>
              <button onClick={() => setBoxModalData(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = boxModalData.form;
                const now = formatNow();
                if (boxModalData.isEdit) {
                  setBoxes(prev => prev.map(b => b.boxId === f.boxId ? { ...f, updatedAt: now } : b));
                  addLog('編輯箱子', 'Box', f.boxId, `更新箱子「${f.boxName}」資料`);
                  showToast('箱子資料已更新！', 'success');
                } else {
                  const newId = `BOX-2026-${String(boxes.length + 1).padStart(3, '0')}`;
                  setBoxes(prev => [{ ...f, boxId: newId, createdBy: currentUser.uid, createdAt: now, updatedAt: now }, ...prev]);
                  addLog('建立箱子', 'Box', newId, `建立新箱子「${f.boxName}」`);
                  showToast(`已成功建立箱子 (${newId})`, 'success');
                }
                setBoxModalData(null);
              }}
              className="p-6 space-y-4 max-h-[80vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">箱子名稱 <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={boxModalData.form.boxName}
                    onChange={(e) => setBoxModalData({ ...boxModalData, form: { ...boxModalData.form, boxName: e.target.value } })}
                    placeholder="例如：主臥冬季衣物箱 A"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">箱子主要分類 <span className="text-rose-500">*</span></label>
                  <select
                    value={boxModalData.form.categoryId}
                    onChange={(e) => setBoxModalData({ ...boxModalData, form: { ...boxModalData.form, categoryId: e.target.value } })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white outline-none"
                  >
                    {categories.map(c => <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">箱子狀態</label>
                  <select
                    value={boxModalData.form.status}
                    onChange={(e) => setBoxModalData({ ...boxModalData, form: { ...boxModalData.form, status: e.target.value } })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white outline-none"
                  >
                    {boxStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">箱子存放位置</label>
                  <input
                    type="text"
                    value={boxModalData.form.location}
                    onChange={(e) => setBoxModalData({ ...boxModalData, form: { ...boxModalData.form, location: e.target.value } })}
                    placeholder="例如：客廳玄關旁、B1倉庫"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">箱子用途與內容說明</label>
                <textarea
                  rows="2"
                  value={boxModalData.form.description}
                  onChange={(e) => setBoxModalData({ ...boxModalData, form: { ...boxModalData.form, description: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">特殊注意事項（備註）</label>
                <input
                  type="text"
                  value={boxModalData.form.notes}
                  onChange={(e) => setBoxModalData({ ...boxModalData, form: { ...boxModalData.form, notes: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">箱子外觀照片</label>
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:border-blue-500 transition bg-slate-50/50">
                  <input
                    type="file"
                    id="react-box-img"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      handleImageFiles(e.target.files, (newImg) => {
                        setBoxModalData(prev => ({
                          ...prev,
                          form: { ...prev.form, images: [...prev.form.images, newImg] }
                        }));
                      });
                      e.target.value = '';
                    }}
                  />
                  <label htmlFor="react-box-img" className="cursor-pointer flex flex-col items-center justify-center gap-1">
                    <ImagePlus className="w-8 h-8 text-blue-500" />
                    <span className="text-sm font-medium text-slate-700">上傳箱子外觀或封箱照片</span>
                  </label>
                </div>
                {boxModalData.form.images?.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-3">
                    {boxModalData.form.images.map((img, idx) => (
                      <div key={idx} className="relative rounded-xl overflow-hidden border border-slate-200 aspect-square bg-slate-100">
                        <img src={img.imageUrl} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setBoxModalData(prev => ({
                            ...prev,
                            form: { ...prev.form, images: prev.form.images.filter((_, i) => i !== idx) }
                          }))}
                          className="absolute top-1.5 right-1.5 bg-rose-600 text-white p-1 rounded-full shadow-md"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="pt-4 border-t border-slate-200 flex justify-end gap-3">
                <button type="button" onClick={() => setBoxModalData(null)} className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium">取消</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm">儲存箱子資料</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. 箱子內容物與裝箱管理 Modal */}
      {viewBoxId && (() => {
        const box = boxes.find(b => b.boxId === viewBoxId);
        if (!box) return null;
        const boxItems = items.filter(i => i.boxId === box.boxId);
        const unpackedAvailableItems = accessibleItems.filter(i => !i.boxId);
        const isSealed = box.status === 'sealed';

        return (
          <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden my-8 modal-animate">
              <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 bg-blue-600 text-white text-xs font-mono font-bold rounded-lg">{box.boxId}</span>
                  <div>
                    <h3 className="text-lg font-bold">{box.boxName}</h3>
                    <p className="text-xs text-slate-400">
                      分類：{getCategoryObj(box.categoryId).categoryName} • 存放位置：{box.location || '未設定'} • 建立者：{getUserName(box.createdBy)}
                    </p>
                  </div>
                </div>
                <button onClick={() => setViewBoxId(null)} className="text-slate-400 hover:text-white p-1 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 max-h-[82vh] overflow-y-auto space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase">目前裝箱狀態</div>
                    <p className="text-xs text-slate-500 mt-0.5">{getBoxStatusObj(box.status).desc}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {boxStatuses.map(st => (
                      <button
                        key={st.id}
                        onClick={() => {
                          setBoxes(prev => prev.map(b => b.boxId === box.boxId ? { ...b, status: st.id, updatedAt: formatNow() } : b));
                          if (st.id === 'completed' || st.id === 'sealed') {
                            setItems(prev => prev.map(i => i.boxId === box.boxId ? { ...i, status: 'completed', updatedAt: formatNow() } : i));
                          }
                          addLog('變更箱子狀態', 'Box', box.boxId, `將箱子「${box.boxName}」狀態設為【${st.name}】`);
                          showToast(`箱子狀態已更新為「${st.name}」`, 'success');
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                          box.status === st.id ? 'bg-blue-600 text-white border-blue-600 shadow-xs' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {st.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 快速裝入未裝箱物品 */}
                <div className={`p-4 rounded-xl border ${isSealed ? 'bg-purple-50/50 border-purple-200' : 'bg-blue-50/50 border-blue-200'}`}>
                  <h4 className={`text-sm font-bold ${isSealed ? 'text-purple-900' : 'text-blue-900'} mb-2 flex items-center gap-2`}>
                    {isSealed ? <Lock className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
                    <span>{isSealed ? '此箱已封箱（如需新增物品請先變更狀態為「裝箱中」）' : '將未裝箱物品快速放入此箱'}</span>
                  </h4>
                  {!isSealed && (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        value={quickAddItemId}
                        onChange={(e) => setQuickAddItemId(e.target.value)}
                        className="flex-1 px-3 py-2 text-sm border border-blue-300 rounded-xl bg-white outline-none"
                      >
                        <option value="">-- 選擇尚未裝箱的物品 ({unpackedAvailableItems.length} 項可選) --</option>
                        {unpackedAvailableItems.map(i => (
                          <option key={i.itemId} value={i.itemId}>[{i.itemId}] {i.itemName} (數量: {i.quantity})</option>
                        ))}
                      </select>
                      <button
                        onClick={() => {
                          if (!quickAddItemId) {
                            showToast('請先選擇要裝入的物品', 'warning');
                            return;
                          }
                          const targetItem = items.find(i => i.itemId === quickAddItemId);
                          if (!targetItem) return;
                          setItems(prev => prev.map(i => i.itemId === quickAddItemId ? {
                            ...i,
                            boxId: box.boxId,
                            status: box.status === 'completed' ? 'completed' : 'packing',
                            location: box.location || i.location,
                            updatedAt: formatNow()
                          } : i));
                          if (box.status === 'not_started') {
                            setBoxes(prev => prev.map(b => b.boxId === box.boxId ? { ...b, status: 'in_progress' } : b));
                          }
                          addLog('物品裝箱', 'Box', box.boxId, `將物品「${targetItem.itemName}」裝入箱子 ${box.boxId}`);
                          showToast(`已將「${targetItem.itemName}」裝入箱子`, 'success');
                          setQuickAddItemId('');
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition"
                      >
                        確認裝入箱子
                      </button>
                    </div>
                  )}
                </div>

                {/* 箱內物品清單 */}
                <div>
                  <h4 className="text-sm font-bold text-slate-800 mb-3">箱內物品清單 ({boxItems.length} 項)</h4>
                  {boxItems.length > 0 ? (
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                          <tr>
                            <th className="py-2.5 px-3">物品編號 / 名稱</th>
                            <th className="py-2.5 px-3">分類</th>
                            <th className="py-2.5 px-3">數量</th>
                            <th className="py-2.5 px-3">狀態</th>
                            <th className="py-2.5 px-3 text-right">操作</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {boxItems.map(item => {
                            const st = getItemStatusObj(item.status);
                            return (
                              <tr key={item.itemId} className="hover:bg-slate-50">
                                <td className="py-2.5 px-3">
                                  <div className="font-mono text-[10px] text-slate-400">{item.itemId}</div>
                                  <div className="font-semibold text-slate-800">{item.itemName}</div>
                                </td>
                                <td className="py-2.5 px-3 text-xs text-slate-600">{getCategoryObj(item.categoryId).categoryName}</td>
                                <td className="py-2.5 px-3 font-medium">{item.quantity}</td>
                                <td className="py-2.5 px-3"><span className={`px-2 py-0.5 rounded-full text-xs border ${st.color}`}>{st.name}</span></td>
                                <td className="py-2.5 px-3 text-right">
                                  {!isSealed ? (
                                    <button
                                      onClick={() => {
                                        setItems(prev => prev.map(i => i.itemId === item.itemId ? { ...i, boxId: '', status: 'unpacked', updatedAt: formatNow() } : i));
                                        addLog('物品移出箱子', 'Box', box.boxId, `將物品「${item.itemName}」移出箱子 ${box.boxId}`);
                                        showToast(`已將「${item.itemName}」移出箱子`, 'info');
                                      }}
                                      className="text-xs text-rose-600 hover:bg-rose-50 px-2.5 py-1 rounded-lg font-medium transition"
                                    >
                                      移出箱子
                                    </button>
                                  ) : (
                                    <span className="text-xs text-slate-400">已鎖定</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-sm text-slate-500">
                      目前箱子內尚未放入任何物品
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 5. 燈箱放大檢視 */}
      {lightboxData && (
        <div onClick={() => setLightboxData(null)} className="fixed inset-0 bg-black/90 z-[60] flex flex-col items-center justify-center p-4">
          <button className="absolute top-4 right-4 text-white/80 hover:text-white p-2 bg-white/10 rounded-full">
            <X className="w-6 h-6" />
          </button>
          <img src={lightboxData.url} alt="" className="max-w-full max-h-[80vh] rounded-xl shadow-2xl object-contain" onClick={(e) => e.stopPropagation()} />
          <div className="mt-4 text-white/90 text-sm bg-white/10 px-4 py-2 rounded-full" onClick={(e) => e.stopPropagation()}>
            {lightboxData.cap}
          </div>
        </div>
      )}

      {/* 6. 二次確認刪除 Modal */}
      {confirmDialog && (
        <div className="fixed inset-0 bg-slate-900/60 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 modal-animate">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <div className="p-2.5 bg-rose-100 rounded-full">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">{confirmDialog.title}</h3>
            </div>
            <p className="text-sm text-slate-600 mb-6">{confirmDialog.message}</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setConfirmDialog(null)} className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium text-sm">取消</button>
              <button onClick={confirmDialog.onConfirm} className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-medium text-sm shadow-sm">確定刪除</button>
            </div>
          </div>
        </div>
      )}

      {/* 7. 新增/編輯使用者 Modal */}
      {userModalData && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden modal-animate">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">{userModalData.isEdit ? `編輯使用者 (${userModalData.form.uid})` : '新增使用者帳號'}</h3>
              <button onClick={() => setUserModalData(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = userModalData.form;
                const now = formatNow();
                if (userModalData.isEdit) {
                  setUsers(prev => prev.map(u => u.uid === f.uid ? {
                    ...u,
                    name: f.name,
                    email: f.email,
                    role: f.role,
                    status: f.status,
                    password: f.password ? f.password : u.password,
                    updatedAt: now
                  } : u));
                  addLog('編輯使用者', 'User', f.uid, `修改使用者「${f.name}」權限與資料`);
                  showToast('使用者資料已更新', 'success');
                } else {
                  const newUid = `USR-${String(users.length + 1).padStart(3, '0')}`;
                  setUsers(prev => [...prev, { ...f, uid: newUid, password: f.password || '123456', createdAt: now, updatedAt: now }]);
                  addLog('新增使用者', 'User', newUid, `建立新使用者帳號「${f.name}」`);
                  showToast(`已成功建立帳號 (${newUid})`, 'success');
                }
                setUserModalData(null);
              }}
              className="p-6 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">使用者名稱 <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  value={userModalData.form.name}
                  onChange={(e) => setUserModalData({ ...userModalData, form: { ...userModalData.form, name: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">電子郵件帳號 <span className="text-rose-500">*</span></label>
                <input
                  type="email"
                  required
                  value={userModalData.form.email}
                  onChange={(e) => setUserModalData({ ...userModalData, form: { ...userModalData.form, email: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">系統角色權限</label>
                <select
                  value={userModalData.form.role}
                  onChange={(e) => setUserModalData({ ...userModalData, form: { ...userModalData.form, role: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white outline-none"
                >
                  <option value="user">一般使用者 (User)</option>
                  <option value="admin">系統管理者 (Admin)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">帳號狀態</label>
                <select
                  value={userModalData.form.status}
                  onChange={(e) => setUserModalData({ ...userModalData, form: { ...userModalData.form, status: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white outline-none"
                >
                  <option value="active">啟用中 (Active)</option>
                  <option value="disabled">已停用 (Disabled)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">登入密碼 <span className="text-xs text-slate-400">(編輯留空則不修改)</span></label>
                <input
                  type="password"
                  required={!userModalData.isEdit}
                  value={userModalData.form.password}
                  onChange={(e) => setUserModalData({ ...userModalData, form: { ...userModalData.form, password: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                />
              </div>
              <div className="pt-4 border-t border-slate-200 flex justify-end gap-3">
                <button type="button" onClick={() => setUserModalData(null)} className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium">取消</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium">儲存帳號</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 8. 快速修改名稱 Modal */}
      {quickRenameModal && (
        <QuickRenameDialog
          title={quickRenameModal.title}
          initialValue={quickRenameModal.initialValue}
          onClose={() => setQuickRenameModal(null)}
          onSave={quickRenameModal.onSave}
        />
      )}
    </div>
  );
}

// ==================== 子元件拆分 ====================

function ToastContainer({ toasts }) {
  return (
    <div className="fixed top-4 right-4 z-[70] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => {
        const bg = t.type === 'error' ? 'bg-rose-600' : t.type === 'warning' ? 'bg-amber-500' : t.type === 'info' ? 'bg-slate-800' : 'bg-emerald-600';
        return (
          <div key={t.id} className={`${bg} text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium pointer-events-auto modal-animate`}>
            {t.message}
          </div>
        );
      })}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="boxflow-card p-4">
      <div className="flex items-center justify-between text-slate-500 mb-2">
        <span className="text-xs font-medium">{label}</span>
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-xl sm:text-2xl font-bold text-slate-900">{value}</div>
    </div>
  );
}

function QuickRenameDialog({ title, initialValue, onClose, onSave }) {
  const [val, setVal] = useState(initialValue);
  return (
    <div className="fixed inset-0 bg-slate-900/60 z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl space-y-4 modal-animate">
        <h4 className="font-bold text-slate-900">{title}</h4>
        <input
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-3 py-1.5 text-sm border rounded-xl">取消</button>
          <button onClick={() => val.trim() && onSave(val.trim())} className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded-xl">儲存</button>
        </div>
      </div>
    </div>
  );
}

function ItemsManagementView({
  items, boxes, categories, itemStatuses, filters, setFilters,
  getCategoryObj, getItemStatusObj, onOpenItemModal, onViewItem,
  onViewBox, onOpenLightbox, onQuickStatusChange, onDeleteItem, onReorder
}) {
  const [draggedId, setDraggedId] = useState(null);

  const filtered = items.filter(item => {
    const matchSearch = !filters.search ||
      item.itemName.toLowerCase().includes(filters.search.toLowerCase()) ||
      item.itemId.toLowerCase().includes(filters.search.toLowerCase()) ||
      (item.location && item.location.toLowerCase().includes(filters.search.toLowerCase()));
    const matchCat = filters.category === 'all' || item.categoryId === filters.category;
    const matchStatus = filters.status === 'all' || item.status === filters.status;
    const matchBox = filters.box === 'all' || (filters.box === 'unassigned' && !item.boxId) || item.boxId === filters.box;
    return matchSearch && matchCat && matchStatus && matchBox;
  });

  const renderTable = (list) => (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50/70 text-slate-500 text-xs border-b border-slate-200">
            <th className="py-3 px-3 w-8"></th>
            <th className="py-3 px-3 font-medium">圖片</th>
            <th className="py-3 px-3 font-medium">編號 / 名稱</th>
            <th className="py-3 px-3 font-medium">分類</th>
            <th className="py-3 px-3 font-medium">數量</th>
            <th className="py-3 px-3 font-medium">所屬箱號</th>
            <th className="py-3 px-3 font-medium">存放位置</th>
            <th className="py-3 px-3 font-medium">打包狀態</th>
            <th className="py-3 px-3 font-medium text-right">操作</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {list.map(item => {
            const st = getItemStatusObj(item.status);
            const thumb = item.images?.[0]?.imageUrl;
            return (
              <tr
                key={item.itemId}
                draggable
                onDragStart={() => setDraggedId(item.itemId)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => { onReorder(draggedId, item.itemId); setDraggedId(null); }}
                className="hover:bg-slate-50/90 transition cursor-grab active:cursor-grabbing"
              >
                <td className="py-3 px-3 text-slate-300"><GripVertical className="w-4 h-4" /></td>
                <td className="py-3 px-3">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={item.itemName}
                      onClick={() => onOpenLightbox(thumb, `${item.itemName} (${item.itemId})`)}
                      className="w-11 h-11 rounded-lg object-cover border border-slate-200 cursor-zoom-in"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-200/60">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}
                </td>
                <td className="py-3 px-3">
                  <div className="font-mono text-[11px] text-slate-400">{item.itemId}</div>
                  <button onClick={() => onViewItem(item)} className="font-semibold text-slate-800 hover:text-blue-600 text-left">
                    {item.itemName}
                  </button>
                </td>
                <td className="py-3 px-3">
                  <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium">
                    {getCategoryObj(item.categoryId).categoryName}
                  </span>
                </td>
                <td className="py-3 px-3 font-medium text-slate-700">{item.quantity}</td>
                <td className="py-3 px-3">
                  {item.boxId ? (
                    <button onClick={() => onViewBox(item.boxId)} className="font-mono text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2.5 py-1 rounded-lg font-medium transition">
                      {item.boxId}
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">未裝箱</span>
                  )}
                </td>
                <td className="py-3 px-3 text-xs text-slate-600">{item.location || '-'}</td>
                <td className="py-3 px-3">
                  <select
                    value={item.status}
                    onChange={(e) => onQuickStatusChange(item.itemId, e.target.value)}
                    className={`text-xs font-medium px-2.5 py-1 rounded-full border outline-none cursor-pointer ${st.color}`}
                  >
                    {itemStatuses.map(s => <option key={s.id} value={s.id} className="bg-white text-slate-800">{s.name}</option>)}
                  </select>
                </td>
                <td className="py-3 px-3 text-right whitespace-nowrap">
                  <button onClick={() => onViewItem(item)} className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"><Eye className="w-4 h-4" /></button>
                  <button onClick={() => onOpenItemModal(item)} className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition"><Edit3 className="w-4 h-4" /></button>
                  <button onClick={() => onDeleteItem(item)} className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="搜尋物品名稱、編號或存放位置..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-xl outline-none"
            />
          </div>
          <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none">
            <option value="all">所有物品分類</option>
            {categories.map(c => <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>)}
          </select>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none">
            <option value="all">所有打包狀態</option>
            {itemStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={filters.box} onChange={(e) => setFilters({ ...filters, box: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none">
            <option value="all">所有箱號</option>
            <option value="unassigned">尚未指定箱號</option>
            {boxes.map(b => <option key={b.boxId} value={b.boxId}>{b.boxId} ({b.boxName})</option>)}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none font-medium text-slate-700">
            <input
              type="checkbox"
              checked={filters.groupByCategory}
              onChange={(e) => setFilters({ ...filters, groupByCategory: e.target.checked })}
              className="rounded text-blue-600 w-4 h-4"
            />
            <span>依分類分組顯示</span>
          </label>
          <button onClick={() => setFilters({ search: '', category: 'all', status: 'all', box: 'all', groupByCategory: false })} className="text-slate-500 hover:text-blue-600 font-medium">
            重設篩選條件
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <PackageX className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h4 className="font-bold text-slate-800">找不到符合條件的物品</h4>
        </div>
      ) : filters.groupByCategory ? (
        Object.entries(filtered.reduce((acc, item) => {
          (acc[item.categoryId] = acc[item.categoryId] || []).push(item);
          return acc;
        }, {})).map(([catId, list]) => (
          <div key={catId} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden mb-4">
            <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 font-bold text-slate-800 text-sm flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getCategoryObj(catId).color }} />
              <span>{getCategoryObj(catId).categoryName} ({list.length} 項)</span>
            </div>
            {renderTable(list)}
          </div>
        ))
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {renderTable(filtered)}
        </div>
      )}
    </div>
  );
}

function BoxesManagementView({
  boxes, items, categories, boxStatuses, filters, setFilters,
  getCategoryObj, getBoxStatusObj, getUserName, onOpenBoxModal, onViewBox, onDeleteBox
}) {
  const filtered = boxes.filter(box => {
    const matchSearch = !filters.search ||
      box.boxId.toLowerCase().includes(filters.search.toLowerCase()) ||
      box.boxName.toLowerCase().includes(filters.search.toLowerCase()) ||
      (box.location && box.location.toLowerCase().includes(filters.search.toLowerCase()));
    const matchCat = filters.category === 'all' || box.categoryId === filters.category;
    const matchStatus = filters.status === 'all' || box.status === filters.status;
    return matchSearch && matchCat && matchStatus;
  });

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            placeholder="搜尋箱號、箱子名稱或存放位置..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-xl outline-none"
          />
        </div>
        <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none">
          <option value="all">所有箱子分類</option>
          {categories.map(c => <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>)}
        </select>
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none">
          <option value="all">所有箱子狀態</option>
          {boxStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(box => {
          const st = getBoxStatusObj(box.status);
          const boxItems = items.filter(i => i.boxId === box.boxId);
          const totalPieces = boxItems.reduce((sum, i) => sum + Number(i.quantity || 1), 0);
          const coverImg = box.images?.[0]?.imageUrl;

          return (
            <div key={box.boxId} className="boxflow-card overflow-hidden flex flex-col justify-between">
              <div>
                <div onClick={() => onViewBox(box.boxId)} className="relative h-40 bg-slate-100 border-b border-slate-100 overflow-hidden cursor-pointer">
                  {coverImg ? (
                    <img src={coverImg} alt={box.boxName} className="w-full h-full object-cover hover:scale-105 transition duration-300" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                      <Package className="w-10 h-10 mb-1 opacity-50" />
                      <span className="text-xs">尚無箱子外觀照片</span>
                    </div>
                  )}
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 bg-slate-900/80 text-white font-mono text-xs font-bold rounded-lg">{box.boxId}</span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold shadow-xs ${st.color}`}>{st.name}</span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="font-medium text-blue-600">{getCategoryObj(box.categoryId).categoryName}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {box.location || '未指定位置'}</span>
                  </div>
                  <h4 onClick={() => onViewBox(box.boxId)} className="text-base font-bold text-slate-900 hover:text-blue-600 cursor-pointer line-clamp-1">
                    {box.boxName}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 min-h-[32px]">{box.description || '無說明內容'}</p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                      <Layers className="w-4 h-4 text-blue-500" />
                      <span>箱內物品：{boxItems.length} 項 (共 {totalPieces} 件)</span>
                    </div>
                    <span className="text-slate-400">{getUserName(box.createdBy)}</span>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <button onClick={() => onViewBox(box.boxId)} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5">
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>管理箱內物品</span>
                </button>
                <button onClick={() => onOpenBoxModal(box)} className="p-2 text-slate-600 hover:text-amber-600 hover:bg-white rounded-xl transition"><Edit3 className="w-4 h-4" /></button>
                <button onClick={() => onDeleteBox(box)} className="p-2 text-slate-600 hover:text-rose-600 hover:bg-white rounded-xl transition"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CategoriesManagementView({ categories, items, itemStatuses, boxStatuses, onAddCategory, onRenameCategory, onDeleteCategory, onRenameStatus }) {
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('#3b82f6');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Tags className="w-5 h-5 text-blue-600" /> 系統分類管理
        </h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newName.trim()) return;
            onAddCategory(newName.trim(), newColor);
            setNewName('');
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="輸入新分類名稱（例如：運動器材）"
            className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-xl outline-none"
          />
          <input type="color" value={newColor} onChange={(e) => setNewColor(e.target.value)} className="w-10 h-10 p-1 rounded-xl border border-slate-300 cursor-pointer" />
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap">新增分類</button>
        </form>

        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
          {categories.map(cat => {
            const count = items.filter(i => i.categoryId === cat.categoryId).length;
            return (
              <div key={cat.categoryId} className="p-3.5 flex items-center justify-between bg-white hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  <div>
                    <div className="text-sm font-semibold text-slate-800">{cat.categoryName}</div>
                    <div className="text-[11px] text-slate-400">{cat.categoryId} • 目前包含 {count} 項物品</div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => onRenameCategory(cat)} className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => onDeleteCategory(cat)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-emerald-600" /> 物品打包狀態設定
          </h3>
          <div className="space-y-2.5">
            {itemStatuses.map((st, idx) => (
              <div key={st.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${st.color}`}>{st.name}</span>
                  <span className="text-xs text-slate-500">{st.desc}</span>
                </div>
                <button onClick={() => onRenameStatus('item', idx, st.name)} className="text-xs text-blue-600 hover:underline font-medium">修改顯示名稱</button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Box className="w-5 h-5 text-indigo-600" /> 箱子狀態設定
          </h3>
          <div className="space-y-2.5">
            {boxStatuses.map((st, idx) => (
              <div key={st.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${st.color}`}>{st.name}</span>
                  <span className="text-xs text-slate-500">{st.desc}</span>
                </div>
                <button onClick={() => onRenameStatus('box', idx, st.name)} className="text-xs text-blue-600 hover:underline font-medium">修改顯示名稱</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function UsersManagementView({ users, items, boxes, currentUser, onOpenUserModal, onToggleStatus }) {
  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">系統成員與權限列表</h3>
          <p className="text-xs text-slate-500">共 {users.length} 位註冊成員，可管理帳號啟用狀態與角色權限</p>
        </div>
        <button onClick={() => onOpenUserModal()} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2">
          <UserPlus className="w-4 h-4" />
          <span>新增使用者帳號</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs border-b border-slate-200">
                <th className="py-3.5 px-4">UID / 使用者名稱</th>
                <th className="py-3.5 px-4">電子郵件帳號</th>
                <th className="py-3.5 px-4">角色權限</th>
                <th className="py-3.5 px-4">建立物品 / 箱子數</th>
                <th className="py-3.5 px-4">帳號狀態</th>
                <th className="py-3.5 px-4 text-right">管理操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(u => {
                const uItems = items.filter(i => i.createdBy === u.uid).length;
                const uBoxes = boxes.filter(b => b.createdBy === u.uid).length;
                return (
                  <tr key={u.uid} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-[11px] text-slate-400">{u.uid}</div>
                      <div className="font-bold text-slate-800">{u.name}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{u.email}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${u.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-blue-50 text-blue-700'}`}>
                        {u.role === 'admin' ? '系統管理者' : '一般使用者'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">{uItems} 項物品 / {uBoxes} 個箱子</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${u.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'active' ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                        {u.status === 'active' ? '啟用中' : '已停用'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1">
                      <button onClick={() => onOpenUserModal(u)} className="px-2.5 py-1.5 text-xs border border-slate-300 hover:bg-slate-100 rounded-lg font-medium text-slate-700">
                        編輯 / 重設密碼
                      </button>
                      {u.uid !== currentUser.uid && (
                        <button onClick={() => onToggleStatus(u)} className={`px-2.5 py-1.5 text-xs rounded-lg font-medium ${u.status === 'active' ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}>
                          {u.status === 'active' ? '停用' : '啟用'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ProfileView({ currentUser, myItems, myBoxes, onUpdateName, onUpdatePassword }) {
  const [name, setName] = useState(currentUser.name);
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const myCompleted = myItems.filter(i => i.status === 'completed').length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-blue-600 text-white text-2xl font-bold flex items-center justify-center mx-auto shadow-lg shadow-blue-600/20">
            {currentUser.name.charAt(0)}
          </div>
          <h3 className="text-lg font-bold text-slate-900 mt-3">{currentUser.name}</h3>
          <p className="text-xs text-slate-500">{currentUser.email}</p>
          <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${currentUser.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
            {currentUser.role === 'admin' ? '系統管理者 (Admin)' : '一般使用者 (User)'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center">
          <div className="p-2.5 bg-slate-50 rounded-xl"><div className="text-lg font-bold text-slate-900">{myItems.length}</div><div className="text-[11px] text-slate-500">個人物品</div></div>
          <div className="p-2.5 bg-slate-50 rounded-xl"><div className="text-lg font-bold text-blue-600">{myBoxes.length}</div><div className="text-[11px] text-slate-500">個人箱子</div></div>
          <div className="p-2.5 bg-slate-50 rounded-xl"><div className="text-lg font-bold text-emerald-600">{myCompleted}</div><div className="text-[11px] text-slate-500">已完成打包</div></div>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
          <h4 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2"><User className="w-4 h-4 text-blue-600" /> 修改個人基本資料</h4>
          <form onSubmit={(e) => { e.preventDefault(); name.trim() && onUpdateName(name.trim()); }} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">顯示名稱</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none" />
            </div>
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-sm font-medium">儲存名稱變更</button>
          </form>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
          <h4 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2"><KeyRound className="w-4 h-4 text-amber-600" /> 修改登入密碼</h4>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (onUpdatePassword(oldPwd, newPwd, confirmPwd)) {
                setOldPwd('');
                setNewPwd('');
                setConfirmPwd('');
              }
            }}
            className="space-y-4 max-w-md"
          >
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">目前密碼</label>
              <input type="password" required value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">新密碼</label>
              <input type="password" required minLength={6} value={newPwd} onChange={(e) => setNewPwd(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">確認新密碼</label>
              <input type="password" required minLength={6} value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none" />
            </div>
            <button type="submit" className="bg-slate-800 hover:bg-slate-900 text-white px-5 py-2 rounded-xl text-sm font-medium">更新登入密碼</button>
          </form>
        </div>
      </div>
    </div>
  );
}
