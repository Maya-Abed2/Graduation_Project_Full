'use client';

import React, { useState, useEffect, useSyncExternalStore } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  MessageSquare,
  FileSearch,
  LogOut,
  User,
  History,
  Clock,
  Trash2,
  Plus,
  Menu,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { getHistory, getLawyerUsageStatus, deleteHistoryItem } from '@/services/api';
import Image from 'next/image';

const emptySubscribe = () => () => {};
function useIsMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const isMounted = useIsMounted();

  // حالة فتح/إغلاق القائمة الجانبية على الموبايل
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [token] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token') || null;
    }
    return null;
  });

  const [username] = useState(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          return JSON.parse(storedUser).username || 'مستخدم';
        } catch (e) {}
      }
      return localStorage.getItem('username') || 'مستخدم';
    }
    return 'مستخدم';
  });

  const [role] = useState(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          if (parsed.role) return parsed.role;
        } catch (e) {}
      }
      return localStorage.getItem('role') || 'client';
    }
    return 'client';
  });

  const [historyList, setHistoryList] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [usageStatus, setUsageStatus] = useState(null);

  // إغلاق القائمة تلقائياً عند تغيير الصفحة
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsSidebarOpen(false);
  }, [pathname]);

  // إغلاق القائمة بزر Escape ومنع سكرول الخلفية على الموبايل أثناء الفتح
  useEffect(() => {
    if (!isSidebarOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsSidebarOpen(false);
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSidebarOpen]);

  // 1️⃣ التوجيه في حال عدم وجود token
  useEffect(() => {
    if (!isMounted) return;
    if (!token) {
      router.push('/login');
    }
  }, [isMounted, token, router]);

  // 2️⃣ جلب البيانات عند البداية
  useEffect(() => {
    let isSubscribed = true;

    if (!token) return;

    const loadInitialData = async () => {
      setLoadingHistory(true);
      try {
        const data = await getHistory();
        if (isSubscribed) setHistoryList(data);

        if (role === 'trainee') {
          const usage = await getLawyerUsageStatus();
          if (isSubscribed) setUsageStatus(usage);
        }
      } catch (err) {
        console.error('خطأ في جلب البيانات:', err);
      } finally {
        if (isSubscribed) setLoadingHistory(false);
      }
    };

    loadInitialData();

    return () => {
      isSubscribed = false;
    };
  }, [token, role]);

  // 3️⃣ الاستماع لحدث تحديث السجل عند إضافة قضية جديدة
  useEffect(() => {
    if (!token) return;

    const handleRefresh = async () => {
      try {
        const data = await getHistory();
        setHistoryList(data);

        if (role === 'trainee') {
          const usage = await getLawyerUsageStatus();
          setUsageStatus(usage);
        }
      } catch (err) {
        console.error('خطأ في تحديث السجل التلقائي:', err);
      }
    };

    window.addEventListener('refresh_chat_history', handleRefresh);
    return () => window.removeEventListener('refresh_chat_history', handleRefresh);
  }, [token, role]);

  // 🆕 دالة البدء بمحادثة جديدة
  const handleNewChat = () => {
    setIsSidebarOpen(false);
    router.push('/dashboard');

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('reset_chat_window'));
    }
  };

  // 🗑️ دالة حذف عنصر من السجل
  const handleDeleteItem = async (e, id) => {
    e.stopPropagation();

    if (!confirm('هل أنت متأكد من رغبتك في حذف هذا العنصر من السجل؟')) {
      return;
    }

    try {
      if (typeof deleteHistoryItem === 'function') {
        await deleteHistoryItem(id);
      }
      setHistoryList((prevList) => prevList.filter((item) => item.id !== id));
    } catch (err) {
      console.error('خطأ أثناء حذف العنصر:', err);
      alert('تعذر حذف العنصر من السجل.');
    }
  };

  if (!isMounted || !token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50" dir="rtl">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-2 text-sm text-slate-600">جاري التحقق من الصلاحيات...</p>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen bg-stone-50 text-stone-800" dir="rtl">
      {/* طبقة التظليل على الموبايل عند فتح القائمة */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] md:hidden"
          aria-hidden="true"
        />
      )}

      {/* 📌 الشريط الجانبي (Drawer على الموبايل / ثابت على الديسكتوب) */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 flex h-screen w-72 max-w-[85vw] flex-col justify-between border-l border-stone-200 bg-white p-4 shadow-xl transition-transform duration-300 ease-in-out md:sticky md:top-0 md:w-64 md:translate-x-0 md:shadow-sm ${
          isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col overflow-hidden">
          {/* شعار المنصة + زر إغلاق للموبايل */}
          <div className="mb-4 flex shrink-0 items-center justify-between border-b border-stone-100 px-2 py-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-stone-50 p-2 text-blue-600">
                <Link href="/" onClick={() => setIsSidebarOpen(false)}>
                  <Image
                    src="/scale.png"
                    alt="شعار المنصة"
                    width={28}
                    height={28}
                    className="rounded-lg"
                  />
                </Link>
              </div>
              <h2 className="text-base font-bold leading-tight text-stone-800">
                مساعدك القانوني
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 md:hidden"
              aria-label="إغلاق القائمة"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 🆕 زر محادثة جديدة وقائمة التنقل */}
          <div className="mb-4 shrink-0">
            <button
              type="button"
              onClick={handleNewChat}
              className="mb-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-900 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-800"
            >
              <Plus className="h-4 w-4" />
              <span>محادثة جديدة</span>
            </button>

            <nav className="space-y-1.5">
              <Link
                href="/dashboard"
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  pathname === '/dashboard'
                    ? 'bg-stone-100 font-semibold text-stone-900'
                    : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                }`}
              >
                <MessageSquare className="h-4 w-4" />
                <span>المستشار القانوني (الشات)</span>
              </Link>

              {(role === 'lawyer' || role === 'trainee') && (
                <Link
                  href="/dashboard/lawyer"
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    pathname === '/dashboard/lawyer'
                      ? 'bg-stone-100 font-semibold text-stone-900'
                      : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                  }`}
                >
                  <FileSearch className="h-4 w-4" />
                  <span>تحليل القضايا</span>
                </Link>
              )}
            </nav>
          </div>

          {/* 📊 شريط استهلاك الحد الأسبوعي (للمتدربين فقط) */}
          {role === 'trainee' && usageStatus && (
            <div className="mb-4 shrink-0 rounded-xl border border-red-200/60 bg-red-50/70 p-3">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-red-900">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-red-900" />
                  الاستهلاك الأسبوعي
                </span>
                <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] text-red-800">
                  {usageStatus.used} / {usageStatus.limit}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-red-200/50">
                <div
                  className="h-1.5 rounded-full bg-red-900 transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (usageStatus.used / usageStatus.limit) * 100)}%`,
                  }}
                ></div>
              </div>
              <p className="mt-1 text-[10px] text-stone-700">
                متبقي لك {usageStatus.remaining} تحليلات مجانية هذا الأسبوع.
              </p>
            </div>
          )}

          {/* 📜 قسم سجل المحادثات مع خيار الحذف */}
          <div className="min-h-0 flex-1 overflow-y-auto border-t border-stone-100 pr-1 pt-3">
            <div className="mb-2 flex items-center gap-2 px-2 text-xs font-bold uppercase tracking-wider text-stone-400">
              <History className="h-3.5 w-3.5" />
              <span>السجل السابق</span>
            </div>

            {loadingHistory ? (
              <p className="px-2 py-2 text-xs text-stone-400">جاري تحميل السجل...</p>
            ) : historyList.length === 0 ? (
              <p className="px-2 py-2 text-xs text-stone-400">لا يوجد سجلات حتى الآن</p>
            ) : (
              <div className="space-y-1">
                {historyList.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setIsSidebarOpen(false);
                      router.push(`/dashboard?history_id=${item.id}`);
                    }}
                    className="group relative flex w-full cursor-pointer items-center justify-between rounded-lg p-2 text-right transition-colors hover:bg-stone-100"
                  >
                    <div className="flex items-start gap-2.5 overflow-hidden">
                      {item.type === 'analysis' ? (
                        <FileSearch className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                      ) : (
                        <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-stone-500" />
                      )}
                      <div className="overflow-hidden">
                        <p className="truncate text-xs font-medium text-slate-700 group-hover:text-blue-600">
                          {item.title}
                        </p>
                        <span className="text-[10px] text-stone-400">{item.created_at}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleDeleteItem(e, item.id)}
                      className="shrink-0 rounded p-1 text-stone-400 opacity-100 transition-opacity hover:text-red-500 md:opacity-0 md:group-hover:opacity-100"
                      title="حذف من السجل"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 🌟 كارت المستخدم */}
        <div className="mt-2 shrink-0 space-y-2.5 border-t border-stone-100 pt-3">
          <div className="flex items-center gap-3 rounded-lg bg-slate-50 px-2 py-1.5">
            <div className="rounded-full bg-stone-100 p-2 text-red-900">
              <User className="h-4 w-4" />
            </div>
            <div className="overflow-hidden">
              <p className="truncate text-xs font-bold text-stone-800">{username}</p>
              <span
                className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  role === 'lawyer'
                    ? 'bg-amber-100 text-amber-800'
                    : role === 'trainee'
                    ? 'bg-purple-100 text-purple-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {role === 'lawyer'
                  ? '⚖️ محامي ممارس'
                  : role === 'trainee'
                  ? '🎓 محامي متدرب'
                  : '👤 مستخدم عادي'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-900 bg-white py-2 text-xs font-semibold text-red-900 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* 📌 المحتوى الرئيسي */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* شريط علوي للموبايل فقط لفتح القائمة */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="rounded-lg border border-stone-200 p-2 text-stone-700 hover:bg-stone-100"
              aria-label="فتح القائمة"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-bold text-stone-800">مساعدك القانوني</span>
          </div>

          <button
            type="button"
            onClick={handleNewChat}
            className="flex items-center gap-1 rounded-lg bg-red-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>جديد</span>
          </button>
        </header>

        <main className="relative flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
          {/* خلفية الصورة */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/law-school-time.jpg"
              alt="Main Background"
              fill
              className="object-cover object-center contrast-125 grayscale filter"
              priority
            />
            <div className="absolute inset-0 bg-stone-950/85"></div>
          </div>

          {/* محتوى الصفحة الفعلي */}
          <div className="relative z-10">{children}</div>
        </main>
      </div>
    </div>
  );
}