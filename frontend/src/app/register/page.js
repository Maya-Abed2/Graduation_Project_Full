'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { registerUser } from '@/services/api';
import {
  User,
  Mail,
  Lock,
  ShieldCheck,
  Loader2,
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  FileCheck2,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('client');
  const [lawyerCard, setLawyerCard] = useState(null);

  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateForm = () => {
    const errors = {};
    const trimmedUser = username.trim();
    const trimmedEmail = email.trim();

    if (!trimmedUser) {
      errors.username = 'يرجى إدخال اسم المستخدم.';
    } else if (trimmedUser.length < 2) {
      errors.username = 'اسم المستخدم يجب أن يكون حرفين على الأقل.';
    }

    if (!trimmedEmail) {
      errors.email = 'يرجى إدخال البريد الإلكتروني.';
    } else if (!trimmedEmail.includes('@')) {
      errors.email = 'يجب أن يحتوي البريد الإلكتروني على الرمز "@" (مثال: name@example.com).';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'صيغة البريد الإلكتروني غير صحيحة (مثال: name@example.com).';
    }

    if (!password) {
      errors.password = 'يرجى إدخال كلمة المرور.';
    } else if (password.length < 6) {
      errors.password = 'كلمة المرور يجب أن لا تقل عن 6 أحرف.';
    }

    if (role === 'lawyer' && !lawyerCard) {
      errors.lawyerCard = 'يرجى إرفاق صورة أو ملف PDF لبطاقة النقابة.';
    }

    return errors;
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setLawyerCard(e.target.files[0]);
      clearFieldError('lawyerCard');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('username', username.trim());
      formData.append('email', email.trim());
      formData.append('password', password);
      formData.append('role', role);

      if (role === 'trainee') {
        formData.append('weekly_limit', '4');
        formData.append('used_analyses', '0');
      }

      if (role === 'lawyer' && lawyerCard) {
        formData.append('lawyer_card', lawyerCard);
      }

      await registerUser(formData);

      setSuccess('تم إنشاء الحساب بنجاح! سيتم توجيهك لصفحة تسجيل الدخول...');
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    } catch (err) {
      setError(err.message || 'حدث خطأ غير متوقع أثناء التسجيل');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-lg border py-2.5 pl-4 pr-10 text-sm outline-none transition-all ${
      fieldErrors[field]
        ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-2 focus:ring-red-100'
        : 'border-stone-200 focus:border-red-900 focus:ring-2 focus:ring-red-100'
    }`;

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-linear-to-br from-stone-50 to-stone-100 p-4"
      dir="rtl"
    >
      <div className="w-full max-w-md rounded-2xl border border-stone-100 bg-white p-8 shadow-xl">
        <div className="mb-6 flex flex-col items-center">
          <div className="mb-3 rounded-full bg-red-50 p-4 text-blue-600">
            <Image className="h-8 w-8" src="/scale.png" alt="Scale" width={32} height={32} />
          </div>
          <h1 className="text-2xl font-bold text-stone-800">إنشاء حساب جديد</h1>
          <p className="mt-1 text-sm text-red-900">انضم إلى منصة المساعد القانوني الذكي</p>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-600">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* اسم المستخدم */}
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">اسم المستخدم</label>
            <div className="relative">
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400">
                <User className="h-5 w-5" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  clearFieldError('username');
                }}
                className={inputClass('username')}
                placeholder="أدخل اسم المستخدم"
                aria-invalid={Boolean(fieldErrors.username)}
              />
            </div>
            {fieldErrors.username && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{fieldErrors.username}</span>
              </p>
            )}
          </div>

          {/* البريد الإلكتروني */}
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">
              البريد الإلكتروني
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400">
                <Mail className="h-5 w-5" />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError('email');
                }}
                className={inputClass('email')}
                placeholder="name@example.com"
                aria-invalid={Boolean(fieldErrors.email)}
              />
            </div>
            {fieldErrors.email && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{fieldErrors.email}</span>
              </p>
            )}
          </div>

          {/* كلمة المرور */}
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">كلمة المرور</label>
            <div className="relative">
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400">
                <Lock className="h-5 w-5" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError('password');
                }}
                className={inputClass('password')}
                placeholder="••••••••"
                aria-invalid={Boolean(fieldErrors.password)}
              />
            </div>
            {fieldErrors.password && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{fieldErrors.password}</span>
              </p>
            )}
          </div>

          {/* نوع الحساب */}
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">نوع الحساب</label>
            <div className="relative">
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <select
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  clearFieldError('lawyerCard');
                }}
                className="w-full appearance-none rounded-lg border border-stone-200 bg-white py-2.5 pl-4 pr-10 text-sm outline-none transition-all focus:border-red-900 focus:ring-2 focus:ring-red-100"
              >
                <option value="client">مستخدم عادي / طالب استشارة</option>
                <option value="trainee">متدرب قانوني</option>
                <option value="lawyer">محامي ممارس</option>
              </select>
            </div>
          </div>

          {role === 'trainee' && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/60 p-3 text-xs text-amber-800">
              <GraduationCap className="h-4 w-4 shrink-0 text-amber-600" />
              <span>يتضمن حساب المتدرب 4 استعلامات وتحليلات مجانية تجدد أسبوعياً.</span>
            </div>
          )}

          {role === 'lawyer' && (
            <div
              className={`rounded-lg border border-dashed p-4 transition-all ${
                fieldErrors.lawyerCard
                  ? 'border-red-400 bg-red-50/40'
                  : 'border-blue-200 bg-blue-50/50'
              }`}
            >
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                <FileCheck2 className="h-4 w-4" />
                تحقق الهوية النقابية (KYC)
              </label>
              <p className="mb-2 text-[11px] text-slate-500">
                يرجى رفع صورة واضحة لبطاقة نقابة المحامين أو هوية مزاولة المهنة لتفعيل الصلاحيات
                الحساسة للذكاء الاصطناعي.
              </p>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
                className="w-full cursor-pointer text-xs text-slate-500 file:ml-4 file:rounded-md file:border-0 file:bg-red-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-red-700"
              />
              {lawyerCard && (
                <p className="mt-1.5 text-[11px] font-medium text-emerald-600">
                  ✓ تم تجهيز الملف: {lawyerCard.name}
                </p>
              )}
              {fieldErrors.lawyerCard && (
                <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-red-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.lawyerCard}</span>
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-900 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-100 transition-all hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>جاري إنشاء الحساب...</span>
              </>
            ) : (
              'تأكيد وإنشاء الحساب'
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          لديك حساب بالفعل؟{' '}
          <Link href="/login" className="font-semibold text-red-900 hover:underline">
            تسجيل الدخول
          </Link>
        </div>
      </div>
    </div>
  );
}