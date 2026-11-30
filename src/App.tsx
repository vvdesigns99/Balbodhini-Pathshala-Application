import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { PichwaiHeader } from './components/common/PichwaiHeader';
import { BottomNav } from './components/common/BottomNav';
import { MiniAudioPlayer } from './components/common/MiniAudioPlayer';
import { AudioPlayerModal } from './components/common/AudioPlayerModal';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { AdminLoginModal } from './components/common/AdminLoginModal';
import { AdminPortalModal } from './components/portals/AdminPortalModal';
import { VoiceConversationModal } from './components/common/VoiceConversationModal';
import { OfflineCacheToast } from './components/common/OfflineCacheToast';

// Tabs
import { HomeTab } from './components/tabs/HomeTab';
import { LearnTab } from './components/tabs/LearnTab';
import { ListenTab } from './components/tabs/ListenTab';
import { KathaTab } from './components/tabs/KathaTab';
import { MyProfileTab } from './components/tabs/MyProfileTab';

const AppContent: React.FC = () => {
  const { activeTab } = useApp();

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2D3436] flex flex-col font-sans selection:bg-[#F2994A]/25 selection:text-[#0F3460]">
      {/* Sacred Top App Header */}
      <PichwaiHeader />

      {/* Main Responsive Tab Container — 100% Open Public Access */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-3.5 sm:px-6 py-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="w-full"
          >
            {activeTab === 'home' && <HomeTab />}
            {activeTab === 'learn' && <LearnTab />}
            {activeTab === 'listen' && <ListenTab />}
            {activeTab === 'katha' && <KathaTab />}
            {activeTab === 'my' && <MyProfileTab />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Sticky Mini Audio Player Bar (Floats above bottom nav) */}
      <MiniAudioPlayer />

      {/* Mobile 5-Tab Bottom Navigation Bar */}
      <BottomNav />

      {/* Modals & Overlays */}
      <OfflineCacheToast />
      <AudioPlayerModal />
      <GlobalSearchModal />
      <NotificationDrawer />
      <AdminLoginModal />
      <AdminPortalModal />
      <VoiceConversationModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
