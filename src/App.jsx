<!DOCTYPE html>
<html lang="zh-TW">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>箱序 BoxFlow - 物品打包與裝箱管理系統</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts: Inter & Noto Sans TC -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+TC:wght@400;500;700&display=swap" rel="stylesheet">
    <!-- Lucide Icons -->
    <script src="https://unpkg.com/lucide@latest"></script>
    <!-- Chart.js for Dashboard Charts -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        /* ==================== 1. 全域設計變數 (Design Tokens) ==================== */
        :root {
            --color-primary: #2563eb;
            --color-primary-hover: #1d4ed8;
            --color-primary-light: #eff6ff;
            --color-sidebar-bg: #0f172a;
            --color-sidebar-hover: #1e293b;
            --color-surface: #ffffff;
            --color-bg-main: #f8fafc;
            --color-border: #e2e8f0;
            --color-text-main: #1e293b;
            --color-text-muted: #64748b;
            --shadow-card: 0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.03);
            --shadow-card-hover: 0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.04);
            --radius-xl: 1rem;
            --radius-2xl: 1.25rem;
            --transition-smooth: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* ==================== 2. 基礎排版與捲軸樣式 ==================== */
        * {
            box-sizing: border-box;
        }

        html {
            scroll-behavior: smooth;
        }

        body {
            font-family: 'Inter', 'Noto Sans TC', -apple-system, BlinkMacSystemFont, sans-serif;
            background-color: var(--color-bg-main);
            color: var(--color-text-main);
            margin: 0;
            padding: 0;
            overflow-x: hidden;
        }

        /* 自訂細緻捲軸 */
        ::-webkit-scrollbar {
            width: 6px;
            height: 6px;
        }
        ::-webkit-scrollbar-track {
            background: #f1f5f9;
            border-radius: 9999px;
        }
        ::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 9999px;
            transition: background 0.2s ease;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
        }

        /* ==================== 3. 登入背景與玻璃擬態特效 ==================== */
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
        .login-hero-bg::after {
            content: '';
            position: absolute;
            width: 360px;
            height: 360px;
            background: radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, transparent 70%);
            bottom: -80px;
            left: -80px;
            border-radius: 50%;
            pointer-events: none;
        }

        .glass-panel {
            background: rgba(255, 255, 255, 0.96);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.6);
        }

        /* ==================== 4. 卡片、按鈕與進度條微互動 ==================== */
        .boxflow-card {
            background-color: var(--color-surface);
            border: 1px solid var(--color-border);
            border-radius: var(--radius-2xl);
            box-shadow: var(--shadow-card);
            transition: var(--transition-smooth);
        }
        .boxflow-card:hover {
            box-shadow: var(--shadow-card-hover);
            transform: translateY(-2px);
            border-color: #cbd5e1;
        }

        /* 進度條動態流光特效 */
        @keyframes shimmerProgress {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
        }
        .progress-bar-animated {
            background: linear-gradient(90deg, #34d399 0%, #6ee7b7 50%, #10b981 100%);
            background-size: 200% 100%;
            animation: shimmerProgress 3s infinite linear;
        }

        /* ==================== 5. 列表拖曳排序與彈窗進場動畫 ==================== */
        .draggable-row {
            cursor: grab;
            transition: background-color 0.15s ease, transform 0.15s ease;
        }
        .draggable-row:active {
            cursor: grabbing;
            background-color: #f1f5f9;
        }
        .drag-over {
            border-top: 2px solid var(--color-primary) !important;
            background-color: var(--color-primary-light) !important;
        }

        @keyframes modalFadeScale {
            from {
                opacity: 0;
                transform: scale(0.96) translateY(8px);
            }
            to {
                opacity: 1;
                transform: scale(1) translateY(0);
            }
        }
        .modal-animate {
            animation: modalFadeScale 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        /* 列印樣式優化（方便使用者直接列印裝箱清單貼在紙箱外） */
        @media print {
            aside, header, #header-actions, .no-print {
                display: none !important;
            }
            main {
                width: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
            }
            .boxflow-card {
                box-shadow: none !important;
                border: 1px solid #cbd5e1 !important;
            }
        }
    </style>
</head>
<body class="text-slate-800 antialiased selection:bg-blue-100 selection:text-blue-900">

    <!-- 全局通知 Toast -->
    <div id="toast-container" class="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"></div>

    <!-- 登入畫面 (Login View) -->
    <div id="login-view" class="login-hero-bg min-h-screen flex items-center justify-center p-4">
        <div class="glass-panel rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative z-10 modal-animate">
            <div class="p-8">
                <div class="flex items-center justify-center gap-3 mb-6">
                    <div class="bg-blue-600 text-white p-3 rounded-xl shadow-lg shadow-blue-600/30">
                        <i data-lucide="package-check" class="w-8 h-8"></i>
                    </div>
                    <div>
                        <h1 class="text-2xl font-bold text-slate-900 tracking-tight">箱序 BoxFlow</h1>
                        <p class="text-xs text-slate-500 font-medium">物品打包與裝箱管理系統</p>
                    </div>
                </div>
                
                <form id="login-form" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">電子郵件 / 帳號</label>
                        <div class="relative">
                            <i data-lucide="mail" class="w-5 h-5 text-slate-400 absolute left-3 top-2.5"></i>
                            <input type="email" id="login-email" required value="admin@boxflow.io"
                                class="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                placeholder="輸入您的帳號">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">密碼</label>
                        <div class="relative">
                            <i data-lucide="lock" class="w-5 h-5 text-slate-400 absolute left-3 top-2.5"></i>
                            <input type="password" id="login-password" required value="admin123"
                                class="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                placeholder="輸入密碼">
                        </div>
                    </div>
                    <button type="submit" 
                        class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition flex items-center justify-center gap-2">
                        <span>登入系統</span>
                        <i data-lucide="arrow-right" class="w-4 h-4"></i>
                    </button>
                </form>

                <div class="mt-6 pt-6 border-t border-slate-100">
                    <p class="text-xs text-slate-500 text-center mb-3">快速體驗帳號（點擊自動填入）</p>
                    <div class="grid grid-cols-2 gap-2">
                        <button type="button" onclick="fillLogin('admin@boxflow.io', 'admin123')"
                            class="p-2 text-left border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 rounded-xl transition">
                            <div class="text-xs font-bold text-slate-800 flex items-center gap-1">
                                <span class="w-2 h-2 rounded-full bg-amber-500"></span> 系統管理者
                            </div>
                            <div class="text-[11px] text-slate-500 truncate">admin@boxflow.io</div>
                        </button>
                        <button type="button" onclick="fillLogin('user@boxflow.io', 'user123')"
                            class="p-2 text-left border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 rounded-xl transition">
                            <div class="text-xs font-bold text-slate-800 flex items-center gap-1">
                                <span class="w-2 h-2 rounded-full bg-emerald-500"></span> 一般使用者
                            </div>
                            <div class="text-[11px] text-slate-500 truncate">user@boxflow.io</div>
                        </button>
                    </div>
                </div>
            </div>
            <div class="bg-slate-50 px-8 py-3 text-center border-t border-slate-100">
                <p class="text-[11px] text-slate-400">核心概念：物品有紀錄、箱子有編號、狀態可追蹤、管理有權限</p>
            </div>
        </div>
    </div>

    <!-- 主系統應用程式容器 (Main App View) -->
    <div id="app-view" class="hidden min-h-screen flex flex-col md:flex-row">
        
        <!-- 手機版頂部導覽列 -->
        <header class="md:hidden bg-slate-900 text-white p-4 flex items-center justify-between sticky top-0 z-30 shadow-md">
            <div class="flex items-center gap-2">
                <div class="bg-blue-600 p-1.5 rounded-lg">
                    <i data-lucide="package-check" class="w-5 h-5"></i>
                </div>
                <span class="font-bold text-lg tracking-tight">箱序 BoxFlow</span>
            </div>
            <button id="mobile-menu-btn" class="p-2 rounded-lg hover:bg-slate-800">
                <i data-lucide="menu" class="w-6 h-6"></i>
            </button>
        </header>

        <!-- 側邊導覽列 (Sidebar) -->
        <aside id="sidebar" class="fixed inset-y-0 left-0 transform -translate-x-full md:relative md:translate-x-0 transition duration-200 ease-in-out z-40 w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 shadow-xl">
            <div>
                <!-- Logo 區塊 -->
                <div class="p-6 hidden md:flex items-center gap-3 border-b border-slate-800">
                    <div class="bg-blue-600 text-white p-2 rounded-xl shadow-lg shadow-blue-600/30">
                        <i data-lucide="package-check" class="w-6 h-6"></i>
                    </div>
                    <div>
                        <h1 class="text-lg font-bold text-white tracking-tight">箱序 BoxFlow</h1>
                        <p class="text-[11px] text-slate-400">雲端打包與裝箱平台</p>
                    </div>
                </div>

                <!-- 使用者資訊摘要 -->
                <div class="p-4 mx-3 mt-4 bg-slate-800/60 rounded-xl border border-slate-700/50 flex items-center gap-3">
                    <div id="sidebar-avatar" class="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                        管
                    </div>
                    <div class="overflow-hidden">
                        <div id="sidebar-username" class="text-sm font-semibold text-white truncate">系統管理員</div>
                        <div id="sidebar-role-badge" class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-amber-500/20 text-amber-300 mt-0.5">
                            管理者權限
                        </div>
                    </div>
                </div>

                <!-- 導覽選單 -->
                <nav id="sidebar-nav" class="p-3 space-y-1 mt-2">
                    <!-- 動態生成選單項目 -->
                </nav>
            </div>

            <!-- 底部登出與版權 -->
            <div class="p-4 border-t border-slate-800">
                <button onclick="handleLogout()" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition">
                    <i data-lucide="log-out" class="w-4 h-4"></i>
                    <span>登出系統</span>
                </button>
            </div>
        </aside>

        <!-- 手機版側邊欄遮罩 -->
        <div id="sidebar-backdrop" class="fixed inset-0 bg-slate-900/60 z-30 hidden md:hidden backdrop-blur-xs"></div>

        <!-- 右側主要內容區域 -->
        <main class="flex-1 flex flex-col min-w-0 overflow-x-hidden">
            <!-- 頂部麵包屑與快捷操作列 -->
            <div class="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20">
                <div>
                    <h2 id="page-title" class="text-xl font-bold text-slate-900">系統首頁與統計儀表板</h2>
                    <p id="page-subtitle" class="text-xs text-slate-500 mt-0.5">即時掌握物品打包進度與箱子空間配置</p>
                </div>
                <div class="flex items-center gap-2" id="header-actions">
                    <!-- 動態快捷按鈕 -->
                </div>
            </div>

            <!-- 動態頁面內容容器 -->
            <div id="main-content" class="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
                <!-- 各模組視圖將渲染於此 -->
            </div>
        </main>
    </div>

    <!-- ==================== 通用 Modal 彈窗系統 ==================== -->

    <!-- 1. 新增/編輯物品 Modal -->
    <div id="item-modal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 hidden flex items-center justify-center p-4 overflow-y-auto">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden my-8 modal-animate">
            <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h3 id="item-modal-title" class="text-lg font-bold text-slate-900">新增物品資料</h3>
                <button onclick="closeModal('item-modal')" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div>
            <form id="item-form" class="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                <input type="hidden" id="item-id">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">物品名稱 <span class="text-rose-500">*</span></label>
                        <input type="text" id="item-name" required placeholder="例如：冬季羽絨外套"
                            class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">物品分類 <span class="text-rose-500">*</span></label>
                        <select id="item-category" required class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"></select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">數量 <span class="text-rose-500">*</span></label>
                        <input type="number" id="item-quantity" min="1" value="1" required
                            class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">打包狀態</label>
                        <select id="item-status" class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"></select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">所屬箱號</label>
                        <select id="item-box" class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"></select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">目前存放位置</label>
                        <input type="text" id="item-location" placeholder="例如：主臥室衣櫃、客廳"
                            class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">物品詳細描述</label>
                    <textarea id="item-desc" rows="2" placeholder="描述品牌、尺寸、顏色或材質..."
                        class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"></textarea>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">備註事項</label>
                    <input type="text" id="item-notes" placeholder="例如：易碎請小心輕放、需防潮"
                        class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                </div>
                
                <!-- 圖片上傳區塊 -->
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">物品圖片（支援 JPG, PNG, WEBP，可多張上傳或拍照）</label>
                    <div class="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:border-blue-500 transition bg-slate-50/50">
                        <input type="file" id="item-image-input" accept="image/jpeg,image/png,image/webp" multiple class="hidden" onchange="handleImageUpload(event, 'item')">
                        <label for="item-image-input" class="cursor-pointer flex flex-col items-center justify-center gap-1">
                            <i data-lucide="camera" class="w-8 h-8 text-blue-500"></i>
                            <span class="text-sm font-medium text-slate-700">點擊選擇圖片或開啟相機拍照</span>
                            <span class="text-xs text-slate-400">自動壓縮並同步至雲端紀錄</span>
                        </label>
                    </div>
                    <div id="item-image-preview-list" class="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-3"></div>
                </div>

                <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
                    <button type="button" onclick="closeModal('item-modal')" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium">取消</button>
                    <button type="submit" class="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm">儲存物品資料</button>
                </div>
            </form>
        </div>
    </div>

    <!-- 2. 物品詳細資料檢視 Modal -->
    <div id="item-detail-modal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 hidden flex items-center justify-center p-4 overflow-y-auto">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden my-8 modal-animate">
            <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div class="flex items-center gap-2">
                    <span id="detail-item-id" class="px-2.5 py-1 bg-blue-100 text-blue-800 text-xs font-mono font-bold rounded-lg">ITM-001</span>
                    <h3 id="detail-item-name" class="text-lg font-bold text-slate-900">物品名稱</h3>
                </div>
                <button onclick="closeModal('item-detail-modal')" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div>
            <div id="item-detail-content" class="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                <!-- 動態渲染詳細內容 -->
            </div>
        </div>
    </div>

    <!-- 3. 新增/編輯箱子 Modal -->
    <div id="box-modal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 hidden flex items-center justify-center p-4 overflow-y-auto">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden my-8 modal-animate">
            <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h3 id="box-modal-title" class="text-lg font-bold text-slate-900">建立新箱子</h3>
                <button onclick="closeModal('box-modal')" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div>
            <form id="box-form" class="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                <input type="hidden" id="box-id">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">箱子名稱 <span class="text-rose-500">*</span></label>
                        <input type="text" id="box-name" required placeholder="例如：主臥冬季衣物箱 A"
                            class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">箱子主要分類 <span class="text-rose-500">*</span></label>
                        <select id="box-category" required class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"></select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">箱子狀態</label>
                        <select id="box-status" class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"></select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">箱子存放位置</label>
                        <input type="text" id="box-location" placeholder="例如：客廳玄關旁、B1倉庫"
                            class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">箱子用途與內容說明</label>
                    <textarea id="box-desc" rows="2" placeholder="簡述此箱裝載的物品類型與目的..."
                        class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"></textarea>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">特殊注意事項（備註）</label>
                    <input type="text" id="box-notes" placeholder="例如：重物在底層、勿重壓、朝上放置"
                        class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                </div>

                <!-- 箱子外觀圖片上傳 -->
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">箱子外觀照片（支援多張上傳）</label>
                    <div class="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:border-blue-500 transition bg-slate-50/50">
                        <input type="file" id="box-image-input" accept="image/jpeg,image/png,image/webp" multiple class="hidden" onchange="handleImageUpload(event, 'box')">
                        <label for="box-image-input" class="cursor-pointer flex flex-col items-center justify-center gap-1">
                            <i data-lucide="image-plus" class="w-8 h-8 text-blue-500"></i>
                            <span class="text-sm font-medium text-slate-700">上傳箱子外觀或封箱照片</span>
                        </label>
                    </div>
                    <div id="box-image-preview-list" class="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-3"></div>
                </div>

                <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
                    <button type="button" onclick="closeModal('box-modal')" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium">取消</button>
                    <button type="submit" class="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm">儲存箱子資料</button>
                </div>
            </form>
        </div>
    </div>

    <!-- 4. 箱子內容物管理與裝箱操作 Modal -->
    <div id="box-detail-modal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 hidden flex items-center justify-center p-4 overflow-y-auto">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden my-8 modal-animate">
            <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <span id="view-box-id" class="px-2.5 py-1 bg-blue-600 text-white text-xs font-mono font-bold rounded-lg">BOX-001</span>
                    <div>
                        <h3 id="view-box-name" class="text-lg font-bold">箱子名稱</h3>
                        <p id="view-box-meta" class="text-xs text-slate-400">存放位置 • 狀態</p>
                    </div>
                </div>
                <button onclick="closeModal('box-detail-modal')" class="text-slate-400 hover:text-white p-1 rounded-lg">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div>
            <div id="box-detail-content" class="p-6 max-h-[82vh] overflow-y-auto space-y-6">
                <!-- 動態渲染箱子資訊、外觀照片、箱內物品清單、加入物品操作 -->
            </div>
        </div>
    </div>

    <!-- 5. 圖片放大檢視燈箱 (Image Lightbox) -->
    <div id="lightbox-modal" class="fixed inset-0 bg-black/90 z-[60] hidden flex flex-col items-center justify-center p-4" onclick="closeModal('lightbox-modal')">
        <button class="absolute top-4 right-4 text-white/80 hover:text-white p-2 bg-white/10 rounded-full">
            <i data-lucide="x" class="w-6 h-6"></i>
        </button>
        <img id="lightbox-img" src="" alt="放大檢視" class="max-w-full max-h-[80vh] rounded-xl shadow-2xl object-contain" onclick="event.stopPropagation()">
        <div id="lightbox-caption" class="mt-4 text-white/90 text-sm bg-white/10 px-4 py-2 rounded-full backdrop-blur-xs" onclick="event.stopPropagation()">
            上傳者資訊
        </div>
    </div>

    <!-- 6. 二次確認刪除 Modal -->
    <div id="confirm-modal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[60] hidden flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div class="flex items-center gap-3 text-rose-600 mb-3">
                <div class="p-2.5 bg-rose-100 rounded-full">
                    <i data-lucide="alert-triangle" class="w-6 h-6"></i>
                </div>
                <h3 id="confirm-title" class="text-lg font-bold text-slate-900">確認刪除資料？</h3>
            </div>
            <p id="confirm-message" class="text-sm text-slate-600 mb-6">此操作無法復原，確定要繼續執行嗎？</p>
            <div class="flex justify-end gap-3">
                <button onclick="closeModal('confirm-modal')" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-sm">取消</button>
                <button id="confirm-yes-btn" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-medium text-sm shadow-sm">確定刪除</button>
            </div>
        </div>
    </div>

    <!-- 7. 新增/編輯使用者 Modal (管理者專用) -->
    <div id="user-modal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 hidden flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h3 id="user-modal-title" class="text-lg font-bold text-slate-900">新增使用者帳號</h3>
                <button onclick="closeModal('user-modal')" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div>
            <form id="user-form" class="p-6 space-y-4">
                <input type="hidden" id="edit-user-uid">
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">使用者名稱 <span class="text-rose-500">*</span></label>
                    <input type="text" id="user-name" required class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">電子郵件帳號 <span class="text-rose-500">*</span></label>
                    <input type="email" id="user-email" required class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">系統角色權限</label>
                    <select id="user-role" class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                        <option value="user">一般使用者 (User)</option>
                        <option value="admin">系統管理者 (Admin)</option>
                    </select>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">帳號狀態</label>
                    <select id="user-status" class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                        <option value="active">啟用中 (Active)</option>
                        <option value="disabled">已停用 (Disabled)</option>
                    </select>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">登入密碼 <span id="user-pwd-hint" class="text-xs text-slate-400">(新增必填，編輯留空則不修改)</span></label>
                    <input type="password" id="user-password" class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                </div>
                <div class="pt-4 border-t border-slate-200 flex justify-end gap-3">
                    <button type="button" onclick="closeModal('user-modal')" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium">取消</button>
                    <button type="submit" class="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium">儲存帳號</button>
                </div>
            </form>
        </div>
    </div>

    <script>
        // ==================== 1. 系統資料模型與預設狀態 (In-Memory Database) ====================
        
        let currentUser = null;
        let currentRoute = 'dashboard';
        let tempUploadedImages = []; // 暫存表單上傳的圖片陣列 [{imageUrl, uploadedBy, uploadedAt}]
        let chartsInstance = {}; // 儲存 Chart.js 實例以便更新時銷毀

        // 預設系統狀態定義 (3.6 狀態管理)
        let itemStatuses = [
            { id: 'unpacked', name: '未打包', color: 'bg-slate-100 text-slate-700 border-slate-200', badge: '#64748b', desc: '尚未開始整理' },
            { id: 'packing', name: '打包中', color: 'bg-blue-100 text-blue-700 border-blue-200', badge: '#3b82f6', desc: '正在整理或裝箱' },
            { id: 'completed', name: '已完成', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', badge: '#10b981', desc: '已完成裝箱' },
            { id: 'pending', name: '待確認', color: 'bg-amber-100 text-amber-700 border-amber-200', badge: '#f59e0b', desc: '需要再次確認物品或數量' }
        ];

        let boxStatuses = [
            { id: 'not_started', name: '未開始', color: 'bg-slate-100 text-slate-700', desc: '尚未裝入物品' },
            { id: 'in_progress', name: '裝箱中', color: 'bg-blue-100 text-blue-700', desc: '正在放入物品' },
            { id: 'completed', name: '已完成', color: 'bg-emerald-100 text-emerald-700', desc: '物品已整理完成' },
            { id: 'sealed', name: '已封箱', color: 'bg-purple-100 text-purple-700', desc: '已封箱，不再進行一般新增操作' }
        ];

        // 預設分類資料 (categories)
        let categories = [
            { categoryId: 'CAT-01', categoryName: '衣物用品', icon: 'shirt', color: '#3b82f6', status: 'active', createdAt: '2026-01-10' },
            { categoryId: 'CAT-02', categoryName: '書籍文件', icon: 'book-open', color: '#8b5cf6', status: 'active', createdAt: '2026-01-10' },
            { categoryId: 'CAT-03', categoryName: '電子產品', icon: 'laptop', color: '#06b6d4', status: 'active', createdAt: '2026-01-10' },
            { categoryId: 'CAT-04', categoryName: '廚房用品', icon: 'utensils', color: '#f59e0b', status: 'active', createdAt: '2026-01-10' },
            { categoryId: 'CAT-05', categoryName: '生活用品', icon: 'home', color: '#10b981', status: 'active', createdAt: '2026-01-10' },
            { categoryId: 'CAT-06', categoryName: '家具用品', icon: 'armchair', color: '#ec4899', status: 'active', createdAt: '2026-01-10' },
            { categoryId: 'CAT-07', categoryName: '易碎物品', icon: 'wine', color: '#f43f5e', status: 'active', createdAt: '2026-01-10' },
            { categoryId: 'CAT-08', categoryName: '貴重物品', icon: 'gem', color: '#eab308', status: 'active', createdAt: '2026-01-10' },
            { categoryId: 'CAT-09', categoryName: '其他', icon: 'box', color: '#64748b', status: 'active', createdAt: '2026-01-10' }
        ];

        // 預設使用者資料 (users)
        let users = [
            { uid: 'USR-001', name: '林管理 (Admin)', email: 'admin@boxflow.io', password: 'admin123', role: 'admin', status: 'active', createdAt: '2026-01-01 09:00', updatedAt: '2026-01-01 09:00' },
            { uid: 'USR-002', name: '陳小美', email: 'user@boxflow.io', password: 'user123', role: 'user', status: 'active', createdAt: '2026-02-15 14:20', updatedAt: '2026-02-15 14:20' },
            { uid: 'USR-003', name: '王大明', email: 'wang@boxflow.io', password: 'user123', role: 'user', status: 'active', createdAt: '2026-03-01 10:15', updatedAt: '2026-03-01 10:15' }
        ];

        // 預設箱子資料 (boxes)
        let boxes = [
            {
                boxId: 'BOX-2026-001',
                boxName: '主臥室冬季衣物箱 A',
                categoryId: 'CAT-01',
                description: '收納厚外套、毛衣與圍巾等冬季換季衣物',
                location: '主臥室衣櫃旁',
                status: 'completed',
                images: [
                    { imageUrl: 'https://placehold.co/600x400/e2e8f0/1e293b?text=BOX-001+衣物箱外觀', uploadedBy: '林管理 (Admin)', uploadedAt: '2026-12-01 10:30' }
                ],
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
                images: [
                    { imageUrl: 'https://placehold.co/600x400/dbeafe/1e40af?text=BOX-002+電子設備箱', uploadedBy: '陳小美', uploadedAt: '2026-12-03 14:15' }
                ],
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
                images: [
                    { imageUrl: 'https://placehold.co/600x400/ffe4e6/9f1239?text=BOX-003+易碎品已封箱', uploadedBy: '林管理 (Admin)', uploadedAt: '2026-12-04 09:45' }
                ],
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

        // 預設物品資料 (items)
        let items = [
            {
                itemId: 'ITM-1001',
                itemName: '極地防風羽絨長外套',
                categoryId: 'CAT-01',
                description: '深藍色 L 號，含可拆式毛領',
                quantity: 2,
                boxId: 'BOX-2026-001',
                location: '主臥室衣櫃旁',
                status: 'completed',
                images: [
                    { imageUrl: 'https://placehold.co/600x400/eff6ff/1d4ed8?text=羽絨外套實拍', uploadedBy: '林管理 (Admin)', uploadedAt: '2026-12-01 10:35' }
                ],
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
                images: [
                    { imageUrl: 'https://placehold.co/600x400/f0fdf4/15803d?text=無線機械鍵盤', uploadedBy: '陳小美', uploadedAt: '2026-12-03 14:20' }
                ],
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
                images: [
                    { imageUrl: 'https://placehold.co/600x400/fff1f2/be123c?text=玻璃手沖壺組', uploadedBy: '林管理 (Admin)', uploadedAt: '2026-12-04 09:50' }
                ],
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
                images: [
                    { imageUrl: 'https://placehold.co/600x400/f8fafc/334155?text=無線吸塵器組', uploadedBy: '林管理 (Admin)', uploadedAt: '2026-12-09 09:15' }
                ],
                notes: '集塵筒已清空清潔',
                createdBy: 'USR-001',
                createdAt: '2026-12-09 09:15',
                updatedAt: '2026-12-09 09:15'
            }
        ];

        // 系統操作紀錄 (activityLogs)
        let activityLogs = [
            { logId: 'LOG-001', userId: 'USR-001', userName: '林管理 (Admin)', action: '建立箱子', targetType: 'Box', targetId: 'BOX-2026-001', description: '建立箱子「主臥室冬季衣物箱 A」', createdAt: '2026-12-01 10:30' },
            { logId: 'LOG-002', userId: 'USR-002', userName: '陳小美', action: '新增物品', targetType: 'Item', targetId: 'ITM-1003', description: '新增物品「客製化無線機械鍵盤」並指定裝入 BOX-2026-002', createdAt: '2026-12-03 14:20' },
            { logId: 'LOG-003', userId: 'USR-001', userName: '林管理 (Admin)', action: '更新箱子狀態', targetType: 'Box', targetId: 'BOX-2026-003', description: '將箱子「廚房玻璃器皿與手沖咖啡組」狀態更新為【已封箱】', createdAt: '2026-12-06 18:10' },
            { logId: 'LOG-004', userId: 'USR-001', userName: '林管理 (Admin)', action: '新增物品', targetType: 'Item', targetId: 'ITM-1007', description: '新增物品「戴森無線吸塵器主機與吸頭組」', createdAt: '2026-12-09 09:15' }
        ];

        // ==================== 2. 輔助工具函式 ====================

        function formatNow() {
            const now = new Date();
            const pad = (n) => String(n).padStart(2, '0');
            return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
        }

        function showToast(message, type = 'success') {
            const container = document.getElementById('toast-container');
            const toast = document.createElement('div');
            const styles = {
                success: 'bg-emerald-600 text-white',
                error: 'bg-rose-600 text-white',
                info: 'bg-slate-800 text-white',
                warning: 'bg-amber-500 text-white'
            };
            const icons = {
                success: 'check-circle',
                error: 'alert-circle',
                info: 'info',
                warning: 'alert-triangle'
            };
            toast.className = `${styles[type] || styles.info} px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm font-medium transform transition-all duration-300 translate-y-0 opacity-100 pointer-events-auto`;
            toast.innerHTML = `<i data-lucide="${icons[type]}" class="w-4 h-4 shrink-0"></i><span>${message}</span>`;
            container.appendChild(toast);
            lucide.createIcons();

            setTimeout(() => {
                toast.classList.add('opacity-0', '-translate-y-2');
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }

        function addLog(action, targetType, targetId, description) {
            if (!currentUser) return;
            const newLog = {
                logId: `LOG-${String(activityLogs.length + 1).padStart(3, '0')}`,
                userId: currentUser.uid,
                userName: currentUser.name,
                action,
                targetType,
                targetId,
                description,
                createdAt: formatNow()
            };
            activityLogs.unshift(newLog);
        }

        function getCategoryName(catId) {
            const cat = categories.find(c => c.categoryId === catId);
            return cat ? cat.categoryName : '未分類';
        }

        function getCategoryObj(catId) {
            return categories.find(c => c.categoryId === catId) || { categoryName: '未分類', color: '#64748b', icon: 'box' };
        }

        function getItemStatusObj(statusId) {
            return itemStatuses.find(s => s.id === statusId) || itemStatuses[0];
        }

        function getBoxStatusObj(statusId) {
            return boxStatuses.find(s => s.id === statusId) || boxStatuses[0];
        }

        function getUserName(uid) {
            const u = users.find(user => user.uid === uid);
            return u ? u.name : '未知使用者';
        }

        // 權限過濾函式：管理者可看全部，一般使用者僅看自己建立的資料 (四、系統權限規劃)
        function getAccessibleItems() {
            if (!currentUser) return [];
            if (currentUser.role === 'admin') return items;
            return items.filter(item => item.createdBy === currentUser.uid);
        }

        function getAccessibleBoxes() {
            if (!currentUser) return [];
            if (currentUser.role === 'admin') return boxes;
            return boxes.filter(box => box.createdBy === currentUser.uid);
        }

        function canEditRecord(record) {
            if (!currentUser) return false;
            return currentUser.role === 'admin' || record.createdBy === currentUser.uid;
        }

        function openModal(id) {
            document.getElementById(id).classList.remove('hidden');
            lucide.createIcons();
        }

        function closeModal(id) {
            document.getElementById(id).classList.add('hidden');
        }

        function openLightbox(imageUrl, captionText) {
            document.getElementById('lightbox-img').src = imageUrl;
            document.getElementById('lightbox-caption').textContent = captionText || '圖片預覽';
            openModal('lightbox-modal');
        }

        function confirmAction(title, message, onConfirm) {
            document.getElementById('confirm-title').textContent = title;
            document.getElementById('confirm-message').textContent = message;
            const yesBtn = document.getElementById('confirm-yes-btn');
            yesBtn.onclick = () => {
                onConfirm();
                closeModal('confirm-modal');
            };
            openModal('confirm-modal');
        }

        // ==================== 3. 登入、驗證與導覽控制 (3.1 系統登入與帳號驗證) ====================

        function fillLogin(email, pwd) {
            document.getElementById('login-email').value = email;
            document.getElementById('login-password').value = pwd;
        }

        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;

            const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
            if (!user) {
                showToast('帳號或密碼錯誤，請重新確認！', 'error');
                return;
            }
            if (user.status !== 'active') {
                showToast('此帳號已被系統管理者停用，請聯繫管理員。', 'error');
                return;
            }

            currentUser = user;
            addLog('系統登入', 'Auth', user.uid, `${user.name} 登入系統`);
            
            document.getElementById('login-view').classList.add('hidden');
            document.getElementById('app-view').classList.remove('hidden');
            
            updateSidebarUserInfo();
            renderSidebarMenu();
            navigateTo('dashboard');
            showToast(`歡迎回來，${user.name}！`, 'success');
        });

        function handleLogout() {
            if (currentUser) {
                addLog('系統登出', 'Auth', currentUser.uid, `${currentUser.name} 登出系統`);
            }
            currentUser = null;
            document.getElementById('app-view').classList.add('hidden');
            document.getElementById('login-view').classList.remove('hidden');
            showToast('您已安全登出系統', 'info');
        }

        function updateSidebarUserInfo() {
            if (!currentUser) return;
            document.getElementById('sidebar-username').textContent = currentUser.name;
            document.getElementById('sidebar-avatar').textContent = currentUser.name.charAt(0);
            const roleBadge = document.getElementById('sidebar-role-badge');
            if (currentUser.role === 'admin') {
                roleBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-amber-500/20 text-amber-300 mt-0.5';
                roleBadge.textContent = '系統管理者';
            } else {
                roleBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/20 text-emerald-300 mt-0.5';
                roleBadge.textContent = '一般使用者';
            }
        }

        // 五、系統操作介面規劃 - 左側導覽選單
        function renderSidebarMenu() {
            const isAdmin = currentUser?.role === 'admin';
            const menuItems = [
                { id: 'dashboard', label: '系統儀表板', icon: 'layout-dashboard', show: true },
                { id: 'items', label: '物品資料管理', icon: 'package', show: true },
                { id: 'boxes', label: '裝箱管理', icon: 'boxes', show: true },
                { id: 'categories', label: '分類與狀態管理', icon: 'tags', show: isAdmin },
                { id: 'users', label: '使用者管理', icon: 'users', show: isAdmin },
                { id: 'logs', label: '系統操作紀錄', icon: 'history', show: true },
                { id: 'profile', label: '個人資料與密碼', icon: 'user-cog', show: true }
            ];

            const navContainer = document.getElementById('sidebar-nav');
            navContainer.innerHTML = menuItems.filter(m => m.show).map(item => {
                const active = currentRoute === item.id;
                return `
                    <button onclick="navigateTo('${item.id}')"
                        class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                            active 
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' 
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }">
                        <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0"></i>
                        <span>${item.label}</span>
                    </button>
                `;
            }).join('');
            lucide.createIcons();
        }

        function navigateTo(route) {
            if (!currentUser) return;
            // 權限防護：一般使用者不可直接切換至管理者頁面
            if ((route === 'categories' || route === 'users') && currentUser.role !== 'admin') {
                showToast('權限不足：僅管理者可存取此功能模組', 'error');
                return;
            }

            currentRoute = route;
            renderSidebarMenu();
            
            // 手機版自動收合側邊欄
            document.getElementById('sidebar').classList.add('-translate-x-full');
            document.getElementById('sidebar-backdrop').classList.add('hidden');

            const titles = {
                dashboard: { title: '系統首頁與統計儀表板', sub: currentUser.role === 'admin' ? '全系統物品打包進度與空間數據總覽' : '個人物品打包進度與裝箱數據總覽' },
                items: { title: '物品資料管理', sub: '管理物品明細、圖片紀錄、狀態追蹤與拖曳排序' },
                boxes: { title: '裝箱管理', sub: '以箱為單位規劃裝箱內容、外觀拍照與封箱狀態' },
                categories: { title: '分類與狀態管理', sub: '自訂系統物品分類標籤與打包/箱子狀態名稱' },
                users: { title: '使用者帳號與權限管理', sub: '管理系統成員帳號狀態、角色權限與密碼重設' },
                logs: { title: '系統操作紀錄', sub: '完整稽核追蹤新增、修改、刪除與狀態變更歷程' },
                profile: { title: '個人資料與安全設定', sub: '檢視個人統計數據、修改顯示名稱與登入密碼' }
            };

            document.getElementById('page-title').textContent = titles[route].title;
            document.getElementById('page-subtitle').textContent = titles[route].sub;

            const headerActions = document.getElementById('header-actions');
            headerActions.innerHTML = '';

            if (route === 'dashboard' || route === 'items') {
                headerActions.innerHTML += `
                    <button onclick="openItemModal()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-sm flex items-center gap-2 transition">
                        <i data-lucide="plus" class="w-4 h-4"></i>
                        <span>新增物品</span>
                    </button>
                `;
            }
            if (route === 'dashboard' || route === 'boxes') {
                headerActions.innerHTML += `
                    <button onclick="openBoxModal()" class="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-sm flex items-center gap-2 transition">
                        <i data-lucide="package-plus" class="w-4 h-4"></i>
                        <span>建立箱子</span>
                    </button>
                `;
            }

            switch (route) {
                case 'dashboard': renderDashboard(); break;
                case 'items': renderItemsPage(); break;
                case 'boxes': renderBoxesPage(); break;
                case 'categories': renderCategoriesPage(); break;
                case 'users': renderUsersPage(); break;
                case 'logs': renderLogsPage(); break;
                case 'profile': renderProfilePage(); break;
            }
            lucide.createIcons();
        }

        // 手機版選單開關
        document.getElementById('mobile-menu-btn').addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('-translate-x-full');
            document.getElementById('sidebar-backdrop').classList.toggle('hidden');
        });
        document.getElementById('sidebar-backdrop').addEventListener('click', () => {
            document.getElementById('sidebar').classList.add('-translate-x-full');
            document.getElementById('sidebar-backdrop').classList.add('hidden');
        });

        // ==================== 4. 模組一：系統首頁與統計儀表板 (3.2) ====================

        function renderDashboard() {
            const visibleItems = getAccessibleItems();
            const visibleBoxes = getAccessibleBoxes();

            // 計算 8 項核心統計指標
            const totalItemsCount = visibleItems.reduce((sum, i) => sum + Number(i.quantity || 1), 0);
            const totalItemRecords = visibleItems.length;
            const totalBoxesCount = visibleBoxes.length;
            const unpackedCount = visibleItems.filter(i => i.status === 'unpacked').length;
            const packingCount = visibleItems.filter(i => i.status === 'packing').length;
            const completedCount = visibleItems.filter(i => i.status === 'completed').length;
            const pendingCount = visibleItems.filter(i => i.status === 'pending').length;

            const currentMonthPrefix = '2026-12';
            const monthNewItems = visibleItems.filter(i => i.createdAt.startsWith(currentMonthPrefix)).length;
            const monthCompletedBoxes = visibleBoxes.filter(b => b.createdAt.startsWith(currentMonthPrefix) && (b.status === 'completed' || b.status === 'sealed')).length;

            const completionRate = totalItemRecords > 0 ? Math.round((completedCount / totalItemRecords) * 100) : 0;

            const content = document.getElementById('main-content');
            content.innerHTML = `
                <div class="space-y-6">
                    <!-- 整體進度條橫幅 -->
                    <div class="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg">
                        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                            <div>
                                <div class="text-blue-100 text-xs font-semibold uppercase tracking-wider mb-1">整體打包完成率</div>
                                <h3 class="text-2xl sm:text-3xl font-bold">${completionRate}% <span class="text-base font-normal text-blue-100">(${completedCount} / ${totalItemRecords} 項物品已完成裝箱)</span></h3>
                            </div>
                            <div class="flex gap-3 text-xs">
                                <div class="bg-white/15 backdrop-blur-xs px-4 py-2.5 rounded-xl">
                                    <div class="text-blue-100">本月新增物品</div>
                                    <div class="text-xl font-bold mt-0.5">${monthNewItems} <span class="text-xs font-normal">筆</span></div>
                                </div>
                                <div class="bg-white/15 backdrop-blur-xs px-4 py-2.5 rounded-xl">
                                    <div class="text-blue-100">本月完成裝箱</div>
                                    <div class="text-xl font-bold mt-0.5">${monthCompletedBoxes} <span class="text-xs font-normal">箱</span></div>
                                </div>
                            </div>
                        </div>
                        <div class="w-full bg-blue-950/40 h-3 rounded-full overflow-hidden">
                            <div class="progress-bar-animated h-full rounded-full transition-all duration-500" style="width: ${completionRate}%"></div>
                        </div>
                    </div>

                    <!-- 8大統計數據卡片 -->
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div class="boxflow-card p-4">
                            <div class="flex items-center justify-between text-slate-500 mb-2">
                                <span class="text-xs font-medium">物品總筆數 / 總件數</span>
                                <div class="p-2 bg-blue-50 text-blue-600 rounded-lg"><i data-lucide="package" class="w-4 h-4"></i></div>
                            </div>
                            <div class="text-2xl font-bold text-slate-900">${totalItemRecords} <span class="text-xs font-normal text-slate-500">筆 (${totalItemsCount}件)</span></div>
                        </div>

                        <div class="boxflow-card p-4">
                            <div class="flex items-center justify-between text-slate-500 mb-2">
                                <span class="text-xs font-medium">已建立箱子總數</span>
                                <div class="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><i data-lucide="boxes" class="w-4 h-4"></i></div>
                            </div>
                            <div class="text-2xl font-bold text-slate-900">${totalBoxesCount} <span class="text-xs font-normal text-slate-500">箱</span></div>
                        </div>

                        <div class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                            <div class="flex items-center justify-between text-slate-500 mb-2">
                                <span class="text-xs font-medium">尚未打包物品</span>
                                <div class="p-2 bg-slate-100 text-slate-600 rounded-lg"><i data-lucide="clock" class="w-4 h-4"></i></div>
                            </div>
                            <div class="text-2xl font-bold text-slate-700">${unpackedCount} <span class="text-xs font-normal text-slate-500">筆</span></div>
                        </div>

                        <div class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                            <div class="flex items-center justify-between text-slate-500 mb-2">
                                <span class="text-xs font-medium">打包中物品</span>
                                <div class="p-2 bg-sky-50 text-sky-600 rounded-lg"><i data-lucide="loader" class="w-4 h-4"></i></div>
                            </div>
                            <div class="text-2xl font-bold text-sky-600">${packingCount} <span class="text-xs font-normal text-slate-500">筆</span></div>
                        </div>

                        <div class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                            <div class="flex items-center justify-between text-slate-500 mb-2">
                                <span class="text-xs font-medium">已完成打包物品</span>
                                <div class="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><i data-lucide="check-circle-2" class="w-4 h-4"></i></div>
                            </div>
                            <div class="text-2xl font-bold text-emerald-600">${completedCount} <span class="text-xs font-normal text-slate-500">筆</span></div>
                        </div>

                        <div class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                            <div class="flex items-center justify-between text-slate-500 mb-2">
                                <span class="text-xs font-medium">待確認物品數量</span>
                                <div class="p-2 bg-amber-50 text-amber-600 rounded-lg"><i data-lucide="alert-circle" class="w-4 h-4"></i></div>
                            </div>
                            <div class="text-2xl font-bold text-amber-600">${pendingCount} <span class="text-xs font-normal text-slate-500">筆</span></div>
                        </div>

                        <div class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                            <div class="flex items-center justify-between text-slate-500 mb-2">
                                <span class="text-xs font-medium">本月新增物品</span>
                                <div class="p-2 bg-violet-50 text-violet-600 rounded-lg"><i data-lucide="calendar-plus" class="w-4 h-4"></i></div>
                            </div>
                            <div class="text-2xl font-bold text-violet-600">${monthNewItems} <span class="text-xs font-normal text-slate-500">筆</span></div>
                        </div>

                        <div class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                            <div class="flex items-center justify-between text-slate-500 mb-2">
                                <span class="text-xs font-medium">本月完成裝箱</span>
                                <div class="p-2 bg-teal-50 text-teal-600 rounded-lg"><i data-lucide="package-check" class="w-4 h-4"></i></div>
                            </div>
                            <div class="text-2xl font-bold text-teal-600">${monthCompletedBoxes} <span class="text-xs font-normal text-slate-500">箱</span></div>
                        </div>
                    </div>

                    <!-- 四大圖表區域 -->
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <!-- 1. 物品分類比例圓餅圖 -->
                        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                            <h4 class="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <i data-lucide="pie-chart" class="w-4 h-4 text-blue-600"></i> 物品分類比例統計
                            </h4>
                            <div class="h-64 flex items-center justify-center">
                                <canvas id="chart-categories"></canvas>
                            </div>
                        </div>

                        <!-- 2. 裝箱狀態統計圖 -->
                        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                            <h4 class="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <i data-lucide="bar-chart-2" class="w-4 h-4 text-indigo-600"></i> 箱子狀態分佈統計
                            </h4>
                            <div class="h-64 flex items-center justify-center">
                                <canvas id="chart-box-status"></canvas>
                            </div>
                        </div>

                        <!-- 3. 每月打包數量趨勢圖 -->
                        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                            <h4 class="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <i data-lucide="trending-up" class="w-4 h-4 text-emerald-600"></i> 每月打包數量趨勢 (2026)
                            </h4>
                            <div class="h-64 flex items-center justify-center">
                                <canvas id="chart-monthly-trend"></canvas>
                            </div>
                        </div>

                        <!-- 4. 各箱子物品數量統計 -->
                        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                            <h4 class="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <i data-lucide="layers" class="w-4 h-4 text-amber-600"></i> 各箱子內含物品數量統計
                            </h4>
                            <div class="h-64 flex items-center justify-center">
                                <canvas id="chart-box-items"></canvas>
                            </div>
                        </div>
                    </div>

                    <!-- 最近新增物品與箱子列表 -->
                    <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h4 class="text-sm font-bold text-slate-800">最近更新物品紀錄</h4>
                            <button onclick="navigateTo('items')" class="text-xs text-blue-600 hover:text-blue-800 font-medium">查看全部物品 →</button>
                        </div>
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse">
                                <thead>
                                    <tr class="bg-slate-50/80 text-slate-500 text-xs border-b border-slate-200">
                                        <th class="py-3 px-4 font-medium">物品編號</th>
                                        <th class="py-3 px-4 font-medium">物品名稱</th>
                                        <th class="py-3 px-4 font-medium">分類</th>
                                        <th class="py-3 px-4 font-medium">所屬箱號</th>
                                        <th class="py-3 px-4 font-medium">狀態</th>
                                        <th class="py-3 px-4 font-medium">建立人員</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100 text-sm">
                                    ${visibleItems.slice(0, 5).map(item => {
                                        const st = getItemStatusObj(item.status);
                                        return `
                                            <tr class="hover:bg-slate-50/80 transition">
                                                <td class="py-3 px-4 font-mono text-xs text-slate-500">${item.itemId}</td>
                                                <td class="py-3 px-4 font-medium text-slate-800">${item.itemName}</td>
                                                <td class="py-3 px-4"><span class="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs">${getCategoryName(item.categoryId)}</span></td>
                                                <td class="py-3 px-4 font-mono text-xs text-blue-600">${item.boxId || '<span class="text-slate-400">未裝箱</span>'}</td>
                                                <td class="py-3 px-4"><span class="px-2.5 py-0.5 rounded-full text-xs font-medium border ${st.color}">${st.name}</span></td>
                                                <td class="py-3 px-4 text-xs text-slate-500">${getUserName(item.createdBy)}</td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;

            initDashboardCharts(visibleItems, visibleBoxes);
        }

        function initDashboardCharts(visibleItems, visibleBoxes) {
            // 銷毀舊圖表
            Object.values(chartsInstance).forEach(c => c.destroy());
            chartsInstance = {};

            // 1. 物品分類比例圓餅圖
            const catCounts = {};
            visibleItems.forEach(item => {
                const name = getCategoryName(item.categoryId);
                catCounts[name] = (catCounts[name] || 0) + 1;
            });
            const ctxCat = document.getElementById('chart-categories');
            if (ctxCat) {
                chartsInstance.cat = new Chart(ctxCat, {
                    type: 'doughnut',
                    data: {
                        labels: Object.keys(catCounts).length ? Object.keys(catCounts) : ['尚無資料'],
                        datasets: [{
                            data: Object.values(catCounts).length ? Object.values(catCounts) : [1],
                            backgroundColor: ['#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#ec4899', '#f43f5e', '#eab308', '#64748b'],
                            borderWidth: 2,
                            borderColor: '#ffffff'
                        }]
                    },
                    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { boxWidth: 12, font: { size: 11 } } } } }
                });
            }

            // 2. 裝箱狀態統計圖
            const boxStatusCounts = boxStatuses.map(st => visibleBoxes.filter(b => b.status === st.id).length);
            const ctxBoxSt = document.getElementById('chart-box-status');
            if (ctxBoxSt) {
                chartsInstance.boxSt = new Chart(ctxBoxSt, {
                    type: 'bar',
                    data: {
                        labels: boxStatuses.map(s => s.name),
                        datasets: [{
                            label: '箱子數量',
                            data: boxStatusCounts,
                            backgroundColor: ['#94a3b8', '#3b82f6', '#10b981', '#8b5cf6'],
                            borderRadius: 8
                        }]
                    },
                    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
                });
            }

            // 3. 每月打包數量趨勢圖
            const ctxTrend = document.getElementById('chart-monthly-trend');
            if (ctxTrend) {
                chartsInstance.trend = new Chart(ctxTrend, {
                    type: 'line',
                    data: {
                        labels: ['7月', '8月', '9月', '10月', '11月', '12月'],
                        datasets: [{
                            label: '已打包物品數',
                            data: [4, 7, 5, 11, 14, visibleItems.length + 12],
                            borderColor: '#10b981',
                            backgroundColor: 'rgba(16, 185, 129, 0.1)',
                            fill: true,
                            tension: 0.35
                        }]
                    },
                    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
                });
            }

            // 4. 各箱子物品數量統計
            const ctxBoxItems = document.getElementById('chart-box-items');
            if (ctxBoxItems) {
                const boxLabels = visibleBoxes.map(b => b.boxId);
                const boxItemCounts = visibleBoxes.map(b => items.filter(i => i.boxId === b.boxId).reduce((s, x) => s + Number(x.quantity || 1), 0));
                chartsInstance.boxItems = new Chart(ctxBoxItems, {
                    type: 'bar',
                    data: {
                        labels: boxLabels.length ? boxLabels : ['尚無箱子'],
                        datasets: [{
                            label: '箱內物品總件數',
                            data: boxItemCounts.length ? boxItemCounts : [0],
                            backgroundColor: '#f59e0b',
                            borderRadius: 8
                        }]
                    },
                    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, ticks: { stepSize: 1 } } } }
                });
            }
        }

        // ==================== 5. 模組二：物品資料管理 (3.3 含搜尋、篩選、分組、拖曳排序) ====================

        let itemFilters = { search: '', category: 'all', status: 'all', box: 'all', groupByCategory: false };
        let draggedItemId = null;

        function renderItemsPage() {
            const visibleBoxes = getAccessibleBoxes();
            const content = document.getElementById('main-content');
            content.innerHTML = `
                <div class="space-y-4">
                    <!-- 搜尋與多維度篩選工具列 -->
                    <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                            <div class="lg:col-span-2 relative">
                                <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-3"></i>
                                <input type="text" id="filter-item-search" value="${itemFilters.search}" oninput="updateItemFilter('search', this.value)"
                                    placeholder="搜尋物品名稱、編號或存放位置..."
                                    class="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                            </div>
                            <div>
                                <select onchange="updateItemFilter('category', this.value)" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none">
                                    <option value="all">所有物品分類</option>
                                    ${categories.map(c => `<option value="${c.categoryId}" ${itemFilters.category === c.categoryId ? 'selected' : ''}>${c.categoryName}</option>`).join('')}
                                </select>
                            </div>
                            <div>
                                <select onchange="updateItemFilter('status', this.value)" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none">
                                    <option value="all">所有打包狀態</option>
                                    ${itemStatuses.map(s => `<option value="${s.id}" ${itemFilters.status === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}
                                </select>
                            </div>
                            <div>
                                <select onchange="updateItemFilter('box', this.value)" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none">
                                    <option value="all">所有箱號</option>
                                    <option value="unassigned" ${itemFilters.box === 'unassigned' ? 'selected' : ''}>尚未指定箱號</option>
                                    ${visibleBoxes.map(b => `<option value="${b.boxId}" ${itemFilters.box === b.boxId ? 'selected' : ''}>${b.boxId} (${b.boxName})</option>`).join('')}
                                </select>
                            </div>
                        </div>

                        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                            <div class="flex items-center gap-4">
                                <label class="inline-flex items-center gap-2 cursor-pointer select-none font-medium text-slate-700">
                                    <input type="checkbox" ${itemFilters.groupByCategory ? 'checked' : ''} onchange="updateItemFilter('groupByCategory', this.checked)"
                                        class="rounded text-blue-600 focus:ring-blue-500 w-4 h-4">
                                    <span>依分類分組顯示</span>
                                </label>
                                <span class="text-slate-400 hidden sm:inline">💡 提示：可直接拖曳列表列調整物品優先順序</span>
                            </div>
                            <button onclick="resetItemFilters()" class="text-slate-500 hover:text-blue-600 font-medium">重設篩選條件</button>
                        </div>
                    </div>

                    <!-- 物品列表渲染容器 -->
                    <div id="items-list-container"></div>
                </div>
            `;
            renderItemsTable();
        }

        function updateItemFilter(key, val) {
            itemFilters[key] = val;
            renderItemsTable();
        }

        function resetItemFilters() {
            itemFilters = { search: '', category: 'all', status: 'all', box: 'all', groupByCategory: false };
            renderItemsPage();
        }

        function renderItemsTable() {
            let filtered = getAccessibleItems().filter(item => {
                const matchSearch = !itemFilters.search || 
                    item.itemName.toLowerCase().includes(itemFilters.search.toLowerCase()) ||
                    item.itemId.toLowerCase().includes(itemFilters.search.toLowerCase()) ||
                    (item.location && item.location.toLowerCase().includes(itemFilters.search.toLowerCase()));
                const matchCat = itemFilters.category === 'all' || item.categoryId === itemFilters.category;
                const matchStatus = itemFilters.status === 'all' || item.status === itemFilters.status;
                const matchBox = itemFilters.box === 'all' || 
                    (itemFilters.box === 'unassigned' && !item.boxId) ||
                    item.boxId === itemFilters.box;
                return matchSearch && matchCat && matchStatus && matchBox;
            });

            const container = document.getElementById('items-list-container');
            if (filtered.length === 0) {
                container.innerHTML = `
                    <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                        <div class="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
                            <i data-lucide="package-x" class="w-6 h-6"></i>
                        </div>
                        <h4 class="text-base font-bold text-slate-800">找不到符合條件的物品</h4>
                        <p class="text-sm text-slate-500 mt-1">請嘗試調整搜尋關鍵字或篩選條件，或點擊右上方「新增物品」</p>
                    </div>
                `;
                lucide.createIcons();
                return;
            }

            if (itemFilters.groupByCategory) {
                // 依分類分組顯示
                const groups = {};
                filtered.forEach(item => {
                    if (!groups[item.categoryId]) groups[item.categoryId] = [];
                    groups[item.categoryId].push(item);
                });

                container.innerHTML = Object.entries(groups).map(([catId, groupItems]) => `
                    <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden mb-4">
                        <div class="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
                            <div class="flex items-center gap-2 font-bold text-slate-800 text-sm">
                                <span class="w-3 h-3 rounded-full" style="background-color: ${getCategoryObj(catId).color}"></span>
                                <span>${getCategoryName(catId)}</span>
                                <span class="text-xs font-normal text-slate-500">(${groupItems.length} 項)</span>
                            </div>
                        </div>
                        ${generateItemsTableHtml(groupItems)}
                    </div>
                `).join('');
            } else {
                container.innerHTML = `
                    <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                        ${generateItemsTableHtml(filtered)}
                    </div>
                `;
            }
            lucide.createIcons();
        }

        function generateItemsTableHtml(list) {
            return `
                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="bg-slate-50/70 text-slate-500 text-xs border-b border-slate-200">
                                <th class="py-3 px-3 w-8"></th>
                                <th class="py-3 px-3 font-medium">圖片</th>
                                <th class="py-3 px-3 font-medium">編號 / 名稱</th>
                                <th class="py-3 px-3 font-medium">分類</th>
                                <th class="py-3 px-3 font-medium">數量</th>
                                <th class="py-3 px-3 font-medium">所屬箱號</th>
                                <th class="py-3 px-3 font-medium">存放位置</th>
                                <th class="py-3 px-3 font-medium">打包狀態</th>
                                <th class="py-3 px-3 font-medium text-right">操作</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100 text-sm">
                            ${list.map(item => {
                                const st = getItemStatusObj(item.status);
                                const thumb = item.images && item.images.length > 0 ? item.images[0].imageUrl : null;
                                return `
                                    <tr draggable="true" 
                                        ondragstart="handleDragStart(event, '${item.itemId}')" 
                                        ondragover="handleDragOver(event)" 
                                        ondragleave="handleDragLeave(event)"
                                        ondrop="handleDrop(event, '${item.itemId}')"
                                        class="draggable-row hover:bg-slate-50/90 transition group">
                                        <td class="py-3 px-3 text-slate-300 group-hover:text-slate-500">
                                            <i data-lucide="grip-vertical" class="w-4 h-4"></i>
                                        </td>
                                        <td class="py-3 px-3">
                                            ${thumb 
                                                ? `<img src="${thumb}" onclick="openLightbox('${thumb}', '${item.itemName} (${item.itemId})')" class="w-11 h-11 rounded-lg object-cover border border-slate-200 cursor-zoom-in hover:opacity-90" alt="${item.itemName}">`
                                                : `<div class="w-11 h-11 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-200/60"><i data-lucide="image" class="w-5 h-5"></i></div>`
                                            }
                                        </td>
                                        <td class="py-3 px-3">
                                            <div class="font-mono text-[11px] text-slate-400">${item.itemId}</div>
                                            <button onclick="viewItemDetail('${item.itemId}')" class="font-semibold text-slate-800 hover:text-blue-600 text-left">${item.itemName}</button>
                                            ${item.images?.length > 1 ? `<span class="ml-1 text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">+${item.images.length - 1}張圖</span>` : ''}
                                        </td>
                                        <td class="py-3 px-3">
                                            <span class="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium">${getCategoryName(item.categoryId)}</span>
                                        </td>
                                        <td class="py-3 px-3 font-medium text-slate-700">${item.quantity}</td>
                                        <td class="py-3 px-3">
                                            ${item.boxId 
                                                ? `<button onclick="viewBoxDetail('${item.boxId}')" class="font-mono text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2.5 py-1 rounded-lg font-medium transition">${item.boxId}</button>`
                                                : `<span class="text-xs text-slate-400">未裝箱</span>`
                                            }
                                        </td>
                                        <td class="py-3 px-3 text-xs text-slate-600">${item.location || '-'}</td>
                                        <td class="py-3 px-3">
                                            <select onchange="quickChangeItemStatus('${item.itemId}', this.value)" class="text-xs font-medium px-2.5 py-1 rounded-full border outline-none cursor-pointer ${st.color}">
                                                ${itemStatuses.map(s => `<option value="${s.id}" ${item.status === s.id ? 'selected' : ''} class="bg-white text-slate-800">${s.name}</option>`).join('')}
                                            </select>
                                        </td>
                                        <td class="py-3 px-3 text-right whitespace-nowrap">
                                            <button onclick="viewItemDetail('${item.itemId}')" title="檢視詳情" class="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition">
                                                <i data-lucide="eye" class="w-4 h-4"></i>
                                            </button>
                                            <button onclick="openItemModal('${item.itemId}')" title="編輯物品" class="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition">
                                                <i data-lucide="edit-3" class="w-4 h-4"></i>
                                            </button>
                                            <button onclick="deleteItem('${item.itemId}')" title="刪除物品" class="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition">
                                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                                            </button>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }

        // 拖曳排序處理函式
        function handleDragStart(e, itemId) {
            draggedItemId = itemId;
            e.dataTransfer.effectAllowed = 'move';
        }
        function handleDragOver(e) {
            e.preventDefault();
            e.currentTarget.classList.add('drag-over');
        }
        function handleDragLeave(e) {
            e.currentTarget.classList.remove('drag-over');
        }
        function handleDrop(e, targetItemId) {
            e.preventDefault();
            e.currentTarget.classList.remove('drag-over');
            if (!draggedItemId || draggedItemId === targetItemId) return;

            const fromIdx = items.findIndex(i => i.itemId === draggedItemId);
            const toIdx = items.findIndex(i => i.itemId === targetItemId);
            if (fromIdx > -1 && toIdx > -1) {
                const [moved] = items.splice(fromIdx, 1);
                items.splice(toIdx, 0, moved);
                renderItemsTable();
                showToast('已更新物品排列順序', 'info');
            }
            draggedItemId = null;
        }

        function quickChangeItemStatus(itemId, newStatus) {
            const item = items.find(i => i.itemId === itemId);
            if (!item || !canEditRecord(item)) return;
            item.status = newStatus;
            item.updatedAt = formatNow();
            const stName = getItemStatusObj(newStatus).name;
            addLog('變更物品狀態', 'Item', itemId, `將「${item.itemName}」狀態變更為【${stName}】`);
            showToast(`已更新狀態為「${stName}」`, 'success');
            if (currentRoute === 'dashboard') renderDashboard();
        }

        function openItemModal(itemId = null) {
            const isEdit = Boolean(itemId);
            const item = isEdit ? items.find(i => i.itemId === itemId) : null;

            document.getElementById('item-modal-title').textContent = isEdit ? `編輯物品 (${item.itemId})` : '新增物品資料';
            document.getElementById('item-id').value = isEdit ? item.itemId : '';
            document.getElementById('item-name').value = isEdit ? item.itemName : '';
            document.getElementById('item-quantity').value = isEdit ? item.quantity : 1;
            document.getElementById('item-location').value = isEdit ? (item.location || '') : '';
            document.getElementById('item-desc').value = isEdit ? (item.description || '') : '';
            document.getElementById('item-notes').value = isEdit ? (item.notes || '') : '';

            // 填充分類下拉
            document.getElementById('item-category').innerHTML = categories.map(c => 
                `<option value="${c.categoryId}" ${isEdit && item.categoryId === c.categoryId ? 'selected' : ''}>${c.categoryName}</option>`
            ).join('');

            // 填充狀態下拉
            document.getElementById('item-status').innerHTML = itemStatuses.map(s => 
                `<option value="${s.id}" ${isEdit && item.status === s.id ? 'selected' : ''}>${s.name}</option>`
            ).join('');

            // 填充箱號下拉 (排除已封箱除非原本就在該箱)
            const availableBoxes = getAccessibleBoxes();
            document.getElementById('item-box').innerHTML = `<option value="">-- 尚未指定箱號 --</option>` + availableBoxes.map(b => {
                const isSealed = b.status === 'sealed' && (!isEdit || item.boxId !== b.boxId);
                return `<option value="${b.boxId}" ${isEdit && item.boxId === b.boxId ? 'selected' : ''} ${isSealed ? 'disabled' : ''}>
                    ${b.boxId} - ${b.boxName} ${isSealed ? '(已封箱)' : ''}
                </option>`;
            }).join('');

            // 圖片暫存
            tempUploadedImages = isEdit && item.images ? JSON.parse(JSON.stringify(item.images)) : [];
            renderImagePreviews('item');
            openModal('item-modal');
        }

        document.getElementById('item-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('item-id').value;
            const name = document.getElementById('item-name').value.trim();
            const categoryId = document.getElementById('item-category').value;
            const quantity = parseInt(document.getElementById('item-quantity').value, 10) || 1;
            const status = document.getElementById('item-status').value;
            const boxId = document.getElementById('item-box').value;
            const location = document.getElementById('item-location').value.trim();
            const description = document.getElementById('item-desc').value.trim();
            const notes = document.getElementById('item-notes').value.trim();
            const now = formatNow();

            if (id) {
                const idx = items.findIndex(i => i.itemId === id);
                if (idx > -1) {
                    items[idx] = {
                        ...items[idx],
                        itemName: name, categoryId, quantity, status, boxId, location, description, notes,
                        images: [...tempUploadedImages],
                        updatedAt: now
                    };
                    addLog('編輯物品', 'Item', id, `修改物品「${name}」資料`);
                    showToast('物品資料已更新！', 'success');
                }
            } else {
                const newId = `ITM-${1001 + items.length + Math.floor(Math.random() * 90)}`;
                items.unshift({
                    itemId: newId,
                    itemName: name, categoryId, quantity, status, boxId, location, description, notes,
                    images: [...tempUploadedImages],
                    createdBy: currentUser.uid,
                    createdAt: now,
                    updatedAt: now
                });
                addLog('新增物品', 'Item', newId, `建立新物品「${name}」`);
                showToast(`已成功新增物品 (${newId})`, 'success');
            }

            closeModal('item-modal');
            navigateTo(currentRoute);
        });

        function deleteItem(itemId) {
            const item = items.find(i => i.itemId === itemId);
            if (!item) return;
            confirmAction('確認刪除物品？', `確定要永久刪除「${item.itemName} (${item.itemId})」嗎？此動作無法復原。`, () => {
                items = items.filter(i => i.itemId !== itemId);
                addLog('刪除物品', 'Item', itemId, `刪除物品「${item.itemName}」`);
                showToast('物品已刪除', 'info');
                navigateTo(currentRoute);
            });
        }

        function viewItemDetail(itemId) {
            const item = items.find(i => i.itemId === itemId);
            if (!item) return;
            const st = getItemStatusObj(item.status);
            const box = boxes.find(b => b.boxId === item.boxId);

            document.getElementById('detail-item-id').textContent = item.itemId;
            document.getElementById('detail-item-name').textContent = item.itemName;

            document.getElementById('item-detail-content').innerHTML = `
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-sm">
                    <div>
                        <span class="text-xs text-slate-400 block">物品分類</span>
                        <span class="font-semibold text-slate-800">${getCategoryName(item.categoryId)}</span>
                    </div>
                    <div>
                        <span class="text-xs text-slate-400 block">數量</span>
                        <span class="font-semibold text-slate-800">${item.quantity} 件</span>
                    </div>
                    <div>
                        <span class="text-xs text-slate-400 block">打包狀態</span>
                        <span class="inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${st.color}">${st.name}</span>
                    </div>
                    <div>
                        <span class="text-xs text-slate-400 block">所屬箱號</span>
                        <span class="font-semibold text-blue-600">${box ? `${box.boxId} (${box.boxName})` : '尚未裝箱'}</span>
                    </div>
                    <div>
                        <span class="text-xs text-slate-400 block">存放位置</span>
                        <span class="font-semibold text-slate-800">${item.location || '未填寫'}</span>
                    </div>
                    <div>
                        <span class="text-xs text-slate-400 block">建立人員</span>
                        <span class="font-semibold text-slate-800">${getUserName(item.createdBy)}</span>
                    </div>
                </div>

                <div class="space-y-3 text-sm">
                    <div>
                        <h5 class="text-xs font-bold text-slate-500 uppercase mb-1">物品詳細描述</h5>
                        <p class="text-slate-700 bg-white p-3 rounded-xl border border-slate-200">${item.description || '無詳細描述'}</p>
                    </div>
                    <div>
                        <h5 class="text-xs font-bold text-slate-500 uppercase mb-1">備註事項</h5>
                        <p class="text-slate-700 bg-amber-50/50 p-3 rounded-xl border border-amber-200/60">${item.notes || '無特殊備註'}</p>
                    </div>
                </div>

                <div>
                    <h5 class="text-xs font-bold text-slate-500 uppercase mb-2">物品照片紀錄 (${item.images?.length || 0} 張)</h5>
                    ${item.images && item.images.length > 0 
                        ? `<div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            ${item.images.map(img => `
                                <div class="group relative rounded-xl overflow-hidden border border-slate-200 aspect-video bg-slate-100 cursor-zoom-in"
                                    onclick="openLightbox('${img.imageUrl}', '上傳者：${img.uploadedBy} | 時間：${img.uploadedAt}')">
                                    <img src="${img.imageUrl}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">
                                    <div class="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] px-2 py-1 truncate">
                                        ${img.uploadedBy} • ${img.uploadedAt}
                                    </div>
                                </div>
                            `).join('')}
                        </div>`
                        : `<div class="text-xs text-slate-400 bg-slate-50 p-6 rounded-xl text-center border border-dashed border-slate-200">此物品尚未上傳任何照片</div>`
                    }
                </div>

                <div class="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                    <span>建立時間：${item.createdAt}</span>
                    <span>最後更新：${item.updatedAt}</span>
                </div>
            `;
            openModal('item-detail-modal');
        }

        // ==================== 6. 模組三：裝箱管理 (3.4 卡片檢視、箱內物品增減、封箱控管) ====================

        let boxFilters = { search: '', category: 'all', status: 'all' };

        function renderBoxesPage() {
            const content = document.getElementById('main-content');
            content.innerHTML = `
                <div class="space-y-5">
                    <!-- 篩選工具列 -->
                    <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div class="relative">
                            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-3"></i>
                            <input type="text" value="${boxFilters.search}" oninput="updateBoxFilter('search', this.value)"
                                placeholder="搜尋箱號、箱子名稱或存放位置..."
                                class="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                        </div>
                        <div>
                            <select onchange="updateBoxFilter('category', this.value)" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none">
                                <option value="all">所有箱子分類</option>
                                ${categories.map(c => `<option value="${c.categoryId}" ${boxFilters.category === c.categoryId ? 'selected' : ''}>${c.categoryName}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <select onchange="updateBoxFilter('status', this.value)" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none">
                                <option value="all">所有箱子狀態</option>
                                ${boxStatuses.map(s => `<option value="${s.id}" ${boxFilters.status === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}
                            </select>
                        </div>
                    </div>

                    <!-- 箱子卡片網格 -->
                    <div id="boxes-grid-container" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"></div>
                </div>
            `;
            renderBoxesGrid();
        }

        function updateBoxFilter(key, val) {
            boxFilters[key] = val;
            renderBoxesGrid();
        }

        function renderBoxesGrid() {
            const filtered = getAccessibleBoxes().filter(box => {
                const matchSearch = !boxFilters.search ||
                    box.boxId.toLowerCase().includes(boxFilters.search.toLowerCase()) ||
                    box.boxName.toLowerCase().includes(boxFilters.search.toLowerCase()) ||
                    (box.location && box.location.toLowerCase().includes(boxFilters.search.toLowerCase()));
                const matchCat = boxFilters.category === 'all' || box.categoryId === boxFilters.category;
                const matchStatus = boxFilters.status === 'all' || box.status === boxFilters.status;
                return matchSearch && matchCat && matchStatus;
            });

            const container = document.getElementById('boxes-grid-container');
            if (filtered.length === 0) {
                container.innerHTML = `
                    <div class="col-span-full bg-white rounded-2xl border border-slate-200 p-12 text-center">
                        <i data-lucide="boxes" class="w-10 h-10 text-slate-300 mx-auto mb-2"></i>
                        <h4 class="font-bold text-slate-800">尚無符合條件的箱子</h4>
                        <p class="text-sm text-slate-500 mt-1">點擊右上角「建立箱子」開始規劃您的裝箱作業</p>
                    </div>
                `;
                lucide.createIcons();
                return;
            }

            container.innerHTML = filtered.map(box => {
                const st = getBoxStatusObj(box.status);
                const boxItems = items.filter(i => i.boxId === box.boxId);
                const totalPieces = boxItems.reduce((sum, i) => sum + Number(i.quantity || 1), 0);
                const coverImg = box.images && box.images.length > 0 ? box.images[0].imageUrl : null;

                return `
                    <div class="boxflow-card overflow-hidden flex flex-col justify-between">
                        <div>
                            <!-- 箱子封面圖與狀態標籤 -->
                            <div class="relative h-40 bg-slate-100 border-b border-slate-100 overflow-hidden cursor-pointer" onclick="viewBoxDetail('${box.boxId}')">
                                ${coverImg 
                                    ? `<img src="${coverImg}" class="w-full h-full object-cover hover:scale-105 transition duration-300" alt="${box.boxName}">`
                                    : `<div class="w-full h-full flex flex-col items-center justify-center text-slate-400">
                                        <i data-lucide="package" class="w-10 h-10 mb-1 opacity-50"></i>
                                        <span class="text-xs">尚無箱子外觀照片</span>
                                      </div>`
                                }
                                <div class="absolute top-3 left-3">
                                    <span class="px-2.5 py-1 bg-slate-900/80 backdrop-blur-xs text-white font-mono text-xs font-bold rounded-lg">${box.boxId}</span>
                                </div>
                                <div class="absolute top-3 right-3">
                                    <span class="px-2.5 py-1 rounded-full text-xs font-bold shadow-xs ${st.color}">${st.name}</span>
                                </div>
                            </div>

                            <!-- 箱子基本資訊 -->
                            <div class="p-5">
                                <div class="flex items-center gap-2 text-xs text-slate-500 mb-1">
                                    <span class="font-medium text-blue-600">${getCategoryName(box.categoryId)}</span>
                                    <span>•</span>
                                    <span class="flex items-center gap-1"><i data-lucide="map-pin" class="w-3 h-3"></i> ${box.location || '未指定位置'}</span>
                                </div>
                                <h4 onclick="viewBoxDetail('${box.boxId}')" class="text-base font-bold text-slate-900 hover:text-blue-600 cursor-pointer line-clamp-1">${box.boxName}</h4>
                                <p class="text-xs text-slate-500 mt-1 line-clamp-2 min-h-[32px]">${box.description || '無說明內容'}</p>

                                <!-- 箱內物品統計摘要 -->
                                <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                                    <div class="flex items-center gap-1.5 font-semibold text-slate-700">
                                        <i data-lucide="layers" class="w-4 h-4 text-blue-500"></i>
                                        <span>箱內物品：${boxItems.length} 項 (共 ${totalPieces} 件)</span>
                                    </div>
                                    <span class="text-slate-400">${getUserName(box.createdBy)}</span>
                                </div>
                            </div>
                        </div>

                        <!-- 卡片底部操作按鈕 -->
                        <div class="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                            <button onclick="viewBoxDetail('${box.boxId}')" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5">
                                <i data-lucide="list-checks" class="w-3.5 h-3.5"></i>
                                <span>管理箱內物品</span>
                            </button>
                            <button onclick="openBoxModal('${box.boxId}')" title="編輯箱子" class="p-2 text-slate-600 hover:text-amber-600 hover:bg-white rounded-xl border border-transparent hover:border-slate-200 transition">
                                <i data-lucide="edit-3" class="w-4 h-4"></i>
                            </button>
                            <button onclick="deleteBox('${box.boxId}')" title="刪除箱子" class="p-2 text-slate-600 hover:text-rose-600 hover:bg-white rounded-xl border border-transparent hover:border-slate-200 transition">
                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
            lucide.createIcons();
        }

        function openBoxModal(boxId = null) {
            const isEdit = Boolean(boxId);
            const box = isEdit ? boxes.find(b => b.boxId === boxId) : null;

            document.getElementById('box-modal-title').textContent = isEdit ? `編輯箱子 (${box.boxId})` : '建立新箱子';
            document.getElementById('box-id').value = isEdit ? box.boxId : '';
            document.getElementById('box-name').value = isEdit ? box.boxName : '';
            document.getElementById('box-location').value = isEdit ? (box.location || '') : '';
            document.getElementById('box-desc').value = isEdit ? (box.description || '') : '';
            document.getElementById('box-notes').value = isEdit ? (box.notes || '') : '';

            document.getElementById('box-category').innerHTML = categories.map(c => 
                `<option value="${c.categoryId}" ${isEdit && box.categoryId === c.categoryId ? 'selected' : ''}>${c.categoryName}</option>`
            ).join('');

            document.getElementById('box-status').innerHTML = boxStatuses.map(s => 
                `<option value="${s.id}" ${isEdit && box.status === s.id ? 'selected' : ''}>${s.name}</option>`
            ).join('');

            tempUploadedImages = isEdit && box.images ? JSON.parse(JSON.stringify(box.images)) : [];
            renderImagePreviews('box');
            openModal('box-modal');
        }

        document.getElementById('box-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('box-id').value;
            const boxName = document.getElementById('box-name').value.trim();
            const categoryId = document.getElementById('box-category').value;
            const status = document.getElementById('box-status').value;
            const location = document.getElementById('box-location').value.trim();
            const description = document.getElementById('box-desc').value.trim();
            const notes = document.getElementById('box-notes').value.trim();
            const now = formatNow();

            if (id) {
                const idx = boxes.findIndex(b => b.boxId === id);
                if (idx > -1) {
                    boxes[idx] = {
                        ...boxes[idx],
                        boxName, categoryId, status, location, description, notes,
                        images: [...tempUploadedImages],
                        updatedAt: now
                    };
                    addLog('編輯箱子', 'Box', id, `更新箱子「${boxName}」資料`);
                    showToast('箱子資料已更新！', 'success');
                }
            } else {
                const newId = `BOX-2026-${String(boxes.length + 1).padStart(3, '0')}`;
                boxes.unshift({
                    boxId: newId,
                    boxName, categoryId, status, location, description, notes,
                    images: [...tempUploadedImages],
                    createdBy: currentUser.uid,
                    createdAt: now,
                    updatedAt: now
                });
                addLog('建立箱子', 'Box', newId, `建立新箱子「${boxName}」`);
                showToast(`已成功建立箱子 (${newId})`, 'success');
            }

            closeModal('box-modal');
            navigateTo(currentRoute);
        });

        function deleteBox(boxId) {
            const box = boxes.find(b => b.boxId === boxId);
            if (!box) return;
            confirmAction('確認刪除箱子？', `刪除「${box.boxName} (${box.boxId})」後，箱內原有物品將自動轉為「未裝箱」狀態。確定要刪除嗎？`, () => {
                // 將箱內物品釋放回未裝箱
                items.forEach(item => {
                    if (item.boxId === boxId) {
                        item.boxId = '';
                        item.status = 'unpacked';
                    }
                });
                boxes = boxes.filter(b => b.boxId !== boxId);
                addLog('刪除箱子', 'Box', boxId, `刪除箱子「${box.boxName}」`);
                showToast('箱子已刪除，原箱內物品已轉為未裝箱', 'info');
                navigateTo(currentRoute);
            });
        }

        // 檢視箱子詳情 & 裝入/移出物品互動管理 (3.4)
        function viewBoxDetail(boxId) {
            const box = boxes.find(b => b.boxId === boxId);
            if (!box) return;

            const boxItems = items.filter(i => i.boxId === boxId);
            // 尚未裝箱的可用物品
            const unpackedAvailableItems = getAccessibleItems().filter(i => !i.boxId);
            const isSealed = box.status === 'sealed';

            document.getElementById('view-box-id').textContent = box.boxId;
            document.getElementById('view-box-name').textContent = box.boxName;
            document.getElementById('view-box-meta').textContent = `分類：${getCategoryName(box.categoryId)} • 存放位置：${box.location || '未設定'} • 建立者：${getUserName(box.createdBy)}`;

            document.getElementById('box-detail-content').innerHTML = `
                <!-- 箱子狀態快捷切換列 -->
                <div class="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div>
                        <div class="text-xs font-bold text-slate-500 uppercase">目前裝箱狀態</div>
                        <p class="text-xs text-slate-500 mt-0.5">${getBoxStatusObj(box.status).desc}</p>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        ${boxStatuses.map(st => `
                            <button onclick="changeBoxStatus('${box.boxId}', '${st.id}')"
                                class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                                    box.status === st.id 
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs' 
                                    : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                                }">
                                ${st.name}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <!-- 說明與備註 -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div class="p-3.5 rounded-xl border border-slate-200 bg-white">
                        <span class="text-xs font-bold text-slate-400 block mb-1">箱子用途說明</span>
                        <p class="text-slate-700">${box.description || '無說明'}</p>
                    </div>
                    <div class="p-3.5 rounded-xl border border-amber-200/70 bg-amber-50/40">
                        <span class="text-xs font-bold text-amber-700 block mb-1">特殊注意事項</span>
                        <p class="text-slate-700">${box.notes || '無特殊備註'}</p>
                    </div>
                </div>

                <!-- 快速將未裝箱物品加入此箱 (若已封箱則鎖定) -->
                <div class="p-4 rounded-xl border ${isSealed ? 'bg-purple-50/50 border-purple-200' : 'bg-blue-50/50 border-blue-200'}">
                    <h4 class="text-sm font-bold ${isSealed ? 'text-purple-900' : 'text-blue-900'} mb-2 flex items-center gap-2">
                        <i data-lucide="${isSealed ? 'lock' : 'plus-circle'}" class="w-4 h-4"></i>
                        <span>${isSealed ? '此箱已封箱（如需新增物品請先變更狀態為「裝箱中」）' : '將未裝箱物品快速放入此箱'}</span>
                    </h4>
                    ${!isSealed ? `
                        <div class="flex flex-col sm:flex-row gap-2">
                            <select id="quick-add-item-select" class="flex-1 px-3 py-2 text-sm border border-blue-300 rounded-xl bg-white outline-none">
                                <option value="">-- 選擇尚未裝箱的物品 (${unpackedAvailableItems.length} 項可選) --</option>
                                ${unpackedAvailableItems.map(i => `<option value="${i.itemId}">[${i.itemId}] ${i.itemName} (數量: ${i.quantity})</option>`).join('')}
                            </select>
                            <button onclick="assignItemToBox('${box.boxId}')" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition">
                                確認裝入箱子
                            </button>
                        </div>
                    ` : ''}
                </div>

                <!-- 箱內物品清單 -->
                <div>
                    <div class="flex items-center justify-between mb-3">
                        <h4 class="text-sm font-bold text-slate-800">箱內物品清單 (${boxItems.length} 項)</h4>
                    </div>
                    ${boxItems.length > 0 ? `
                        <div class="border border-slate-200 rounded-xl overflow-hidden">
                            <table class="w-full text-left border-collapse text-sm">
                                <thead class="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                                    <tr>
                                        <th class="py-2.5 px-3">照片</th>
                                        <th class="py-2.5 px-3">物品編號 / 名稱</th>
                                        <th class="py-2.5 px-3">分類</th>
                                        <th class="py-2.5 px-3">數量</th>
                                        <th class="py-2.5 px-3">狀態</th>
                                        <th class="py-2.5 px-3 text-right">操作</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100">
                                    ${boxItems.map(item => {
                                        const st = getItemStatusObj(item.status);
                                        const thumb = item.images?.[0]?.imageUrl;
                                        return `
                                            <tr class="hover:bg-slate-50">
                                                <td class="py-2.5 px-3">
                                                    ${thumb 
                                                        ? `<img src="${thumb}" onclick="openLightbox('${thumb}', '${item.itemName}')" class="w-9 h-9 rounded-lg object-cover cursor-zoom-in border border-slate-200">`
                                                        : `<div class="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400"><i data-lucide="image" class="w-4 h-4"></i></div>`
                                                    }
                                                </td>
                                                <td class="py-2.5 px-3">
                                                    <div class="font-mono text-[10px] text-slate-400">${item.itemId}</div>
                                                    <div class="font-semibold text-slate-800">${item.itemName}</div>
                                                </td>
                                                <td class="py-2.5 px-3 text-xs text-slate-600">${getCategoryName(item.categoryId)}</td>
                                                <td class="py-2.5 px-3 font-medium">${item.quantity}</td>
                                                <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-xs border ${st.color}">${st.name}</span></td>
                                                <td class="py-2.5 px-3 text-right">
                                                    ${!isSealed ? `
                                                        <button onclick="removeItemFromBox('${item.itemId}', '${box.boxId}')" class="text-xs text-rose-600 hover:bg-rose-50 px-2.5 py-1 rounded-lg font-medium transition">
                                                            移出箱子
                                                        </button>
                                                    ` : `<span class="text-xs text-slate-400">已鎖定</span>`}
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    ` : `
                        <div class="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-sm text-slate-500">
                            目前箱子內尚未放入任何物品
                        </div>
                    `}
                </div>

                <!-- 箱子外觀與箱內物品圖片集 -->
                <div>
                    <h4 class="text-sm font-bold text-slate-800 mb-2">箱子外觀與封箱照片紀錄 (${box.images?.length || 0} 張)</h4>
                    ${box.images && box.images.length > 0 ? `
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            ${box.images.map(img => `
                                <div class="aspect-video rounded-xl overflow-hidden border border-slate-200 cursor-zoom-in relative group"
                                    onclick="openLightbox('${img.imageUrl}', '${box.boxName} - 上傳者：${img.uploadedBy}')">
                                    <img src="${img.imageUrl}" class="w-full h-full object-cover group-hover:scale-105 transition">
                                </div>
                            `).join('')}
                        </div>
                    ` : `<p class="text-xs text-slate-400">尚無箱子外觀照片</p>`}
                </div>
            `;
            openModal('box-detail-modal');
        }

        function changeBoxStatus(boxId, newStatus) {
            const box = boxes.find(b => b.boxId === boxId);
            if (!box) return;
            box.status = newStatus;
            box.updatedAt = formatNow();
            const stName = getBoxStatusObj(newStatus).name;
            
            // 若箱子設為已完成或已封箱，同步將箱內物品標記為已完成
            if (newStatus === 'completed' || newStatus === 'sealed') {
                items.forEach(i => {
                    if (i.boxId === boxId && i.status !== 'completed') {
                        i.status = 'completed';
                        i.updatedAt = formatNow();
                    }
                });
            }

            addLog('變更箱子狀態', 'Box', boxId, `將箱子「${box.boxName}」狀態設為【${stName}】`);
            showToast(`箱子狀態已更新為「${stName}」`, 'success');
            viewBoxDetail(boxId);
            if (currentRoute === 'boxes') renderBoxesGrid();
            if (currentRoute === 'dashboard') renderDashboard();
        }

        function assignItemToBox(boxId) {
            const select = document.getElementById('quick-add-item-select');
            const itemId = select?.value;
            if (!itemId) {
                showToast('請先選擇要裝入的物品', 'warning');
                return;
            }
            const item = items.find(i => i.itemId === itemId);
            const box = boxes.find(b => b.boxId === boxId);
            if (item && box) {
                item.boxId = boxId;
                item.status = box.status === 'completed' ? 'completed' : 'packing';
                item.location = box.location || item.location;
                item.updatedAt = formatNow();
                if (box.status === 'not_started') box.status = 'in_progress';

                addLog('物品裝箱', 'Box', boxId, `將物品「${item.itemName}」裝入箱子 ${boxId}`);
                showToast(`已將「${item.itemName}」裝入箱子`, 'success');
                viewBoxDetail(boxId);
                if (currentRoute === 'boxes') renderBoxesGrid();
            }
        }

        function removeItemFromBox(itemId, boxId) {
            const item = items.find(i => i.itemId === itemId);
            if (item) {
                item.boxId = '';
                item.status = 'unpacked';
                item.updatedAt = formatNow();
                addLog('物品移出箱子', 'Box', boxId, `將物品「${item.itemName}」移出箱子 ${boxId}`);
                showToast(`已將「${item.itemName}」移出箱子`, 'info');
                viewBoxDetail(boxId);
                if (currentRoute === 'boxes') renderBoxesGrid();
            }
        }

        // ==================== 7. 模組四：圖片上傳與紀錄管理 (3.5 壓縮、預覽、刪除) ====================

        function handleImageUpload(event, type) {
            const files = Array.from(event.target.files);
            if (!files.length) return;

            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
            files.forEach(file => {
                if (!validTypes.includes(file.type)) {
                    showToast(`檔案 ${file.name} 格式不符（僅支援 JPG/PNG/WEBP）`, 'error');
                    return;
                }

                // 使用 Canvas 壓縮圖片以確保網頁流暢與記憶體安全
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

                        tempUploadedImages.push({
                            imageUrl: compressedUrl,
                            uploadedBy: currentUser.name,
                            uploadedAt: formatNow()
                        });
                        renderImagePreviews(type);
                        showToast(`圖片「${file.name}」上傳成功`, 'success');
                    };
                    img.src = e.target.result;
                };
                reader.readAsDataURL(file);
            });
            event.target.value = '';
        }

        function renderImagePreviews(type) {
            const container = document.getElementById(`${type}-image-preview-list`);
            if (!container) return;
            container.innerHTML = tempUploadedImages.map((img, idx) => `
                <div class="relative group rounded-xl overflow-hidden border border-slate-200 aspect-square bg-slate-100">
                    <img src="${img.imageUrl}" onclick="openLightbox('${img.imageUrl}', '上傳者：${img.uploadedBy} (${img.uploadedAt})')" class="w-full h-full object-cover cursor-zoom-in">
                    <button type="button" onclick="removeTempImage(${idx}, '${type}')"
                        class="absolute top-1.5 right-1.5 bg-rose-600 text-white p-1 rounded-full shadow-md opacity-90 hover:opacity-100 transition">
                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                    <div class="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[9px] px-1.5 py-0.5 truncate">
                        ${img.uploadedAt}
                    </div>
                </div>
            `).join('');
            lucide.createIcons();
        }

        function removeTempImage(index, type) {
            tempUploadedImages.splice(index, 1);
            renderImagePreviews(type);
            showToast('已移除圖片', 'info');
        }

        // ==================== 8. 模組五：分類與狀態管理 (3.6 管理者專用) ====================

        function renderCategoriesPage() {
            const content = document.getElementById('main-content');
            content.innerHTML = `
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <!-- 左側：物品與箱子分類管理 -->
                    <div class="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
                        <div class="flex items-center justify-between">
                            <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
                                <i data-lucide="tags" class="w-5 h-5 text-blue-600"></i> 系統分類管理
                            </h3>
                        </div>

                        <form onsubmit="handleAddCategory(event)" class="flex gap-2">
                            <input type="text" id="new-category-name" required placeholder="輸入新分類名稱（例如：運動器材）"
                                class="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                            <input type="color" id="new-category-color" value="#3b82f6" class="w-10 h-10 p-1 rounded-xl border border-slate-300 cursor-pointer">
                            <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap">
                                新增分類
                            </button>
                        </form>

                        <div class="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                            ${categories.map(cat => {
                                const count = items.filter(i => i.categoryId === cat.categoryId).length;
                                return `
                                    <div class="p-3.5 flex items-center justify-between bg-white hover:bg-slate-50">
                                        <div class="flex items-center gap-3">
                                            <span class="w-4 h-4 rounded-full shrink-0" style="background-color: ${cat.color}"></span>
                                            <div>
                                                <div class="text-sm font-semibold text-slate-800">${cat.categoryName}</div>
                                                <div class="text-[11px] text-slate-400">${cat.categoryId} • 目前包含 ${count} 項物品</div>
                                            </div>
                                        </div>
                                        <div class="flex items-center gap-1">
                                            <button onclick="editCategoryName('${cat.categoryId}')" class="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg" title="修改名稱">
                                                <i data-lucide="edit-2" class="w-4 h-4"></i>
                                            </button>
                                            <button onclick="deleteCategory('${cat.categoryId}')" class="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg" title="刪除分類">
                                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                                            </button>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <!-- 右側：物品打包狀態與箱子狀態名稱設定 -->
                    <div class="space-y-6">
                        <div class="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
                            <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
                                <i data-lucide="check-square" class="w-5 h-5 text-emerald-600"></i> 物品打包狀態設定
                            </h3>
                            <div class="space-y-2.5">
                                ${itemStatuses.map((st, idx) => `
                                    <div class="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                                        <div class="flex items-center gap-3">
                                            <span class="px-2.5 py-1 rounded-full text-xs font-semibold border ${st.color}">${st.name}</span>
                                            <span class="text-xs text-slate-500">${st.desc}</span>
                                        </div>
                                        <button onclick="renameStatus('item', ${idx})" class="text-xs text-blue-600 hover:underline font-medium">修改顯示名稱</button>
                                    </div>
                                `).join('')}
                            </div>
                        </div>

                        <div class="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
                            <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
                                <i data-lucide="box" class="w-5 h-5 text-indigo-600"></i> 箱子狀態設定
                            </h3>
                            <div class="space-y-2.5">
                                ${boxStatuses.map((st, idx) => `
                                    <div class="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                                        <div class="flex items-center gap-3">
                                            <span class="px-2.5 py-1 rounded-full text-xs font-semibold ${st.color}">${st.name}</span>
                                            <span class="text-xs text-slate-500">${st.desc}</span>
                                        </div>
                                        <button onclick="renameStatus('box', ${idx})" class="text-xs text-blue-600 hover:underline font-medium">修改顯示名稱</button>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        function handleAddCategory(e) {
            e.preventDefault();
            const nameInput = document.getElementById('new-category-name');
            const colorInput = document.getElementById('new-category-color');
            const name = nameInput.value.trim();
            if (!name) return;

            const newId = `CAT-${String(categories.length + 1).padStart(2, '0')}`;
            categories.push({
                categoryId: newId,
                categoryName: name,
                icon: 'tag',
                color: colorInput.value,
                status: 'active',
                createdAt: formatNow().split(' ')[0]
            });
            addLog('新增分類', 'Category', newId, `新增系統分類「${name}」`);
            showToast(`已新增分類「${name}」`, 'success');
            renderCategoriesPage();
            lucide.createIcons();
        }

        function editCategoryName(catId) {
            const cat = categories.find(c => c.categoryId === catId);
            if (!cat) return;
            // 建立行內輸入框替代 prompt
            const newName = window.prompt ? null : null; // 嚴格遵守不使用原生彈窗，改用快速編輯模式
            const container = document.getElementById('main-content');
            const modalHtml = `
                <div id="quick-edit-cat-modal" class="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
                    <div class="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl space-y-4">
                        <h4 class="font-bold text-slate-900">修改分類名稱</h4>
                        <input type="text" id="quick-cat-input" value="${cat.categoryName}" class="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500">
                        <div class="flex justify-end gap-2">
                            <button onclick="document.getElementById('quick-edit-cat-modal').remove()" class="px-3 py-1.5 text-sm border rounded-xl">取消</button>
                            <button onclick="saveEditedCategory('${catId}')" class="px-4 py-1.5 text-sm bg-blue-600 text-white rounded-xl">儲存</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
        }

        function saveEditedCategory(catId) {
            const val = document.getElementById('quick-cat-input').value.trim();
            if (val) {
                const cat = categories.find(c => c.categoryId === catId);
                cat.categoryName = val;
                addLog('修改分類', 'Category', catId, `修改分類名稱為「${val}」`);
                showToast('分類名稱已更新', 'success');
            }
            document.getElementById('quick-edit-cat-modal')?.remove();
            renderCategoriesPage();
            lucide.createIcons();
        }

        function deleteCategory(catId) {
            const usedCount = items.filter(i => i.categoryId === catId).length;
            if (usedCount > 0) {
                showToast(`此分類尚有 ${usedCount} 項物品使用中，無法直接刪除！`, 'error');
                return;
            }
            const cat = categories.find(c => c.categoryId === catId);
            confirmAction('刪除分類？', `確定要刪除「${cat.categoryName}」分類嗎？`, () => {
                categories = categories.filter(c => c.categoryId !== catId);
                addLog('刪除分類', 'Category', catId, `刪除分類「${cat.categoryName}」`);
                showToast('分類已刪除', 'info');
                renderCategoriesPage();
                lucide.createIcons();
            });
        }

        function renameStatus(type, idx) {
            const targetObj = type === 'item' ? itemStatuses[idx] : boxStatuses[idx];
            const modalHtml = `
                <div id="quick-edit-st-modal" class="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
                    <div class="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl space-y-4">
                        <h4 class="font-bold text-slate-900">修改狀態顯示名稱</h4>
                        <input type="text" id="quick-st-input" value="${targetObj.name}" class="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500">
                        <div class="flex justify-end gap-2">
                            <button onclick="document.getElementById('quick-edit-st-modal').remove()" class="px-3 py-1.5 text-sm border rounded-xl">取消</button>
                            <button onclick="saveRenamedStatus('${type}', ${idx})" class="px-4 py-1.5 text-sm bg-blue-600 text-white rounded-xl">儲存</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
        }

        function saveRenamedStatus(type, idx) {
            const val = document.getElementById('quick-st-input').value.trim();
            if (val) {
                if (type === 'item') itemStatuses[idx].name = val;
                else boxStatuses[idx].name = val;
                addLog('修改狀態設定', 'Settings', type, `將狀態名稱更新為「${val}」`);
                showToast('狀態顯示名稱已更新', 'success');
            }
            document.getElementById('quick-edit-st-modal')?.remove();
            renderCategoriesPage();
            lucide.createIcons();
        }

        // ==================== 9. 模組六：管理者管理 - 使用者帳號管理 (3.7) ====================

        function renderUsersPage() {
            const content = document.getElementById('main-content');
            content.innerHTML = `
                <div class="space-y-4">
                    <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h3 class="text-base font-bold text-slate-900">系統成員與權限列表</h3>
                            <p class="text-xs text-slate-500">共 ${users.length} 位註冊成員，可管理帳號啟用狀態與角色權限</p>
                        </div>
                        <button onclick="openUserModal()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2">
                            <i data-lucide="user-plus" class="w-4 h-4"></i>
                            <span>新增使用者帳號</span>
                        </button>
                    </div>

                    <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse text-sm">
                                <thead>
                                    <tr class="bg-slate-50 text-slate-500 text-xs border-b border-slate-200">
                                        <th class="py-3.5 px-4">UID / 使用者名稱</th>
                                        <th class="py-3.5 px-4">電子郵件帳號</th>
                                        <th class="py-3.5 px-4">角色權限</th>
                                        <th class="py-3.5 px-4">建立物品 / 箱子數</th>
                                        <th class="py-3.5 px-4">帳號狀態</th>
                                        <th class="py-3.5 px-4 text-right">管理操作</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100">
                                    ${users.map(u => {
                                        const uItems = items.filter(i => i.createdBy === u.uid).length;
                                        const uBoxes = boxes.filter(b => b.createdBy === u.uid).length;
                                        return `
                                            <tr class="hover:bg-slate-50/80">
                                                <td class="py-3.5 px-4">
                                                    <div class="font-mono text-[11px] text-slate-400">${u.uid}</div>
                                                    <div class="font-bold text-slate-800">${u.name}</div>
                                                </td>
                                                <td class="py-3.5 px-4 text-slate-600">${u.email}</td>
                                                <td class="py-3.5 px-4">
                                                    <span class="px-2.5 py-1 rounded-lg text-xs font-semibold ${u.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-blue-50 text-blue-700'}">
                                                        ${u.role === 'admin' ? '系統管理者' : '一般使用者'}
                                                    </span>
                                                </td>
                                                <td class="py-3.5 px-4 text-xs text-slate-600">
                                                    ${uItems} 項物品 / ${uBoxes} 個箱子
                                                </td>
                                                <td class="py-3.5 px-4">
                                                    <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${u.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
                                                        <span class="w-1.5 h-1.5 rounded-full ${u.status === 'active' ? 'bg-emerald-600' : 'bg-rose-600'}"></span>
                                                        ${u.status === 'active' ? '啟用中' : '已停用'}
                                                    </span>
                                                </td>
                                                <td class="py-3.5 px-4 text-right whitespace-nowrap space-x-1">
                                                    <button onclick="openUserModal('${u.uid}')" class="px-2.5 py-1.5 text-xs border border-slate-300 hover:bg-slate-100 rounded-lg font-medium text-slate-700">
                                                        編輯 / 重設密碼
                                                    </button>
                                                    ${u.uid !== currentUser.uid ? `
                                                        <button onclick="toggleUserStatus('${u.uid}')" class="px-2.5 py-1.5 text-xs rounded-lg font-medium ${u.status === 'active' ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}">
                                                            ${u.status === 'active' ? '停用' : '啟用'}
                                                        </button>
                                                    ` : ''}
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
        }

        function openUserModal(uid = null) {
            const isEdit = Boolean(uid);
            const u = isEdit ? users.find(x => x.uid === uid) : null;
            document.getElementById('user-modal-title').textContent = isEdit ? `編輯使用者 (${u.uid})` : '新增使用者帳號';
            document.getElementById('edit-user-uid').value = isEdit ? u.uid : '';
            document.getElementById('user-name').value = isEdit ? u.name : '';
            document.getElementById('user-email').value = isEdit ? u.email : '';
            document.getElementById('user-role').value = isEdit ? u.role : 'user';
            document.getElementById('user-status').value = isEdit ? u.status : 'active';
            document.getElementById('user-password').value = '';
            document.getElementById('user-password').required = !isEdit;
            openModal('user-modal');
        }

        document.getElementById('user-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const uid = document.getElementById('edit-user-uid').value;
            const name = document.getElementById('user-name').value.trim();
            const email = document.getElementById('user-email').value.trim();
            const role = document.getElementById('user-role').value;
            const status = document.getElementById('user-status').value;
            const password = document.getElementById('user-password').value;
            const now = formatNow();

            if (uid) {
                const idx = users.findIndex(u => u.uid === uid);
                if (idx > -1) {
                    users[idx] = {
                        ...users[idx],
                        name, email, role, status,
                        password: password ? password : users[idx].password,
                        updatedAt: now
                    };
                    addLog('編輯使用者', 'User', uid, `修改使用者「${name}」權限與資料`);
                    showToast('使用者資料已更新', 'success');
                }
            } else {
                const newUid = `USR-${String(users.length + 1).padStart(3, '0')}`;
                users.push({
                    uid: newUid,
                    name, email, role, status,
                    password: password || '123456',
                    createdAt: now,
                    updatedAt: now
                });
                addLog('新增使用者', 'User', newUid, `建立新使用者帳號「${name}」`);
                showToast(`已成功建立帳號 (${newUid})`, 'success');
            }
            closeModal('user-modal');
            renderUsersPage();
            lucide.createIcons();
        });

        function toggleUserStatus(uid) {
            const u = users.find(x => x.uid === uid);
            if (!u) return;
            u.status = u.status === 'active' ? 'disabled' : 'active';
            u.updatedAt = formatNow();
            const label = u.status === 'active' ? '啟用' : '停用';
            addLog(`${label}帳號`, 'User', uid, `將使用者「${u.name}」狀態設為${label}`);
            showToast(`已${label}帳號「${u.name}」`, 'info');
            renderUsersPage();
            lucide.createIcons();
        }

        // ==================== 10. 系統操作紀錄 (Activity Logs) ====================

        function renderLogsPage() {
            // 權限控管：管理者可看全部紀錄，一般使用者僅看個人紀錄 (四、系統權限規劃)
            const visibleLogs = currentUser.role === 'admin' 
                ? activityLogs 
                : activityLogs.filter(l => l.userId === currentUser.uid);

            const content = document.getElementById('main-content');
            content.innerHTML = `
                <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                        <div>
                            <h3 class="text-base font-bold text-slate-900">系統操作稽核紀錄</h3>
                            <p class="text-xs text-slate-500">${currentUser.role === 'admin' ? '顯示全系統所有操作異動日誌' : '顯示您的個人操作異動日誌'}</p>
                        </div>
                        <span class="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-medium">共 ${visibleLogs.length} 筆紀錄</span>
                    </div>
                    <div class="divide-y divide-slate-100">
                        ${visibleLogs.map(log => `
                            <div class="p-4 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                                <div class="flex items-start gap-3">
                                    <div class="mt-0.5 p-2 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                                        <i data-lucide="activity" class="w-4 h-4"></i>
                                    </div>
                                    <div>
                                        <div class="flex items-center gap-2">
                                            <span class="font-bold text-slate-800">${log.action}</span>
                                            <span class="font-mono text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded">${log.targetId}</span>
                                        </div>
                                        <p class="text-slate-600 text-xs mt-0.5">${log.description}</p>
                                    </div>
                                </div>
                                <div class="text-xs text-slate-400 sm:text-right pl-11 sm:pl-0">
                                    <div class="font-medium text-slate-600">${log.userName}</div>
                                    <div>${log.createdAt}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        // ==================== 11. 模組七：使用者個人管理畫面 (3.8) ====================

        function renderProfilePage() {
            const myItems = items.filter(i => i.createdBy === currentUser.uid);
            const myBoxes = boxes.filter(b => b.createdBy === currentUser.uid);
            const myCompleted = myItems.filter(i => i.status === 'completed').length;

            const content = document.getElementById('main-content');
            content.innerHTML = `
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <!-- 左側：個人基本資料與統計 -->
                    <div class="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
                        <div class="text-center">
                            <div class="w-20 h-20 rounded-full bg-blue-600 text-white text-2xl font-bold flex items-center justify-center mx-auto shadow-lg shadow-blue-600/20">
                                ${currentUser.name.charAt(0)}
                            </div>
                            <h3 class="text-lg font-bold text-slate-900 mt-3">${currentUser.name}</h3>
                            <p class="text-xs text-slate-500">${currentUser.email}</p>
                            <span class="inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${currentUser.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}">
                                ${currentUser.role === 'admin' ? '系統管理者 (Admin)' : '一般使用者 (User)'}
                            </span>
                        </div>

                        <div class="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center">
                            <div class="p-2.5 bg-slate-50 rounded-xl">
                                <div class="text-lg font-bold text-slate-900">${myItems.length}</div>
                                <div class="text-[11px] text-slate-500">個人物品</div>
                            </div>
                            <div class="p-2.5 bg-slate-50 rounded-xl">
                                <div class="text-lg font-bold text-blue-600">${myBoxes.length}</div>
                                <div class="text-[11px] text-slate-500">個人箱子</div>
                            </div>
                            <div class="p-2.5 bg-slate-50 rounded-xl">
                                <div class="text-lg font-bold text-emerald-600">${myCompleted}</div>
                                <div class="text-[11px] text-slate-500">已完成打包</div>
                            </div>
                        </div>

                        <div class="text-xs text-slate-400 space-y-1 pt-2 border-t border-slate-100">
                            <div>帳號編號：${currentUser.uid}</div>
                            <div>註冊日期：${currentUser.createdAt}</div>
                        </div>
                    </div>

                    <!-- 右側：修改個人名稱與登入密碼 -->
                    <div class="lg:col-span-2 space-y-6">
                        <div class="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
                            <h4 class="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <i data-lucide="user" class="w-4 h-4 text-blue-600"></i> 修改個人基本資料
                            </h4>
                            <form onsubmit="handleUpdateProfileName(event)" class="space-y-4 max-w-md">
                                <div>
                                    <label class="block text-sm font-medium text-slate-700 mb-1">顯示名稱</label>
                                    <input type="text" id="profile-name-input" value="${currentUser.name}" required
                                        class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-slate-700 mb-1">電子郵件（帳號不可變更）</label>
                                    <input type="email" value="${currentUser.email}" disabled
                                        class="w-full px-3 py-2 border border-slate-200 bg-slate-50 text-slate-500 rounded-xl">
                                </div>
                                <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-sm font-medium">
                                    儲存名稱變更
                                </button>
                            </form>
                        </div>

                        <div class="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
                            <h4 class="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <i data-lucide="key-round" class="w-4 h-4 text-amber-600"></i> 修改登入密碼
                            </h4>
                            <form onsubmit="handleUpdatePassword(event)" class="space-y-4 max-w-md">
                                <div>
                                    <label class="block text-sm font-medium text-slate-700 mb-1">目前密碼</label>
                                    <input type="password" id="old-password" required
                                        class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-slate-700 mb-1">新密碼</label>
                                    <input type="password" id="new-password" required minlength="6" placeholder="至少 6 個字元"
                                        class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-slate-700 mb-1">確認新密碼</label>
                                    <input type="password" id="confirm-new-password" required minlength="6"
                                        class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                                </div>
                                <button type="submit" class="bg-slate-800 hover:bg-slate-900 text-white px-5 py-2 rounded-xl text-sm font-medium">
                                    更新登入密碼
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            `;
        }

        function handleUpdateProfileName(e) {
            e.preventDefault();
            const newName = document.getElementById('profile-name-input').value.trim();
            if (!newName) return;
            currentUser.name = newName;
            currentUser.updatedAt = formatNow();
            updateSidebarUserInfo();
            addLog('修改個人資料', 'User', currentUser.uid, `更新個人顯示名稱為「${newName}」`);
            showToast('個人名稱已更新！', 'success');
            renderProfilePage();
            lucide.createIcons();
        }

        function handleUpdatePassword(e) {
            e.preventDefault();
            const oldPwd = document.getElementById('old-password').value;
            const newPwd = document.getElementById('new-password').value;
            const confirmPwd = document.getElementById('confirm-new-password').value;

            if (oldPwd !== currentUser.password) {
                showToast('目前密碼輸入錯誤！', 'error');
                return;
            }
            if (newPwd !== confirmPwd) {
                showToast('兩次輸入的新密碼不一致！', 'error');
                return;
            }
            currentUser.password = newPwd;
            currentUser.updatedAt = formatNow();
            addLog('修改密碼', 'User', currentUser.uid, '使用者自行變更登入密碼');
            showToast('密碼已成功更新！下次登入請使用新密碼', 'success');
            e.target.reset();
        }

        // 初始化圖示
        window.addEventListener('DOMContentLoaded', () => {
            lucide.createIcons();
        });
    </script>
</body>
</html>
