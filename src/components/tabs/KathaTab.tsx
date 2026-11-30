import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  BookOpen,
  Headphones,
  Clock,
  ChevronRight,
  Filter,
  Bookmark,
  Heart,
} from 'lucide-react';
import { KATHA_CATEGORIES } from '../../data/kathaData';
import { StoryDetailView } from '../views/StoryDetailView';
import { TilakIcon, MorPankhIcon, LotusIcon } from '../common/DevotionalMotif';

export const KathaTab: React.FC = () => {
  const {
    activeStory,
    setActiveStory,
    stories,
    playTrack,
    isFavourite,
  } = useApp();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');

  // If a story is active, show the story detail view
  if (activeStory) {
    return <StoryDetailView />;
  }

  // Filtered stories
  const filteredStories =
    selectedCategoryId === 'all'
      ? stories
      : stories.filter((s) => s.categoryId === selectedCategoryId);

  return (
    <div className="space-y-5 pb-28 animate-in fade-in duration-150">
      {/* Header Devotional Banner */}
      <div className="p-5 sm:p-6 rounded-[32px] bg-white text-[#0F3460] border border-[#D4AF37]/25 shadow-lg space-y-1.5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 opacity-10 bg-[#1A535C] rounded-bl-full pointer-events-none" />

        <div className="flex items-center space-x-1.5 text-xs text-[#F2994A] font-bold relative z-10">
          <TilakIcon size={14} className="text-[#F2994A]" />
          <span className="font-devanagari tracking-wider uppercase">पुष्टिमार्ग पावन कथा संसार</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold font-devanagari text-[#0F3460] relative z-10">
          भगवत् चरित्र एवं वार्ता प्रसंग
        </h2>
        <p className="text-xs sm:text-sm text-[#1A535C] font-medium relative z-10">
          बालकों के लिए प्रेरणादायी, सरल भाषा में सचित्र एवं स्वरबद्ध वार्ता प्रसंग
        </p>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs no-scrollbar">
        <button
          onClick={() => setSelectedCategoryId('all')}
          className={`px-4 py-2 rounded-full font-bold transition whitespace-nowrap cursor-pointer ${
            selectedCategoryId === 'all'
              ? 'bg-[#0F3460] text-[#FDFBF7] shadow-sm'
              : 'bg-white border border-[#D4AF37]/30 text-[#0F3460] hover:bg-[#FDFBF7]'
          }`}
        >
          सभी कथाएँ ({stories.length})
        </button>

        {KATHA_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategoryId(cat.id)}
            className={`px-4 py-2 rounded-full font-bold transition whitespace-nowrap cursor-pointer font-devanagari ${
              selectedCategoryId === cat.id
                ? 'bg-[#1A535C] text-white shadow-sm'
                : 'bg-white border border-[#D4AF37]/30 text-[#0F3460] hover:bg-[#FDFBF7]'
            }`}
          >
            {cat.titleDevanagari}
          </button>
        ))}
      </div>

      {/* Stories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredStories.map((story) => {
          const isFav = isFavourite(story.id);

          return (
            <div
              key={story.id}
              onClick={() => setActiveStory(story)}
              className="rounded-[28px] bg-white border border-[#D4AF37]/25 hover:border-[#1A535C] shadow-xs hover:shadow-md transition cursor-pointer overflow-hidden flex flex-col justify-between group"
            >
              {/* Artwork Header */}
              <div className="relative h-44 bg-[#0F3460] overflow-hidden">
                <img
                  src={story.coverArtwork}
                  alt={story.titleDevanagari}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-95"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0F3460]/90 backdrop-blur-md text-[10px] font-bold text-[#D4AF37] border border-[#D4AF37]/40 shadow-xs">
                  {story.categoryTitle}
                </div>
                <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/60 text-[10px] font-semibold text-white backdrop-blur-xs">
                  {story.ageGroup}
                </div>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-5 space-y-2.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#0F3460] font-devanagari line-clamp-1 group-hover:text-[#1A535C] transition-colors">
                    {story.titleDevanagari}
                  </h3>
                  <p className="text-xs text-[#2D3436]/70 line-clamp-2 mt-1 leading-relaxed font-medium">
                    {story.subtitle}
                  </p>
                </div>

                {/* Moral & Footer info */}
                <div className="pt-2.5 border-t border-[#D4AF37]/20 space-y-2.5">
                  {story.moralHindi && (
                    <p className="text-[11px] text-[#F2994A] font-devanagari font-bold line-clamp-1">
                      ✨ शिक्षा: {story.moralHindi}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-xs text-[#2D3436]/60 font-medium">
                    <span className="flex items-center space-x-1">
                      <Clock size={13} className="text-[#1A535C]" />
                      <span>{story.readingTimeMinutes} मि. पठन</span>
                    </span>

                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          playTrack({
                            id: story.id,
                            title: story.titleDevanagari,
                            subtitle: story.categoryTitle,
                            audioUrl: story.audioUrl,
                            durationSeconds: story.audioDurationSeconds,
                            category: story.categoryTitle,
                            coverImage: story.coverArtwork,
                            text: story.storyTextHindi,
                            type: 'story',
                          });
                        }}
                        className="p-2 rounded-full bg-[#1A535C]/10 text-[#1A535C] hover:bg-[#1A535C] hover:text-white transition cursor-pointer"
                        title="कथा ऑडियो सुनें"
                      >
                        <Headphones size={15} />
                      </button>

                      <button
                        onClick={() => setActiveStory(story)}
                        className="px-3.5 py-1.5 rounded-full bg-[#0F3460] hover:bg-[#1A535C] text-[#FDFBF7] text-xs font-bold transition flex items-center space-x-1 shadow-2xs cursor-pointer"
                      >
                        <span>पढ़ें</span>
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
