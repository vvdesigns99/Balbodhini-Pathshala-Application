import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, X, BookOpen, Music, Sparkles, ChevronRight, Play } from 'lucide-react';
import { TilakIcon, MorPankhIcon } from './DevotionalMotif';

// Helper for transliteration matching
function matchQuery(target: string, query: string): boolean {
  if (!target || !query) return false;
  const cleanTarget = target.toLowerCase().trim();
  const cleanQuery = query.toLowerCase().trim();

  if (cleanTarget.includes(cleanQuery)) return true;

  // Simple transliteration mapping heuristics
  const mappings: Record<string, string[]> = {
    yamuna: ['यमुना', 'यमुनाष्टकम्', 'yamunashtak', 'yamunaji'],
    vallabh: ['वल्लभ', 'महाप्रभु', 'vallabhacharya', 'vallabhkul'],
    surdas: ['सूरदास', 'सूर', 'surdasji'],
    kirtan: ['कीर्तन', 'पद', 'बधाई', 'कीर्तन संग्रह'],
    ashta: ['अष्टसखा', 'अष्टकम्', 'ashtasakha', 'ashtak'],
    shiksha: ['शिक्षा', 'शिक्षापत्र', 'shikshapatra'],
    raga: ['राग', 'आसावरी', 'सारंग', 'बिलावल', 'बिहाग', 'मालव', 'कान्हरो', 'बसंत', 'देवगंधार'],
    chatur: ['चतुःश्लोकी', 'chatuh'],
    snan: ['स्नान', 'snan'],
    charanamrit: ['चरणामृत', 'charan'],
  };

  for (const [key, aliases] of Object.entries(mappings)) {
    if (cleanQuery.includes(key) || aliases.some((a) => a.includes(cleanQuery))) {
      if (aliases.some((a) => cleanTarget.includes(a)) || cleanTarget.includes(key)) {
        return true;
      }
    }
  }

  return false;
}

