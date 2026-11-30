import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Shield, Lock, Eye, EyeOff, X, KeyRound, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { TilakIcon } from './DevotionalMotif';

export const AdminLoginModal: React.FC = () => {
  const {
    isAdminLoginModalOpen,
    setIsAdminLoginModalOpen,
    isAdminAuthenticated,
    loginAsAdmin,
    setIsAdminPortalOpen,
  } = useApp();

  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdminLoginModalOpen) return;

    if (isAdminAuthenticated) {
      setIsAdminLoginModalOpen(false);
      setIsAdminPortalOpen(true);
      return;
    }

    let cancelled = false;
    setIsLoadingStatus(true);
    setErrorMessage(null);
    setPassword('');
    setConfirmPassword('');

    fetch('/api/admin/auth/status')
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setNeedsSetup(Boolean(data?.needsSetup));
          setIsLoadingStatus(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNeedsSetup(false);
          setIsLoadingStatus(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isAdminLoginModalOpen, isAdminAuthenticated, setIsAdminLoginModalOpen, setIsAdminPortalOpen]);

  if (!isAdminLoginModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmed = password.trim();
    if (!trimmed) {
      setErrorMessage('कृपया पासवर्ड दर्ज करें (Please enter a password)');
      return;
    }

    if (needsSetup) {
      if (trimmed.length < 6) {
        setErrorMessage('पासवर्ड कम से कम 6 अक्षरों का होना चाहिए (Minimum 6 characters required)');
        return;
      }
      if (trimmed !== confirmPassword.trim()) {
        setErrorMessage('दोनों पासवर्ड मेल नहीं खाते (Passwords do not match)');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: trimmed }),
      });
      const data = await res.json();

      if (!res.ok || !data?.success || !data?.token) {
        if (data?.needsSetup) {
          setNeedsSetup(true);
        }
        setErrorMessage(data?.error || 'सत्यापन विफल रहा (Authentication failed)');
        return;
      }

      setPassword('');
      setConfirmPassword('');
      loginAsAdmin(data.token);
    } catch {
      setErrorMessage('सर्वर से संपर्क नहीं हो सका (Unable to connect to server)');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F3460]/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-[#FDFBF7] w-full max-w-md rounded-[28px] shadow-2xl border-2 border-[#D4AF37]/45 overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-[#0F3460] to-[#1A535C] text-white flex items-center justify-between border-b border-[#D4AF37]/30">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-[#D4AF37]/50 flex items-center justify-center shrink-0">
              <Shield size={20} className="text-[#F2994A]" />
            </div>
            <div>
              <h3 className="font-bold text-base font-devanagari text-white">
                {needsSetup ? 'प्रथम बार एडमिन सेटअप' : 'एडमिन लॉगिन (Admin Login)'}
              </h3>
              <p className="text-[11px] text-white/75 font-devanagari">
                केवल पाठ्यक्रम व ऑडियो जोड़ने हेतु (Syllabus Data Entry)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAdminLoginModalOpen(false)}
            className="p-1.5 rounded-full hover:bg-white/15 text-white/80 hover:text-white transition cursor-pointer"
            aria-label="बंद करें"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex items-start space-x-2.5 text-xs text-emerald-900">
            <TilakIcon size={16} className="text-[#0B6E64] shrink-0 mt-0.5" />
            <p className="font-devanagari leading-relaxed">
              सभी पाठ, श्लोक, कीर्तन और कथाएँ <strong>पूर्णतः निःशुल्क व सार्वजनिक (Open Public)</strong> हैं। यहाँ लॉगिन केवल एडमिन द्वारा नया पाठ्यक्रम व ऑडियो जोड़ने के लिए है।
            </p>
          </div>

          {isLoadingStatus ? (
            <div className="py-8 flex flex-col items-center justify-center space-y-2 text-[#1A535C]">
              <Loader2 size={24} className="animate-spin text-[#F2994A]" />
              <span className="text-xs font-devanagari font-semibold">स्थिति जाँची जा रही है...</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {needsSetup && (
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-devanagari leading-relaxed">
                  <strong>प्रथम सेटअप:</strong> अभी कोई एडमिन पासवर्ड सेट नहीं है। नीचे अपना सुरक्षित एडमिन पासवर्ड चुनें (कम से कम 6 अक्षर)।
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#0F3460] font-devanagari">
                    {needsSetup ? 'नया एडमिन पासवर्ड चुनें (New Admin Password)' : 'एडमिन पासवर्ड (Admin Password)'}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] text-gray-500 hover:text-[#0F3460] flex items-center space-x-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                    <span>{showPassword ? 'छिपाएँ' : 'दिखाएँ'}</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoFocus
                    required
                    minLength={needsSetup ? 6 : 1}
                    placeholder={needsSetup ? 'कम से कम 6 अक्षरों का पासवर्ड...' : 'एडमिन पासवर्ड दर्ज करें...'}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-gray-300 focus:border-[#0F3460] focus:ring-1 focus:ring-[#0F3460] text-sm bg-white text-[#0F3460] font-mono"
                  />
                  <Lock size={15} className="absolute right-3.5 top-3 text-gray-400" />
                </div>
              </div>

              {needsSetup && (
                <div>
                  <label className="block text-xs font-bold text-[#0F3460] mb-1.5 font-devanagari">
                    पासवर्ड की पुष्टि करें (Confirm Password)
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={6}
                      placeholder="पासवर्ड दोबारा दर्ज करें..."
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-gray-300 focus:border-[#0F3460] focus:ring-1 focus:ring-[#0F3460] text-sm bg-white text-[#0F3460] font-mono"
                    />
                    <CheckCircle2 size={15} className="absolute right-3.5 top-3 text-gray-400" />
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center space-x-2 text-xs text-red-700 font-semibold font-devanagari">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="flex items-center space-x-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdminLoginModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-bold transition cursor-pointer"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0F3460] to-[#1A535C] hover:opacity-95 disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-md transition flex items-center justify-center space-x-2 cursor-pointer font-devanagari"
                >
                  {isSubmitting ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <KeyRound size={15} />
                  )}
                  <span>{needsSetup ? 'पासवर्ड सेट करें व पोर्टल खोलें' : 'एडमिन पोर्टल में प्रवेश करें'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
