import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Eye, EyeOff, KeyRound, LogOut, Mail, ShieldCheck, Trash2, UserPlus, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { Language } from '../types/gita';

interface AuthModalProps {
  language: Language;
}

type ModalTab = 'register' | 'login' | 'forgot';
type SubStep = 'form' | 'otp' | 'reset_done';

const COPY = {
  bn: {
    optionalBadge: 'সম্পূর্ণ ঐচ্ছিক অ্যাকাউন্ট',
    guestNote: 'অ্যাকাউন্ট ছাড়াই সব ৭০০ শ্লোক, প্রশ্নোত্তর, ধ্যান ও জার্নাল ব্যবহার করতে পারবেন।',
    continueGuest: 'অ্যাকাউন্ট ছাড়াই চালিয়ে যান',
    tabs: {
      register: 'অ্যাকাউন্ট তৈরি',
      login: 'লগইন',
      forgot: 'ভুলে গেছেন?',
    },
    nameLabel: 'আপনার নাম (ঐচ্ছিক)',
    namePh: 'যেমন: অনন্যা',
    emailLabel: 'ইমেইল ঠিকানা',
    emailPh: 'you@example.com',
    passwordLabel: 'পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)',
    newPasswordLabel: 'নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)',
    passwordPh: '••••••••',
    submitRegister: 'যাচাই কোড পাঠান',
    submitLogin: 'লগইন করুন',
    submitForgot: 'রিসেট কোড পাঠান',
    submitVerify: 'কোড যাচাই করে প্রবেশ করুন',
    submitReset: 'পাসওয়ার্ড আপডেট করুন',
    otpTitle: '৬-অঙ্কের যাচাই কোড লিখুন',
    otpHint: 'আপনার ইমেইলে পাঠানো ৬-অঙ্কের কোডটি নিচের ঘরে লিখুন।',
    otpDevLabel: 'লোকাল পরীক্ষার কোড:',
    otpUnavailable: 'এই মুহূর্তে ইমেইল পাঠানো চালু নেই। আপনি অ্যাকাউন্ট ছাড়াই স্বাচ্ছন্দ্যে সব সুবিধা ব্যবহার করতে পারেন।',
    resendReady: 'নতুন কোড পাঠান',
    resendWait: 'নতুন কোড পাঠানো যাবে',
    seconds: 'সেকেন্ড পর',
    resetDoneTitle: 'পাসওয়ার্ড পরিবর্তন হয়েছে',
    resetDoneBody: 'আপনার পূর্ববর্তী সব সেশন নিরাপদভাবে বন্ধ করা হয়েছে। এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।',
    goToLogin: 'লগইন করুন',
    signedInAs: 'বর্তমান অ্যাকাউন্ট',
    verified: 'যাচাইকৃত',
    logout: 'লগআউট',
    deleteAccount: 'অ্যাকাউন্ট মুছুন',
    confirmDelete: 'হ্যাঁ, স্থায়ীভাবে মুছুন',
    cancel: 'বাতিল',
    loading: 'অপেক্ষা করুন…',
    invalidEmail: 'সঠিক ইমেইল ঠিকানা লিখুন।',
    weakPassword: 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।',
    invalidOtp: 'সম্পূর্ণ ৬-অঙ্কের সংখ্যা লিখুন।',
  },
  en: {
    optionalBadge: '100% Optional Account',
    guestNote: 'Every verse, conversation, meditation, and journal feature works fully without signing in.',
    continueGuest: 'Continue as Guest',
    tabs: {
      register: 'Create Account',
      login: 'Sign In',
      forgot: 'Forgot?',
    },
    nameLabel: 'Display name (optional)',
    namePh: 'e.g., Ananya',
    emailLabel: 'Email address',
    emailPh: 'you@example.com',
    passwordLabel: 'Password (at least 8 characters)',
    newPasswordLabel: 'New password (at least 8 characters)',
    passwordPh: '••••••••',
    submitRegister: 'Send Verification Code',
    submitLogin: 'Sign In',
    submitForgot: 'Send Reset Code',
    submitVerify: 'Verify Code & Sign In',
    submitReset: 'Update Password',
    otpTitle: 'Enter 6-digit verification code',
    otpHint: 'Enter the 6-digit code sent to your email address.',
    otpDevLabel: 'Local preview code:',
    otpUnavailable: 'Email delivery is not enabled right now. You can continue enjoying every feature as a guest.',
    resendReady: 'Resend code',
    resendWait: 'Resend available in',
    seconds: 's',
    resetDoneTitle: 'Password updated',
    resetDoneBody: 'All previous sessions were signed out safely. Please sign in with your new password.',
    goToLogin: 'Go to Sign In',
    signedInAs: 'Signed in as',
    verified: 'Verified',
    logout: 'Sign Out',
    deleteAccount: 'Delete Account',
    confirmDelete: 'Confirm Permanent Delete',
    cancel: 'Cancel',
    loading: 'Please wait…',
    invalidEmail: 'Please enter a valid email address.',
    weakPassword: 'Password must be at least 8 characters.',
    invalidOtp: 'Please enter all 6 digits.',
  },
  hi: {
    optionalBadge: 'पूर्णतः वैकल्पिक खाता',
    guestNote: 'बिना खाते के भी सभी 700 श्लोक, संवाद, ध्यान और जर्नल पूरी तरह उपलब्ध हैं।',
    continueGuest: 'अतिथि के रूप में जारी रखें',
    tabs: {
      register: 'खाता बनाएँ',
      login: 'लॉगिन',
      forgot: 'भूल गए?',
    },
    nameLabel: 'नाम (वैकल्पिक)',
    namePh: 'जैसे: अनन्या',
    emailLabel: 'ईमेल पता',
    emailPh: 'you@example.com',
    passwordLabel: 'पासवर्ड (कम से कम 8 अक्षर)',
    newPasswordLabel: 'नया पासवर्ड (कम से कम 8 अक्षर)',
    passwordPh: '••••••••',
    submitRegister: 'सत्यापन कोड भेजें',
    submitLogin: 'लॉगिन करें',
    submitForgot: 'रीसेट कोड भेजें',
    submitVerify: 'कोड सत्यापित करें',
    submitReset: 'पासवर्ड बदलें',
    otpTitle: '6-अंकीय सत्यापन कोड दर्ज करें',
    otpHint: 'अपने ईमेल पर भेजा गया 6-अंकीय कोड नीचे लिखें।',
    otpDevLabel: 'लोकल परीक्षण कोड:',
    otpUnavailable: 'इस समय ईमेल सेवा उपलब्ध नहीं है। आप बिना खाते के सभी सुविधाएँ उपयोग कर सकते हैं।',
    resendReady: 'नया कोड भेजें',
    resendWait: 'पुनः भेजें',
    seconds: 'से.',
    resetDoneTitle: 'पासवर्ड अपडेट हो गया',
    resetDoneBody: 'सुरक्षा के लिए पुराने सभी सत्र बंद कर दिए गए हैं। कृपया नए पासवर्ड से लॉगिन करें।',
    goToLogin: 'लॉगिन करें',
    signedInAs: 'वर्तमान खाता',
    verified: 'सत्यापित',
    logout: 'लॉगआउट',
    deleteAccount: 'खाता हटाएँ',
    confirmDelete: 'हाँ, स्थायी रूप से हटाएँ',
    cancel: 'रद्द करें',
    loading: 'कृपया प्रतीक्षा करें…',
    invalidEmail: 'कृपया सही ईमेल पता दर्ज करें।',
    weakPassword: 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।',
    invalidOtp: 'कृपया सभी 6 अंक दर्ज करें।',
  },
};

