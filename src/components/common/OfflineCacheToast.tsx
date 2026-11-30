import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, WifiOff, X, HardDrive, Sparkles } from 'lucide-react';

export const OfflineCacheToast: React.FC = () => {
  const { offlineToast, dismissOfflineToast } = useApp();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed top-3 sm:top-5 left-1/2 -translate-x-1/2 z-50 px-3 w-full max-w-md pointer-events-none"
    >
      <AnimatePresence>
        {offlineToast && (
          <motion.div
            key={offlineToast.id}
            initial={{ opacity: 0, y: -24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 0.94 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto relative rounded-2xl bg-gradient-to-r from-[#0F3460] via-[#123E5E] to-[#1A535C] text-white p-3.5 shadow-2xl border-2 border-[#D4AF37]/80 backdrop-blur-md overflow-hidden"
          >
            {/* Top golden decorative line */}
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#D4AF37] via-[#F2994A] to-emerald-400" />

            {/* Glowing background aura */}
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-emerald-400/20 rounded-full blur-xl pointer-events-none" />

            <div className="flex items-start space-x-3 relative z-10">
              {/* Devotional / Acoustic Offline Status Icon */}
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300 shrink-0 shadow-inner mt-0.5">
                <CheckCircle2 size={22} className="stroke-[2.5]" />
              </div>

              {/* Toast Content */}
              <div className="flex-1 min-w-0 pr-1">
                <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                  <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wide flex items-center space-x-1">
                    <Sparkles size={11} className="text-[#D4AF37]" />
                    <span className="font-devanagari">ऑफ़लाइन सुरक्षित</span>
                    <span className="text-white/60 font-sans">• Ready Offline</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-400/15 border border-emerald-400/30 text-emerald-200 font-semibold flex items-center space-x-1">
                    <WifiOff size={9} />
                    <span>बिना इंटरनेट</span>
                  </span>
                </div>

                <h4 className="text-sm font-bold text-[#FDFBF7] font-devanagari truncate mt-0.5">
                  {offlineToast.title}
                </h4>

                <p className="text-[11px] text-white/80 mt-0.5 leading-relaxed">
                  यह पाठ स्थानीय मेमोरी में सुरक्षित हो गया है। अब आप इसे कभी भी बिना इंटरनेट सुन सकते हैं।
                </p>

                {offlineToast.sizeMb && (
                  <div className="flex items-center space-x-1.5 text-[10px] text-[#D4AF37] font-medium mt-1">
                    <HardDrive size={11} />
                    <span>{offlineToast.sizeMb} MB स्थानीय स्टोरेज में सुरक्षित</span>
                  </div>
                )}
              </div>

              {/* Close / Dismiss Button */}
              <button
                id="offline-toast-dismiss-btn"
                onClick={dismissOfflineToast}
                className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition cursor-pointer shrink-0"
                aria-label="सूचना बंद करें (Dismiss notification)"
                title="बंद करें"
              >
                <X size={15} />
              </button>
            </div>

            {/* Auto-dismiss progress animation indicator */}
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/10">
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 4.5, ease: 'linear' }}
                className="h-full bg-gradient-to-r from-[#D4AF37] to-emerald-400"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
