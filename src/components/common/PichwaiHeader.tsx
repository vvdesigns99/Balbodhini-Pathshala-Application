import React from 'react';
import { useApp } from '../../context/AppContext';
import { TilakIcon } from './DevotionalMotif';
import { Search, Bell, Shield, LogOut, Mic } from 'lucide-react';

export const PichwaiHeader: React.FC = () => {
  const {
    setIsSearchOpen,
    setIsNotificationOpen,
    unreadNotifCount,
    isAdminAuthenticated,
    setIsAdminLoginModalOpen,
    setIsAdminPortalOpen,
    logoutAdmin,
    setIsVoiceConversationOpen,
  } = useApp();

  return (
    <header className="sticky top-0 z-30 bg-white text-[#0F3460] border-b-2 border-[#D4AF37]/25 shadow-xs">
      {/* Top golden decorative line */}
      <div className="h-1 bg-gradient-to-r from-[#D4AF37] via-[#F2994A] to-[#1A535C]" />

      <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between">
        {/* Left: App Title and Devotional Icon */}
        <div className="flex items-center space-x-2.5 sm:space-x-3 min-w-0">
          <div className="w-10 h-10 sm:w-11 sm:h-11 bg-[#0F3460] rounded-full flex items-center justify-center border-2 border-[#D4AF37] shadow-sm shrink-0">
            <TilakIcon size={20} className="text-[#F2994A]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-1.5">
              <h1 className="text-sm sm:text-base md:text-lg font-bold tracking-tight text-[#0F3460] font-devanagari truncate">
                बालबोधिनी पाठशाला
              </h1>
              <span className="hidden sm:inline text-[10px] px-2 py-0.5 rounded-full bg-[#D4AF37]/15 text-[#8A6707] border border-[#D4AF37]/40 font-bold shrink-0">
                पुष्टिमार्ग
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-[#1A535C]/80 font-medium truncate">
              Pushtimarg Bal Sanskar Pathshala
            </p>
          </div>
        </div>

        {/* Right: Open Public Actions + Single Optional Admin Access */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
          {/* Interactive Voice Conversation Trigger */}
          <button
            id="header-voice-conversation-btn"
            onClick={() => setIsVoiceConversationOpen(true)}
            className="flex items-center space-x-1 sm:space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-gradient-to-r from-[#0F3460] via-[#0B6E64] to-[#1A535C] hover:opacity-95 text-white text-xs font-bold shadow-xs transition cursor-pointer border border-[#D4AF37]/50"
            title="आचार्य वाणी - वॉइस बातचीत (Voice Conversation)"
            aria-label="वॉइस बातचीत"
          >
            <Mic size={14} className="text-[#F2994A] animate-pulse" />
            <span className="font-devanagari tracking-wide hidden sm:inline">संवाद</span>
          </button>

          {/* Global Search Button */}
          <button
            id="header-search-btn"
            onClick={() => setIsSearchOpen(true)}
            className="p-1.5 sm:p-2 rounded-full hover:bg-[#FDFBF7] text-[#0F3460]/80 hover:text-[#0F3460] transition-colors cursor-pointer border border-transparent hover:border-[#D4AF37]/30"
            title="पाठ व कथा खोजें (Search)"
            aria-label="खोजें"
          >
            <Search size={18} />
          </button>

          {/* Notifications Bell */}
          <button
            id="header-notifications-btn"
            onClick={() => setIsNotificationOpen(true)}
            className="relative p-1.5 sm:p-2 rounded-full hover:bg-[#FDFBF7] text-[#0F3460]/80 hover:text-[#0F3460] transition-colors cursor-pointer border border-transparent hover:border-[#D4AF37]/30"
            title="सूचनाएँ (Notifications)"
            aria-label="सूचनाएँ"
          >
            <Bell size={18} />
            {unreadNotifCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-[#F2994A] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                {unreadNotifCount}
              </span>
            )}
          </button>

          {/* Single Admin Login / Admin Portal Trigger */}
          {isAdminAuthenticated ? (
            <div className="flex items-center space-x-1.5">
              <button
                id="header-admin-portal-btn"
                onClick={() => setIsAdminPortalOpen(true)}
                className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 border border-[#D4AF37]/60 text-xs text-[#0F3460] transition cursor-pointer font-bold"
                title="पाठ्यक्रम एडमिन पोर्टल खोलें (Open Admin Portal)"
              >
                <Shield size={13} className="text-[#8A6707]" />
                <span className="font-devanagari text-[11px]">एडमिन पोर्टल</span>
              </button>
              <button
                id="header-admin-logout-btn"
                onClick={logoutAdmin}
                className="p-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition cursor-pointer"
                title="एडमिन सत्र समाप्त करें (Exit Admin Mode)"
                aria-label="एडमिन लॉगआउट"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button
              id="header-admin-login-btn"
              onClick={() => setIsAdminLoginModalOpen(true)}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-full bg-[#FDFBF7] hover:bg-[#FAF7F2] border border-[#D4AF37]/40 text-xs text-[#0F3460]/80 hover:text-[#0F3460] transition cursor-pointer font-semibold"
              title="पाठ्यक्रम जोड़ने हेतु एडमिन लॉगिन (Admin Login for Data Entry)"
            >
              <Shield size={13} className="text-[#8A6707]" />
              <span className="font-devanagari text-[11px] hidden sm:inline">एडमिन</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