export function AuthModal({ language }: AuthModalProps) {
  const {
    user,
    authModalOpen,
    authModalTab,
    closeAuthModal,
    register,
    verifyCode,
    resendCode,
    login,
    forgotPassword,
    resetPassword,
    logout,
    deleteAccount,
  } = useAuth();

  const c = COPY[language];
  const [tab, setTab] = useState<ModalTab>(authModalTab);
  const [step, setStep] = useState<SubStep>('form');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [deliveryStatus, setDeliveryStatus] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (authModalOpen) {
      setTab(authModalTab);
      setStep('form');
      setError(null);
      setStatusMsg(null);
      setDevOtp(null);
      setDeliveryStatus(null);
      setOtpDigits(['', '', '', '', '', '']);
      setConfirmDelete(false);
    }
  }, [authModalOpen, authModalTab]);

  useEffect(() => {
    if (!authModalOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authModalOpen, closeAuthModal]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  if (!authModalOpen) return null;

  const switchTab = (next: ModalTab) => {
    setTab(next);
    setStep('form');
    setError(null);
    setStatusMsg(null);
    setDevOtp(null);
    setDeliveryStatus(null);
    setOtpDigits(['', '', '', '', '', '']);
    setConfirmDelete(false);
  };

  const otpValue = otpDigits.join('');

  const handleOtpChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }
    if (clean.length > 1) {
      const sliced = clean.slice(0, 6).split('');
      setOtpDigits((prev) => {
        const next = [...prev];
        for (let i = 0; i < 6; i++) next[i] = sliced[i] ?? '';
        return next;
      });
      const focusIdx = Math.min(5, sliced.length);
      otpRefs.current[focusIdx]?.focus();
      return;
    }
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    if (index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    setOtpDigits(Array.from({ length: 6 }, (_, i) => pasted[i] ?? ''));
    otpRefs.current[Math.min(5, Math.max(0, pasted.length - 1))]?.focus();
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError(c.invalidEmail);
      return;
    }
    if (password.length < 8) {
      setError(c.weakPassword);
      return;
    }
    setBusy(true);
    const res = await register({ email: cleanEmail, password, displayName: displayName.trim(), lang: language });
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? c.invalidEmail);
      if (res.retryAfterSeconds) setCooldown(res.retryAfterSeconds);
      return;
    }
    setDeliveryStatus(res.deliveryStatus ?? null);
    setDevOtp(res.devOtpPreview ?? null);
    setCooldown(60);
    setStep('otp');
    window.setTimeout(() => otpRefs.current[0]?.focus(), 80);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError(c.invalidEmail);
      return;
    }
    if (!password) {
      setError(c.weakPassword);
      return;
    }
    setBusy(true);
    const res = await login({ email: cleanEmail, password });
    setBusy(false);
    if (res.verificationRequired) {
      setTab('register');
      setStep('otp');
      setError(res.error ?? null);
      window.setTimeout(() => otpRefs.current[0]?.focus(), 80);
      return;
    }
    if (!res.ok) {
      setError(res.error ?? c.invalidEmail);
      return;
    }
    closeAuthModal();
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError(c.invalidEmail);
      return;
    }
    setBusy(true);
    const res = await forgotPassword({ email: cleanEmail, lang: language });
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? c.invalidEmail);
      return;
    }
    setDeliveryStatus(res.deliveryStatus ?? null);
    setDevOtp(res.devOtpPreview ?? null);
    setStatusMsg(res.message ?? null);
    setCooldown(60);
    setStep('otp');
    window.setTimeout(() => otpRefs.current[0]?.focus(), 80);
  };

  const handleVerifyEmail = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (otpValue.length !== 6) {
      setError(c.invalidOtp);
      return;
    }
    setBusy(true);
    const res = await verifyCode({ email: email.trim(), code: otpValue });
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? c.invalidOtp);
      return;
    }
    closeAuthModal();
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (otpValue.length !== 6) {
      setError(c.invalidOtp);
      return;
    }
    if (newPassword.length < 8) {
      setError(c.weakPassword);
      return;
    }
    setBusy(true);
    const res = await resetPassword({ email: email.trim(), code: otpValue, newPassword });
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? c.invalidOtp);
      return;
    }
    setNewPassword('');
    setPassword('');
    setOtpDigits(['', '', '', '', '', '']);
    setStep('reset_done');
  };

  const handleResend = async () => {
    if (cooldown > 0 || busy) return;
    setError(null);
    setBusy(true);
    const purpose = tab === 'forgot' ? 'reset_password' : 'verify_email';
    const res = await resendCode({ email: email.trim(), purpose, lang: language });
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? null);
      if (res.retryAfterSeconds) setCooldown(res.retryAfterSeconds);
      return;
    }
    setDeliveryStatus(res.deliveryStatus ?? null);
    if (res.devOtpPreview) setDevOtp(res.devOtpPreview);
    setCooldown(60);
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040712]/78 backdrop-blur-md overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeAuthModal();
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="gc-glass-gold relative w-full max-w-md rounded-2xl p-6 sm:p-7 space-y-5 my-auto"
        >
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close account modal"
            className="absolute top-4 right-4 min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-full border border-[#C89B3C]/30 bg-[#070B14]/70 text-slate-200 hover:border-[#E9C87A] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Header */}
          <div className="space-y-2 pr-10">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#C89B3C]/15 border border-[#C89B3C]/35 text-[#E9C87A]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              {c.optionalBadge}
            </span>
            <h2 id="auth-modal-title" className="font-serif-display text-2xl sm:text-3xl font-semibold text-white">
              {user ? c.signedInAs : c.tabs[tab]}
            </h2>
            {!user && <p className="text-xs leading-relaxed text-slate-300">{c.guestNote}</p>}
          </div>

          {user ? (
            <div className="space-y-4">
              <div className="gc-glass rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-base font-semibold text-white truncate">
                    {user.displayName || user.email.split('@')[0]}
                  </p>
                  {user.isVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-400/15 border border-emerald-400/35 text-emerald-300 shrink-0">
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      {c.verified}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 break-all">{user.email}</p>
              </div>

              {error && (
                <p role="alert" className="text-xs text-amber-300 bg-amber-400/10 border border-amber-400/30 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    closeAuthModal();
                  }}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#C89B3C]/35 bg-[#0B1228]/80 text-sm font-medium text-white hover:border-[#E9C87A] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  {c.logout}
                </button>
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-rose-400/35 bg-rose-500/10 text-sm font-medium text-rose-200 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    {c.deleteAccount}
                  </button>
                ) : (
                  <div className="flex-1 flex gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        const res = await deleteAccount();
                        setBusy(false);
                        if (!res.ok) setError(res.error ?? null);
                        else closeAuthModal();
                      }}
                      className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      {busy ? c.loading : c.confirmDelete}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-600 text-xs text-slate-200 cursor-pointer"
                    >
                      {c.cancel}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Animated Tab Bar */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#070B14]/80 border border-[#C89B3C]/25" role="tablist">
                {(['register', 'login', 'forgot'] as ModalTab[]).map((t) => {
                  const active = tab === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => switchTab(t)}
                      className={`relative min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer px-2 ${
                        active ? 'text-[#070B14]' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="gc-auth-tab-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-gradient-to-b from-[#E9C87A] to-[#C89B3C] shadow-[0_0_18px_rgba(200,155,60,0.45)]"
                        />
                      )}
                      <span className="relative z-10">{c.tabs[t]}</span>
                    </button>
                  );
                })}
              </div>

              {step === 'reset_done' ? (
                <div className="space-y-4 py-2 text-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" aria-hidden="true" />
                  <h3 className="text-lg font-semibold text-white">{c.resetDoneTitle}</h3>
                  <p className="text-sm text-slate-300">{c.resetDoneBody}</p>
                  <button
                    type="button"
                    onClick={() => switchTab('login')}
                    className="gc-glow-btn w-full min-h-[46px] rounded-xl text-sm font-bold cursor-pointer"
                  >
                    {c.goToLogin}
                  </button>
                </div>
              ) : step === 'otp' ? (
                <form
                  onSubmit={tab === 'forgot' ? handleResetPassword : handleVerifyEmail}
                  className="space-y-4"
                >
                  <div className="space-y-1 text-center">
                    <h3 className="text-base font-semibold text-[#E9C87A]">{c.otpTitle}</h3>
                    <p className="text-xs text-slate-300">{c.otpHint}</p>
                    <p className="text-xs font-medium text-slate-200">{email}</p>
                  </div>

                  {deliveryStatus && deliveryStatus !== 'sent' && !devOtp && (
                    <p className="text-xs text-amber-200 bg-amber-400/10 border border-amber-400/30 rounded-lg px-3 py-2">
                      {c.otpUnavailable}
                    </p>
                  )}

                  {devOtp && (
                    <p className="text-xs text-center text-[#E9C87A] bg-[#C89B3C]/12 border border-[#C89B3C]/35 rounded-lg px-3 py-2 font-mono-tabular">
                      {c.otpDevLabel} <strong className="tracking-widest">{devOtp}</strong>
                    </p>
                  )}

                  {/* Custom 6-Box OTP Input */}
                  <div className="grid grid-cols-6 gap-2" aria-label={c.otpTitle}>
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          otpRefs.current[idx] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                        maxLength={6}
                        value={digit}
                        aria-label={`Digit ${idx + 1}`}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        onPaste={handleOtpPaste}
                        className="gc-otp-box h-12 sm:h-14 w-full rounded-xl text-center font-bold"
                      />
                    ))}
                  </div>

                  {tab === 'forgot' && (
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-slate-200">{c.newPasswordLabel}</span>
                      <div className="relative">
                        <input
                          type={showPwd ? 'text' : 'password'}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder={c.passwordPh}
                          autoComplete="new-password"
                          minLength={8}
                          maxLength={128}
                          required
                          className="w-full min-h-[46px] pl-3.5 pr-11 rounded-xl bg-[#070B14]/85 border border-[#C89B3C]/30 text-base text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E9C87A]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPwd((v) => !v)}
                          aria-label={showPwd ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white cursor-pointer"
                        >
                          {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </label>
                  )}

                  {error && (
                    <p role="alert" className="text-xs text-amber-200 bg-amber-400/10 border border-amber-400/30 rounded-lg px-3 py-2">
                      {error}
                    </p>
                  )}
                  {statusMsg && !error && (
                    <p role="status" className="text-xs text-emerald-200 bg-emerald-400/10 border border-emerald-400/30 rounded-lg px-3 py-2">
                      {statusMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="gc-glow-btn w-full min-h-[46px] rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60"
                  >
                    {busy ? c.loading : tab === 'forgot' ? c.submitReset : c.submitVerify}
                  </button>

                  <div className="flex items-center justify-center">
                    <button
                      type="button"
                      disabled={cooldown > 0 || busy}
                      onClick={handleResend}
                      className="text-xs font-medium text-[#E9C87A] hover:underline disabled:text-slate-400 disabled:no-underline cursor-pointer"
                    >
                      {cooldown > 0 ? `${c.resendWait} ${cooldown}${c.seconds}` : c.resendReady}
                    </button>
                  </div>
                </form>
              ) : (
                <form
                  onSubmit={tab === 'register' ? handleRegister : tab === 'login' ? handleLogin : handleForgot}
                  className="space-y-4"
                >
                  {tab === 'register' && (
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-slate-200">{c.nameLabel}</span>
                      <div className="relative">
                        <UserPlus className="w-4 h-4 text-[#C89B3C] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                        <input
                          type="text"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder={c.namePh}
                          maxLength={60}
                          autoComplete="name"
                          className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#070B14]/85 border border-[#C89B3C]/30 text-base text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E9C87A]"
                        />
                      </div>
                    </label>
                  )}

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-200">{c.emailLabel}</span>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#C89B3C] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={c.emailPh}
                        autoComplete="email"
                        required
                        className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#070B14]/85 border border-[#C89B3C]/30 text-base text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E9C87A]"
                      />
                    </div>
                  </label>

                  {tab !== 'forgot' && (
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-slate-200">{c.passwordLabel}</span>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-[#C89B3C] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                        <input
                          type={showPwd ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={c.passwordPh}
                          autoComplete={tab === 'register' ? 'new-password' : 'current-password'}
                          minLength={tab === 'register' ? 8 : 1}
                          maxLength={128}
                          required
                          className="w-full min-h-[46px] pl-10 pr-11 rounded-xl bg-[#070B14]/85 border border-[#C89B3C]/30 text-base text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E9C87A]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPwd((v) => !v)}
                          aria-label={showPwd ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white cursor-pointer"
                        >
                          {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </label>
                  )}

                  {error && (
                    <p role="alert" className="text-xs text-amber-200 bg-amber-400/10 border border-amber-400/30 rounded-lg px-3 py-2">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="gc-glow-btn w-full min-h-[46px] rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60"
                  >
                    {busy
                      ? c.loading
                      : tab === 'register'
                        ? c.submitRegister
                        : tab === 'login'
                          ? c.submitLogin
                          : c.submitForgot}
                  </button>
                </form>
              )}
            </>
          )}

          {/* Always-visible Guest-First Escape Hatch */}
          <div className="pt-2 border-t border-[#C89B3C]/18 text-center">
            <button
              type="button"
              onClick={closeAuthModal}
              className="min-h-[44px] px-4 text-xs font-medium text-slate-300 hover:text-[#E9C87A] transition-colors cursor-pointer"
            >
              {c.continueGuest}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
