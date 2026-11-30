import React from 'react';
import { useApp } from '../../context/AppContext';
import { NavigationTab } from '../../types';
import { Home, BookOpen, Headphones, Sparkles, User } from 'lucide-react';
import { TilakIcon, MorPankhIcon, LotusIcon } from './DevotionalMotif';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, setActiveLesson, setActiveStory } = useApp();

  const tabs: {
    id: NavigationTab;
    labelDevanagari: string;
    labelEnglish: string;
    icon: (isActive: boolean) => React.ReactNode;
  }[] = [
    {
      id: 'home',
      labelDevanagari: 'मुखपृष्ठ',
      labelEnglish: 'Home',
      icon: (active) => (
        <Home
          size={20}
          className={`transition-transform duration-200 ${
            active ? 'scale-110 text-[#0F3460]' : 'text-white/70'
          }`}
        />
      ),
    },
    {
      id: 'learn',
      labelDevanagari: 'सीखें',
      labelEnglish: 'Learn',
      icon: (active) => (
        <BookOpen
          size={20}
          className={`transition-transform duration-200 ${
            active ? 'scale-110 text-[#0F3460]' : 'text-white/70'
          }`}
        />
      ),
    },
    {
      id: 'listen',
      labelDevanagari: 'सुनें',
      labelEnglish: 'Listen',
      icon: (active) => (
        <Headphones
          size={20}
          className={`transition-transform duration-200 ${
            active ? 'scale-110 text-[#0F3460]' : 'text-white/70'
          }`}
        />
      ),
    },
    {
      id: 'katha',
      labelDevanagari: 'कथाएँ',
      labelEnglish: 'Stories',
      icon: (active) => (
        <Sparkles
          size={20}
          className={`transition-transform duration-200 ${
            active ? 'scale-110 text-[#0F3460]' : 'text-white/70'
          }`}
        />
      ),
    },
    {
      id: 'my',
      labelDevanagari: 'मेरा',
      labelEnglish: 'My',
      icon: (active) => (
        <User
          size={20}
          className={`transition-transform duration-200 ${
            active ? 'scale-110 text-[#0F3460]' : 'text-white/70'
          }`}
        />
      ),
    },
  ];

  const handleTabClick = (tabId: NavigationTab) => {
    // When switching tabs, if switching to learn or katha, clear active nested detail unless intended
    if (tabId !== 'learn') {
      setActiveLesson(null);
    }
    if (tabId !== 'katha') {
      setActiveStory(null);
    }
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-[#0F3460] border-t-4 border-[#D4AF37] shadow-2xl safe-area-bottom">
      <div className="max-w-md mx-auto px-3 py-2 flex items-center justify-around">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`bottom-nav-${tab.id}`}
              onClick={() => handleTabClick(tab.id)}
              className={`flex-1 py-1.5 px-2 flex flex-col items-center justify-center space-y-1 rounded-2xl transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#F2994A] text-[#0F3460] font-bold shadow-md scale-105'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab.icon(isActive)}
              <span
                className={`text-[11px] font-devanagari tracking-tight ${
                  isActive ? 'text-[#0F3460] font-bold' : 'text-white/80 font-medium'
                }`}
              >
                {tab.labelDevanagari}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
