import React from 'react';
import { useApp } from '../../context/AppContext';
import { X, Bell, BookOpen, Sparkles, GraduationCap, CheckCheck, Clock } from 'lucide-react';
import { TilakIcon } from './DevotionalMotif';

export const NotificationDrawer: React.FC = () => {
  const {
    isNotificationOpen,
    setIsNotificationOpen,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setActiveLesson,
    setActiveStory,
    lessons,
    stories,
    setActiveTab,
  } = useApp();

  if (!isNotificationOpen) return null;

  const handleNotificationClick = (notif: typeof notifications[0]) => {
    markNotificationRead(notif.id);
    if (notif.targetLessonId) {
      const target = lessons.find((l) => l.id === notif.targetLessonId);
      if (target) {
        setActiveLesson(target);
        setActiveTab('learn');
        setIsNotificationOpen(false);
      }
    } else if (notif.targetStoryId) {
      const target = stories.find((s) => s.id === notif.targetStoryId);
      if (target) {
        setActiveStory(target);
        setActiveTab('katha');
        setIsNotificationOpen(false);
      }
    } else if (notif.targetAssignmentId) {
      setActiveTab('my');
      setIsNotificationOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F3460]/70 backdrop-blur-sm flex justify-end animate-in fade-in duration-150">
      <div className="bg-[#FDFBF7] w-full max-w-md h-full shadow-2xl flex flex-col border-l border-[#D4AF37]/35 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-4 bg-[#0F3460] text-white flex items-center justify-between border-b border-[#D4AF37]/30">
          <div className="flex items-center space-x-2">
            <Bell size={18} className="text-[#D4AF37]" />
            <h3 className="font-bold text-base font-devanagari text-[#FDFBF7]">
              पावन सूचनाएँ (Notifications)
            </h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={markAllNotificationsRead}
              className="text-[11px] text-[#D4AF37] hover:underline flex items-center space-x-1 cursor-pointer font-bold"
            >
              <CheckCheck size={14} />
              <span>सभी पढ़ी गई मार्क करें</span>
            </button>
            <button
              onClick={() => setIsNotificationOpen(false)}
              className="p-1 rounded-full hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {notifications.length === 0 ? (
            <div className="py-12 text-center text-[#2D3436]/60 text-xs font-medium">
              कोई नई सूचना नहीं है।
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                className={`p-4 rounded-[24px] border transition cursor-pointer flex items-start space-x-3 shadow-xs ${
                  notif.read
                    ? 'bg-white border-[#D4AF37]/15 opacity-75'
                    : 'bg-white border-[#1A535C]/40 ring-1 ring-[#1A535C]/20 shadow-sm'
                }`}
              >
                <div className="p-2.5 rounded-[16px] bg-[#FDFBF7] border border-[#D4AF37]/25 shrink-0 mt-0.5">
                  {notif.type === 'assignment' && <GraduationCap size={18} className="text-[#1A535C]" />}
                  {notif.type === 'new_paath' && <BookOpen size={18} className="text-[#F2994A]" />}
                  {notif.type === 'new_katha' && <Sparkles size={18} className="text-[#F78FB3]" />}
                  {notif.type === 'class_reminder' && <Clock size={18} className="text-[#D4AF37]" />}
                  {notif.type === 'announcement' && <Bell size={18} className="text-[#0F3460]" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-xs sm:text-sm text-[#0F3460] font-devanagari truncate">
                      {notif.title}
                    </h4>
                    {!notif.read && (
                      <span className="w-2.5 h-2.5 rounded-full bg-[#F2994A] shrink-0 ml-1.5 ring-2 ring-white" />
                    )}
                  </div>
                  <p className="text-xs text-[#2D3436]/75 mt-0.5 leading-snug font-medium">
                    {notif.description}
                  </p>
                  <span className="text-[10px] text-[#2D3436]/50 mt-1 block font-medium">
                    {notif.timestamp}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Devotional Note at bottom */}
        <div className="p-3.5 bg-white border-t border-[#D4AF37]/20 text-center text-[11px] text-[#2D3436]/70 font-devanagari font-medium">
          सूचनाएँ केवल अध्ययन एवं सत्संग संबंधित हैं, कोई अवांछित विज्ञापन नहीं है।
        </div>
      </div>
    </div>
  );
};
