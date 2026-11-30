import React from 'react';
import { useApp } from '../../context/AppContext';
import { Shield, GraduationCap, Users, Sparkles, X, Check, ArrowRight, LogOut, KeyRound } from 'lucide-react';
import { UserRole } from '../../types';
import { TilakIcon } from './DevotionalMotif';

export const RoleSwitcherModal: React.FC = () => {
  const {
    isRoleSwitcherOpen,
    setIsRoleSwitcherOpen,
    currentRole,
    loginAsMember,
    logout,
    setIsLoginPageActive,
    currentUser,
  } = useApp();

  if (!isRoleSwitcherOpen) return null;

  const roles: {
    role: UserRole;
    title: string;
    hindiTitle: string;
    description: string;
    icon: React.ReactNode;
    color: string;
  }[] = [
    {
      role: 'student',
      title: 'Student (बालक)',
      hindiTitle: 'विद्यार्थी / बाल संस्कार',
      description: 'सरल ५-टैब मोबाइल शिक्षण अनुभव, पाठ श्रवण, श्लोक पठन और कथा संसार।',
      icon: <Sparkles size={24} className="text-[#D9777F]" />,
      color: 'border-[#D9777F]/40 hover:bg-[#D9777F]/5',
    },
    {
      role: 'parent',
      title: 'Parent (अभिभावक)',
      hindiTitle: 'अभिभावक / पालक पोर्टल',
      description: 'बालकों के शिक्षण प्रगति, गृहकार्य (Assignments) और प्रोफ़ाइल प्रबंधन।',
      icon: <Users size={24} className="text-[#E67E22]" />,
      color: 'border-[#E67E22]/40 hover:bg-[#E67E22]/5',
    },
    {
      role: 'teacher',
      title: 'Teacher / Content Manager',
      hindiTitle: 'आचार्य / शिक्षक पोर्टल',
      description: 'कक्षाओं का प्रबंधन, अभ्यास निर्माण और बालकों की प्रगति का अवलोकन।',
      icon: <GraduationCap size={24} className="text-[#0B6E64]" />,
      color: 'border-[#0B6E64]/40 hover:bg-[#0B6E64]/5',
    },
    {
      role: 'super_admin',
      title: 'Super Admin',
      hindiTitle: 'मुख्य प्रशासक (Admin Portal)',
      description: 'धार्मिक सामग्री संपादन (Devanagari Editor), ऑडियो अपलोड, अनुमोदन (Approval Workflow) व डेटाबेस।',
      icon: <Shield size={24} className="text-[#C59B27]" />,
      color: 'border-[#C59B27]/40 hover:bg-[#C59B27]/5',
    },
  ];

  const handleSelectRole = (r: UserRole) => {
    loginAsMember(r);
    setIsRoleSwitcherOpen(false);
  };

  const handleOpenLoginPage = () => {
    setIsRoleSwitcherOpen(false);
    setIsLoginPageActive(true);
  };

  const handleLogout = () => {
    logout();
    setIsRoleSwitcherOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F3460]/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-[#FDFBF7] w-full max-w-lg rounded-[32px] shadow-2xl border-2 border-[#D4AF37]/40 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-[#0F3460] text-white flex items-center justify-between border-b border-[#D4AF37]/30">
          <div className="flex items-center space-x-2">
            <TilakIcon size={20} className="text-[#F2994A]" />
            <h3 className="font-bold text-base font-devanagari text-[#FDFBF7]">
              उपयोगकर्ता भूमिका चुनें (User Role)
            </h3>
          </div>
          <button
            onClick={() => setIsRoleSwitcherOpen(false)}
            className="p-1 rounded-full hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Roles List */}
        <div className="p-5 space-y-3.5">
          <p className="text-xs text-[#2D3436]/75 font-medium">
            बालबोधिनी पाठशाला में विभिन्न भूमिकाओं के अनुसार इंटरफ़ेस का अवलोकन करें:
          </p>

          <div className="space-y-3">
            {roles.map((item) => {
              const isCurrent = currentRole === item.role;
              return (
                <div
                  key={item.role}
                  onClick={() => handleSelectRole(item.role)}
                  className={`p-4 rounded-[24px] border bg-white cursor-pointer transition shadow-xs hover:shadow-md flex items-center justify-between ${
                    isCurrent ? 'ring-2 ring-[#1A535C] border-[#1A535C] bg-[#1A535C]/5' : item.color
                  }`}
                >
                  <div className="flex items-start space-x-3 min-w-0 pr-2">
                    <div className="p-2.5 rounded-[16px] bg-[#FDFBF7] border border-[#D4AF37]/25 shrink-0 mt-0.5">
                      {item.icon}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-bold text-sm text-[#0F3460] font-devanagari">
                          {item.hindiTitle}
                        </h4>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0F3460]/10 text-[#0F3460] font-mono font-bold">
                          {item.title}
                        </span>
                      </div>
                      <p className="text-xs text-[#2D3436]/70 mt-1 leading-snug font-medium">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isCurrent ? (
                      <div className="w-8 h-8 rounded-full bg-[#1A535C] text-white flex items-center justify-center shadow-xs">
                        <Check size={16} />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#FDFBF7] text-[#0F3460]/40 flex items-center justify-center hover:text-[#0F3460] border border-[#D4AF37]/20">
                        <ArrowRight size={14} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-white border-t border-[#D4AF37]/20 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleOpenLoginPage}
            className="w-full sm:w-auto px-3 py-1.5 rounded-xl border border-[#0F3460]/20 hover:bg-[#FAF7F2] text-[#0F3460] text-xs font-bold transition cursor-pointer flex items-center justify-center space-x-1.5"
          >
            <KeyRound size={13} />
            <span className="font-devanagari">पूर्ण सदस्य लॉगिन पृष्ठ (Login Screen)</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full sm:w-auto px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition cursor-pointer flex items-center justify-center space-x-1.5"
          >
            <LogOut size={13} />
            <span className="font-devanagari">लॉगआउट (Logout)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