export const GlobalSearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setIsSearchOpen,
    lessons,
    stories,
    setActiveLesson,
    setActiveStory,
    playTrack,
    setActiveTab,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'lessons' | 'stories' | 'kirtan'>('all');

  const searchResults = useMemo(() => {
    if (!searchTerm.trim()) return { matchingLessons: [], matchingStories: [] };

    const q = searchTerm.trim();

    const matchingLessons = lessons.filter((l) => {
      if (filterType === 'stories') return false;
      if (filterType === 'kirtan' && l.category !== 'कीर्तन संग्रह') return false;
      return (
        matchQuery(l.titleDevanagari, q) ||
        matchQuery(l.titleEnglish, q) ||
        matchQuery(l.subtitle || '', q) ||
        matchQuery(l.devanagariText, q) ||
        matchQuery(l.category, q) ||
        matchQuery(l.raga || '', q) ||
        matchQuery(l.authorOrComposer || '', q) ||
        l.tags.some((t) => matchQuery(t, q))
      );
    });

    const matchingStories = stories.filter((s) => {
      if (filterType === 'lessons' || filterType === 'kirtan') return false;
      return (
        matchQuery(s.titleDevanagari, q) ||
        matchQuery(s.titleEnglish, q) ||
        matchQuery(s.categoryTitle, q) ||
        matchQuery(s.subtitle, q) ||
        matchQuery(s.storyTextHindi, q) ||
        matchQuery(s.authorSource, q) ||
        s.tags.some((t) => matchQuery(t, q))
      );
    });

    return { matchingLessons, matchingStories };
  }, [searchTerm, filterType, lessons, stories]);

  if (!isSearchOpen) return null;

  const totalResults =
    searchResults.matchingLessons.length + searchResults.matchingStories.length;

  return (
    <div className="fixed inset-0 z-50 bg-[#0F3460]/80 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-[#FDFBF7] w-full max-w-2xl rounded-[32px] shadow-2xl border-2 border-[#D4AF37]/35 overflow-hidden my-4 flex flex-col max-h-[85vh]">
        {/* Search Header Input */}
        <div className="p-4 bg-[#0F3460] text-white border-b border-[#D4AF37]/30 flex items-center space-x-3">
          <Search size={20} className="text-[#D4AF37] shrink-0" />
          <input
            id="global-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="पाठ, श्लोक, कथा, कीर्तन, राग खोजें... (उदा: यमुनाष्टकम्, Yamunashtak, सूरदास)"
            className="w-full bg-transparent border-none text-[#FDFBF7] placeholder-[#FDFBF7]/50 focus:outline-none text-sm sm:text-base font-devanagari font-medium"
            autoFocus
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="p-1 rounded-full hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
          <button
            onClick={() => setIsSearchOpen(false)}
            className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold text-white cursor-pointer shrink-0"
          >
            बंद करें
          </button>
        </div>

        {/* Filter Chips */}
        <div className="px-4 py-2.5 bg-white border-b border-[#D4AF37]/15 flex items-center space-x-2 overflow-x-auto text-xs no-scrollbar">
          <span className="text-[#0F3460]/70 font-bold shrink-0">फ़िल्टर:</span>
          {(
            [
              { id: 'all', label: 'सभी (All)' },
              { id: 'lessons', label: 'पाठ व स्तोत्र' },
              { id: 'stories', label: 'कथा संसार' },
              { id: 'kirtan', label: 'कीर्तन संग्रह' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3.5 py-1 rounded-full text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                filterType === tab.id
                  ? 'bg-[#0F3460] text-[#FDFBF7] shadow-xs'
                  : 'bg-[#FDFBF7] text-[#0F3460] hover:bg-[#FAF7F2] border border-[#D4AF37]/25'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Results Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {!searchTerm.trim() ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#F2994A]/15 text-[#F2994A] flex items-center justify-center mx-auto">
                <TilakIcon size={24} />
              </div>
              <h3 className="font-bold text-[#0F3460] font-devanagari text-base">
                पुष्टिमार्ग विद्या संग्रह में खोजें
              </h3>
              <p className="text-xs text-[#2D3436]/70 max-w-sm mx-auto font-medium">
                हिंदी देवनागरी अथवा अंग्रेज़ी में टाइप करें: <em>श्रीयमुनाष्टकम्, सूरदास, बधाई कीर्तन, शिक्षापत्र, राग बिहाग</em>
              </p>
              <div className="flex flex-wrap gap-2 justify-center pt-2 max-w-md mx-auto">
                {['यमुनाष्टकम्', 'मंगलाचरणम्', 'सूरदासजी', 'शिक्षापत्र', 'बधाई कीर्तन', 'सात बालक', 'नव निधि', 'चतुःश्लोकी'].map(
                  (sample) => (
                    <button
                      key={sample}
                      onClick={() => setSearchTerm(sample)}
                      className="px-3 py-1 rounded-full bg-white border border-[#D4AF37]/30 text-xs text-[#0F3460] hover:bg-[#FAF7F2] cursor-pointer transition font-devanagari font-bold shadow-2xs"
                    >
                      {sample}
                    </button>
                  )
                )}
              </div>
            </div>
          ) : totalResults === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-[#0F3460] font-bold font-devanagari text-base">
                कोई परिणाम नहीं मिला
              </p>
              <p className="text-xs text-[#2D3436]/60 font-medium">
                “{searchTerm}” के लिए कोई पाठ या कथा नहीं मिली। कृपया कोई अन्य शब्द खोजें।
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Lessons Results */}
              {searchResults.matchingLessons.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-[#1A535C] uppercase tracking-wider flex items-center space-x-1.5 font-devanagari">
                    <BookOpen size={14} />
                    <span>पाठ्यक्रम एवं स्तोत्र ({searchResults.matchingLessons.length})</span>
                  </h4>
                  <div className="space-y-2">
                    {searchResults.matchingLessons.map((lesson) => (
                      <div
                        key={lesson.id}
                        onClick={() => {
                          setActiveLesson(lesson);
                          setIsSearchOpen(false);
                          setActiveTab('learn');
                        }}
                        className="p-3.5 rounded-[20px] bg-white border border-[#D4AF37]/25 hover:border-[#D4AF37] shadow-xs hover:shadow-sm transition cursor-pointer flex items-center justify-between group"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center space-x-2">
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#0F3460]/10 text-[#0F3460] font-mono font-bold">
                              {lesson.lessonNumber}
                            </span>
                            <h5 className="text-sm font-bold text-[#0F3460] font-devanagari truncate group-hover:text-[#F2994A] transition-colors">
                              {lesson.titleDevanagari}
                            </h5>
                          </div>
                          <p className="text-xs text-[#2D3436]/70 truncate mt-0.5 font-medium">
                            {lesson.subtitle || lesson.hindiTranslation}
                          </p>
                        </div>

                        <div className="flex items-center space-x-1 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              playTrack({
                                id: lesson.id,
                                title: lesson.titleDevanagari,
                                subtitle: lesson.subtitle,
                                audioUrl: lesson.audioUrl,
                                durationSeconds: lesson.audioDurationSeconds,
                                category: lesson.category,
                                coverImage: lesson.coverImage,
                                raga: lesson.raga,
                                verses: lesson.verses,
                                text: lesson.devanagariText,
                                type: 'lesson',
                              });
                              setIsSearchOpen(false);
                            }}
                            className="p-2 rounded-full bg-[#F2994A]/15 text-[#F2994A] hover:bg-[#F2994A] hover:text-white transition cursor-pointer"
                            title="सीधा सुनें"
                          >
                            <Play size={14} className="fill-current ml-0.5" />
                          </button>
                          <ChevronRight size={18} className="text-[#0F3460]/40 group-hover:text-[#0F3460] transition" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Stories Results */}
              {searchResults.matchingStories.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-[#D4AF37]/15">
                  <h4 className="text-xs font-bold text-[#F2994A] uppercase tracking-wider flex items-center space-x-1.5 font-devanagari">
                    <Sparkles size={14} />
                    <span>कथा संसार ({searchResults.matchingStories.length})</span>
                  </h4>
                  <div className="space-y-2">
                    {searchResults.matchingStories.map((story) => (
                      <div
                        key={story.id}
                        onClick={() => {
                          setActiveStory(story);
                          setIsSearchOpen(false);
                          setActiveTab('katha');
                        }}
                        className="p-3.5 rounded-[20px] bg-white border border-[#D4AF37]/25 hover:border-[#F2994A] shadow-xs hover:shadow-sm transition cursor-pointer flex items-center justify-between group"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F2994A]/15 text-[#F2994A] font-bold">
                            {story.categoryTitle}
                          </span>
                          <h5 className="text-sm font-bold text-[#0F3460] font-devanagari truncate mt-0.5 group-hover:text-[#F2994A] transition-colors">
                            {story.titleDevanagari}
                          </h5>
                          <p className="text-xs text-[#2D3436]/70 truncate font-medium">
                            {story.subtitle}
                          </p>
                        </div>
                        <ChevronRight size={18} className="text-[#0F3460]/40 group-hover:text-[#0F3460] transition" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
