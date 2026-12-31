'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { registerUser } from '@/services/api';
import { Scale, User, Mail, Lock, ShieldCheck, Loader2, AlertCircle, CheckCircle2, GraduationCap, CreditCard, Crown, Check } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const PREMIUM_PRICE = '9.99';

const formatCardNumber = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
};

const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('client'); // القيمة الافتراضية
  const [lawyerCard, setLawyerCard] = useState(null);

  // حالة الدفع وتفعيل الباقة
  const [plan, setPlan] = useState('free');
  const [cardData, setCardData] = useState({ holder: '', number: '', expiry: '', cvv: '' });
  const [paymentError, setPaymentError] = useState('');
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);
  const [paymentTx, setPaymentTx] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const statusRef = useRef(null);

  useEffect(() => {
    if (error || success) {
      statusRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [error, success]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setLawyerCard(e.target.files[0]);
    }
  };

  const handlePlanSelect = (nextPlan) => {
    if (loading || paymentProcessing) return;
    setPlan(nextPlan);
    setPaymentError('');
    setPaymentDone(false);
    setPaymentTx(null);
    if (nextPlan === 'free') {
      setCardData({ holder: '', number: '', expiry: '', cvv: '' });
    }
  };

  const handleCardChange = (field, rawValue) => {
    let value = rawValue;
    if (field === 'number') value = formatCardNumber(rawValue);
    if (field === 'expiry') value = formatExpiry(rawValue);
    if (field === 'cvv') value = rawValue.replace(/\D/g, '').slice(0, 4);

    setCardData((prev) => ({ ...prev, [field]: value }));
    if (paymentError) setPaymentError('');
  };

  const validateCard = () => {
    if (cardData.holder.trim().length < 3) return 'يرجى إدخال اسم حامل البطاقة.';
    if (cardData.number.replace(/\D/g, '').length !== 16) return 'رقم البطاقة يجب أن يتكون من 16 رقماً.';

    const expiryMatch = cardData.expiry.match(/^(\d{2})\/(\d{2})$/);
    if (!expiryMatch) return 'يرجى إدخال تاريخ الانتهاء بصيغة MM/YY.';

    const month = Number(expiryMatch[1]);
    const year = 2000 + Number(expiryMatch[2]);
    if (month < 1 || month > 12) return 'شهر الانتهاء غير صحيح.';
    if (new Date(year, month, 0, 23, 59, 59) < new Date()) return 'انتهت صلاحية البطاقة المدخلة.';

    if (!/^\d{3,4}$/.test(cardData.cvv)) return 'رمز التحقق (CVV) يجب أن يتكون من 3 أو 4 أرقام.';
    return '';
  };

  const handlePayment = async () => {
    const validationError = validateCard();
    if (validationError) {
      setPaymentError(validationError);
      return;
    }

    setPaymentError('');
    setPaymentProcessing(true);

    // محاكاة زمن معالجة بوابة الدفع (بيانات البطاقة لا تُرسل لأي جهة)
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setPaymentTx({
      last4: cardData.number.replace(/\D/g, '').slice(-4),
      reference: `PAY-${Date.now().toString().slice(-8)}`,
    });
    setPaymentDone(true);
    setPaymentProcessing(false);
  };

  const handleEditPayment = () => {
    setPaymentDone(false);
    setPaymentTx(null);
    setPaymentError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (plan === 'premium' && !paymentDone) {
      setError('يرجى إتمام خطوة الدفع أولاً قبل إنشاء الحساب.');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('username', username);
      formData.append('email', email);
      formData.append('password', password);
      formData.append('role', role);
      formData.append('plan', plan);
      if (plan === 'premium') {
        formData.append('payment_reference', paymentTx?.reference || '');
      }

      if (role === 'trainee') {
        formData.append('weekly_limit', '4');
        formData.append('used_analyses', '0');
      }

      if (role === 'lawyer' && lawyerCard) {
        formData.append('lawyer_card', lawyerCard);
      }

      await registerUser(formData);

      setSuccess(
        plan === 'premium'
          ? 'تم إتمام الدفع وإنشاء الحساب بالباقة المميزة بنجاح! سيتم توجيهك لصفحة تسجيل الدخول...'
          : 'تم إنشاء الحساب بنجاح! سيتم توجيهك لصفحة تسجيل الدخول...'
      );
      setTimeout(() => {
        router.push('/login');
      }, 3000);

    } catch (err) {
      setError(err.message || 'حدث خطأ غير متوقع أثناء التسجيل');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-liner-to-br from-stone-50 to-stone-100 p-4" dir="rtl">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl border border-stone-100">

        <div className="flex flex-col items-center mb-6">
          <div className="rounded-full bg-red-50 p-4 text-blue-600 mb-3">
            <Image className="h-8 w-8" src="/scale.png" alt="Scale" width={32} height={32} />
          </div>
          <h1 className="text-2xl font-bold text-stone-800">إنشاء حساب جديد</h1>
          <p className="text-sm text-red-900 mt-1">انضم إلى منصة المساعد القانوني الذكي</p>
        </div>

        {error && (
          <div ref={statusRef} className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-100">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div ref={statusRef} className="mb-4 flex items-center gap-2 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-700 border border-emerald-100">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">اسم المستخدم</label>
            <div className="relative">
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400">
                <User className="h-5 w-5" />
              </span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-lg border border-stone-200 py-2.5 pl-4 pr-10 text-sm outline-none transition-all focus:border-red-900 focus:ring-2 focus:ring-red-100"
                placeholder="أدخل اسم المستخدم"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">البريد الإلكتروني</label>
            <div className="relative">
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400">
                <Mail className="h-5 w-5" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-stone-200 py-2.5 pl-4 pr-10 text-sm outline-none transition-all focus:border-red-900 focus:ring-2 focus:ring-red-100"
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">كلمة المرور</label>
            <div className="relative">
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400">
                <Lock className="h-5 w-5" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-stone-200 py-2.5 pl-4 pr-10 text-sm outline-none transition-all focus:border-red-900 focus:ring-2 focus:ring-red-100"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">نوع الحساب</label>
            <div className="relative">
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg border border-stone-200 py-2.5 pl-4 pr-10 text-sm bg-white outline-none transition-all focus:border-red-900 focus:ring-2 focus:ring-red-100 appearance-none"
              >
                <option value="client">مستخدم عادي / طالب استشارة</option>
                <option value="trainee">متدرب قانوني (4 تحليلات أسبوعية)</option>
                <option value="lawyer">محامي ممارس</option>
              </select>
            </div>
          </div>

          {role === 'trainee' && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3 text-amber-800 text-xs flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-amber-600 shrink-0" />
              <span>يتضمن حساب المتدرب 4 استعلامات وتحليلات مجانية تجدد أسبوعياً.</span>
            </div>
          )}

          {role === 'lawyer' && (
            <div className="rounded-lg border border-dashed border-blue-200 bg-blue-50/50 p-4 transition-all animate-fadeIn">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 mb-1">
                <ShieldCheck className="h-4 w-4" />
                تحقق الهوية النقابية (KYC)
              </label>
              <p className="text-[11px] text-slate-500 mb-2">
                يرجى رفع صورة واضحة لبطاقة نقابة المحامين أو هوية مزاولة المهنة لتفعيل الصلاحيات الحساسة للذكاء الاصطناعي.
              </p>
              <input
                type="file"
                accept="image/*,application/pdf"
                required
                onChange={handleFileChange}
                className="w-full text-xs text-slate-500 file:ml-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-red-600 file:text-white hover:file:bg-red-700 cursor-pointer"
              />
              {lawyerCard && (
                <p className="text-[11px] text-emerald-600 mt-1.5 font-medium">
                  ✓ تم تجهيز الملف: {lawyerCard.name}
                </p>
              )}
            </div>
          )}

          {/* خطة الاشتراك */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">خطة الاشتراك</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handlePlanSelect('free')}
                disabled={loading || paymentProcessing}
                aria-pressed={plan === 'free'}
                className={`relative rounded-xl border p-3 text-right transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                  plan === 'free'
                    ? 'border-red-900 bg-red-50/60 ring-2 ring-red-100'
                    : 'border-stone-200 bg-white hover:border-red-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-stone-800">الباقة المجانية</span>
                  {plan === 'free' && <Check className="h-4 w-4 text-red-900" />}
                </div>
                <p className="text-base font-extrabold text-red-900">0 د.أ</p>
                <p className="text-[11px] text-stone-500 mt-1 leading-snug">الوصول للاستشارات الأساسية</p>
              </button>

              <button
                type="button"
                onClick={() => handlePlanSelect('premium')}
                disabled={loading || paymentProcessing}
                aria-pressed={plan === 'premium'}
                className={`relative rounded-xl border p-3 text-right transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                  plan === 'premium'
                    ? 'border-red-900 bg-red-50/60 ring-2 ring-red-100'
                    : 'border-stone-200 bg-white hover:border-red-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="flex items-center gap-1 text-xs font-bold text-stone-800">
                    <Crown className="h-3.5 w-3.5 text-amber-500" />
                    الباقة المميزة
                  </span>
                  {plan === 'premium' && <Check className="h-4 w-4 text-red-900" />}
                </div>
                <p className="text-base font-extrabold text-red-900">
                  {PREMIUM_PRICE} د.أ <span className="text-[10px] font-medium text-stone-500">/ شهرياً</span>
                </p>
                <p className="text-[11px] text-stone-500 mt-1 leading-snug">استشارات وتحليلات غير محدودة</p>
              </button>
            </div>
          </div>

          {/* نموذج الدفع الإلكتروني */}
          {plan === 'premium' && (
            <div className="rounded-xl border border-dashed border-red-300 bg-red-50/40 p-4 space-y-3">
              <div>
                <span className="flex items-center gap-1.5 text-xs font-bold text-red-900">
                  <CreditCard className="h-4 w-4" />
                  الدفع الإلكتروني
                </span>
              </div>

              {!paymentDone ? (
                <>
                  <p className="text-[11px] leading-relaxed text-stone-500">
                    أدخل بيانات البطاقة لإتمام الاشتراك وتفعيل الباقة المميزة على حسابك. بيانات البطاقة لا تُخزَّن على الخادم.
                  </p>

                  {paymentError && (
                    <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-600">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{paymentError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">الاسم على البطاقة</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400">
                        <User className="h-4 w-4" />
                      </span>
                      <input
                        type="text"
                        autoComplete="off"
                        value={cardData.holder}
                        onChange={(e) => handleCardChange('holder', e.target.value)}
                        placeholder="مثال: محمد أحمد"
                        className="w-full rounded-lg border border-stone-200 bg-white py-2.5 pl-4 pr-10 text-sm outline-none transition-all focus:border-red-900 focus:ring-2 focus:ring-red-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">رقم البطاقة</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400">
                        <CreditCard className="h-4 w-4" />
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        autoComplete="off"
                        value={cardData.number}
                        onChange={(e) => handleCardChange('number', e.target.value)}
                        placeholder="0000 0000 0000 0000"
                        maxLength={19}
                        className="w-full rounded-lg border border-stone-200 bg-white py-2.5 pl-4 pr-10 text-left text-sm tracking-wider outline-none transition-all focus:border-red-900 focus:ring-2 focus:ring-red-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">تاريخ الانتهاء</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        autoComplete="off"
                        value={cardData.expiry}
                        onChange={(e) => handleCardChange('expiry', e.target.value)}
                        placeholder="MM/YY"
                        maxLength={5}
                        className="w-full rounded-lg border border-stone-200 bg-white py-2.5 px-3 text-left text-sm outline-none transition-all focus:border-red-900 focus:ring-2 focus:ring-red-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">رمز التحقق (CVV)</label>
                      <input
                        type="password"
                        inputMode="numeric"
                        dir="ltr"
                        autoComplete="off"
                        value={cardData.cvv}
                        onChange={(e) => handleCardChange('cvv', e.target.value)}
                        placeholder="•••"
                        maxLength={4}
                        className="w-full rounded-lg border border-stone-200 bg-white py-2.5 px-3 text-left text-sm outline-none transition-all focus:border-red-900 focus:ring-2 focus:ring-red-100"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2">
                    <span className="text-xs text-stone-500">المبلغ</span>
                    <span className="text-sm font-extrabold text-red-900">{PREMIUM_PRICE} د.أ</span>
                  </div>

                  <button
                    type="button"
                    onClick={handlePayment}
                    disabled={paymentProcessing}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-900 bg-white py-2.5 text-xs font-semibold text-red-900 hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    {paymentProcessing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>جاري معالجة الدفع...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        <span>تأكيد الدفع</span>
                      </>
                    )}
                  </button>
                </>
              ) : (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>تم الدفع بنجاح</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-emerald-800">
                    البطاقة المنتهية بـ •••• {paymentTx?.last4} — المبلغ {PREMIUM_PRICE} د.أ
                  </p>
                  <p className="text-[10px] text-emerald-700/80">رقم العملية: {paymentTx?.reference}</p>
                  <button
                    type="button"
                    onClick={handleEditPayment}
                    disabled={loading}
                    className="text-[11px] font-semibold text-red-900 hover:underline cursor-pointer disabled:opacity-50"
                  >
                    تعديل بيانات الدفع
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || paymentProcessing || (plan === 'premium' && !paymentDone)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-900 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-100 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer mt-2"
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

        {/* العودة للتسجيل */}
        <div className="mt-6 border-t border-stone-100 pt-4 text-center">
          <p className="text-sm text-stone-600">
            لديك حساب بالفعل؟{' '}
            <Link href="/login" className="font-bold text-red-900 hover:text-red-700 underline transition-colors">
              تسجيل الدخول
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
