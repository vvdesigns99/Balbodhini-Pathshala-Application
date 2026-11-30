import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole, MemberUser } from '../../types';
import { MEMBER_LOGIN_PRESETS, MemberLoginPreset } from '../../data/memberPresets';
import { TilakIcon, MorPankhIcon } from '../common/DevotionalMotif';
import {
  Sparkles,
  Users,
  GraduationCap,
  Shield,
  CheckCircle2,
  Lock,
  ArrowRight,
  UserCheck,
  Eye,
  EyeOff,
  ShieldCheck,
  RadioTower,
  BookOpen,
  Volume2,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { loginAsMember, setIsLoginPageActive, isAuthenticated, currentRole, logout } = useApp();

  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [identifier, setIdentifier] = useState<string>('बाल कृष्ण (Bal Krishna)');
  const [secret, setSecret] = useState<string>('1234');
  const [showSecret, setShowSecret] = useState<boolean>(false);
  const [selectedStudentPresetId, setSelectedStudentPresetId] = useState<string>('student-1');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const activePreset = MEMBER_LOGIN_PRESETS.find((p) => p.role === selectedRole) || MEMBER_LOGIN_PRESETS[0];

  // When member role card is clicked, pre-fill form
  const handleSelectRole = (preset: MemberLoginPreset) => {
    setSelectedRole(preset.role);
    setIdentifier(preset.demoCredentials.identifierValue);
    setSecret(preset.demoCredentials.secretValue);
    setStatusMessage(null);
  };

  // Student profile toggle
  const handleSelectStudentProfile = (studentId: string, studentName: string, pin: string) => {
    setSelectedStudentPresetId(studentId);
    setIdentifier(studentName);
    setSecret(pin);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLogin();
  };

  const handleLogin = (isQuickDemo = false) => {
    setStatusMessage('सत्यापन एवं प्रवेश हो रहा है...');

    setTimeout(() => {
      const customData: Partial<MemberUser> = {
        name: identifier || activePreset.demoUser.name,
        nameDevanagari: identifier || activePreset.demoUser.nameDevanagari,
        email: selectedRole !== 'student' ? identifier : undefined,
      };

      loginAsMember(selectedRole, customData);
      setStatusMessage(null);
    }, 350);
  };

  const getRoleIcon = (role: UserRole, size = 22) => {
    switch (role) {
      case 'student':
        return <Sparkles size={size} className="text-[#D9777F]" />;
      case 'parent':
        return <Users size={size} className="text-[#E67E22]" />;
      case 'teacher':
        return <GraduationCap size={size} className="text-[#0B6E64]" />;
      case 'super_admin':
        return <Shield size={size} className="text-[#8A6707]" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2D3436] flex flex-col justify-between selection:bg-[#F2994A]/25 selection:text-[#0F3460]">
      {/* Top sacred golden ribbon */}
      <div className="h-1.5 bg-gradient-to-r from-[#D4AF37] via-[#F2994A] to-[#1A535C]" />

      {/* Main Container */}
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 sm:py-12 flex flex-col justify-center">
        {/* Header Branding */}
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-3">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-[#0F3460] border-2 border-[#D4AF37] shadow-md">
            <TilakIcon size={32} className="text-[#F2994A]" />
          </div>

          <div>
            <div className="flex items-center justify-center space-x-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F3460] font-devanagari tracking-tight">
                बालबोधिनी पाठशाला
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#8A6707] font-bold border border-[#D4AF37]/50">
                पुष्टिमार्ग
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#1A535C] font-semibold mt-1">
              Pushtimarg Bal Sanskar & Digital Learning Platform
            </p>
          </div>

          <div className="inline-flex items-center space-x-2 bg-amber-50/80 border border-[#D4AF37]/30 px-3.5 py-1.5 rounded-full text-xs text-[#8A6707]">
            <MorPankhIcon size={16} className="text-[#0B6E64]" />
            <span className="font-devanagari font-bold">॥ श्रीकृष्णः शरणं मम ॥</span>
            <span className="text-gray-400">•</span>
            <span className="font-devanagari">सर्व-भूमिका सुरक्षित लॉगिन</span>
          </div>

          <p className="text-xs sm:text-sm text-gray-600 font-devanagari pt-1">
            कृपया पाठशाला में अध्ययन, मार्गदर्शन अथवा प्रबंधन हेतु अपनी <strong>सदस्य भूमिका (Member Login Type)</strong> चुनें:
          </p>
        </div>

        {/* If user is already authenticated, show status strip with option to switch or logout */}
        {isAuthenticated && (
          <div className="max-w-xl mx-auto mb-6 w-full p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold">
                ✓
              </div>
              <div>
                <p className="font-bold text-emerald-900 font-devanagari">
                  आप वर्तमान में <strong>{currentRole}</strong> के रूप में लॉगिन हैं।
                </p>
                <p className="text-emerald-700 text-[11px]">
                  किसी अन्य भूमिका से जुड़ने हेतु नीचे से चयन करें अथवा लॉगआउट करें।
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsLoginPageActive(false)}
                className="px-3 py-1 bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-800 rounded-lg font-bold transition cursor-pointer"
              >
                पाठशाला में जाएँ
              </button>
              <button
                onClick={logout}
                className="px-3 py-1 bg-red-100 border border-red-300 hover:bg-red-200 text-red-800 rounded-lg font-bold transition cursor-pointer"
              >
                लॉगआउट
              </button>
            </div>
          </div>
        )}

        {/* Grid: 4 Member Types Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-8">
          {MEMBER_LOGIN_PRESETS.map((preset) => {
            const isSelected = selectedRole === preset.role;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectRole(preset)}
                className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between relative ${
                  isSelected
                    ? 'ring-2 ring-[#0F3460] bg-white border-[#0F3460] shadow-md -translate-y-0.5'
                    : 'bg-white/80 hover:bg-white border-gray-200 hover:border-[#D4AF37]/50 shadow-xs'
                }`}
              >
                {isSelected && (
                  <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#0F3460] text-white flex items-center justify-center text-[10px] font-bold">
                    ✓
                  </span>
                )}

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#D4AF37]/25 shrink-0">
                      {getRoleIcon(preset.role, 24)}
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${preset.themeColor.badgeBg}`}>
                      {preset.badgeDevanagari}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-sm sm:text-base text-[#0F3460] font-devanagari">
                    {preset.titleDevanagari}
                  </h3>
                  <p className="text-[11px] font-semibold text-gray-500 mb-1.5 font-mono">
                    {preset.titleEnglish}
                  </p>
                  <p className="text-xs text-gray-600 font-devanagari line-clamp-2 leading-relaxed">
                    {preset.memberSubtitle}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-[#0F3460]">
                  <span className="text-[11px] text-gray-500">
                    {isSelected ? 'चयनित (Selected)' : 'चुनें'}
                  </span>
                  <ArrowRight size={13} className={isSelected ? 'text-[#0F3460]' : 'text-gray-400'} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Member Form & Capabilities Panel */}
        <div className="bg-white rounded-3xl border-2 border-[#D4AF37]/30 shadow-xl overflow-hidden">
          {/* Form Header */}
          <div className="p-4 sm:p-5 bg-gradient-to-r from-[#0F3460] to-[#1A535C] text-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-white/10 border border-white/20">
                {getRoleIcon(activePreset.role, 24)}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-base sm:text-lg font-bold font-devanagari">
                    {activePreset.titleDevanagari} लॉगिन
                  </h2>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/20 font-mono">
                    {activePreset.titleEnglish}
                  </span>
                </div>
                <p className="text-xs text-white/80 font-devanagari">
                  {activePreset.description}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => handleLogin(true)}
                className="px-3 py-1.5 bg-[#F2994A] hover:bg-[#E67E22] text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer flex items-center space-x-1.5"
                title="बिना टाइप किए तुरंत डेमो लॉगिन करें"
              >
                <Sparkles size={13} />
                <span>१-क्लिक त्वरित लॉगिन (Instant Login)</span>
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Login Form (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              {/* If Student, show student profile chips */}
              {selectedRole === 'student' && (
                <div className="p-3.5 rounded-2xl bg-[#FFF5F6] border border-[#D9777F]/30 space-y-2">
                  <span className="text-xs font-bold text-[#D9777F] font-devanagari block">
                    विद्यार्थी प्रोफ़ाइल चुनें (Select Disciple):
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectStudentProfile('student-1', 'बाल कृष्ण (Bal Krishna)', '1234')}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer transition flex items-center space-x-2 ${
                        selectedStudentPresetId === 'student-1'
                          ? 'bg-white border-[#D9777F] ring-1 ring-[#D9777F]'
                          : 'bg-white/60 hover:bg-white border-gray-200'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-full bg-[#D9777F] text-white flex items-center justify-center text-xs font-bold">
                        बा
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#0F3460] font-devanagari truncate">बाल कृष्ण</p>
                        <p className="text-[10px] text-gray-500">आयु ७ वर्ष • पिन: 1234</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectStudentProfile('student-2', 'लाडली (Ladli)', '1234')}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer transition flex items-center space-x-2 ${
                        selectedStudentPresetId === 'student-2'
                          ? 'bg-white border-[#D9777F] ring-1 ring-[#D9777F]'
                          : 'bg-white/60 hover:bg-white border-gray-200'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-full bg-[#E67E22] text-white flex items-center justify-center text-xs font-bold">
                        ला
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#0F3460] font-devanagari truncate">लाडली</p>
                        <p className="text-[10px] text-gray-500">आयु ५ वर्ष • पिन: 1234</p>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleFormSubmit} className="space-y-4">
                {/* Identifier Input */}
                <div>
                  <label className="block text-xs font-bold text-[#0F3460] mb-1 font-devanagari">
                    {activePreset.demoCredentials.identifierLabel}
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-[#0F3460] focus:ring-1 focus:ring-[#0F3460] text-sm bg-[#FAF7F2]/50 text-[#0F3460] font-medium"
                    placeholder="अपना नाम अथवा ईमेल दर्ज करें..."
                  />
                </div>

                {/* Secret / PIN Input */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-[#0F3460] font-devanagari">
                      {activePreset.demoCredentials.secretLabel}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="text-[11px] text-gray-500 hover:text-[#0F3460] flex items-center space-x-1 cursor-pointer"
                    >
                      {showSecret ? <EyeOff size={12} /> : <Eye size={12} />}
                      <span>{showSecret ? 'छिपाएँ' : 'दिखाएँ'}</span>
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showSecret ? 'text' : 'password'}
                      value={secret}
                      onChange={(e) => setSecret(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-[#0F3460] focus:ring-1 focus:ring-[#0F3460] text-sm bg-[#FAF7F2]/50 text-[#0F3460] font-mono"
                      placeholder="पिन अथवा पासवर्ड..."
                    />
                    <Lock size={14} className="absolute right-3.5 top-3 text-gray-400" />
                  </div>
                </div>

                {/* Demo credentials hint pill */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600">
                  <div className="flex items-center space-x-1.5">
                    <span className="font-bold font-devanagari text-[11px] text-gray-700">डेमो क्रेडेंशियल:</span>
                    <code className="bg-white px-1.5 py-0.5 rounded border text-[11px] font-mono text-[#0F3460]">
                      {activePreset.demoCredentials.identifierValue}
                    </code>
                    <span className="text-gray-400">/</span>
                    <code className="bg-white px-1.5 py-0.5 rounded border text-[11px] font-mono text-[#0F3460]">
                      {activePreset.demoCredentials.secretValue}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier(activePreset.demoCredentials.identifierValue);
                      setSecret(activePreset.demoCredentials.secretValue);
                    }}
                    className="text-[11px] font-bold text-[#0B6E64] hover:underline cursor-pointer"
                  >
                    स्वतः भरें (Autofill)
                  </button>
                </div>

                {/* Submit Buttons */}
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="submit"
                    className="w-full sm:flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-[#0F3460] to-[#1A535C] hover:from-[#1A535C] hover:to-[#0F3460] text-white font-bold text-sm shadow-md hover:shadow-lg transition cursor-pointer flex items-center justify-center space-x-2"
                  >
                    <UserCheck size={16} />
                    <span className="font-devanagari">{activePreset.titleDevanagari} के रूप में लॉगिन करें</span>
                  </button>

                  {/* If user is already authenticated, allow closing login view */}
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => setIsLoginPageActive(false)}
                      className="w-full sm:w-auto py-3 px-4 rounded-xl border border-gray-300 hover:bg-gray-100 text-gray-700 font-bold text-xs transition cursor-pointer"
                    >
                      वापस जाएँ (Cancel)
                    </button>
                  )}
                </div>

                {statusMessage && (
                  <p className="text-xs text-center text-[#0B6E64] font-bold font-devanagari animate-pulse">
                    {statusMessage}
                  </p>
                )}
              </form>
            </div>

            {/* Right: Member Role Capabilities & Guardrails (5 cols) */}
            <div className="lg:col-span-5 bg-[#FAF7F2] p-4 sm:p-5 rounded-2xl border border-[#D4AF37]/25 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center space-x-2 pb-2.5 border-b border-[#D4AF37]/20">
                  <CheckCircle2 size={16} className="text-[#0B6E64]" />
                  <h4 className="text-xs font-bold text-[#0F3460] font-devanagari uppercase tracking-wider">
                    {activePreset.titleDevanagari} विशेषाधिकार व सुविधाएँ
                  </h4>
                </div>

                <ul className="mt-3 space-y-2.5">
                  {activePreset.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start space-x-2 text-xs text-gray-700 font-devanagari">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0B6E64] mt-1.5 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Safety & Air Gap Assurance */}
              <div className="p-3 rounded-xl bg-white border border-[#D4AF37]/30 text-xs space-y-1.5">
                <div className="flex items-center space-x-1.5 text-[#0B6E64] font-bold">
                  <ShieldCheck size={14} />
                  <span>एयर गैप व मर्यादा सुरक्षा (Air Gap Safe)</span>
                </div>
                <p className="text-[11px] text-gray-500 leading-snug font-devanagari">
                  सभी स्वर एवं पाठ डेटा सुरक्षित सर्वर प्रॉक्सी व देवनागरी सामग्री मर्यादा गार्डरेल्स द्वारा संरक्षित हैं।
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-gray-500 border-t border-gray-200 bg-white/70">
        <p className="font-devanagari">
          बालबोधिनी पाठशाला • पुष्टिमार्गीय बाल संस्कार एवं नित्य स्तोत्र • सर्वाधिकार सुरक्षित
        </p>
      </footer>
    </div>
  );
};
