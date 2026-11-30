import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Play,
  BookOpen,
  Headphones,
  Sparkles,
  ChevronRight,
  Heart,
  Clock,
  CheckCircle2,
  Bookmark,
  Music,
  ArrowRight,
  Flame,
  RotateCcw,
  Mic,
} from 'lucide-react';
import { TilakIcon, MorPankhIcon, LotusIcon, PichwaiBorderDivider } from '../common/DevotionalMotif';
import { HeroProgressSkeleton, ContinueLearningCardSkeleton } from '../common/ContinueLearningSkeleton';
import { DailyShlokWidget } from '../common/DailyShlokWidget';
import { DailyPanchang } from '../common/DailyPanchang';
import { LESSON_SECTIONS } from '../../data/curriculumData';

export const HomeTab: React.FC = () => {
  const {
    activeStudent,
    lessons,
    stories,
    progress,
    favourites,
    setActiveLesson,
    setActiveStory,
    playTrack,
    setActiveTab,
    setLessonMode,
    assignments,
    isLoadingProgress,
    setIsVoiceConversationOpen,
  } = useApp();

  // Continue Learning item
  const lastActiveLesson =
    lessons.find((l) => l.id === activeStudent.lastActiveLessonId) || lessons[2]; // Default to Yamunashtak

  // Aaj Ka Paath (Daily Featured Paath)
  const aajKaPaath = lessons.find((l) => l.id === 'lesson-1-1') || lessons[0];

  // Nitya Paath Items
  const nityaPaaths = lessons.filter((l) => l.sectionId === '2').slice(0, 4);

  // Kirtan items
  const kirtanItems = lessons.filter((l) => l.sectionId === '5').slice(0, 4);

  // Katha items
  const featuredKathas = stories.slice(0, 3);

  // Favourite Items
  const favouriteLessons = lessons.filter((l) => favourites.includes(l.id));

  // Current active assignment for this student
  const activeAssignment = assignments.find((a) =>
    a.assignedStudentIds.includes(activeStudent.id)
  );

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-200">
      {/* 1. Devotional Greeting Hero Card */}
      <div className="bg-white p-6 sm:p-8 rounded-[32px] shadow-lg border border-[#D4AF37]/25 relative overflow-hidden">
        {/* Top organic accent decoration */}
        <div className="absolute top-0 right-0 w-36 h-36 opacity-10 bg-[#1A535C] rounded-bl-full pointer-events-none" />
        <div className="absolute bottom-0 right-3 opacity-10 pointer-events-none">
          <MorPankhIcon size={120} className="text-[#0F3460]" />
        </div>

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#FDFBF7] border border-[#D4AF37]/40 text-xs text-[#0F3460]">
            <TilakIcon size={14} className="text-[#F2994A]" />
            <span className="font-devanagari font-bold text-[#F2994A] tracking-wider uppercase">
              श्रीनाथजी चरणारविन्द कृपा
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F3460] font-devanagari leading-snug">
            जय श्री कृष्ण! <span className="text-[#F2994A]">स्वागत है</span>
          </h2>

          <p className="text-[#1A535C] text-sm sm:text-base font-medium max-w-lg">
            आज के पावन नित्यपाठ, श्लोक, कीर्तन एवं कथा श्रवण के लिए आपका हार्दिक स्वागत है।
          </p>

          {/* Progress bar in Hero or Skeleton */}
          {isLoadingProgress ? (
            <HeroProgressSkeleton />
          ) : (
            <>
              <div className="pt-2 max-w-md space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold text-[#0F3460]">
                  <span className="font-devanagari text-[#1A535C]">पाठ्यक्रम प्रगति</span>
                  <span className="font-mono text-[#F2994A]">
                    {Math.min(100, Math.round((activeStudent.completedLessonsCount / Math.max(1, lessons.length)) * 100))}%
                  </span>
                </div>
                <div className="h-3 bg-[#E4E3E0] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1A535C] rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.round((activeStudent.completedLessonsCount / Math.max(1, lessons.length)) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              {/* Milestone stats & CTA */}
              <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-3 py-1.5 rounded-full bg-[#1A535C]/10 border border-[#1A535C]/25 text-[#1A535C] font-bold flex items-center space-x-1.5">
                    <CheckCircle2 size={14} className="text-[#1A535C]" />
                    <span>{activeStudent.completedLessonsCount} पाठ पूर्ण</span>
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-[#F2994A]/10 border border-[#F2994A]/25 text-[#0F3460] font-bold flex items-center space-x-1.5">
                    <Clock size={14} className="text-[#F2994A]" />
                    <span>{activeStudent.totalListeningMinutes} मिनट श्रवण</span>
                  </span>
                </div>

                <button
                  onClick={() => {
                    if (lastActiveLesson) {
                      setActiveLesson(lastActiveLesson);
                      setActiveTab('learn');
                    } else if (lessons.length > 0) {
                      setActiveLesson(lessons[0]);
                      setActiveTab('learn');
                    }
                  }}
                  className="px-6 py-2.5 sm:px-8 sm:py-3 bg-[#0F3460] hover:bg-[#1A535C] text-[#FDFBF7] rounded-full font-bold shadow-md transition flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm"
                >
                  <span>अध्ययन जारी रखें</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 2. Interactive Pushtimarg Voice Conversation Feature Card */}
      <div className="bg-gradient-to-r from-[#0F3460] via-[#0B6E64] to-[#1A535C] p-5 sm:p-6 rounded-[28px] text-white shadow-lg border border-[#D4AF37]/50 relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="absolute top-0 right-0 w-36 h-36 opacity-10 bg-white rounded-bl-full pointer-events-none" />
        <div className="relative z-10 space-y-1.5 text-center sm:text-left">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/15 border border-[#D4AF37]/40 text-xs font-semibold">
            <Mic size={13} className="text-[#F2994A] animate-pulse" />
            <span className="font-devanagari">पुष्टिमार्ग वॉइस बातचीत (Voice Conversation)</span>
          </div>
          <h3 className="text-xl font-bold font-devanagari text-white">
            श्रीवल्लभ बाल मित्र से बोलकर प्रश्न पूछें
          </h3>
          <p className="text-xs sm:text-sm text-white/85 max-w-lg font-medium font-devanagari">
            श्रीकृष्ण बाल लीला, यमुनाष्टकम्, अष्टाक्षर मंत्र या दैनिक सेवा विधि पर आत्मीय स्वर में प्रत्यक्ष संवाद करें।
          </p>
        </div>

        <button
          id="home-voice-conversation-cta"
          onClick={() => setIsVoiceConversationOpen(true)}
          className="relative z-10 px-6 py-3 rounded-full bg-[#F2994A] hover:bg-[#E08839] text-[#0F3460] font-bold text-sm shadow-md transition flex items-center space-x-2 shrink-0 cursor-pointer font-devanagari hover:scale-105"
        >
          <Mic size={18} />
          <span>बातचीत शुरू करें</span>
        </button>
      </div>

      {/* 3. Quick Organic 4-Category Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div
          onClick={() => setActiveTab('learn')}
          className="bg-[#F78FB3]/10 p-4 sm:p-5 rounded-[24px] border border-[#F78FB3]/25 hover:border-[#F78FB3]/50 transition cursor-pointer flex flex-col justify-between group"
        >
          <div className="w-10 h-10 bg-[#F78FB3] rounded-2xl flex items-center justify-center text-white shadow-xs mb-3 group-hover:scale-105 transition-transform">
            <LotusIcon size={20} className="text-white" />
          </div>
          <div>
            <h4 className="font-bold text-[#0F3460] text-sm font-devanagari">नित्यपाठ</h4>
            <p className="text-[11px] text-[#1A535C]/80 font-medium">दैनिक स्तोत्र व पाठ</p>
          </div>
        </div>

        <div
          onClick={() => setActiveTab('katha')}
          className="bg-[#1A535C]/10 p-4 sm:p-5 rounded-[24px] border border-[#1A535C]/25 hover:border-[#1A535C]/50 transition cursor-pointer flex flex-col justify-between group"
        >
          <div className="w-10 h-10 bg-[#1A535C] rounded-2xl flex items-center justify-center text-white shadow-xs mb-3 group-hover:scale-105 transition-transform">
            <Sparkles size={20} className="text-white" />
          </div>
          <div>
            <h4 className="font-bold text-[#0F3460] text-sm font-devanagari">कथा संसार</h4>
            <p className="text-[11px] text-[#1A535C]/80 font-medium">लीला व चरित कथाएँ</p>
          </div>
        </div>

        <div
          onClick={() => setActiveTab('listen')}
          className="bg-[#F2994A]/10 p-4 sm:p-5 rounded-[24px] border border-[#F2994A]/25 hover:border-[#F2994A]/50 transition cursor-pointer flex flex-col justify-between group"
        >
          <div className="w-10 h-10 bg-[#F2994A] rounded-2xl flex items-center justify-center text-white shadow-xs mb-3 group-hover:scale-105 transition-transform">
            <Music size={20} className="text-white" />
          </div>
          <div>
            <h4 className="font-bold text-[#0F3460] text-sm font-devanagari">हवेली कीर्तन</h4>
            <p className="text-[11px] text-[#1A535C]/80 font-medium">राग-रागिनी पद</p>
          </div>
        </div>

        <div
          onClick={() => {
            setActiveTab('learn');
          }}
          className="bg-[#D4AF37]/15 p-4 sm:p-5 rounded-[24px] border border-[#D4AF37]/35 hover:border-[#D4AF37]/60 transition cursor-pointer flex flex-col justify-between group"
        >
          <div className="w-10 h-10 bg-[#D4AF37] rounded-2xl flex items-center justify-center text-[#0F3460] shadow-xs mb-3 group-hover:scale-105 transition-transform">
            <MorPankhIcon size={20} className="text-[#0F3460]" />
          </div>
          <div>
            <h4 className="font-bold text-[#0F3460] text-sm font-devanagari">षोडश ग्रन्थ</h4>
            <p className="text-[11px] text-[#1A535C]/80 font-medium">श्री महाप्रभुजी उपदेश</p>
          </div>
        </div>
      </div>

      {/* 3. Daily Panchang (Tithi, Nakshatra, Auspicious Choghadiya & Pushtimarg Rituals) */}
      <DailyPanchang />

      {/* 4. Daily Shlok Widget (Cultural Card with Audio Chanting & Random Selection) */}
      <DailyShlokWidget />

      {/* 5. अध्ययन जारी रखें (Continue Learning Section) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-bold text-[#0F3460] text-sm sm:text-base font-devanagari flex items-center space-x-1.5">
            <Bookmark size={18} className="text-[#1A535C]" />
            <span>अध्ययन जारी रखें (Continue Learning)</span>
          </h3>
          <button
            onClick={() => setActiveTab('learn')}
            className="text-xs text-[#1A535C] font-bold hover:underline flex items-center space-x-0.5 cursor-pointer"
          >
            <span>सम्पूर्ण पाठ्यक्रम</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {isLoadingProgress ? (
          <ContinueLearningCardSkeleton />
        ) : lastActiveLesson ? (
          <div className="p-5 sm:p-6 rounded-[28px] bg-white border border-[#D4AF37]/30 shadow-xs space-y-4 relative overflow-hidden group hover:border-[#1A535C] transition">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#1A535C]/15 text-[#1A535C] font-bold">
                    पाठ {lastActiveLesson.lessonNumber}
                  </span>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#0F3460] font-bold">
                    {lastActiveLesson.category}
                  </span>
                  {lastActiveLesson.raga && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F2994A]/15 text-[#D35400] font-bold">
                      राग {lastActiveLesson.raga}
                    </span>
                  )}
                </div>

                <div>
                  <h4 className="text-base sm:text-lg font-bold text-[#0F3460] font-devanagari group-hover:text-[#1A535C] transition-colors">
                    {lastActiveLesson.titleDevanagari}
                  </h4>
                  <p className="text-xs text-[#1A535C] font-medium mt-0.5">
                    {lastActiveLesson.subtitle}
                  </p>
                </div>

                {/* Progress bar inside Continue Learning card */}
                <div className="pt-1 max-w-md space-y-1.5">
                  <div className="flex justify-between items-center text-[11px] font-medium text-[#2D3436]/80">
                    <span className="text-[#1A535C] font-devanagari">
                      {progress[lastActiveLesson.id]?.status === 'completed'
                        ? 'पाठ पूर्ण (पुनरावृत्ति)'
                        : 'अध्ययन प्रगति पर'}
                    </span>
                    <span className="font-mono text-[#F2994A] font-bold">
                      {Math.round(lastActiveLesson.audioDurationSeconds / 60)} मिनट
                    </span>
                  </div>
                  <div className="h-2 bg-[#E4E3E0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1A535C] rounded-full transition-all duration-300"
                      style={{
                        width: progress[lastActiveLesson.id]?.status === 'completed' ? '100%' : '55%',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-2 sm:pt-0 shrink-0">
                <button
                  onClick={() => {
                    setActiveLesson(lastActiveLesson);
                    setLessonMode('listen');
                    setActiveTab('learn');
                    playTrack({
                      id: lastActiveLesson.id,
                      title: lastActiveLesson.titleDevanagari,
                      subtitle: lastActiveLesson.subtitle,
                      audioUrl: lastActiveLesson.audioUrl,
                      durationSeconds: lastActiveLesson.audioDurationSeconds,
                      category: lastActiveLesson.category,
                      coverImage: lastActiveLesson.coverImage,
                      verses: lastActiveLesson.verses,
                      text: lastActiveLesson.devanagariText,
                      type: 'lesson',
                    });
                  }}
                  className="px-4 py-2.5 rounded-full bg-[#1A535C] hover:bg-[#133F46] text-white text-xs font-bold flex items-center space-x-1.5 shadow-xs transition cursor-pointer"
                >
                  <Headphones size={15} />
                  <span>सुनें</span>
                </button>

                <button
                  onClick={() => {
                    setActiveLesson(lastActiveLesson);
                    setLessonMode('read');
                    setActiveTab('learn');
                  }}
                  className="px-4 py-2.5 rounded-full bg-[#FDFBF7] border border-[#D4AF37]/40 text-[#0F3460] text-xs font-bold flex items-center space-x-1.5 hover:bg-[#FAF7F2] transition cursor-pointer"
                >
                  <BookOpen size={15} />
                  <span>पढ़ें</span>
                </button>

                <button
                  onClick={() => {
                    setActiveLesson(lastActiveLesson);
                    setLessonMode('listen_and_read');
                    setActiveTab('learn');
                  }}
                  className="px-4 py-2.5 rounded-full bg-[#F2994A] hover:bg-[#E08537] text-white text-xs font-bold flex items-center space-x-1.5 shadow-xs transition cursor-pointer"
                >
                  <Sparkles size={15} />
                  <span>पढ़ते हुए सुनें</span>
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* 6. आज का पाठ (Today's Paath) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-bold text-[#0F3460] text-sm sm:text-base font-devanagari flex items-center space-x-1.5">
            <Flame size={18} className="text-[#F2994A]" />
            <span>आज का पाठ (Today's Daily Recitation)</span>
          </h3>
        </div>

        <div className="p-5 rounded-[24px] bg-white border border-[#D4AF37]/25 shadow-xs space-y-3.5">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#0F3460] font-bold">
                वैष्णव दैनिक आचरण
              </span>
              <h4 className="text-base sm:text-lg font-bold text-[#0F3460] font-devanagari">
                {aajKaPaath.titleDevanagari}
              </h4>
              <p className="text-xs text-[#1A535C] font-medium">
                {aajKaPaath.subtitle}
              </p>
            </div>
          </div>

          {/* Devanagari text preview */}
          <div className="p-3.5 rounded-2xl bg-[#FDFBF7] border border-[#D4AF37]/30 font-devanagari text-xs sm:text-sm text-[#0F3460] leading-relaxed italic">
            “गङ्गे च यमुने चैव गोदावरि सरस्वति। नर्मदे सिन्धु कावेरि जलेऽस्मिन् संनिधिं कुरु॥”
          </div>

          {/* Quick Action buttons */}
          <div className="flex items-center space-x-2 pt-1">
            <button
              onClick={() => {
                setActiveLesson(aajKaPaath);
                setLessonMode('listen');
                setActiveTab('learn');
                playTrack({
                  id: aajKaPaath.id,
                  title: aajKaPaath.titleDevanagari,
                  subtitle: aajKaPaath.subtitle,
                  audioUrl: aajKaPaath.audioUrl,
                  durationSeconds: aajKaPaath.audioDurationSeconds,
                  category: aajKaPaath.category,
                  coverImage: aajKaPaath.coverImage,
                  verses: aajKaPaath.verses,
                  text: aajKaPaath.devanagariText,
                  type: 'lesson',
                });
              }}
              className="flex-1 py-2.5 rounded-full bg-[#1A535C] hover:bg-[#133F46] text-white text-xs font-bold flex items-center justify-center space-x-1.5 shadow-xs transition cursor-pointer"
            >
              <Headphones size={15} />
              <span>सुनें</span>
            </button>

            <button
              onClick={() => {
                setActiveLesson(aajKaPaath);
                setLessonMode('read');
                setActiveTab('learn');
              }}
              className="flex-1 py-2.5 rounded-full bg-[#FDFBF7] border border-[#D4AF37]/40 text-[#0F3460] text-xs font-bold flex items-center justify-center space-x-1.5 hover:bg-[#FAF7F2] transition cursor-pointer"
            >
              <BookOpen size={15} />
              <span>पढ़ें</span>
            </button>

            <button
              onClick={() => {
                setActiveLesson(aajKaPaath);
                setLessonMode('listen_and_read');
                setActiveTab('learn');
              }}
              className="flex-1 py-2.5 rounded-full bg-[#F2994A] hover:bg-[#E08537] text-white text-xs font-bold flex items-center justify-center space-x-1.5 shadow-xs transition cursor-pointer"
            >
              <Sparkles size={15} />
              <span>पढ़ते हुए सुनें</span>
            </button>
          </div>
        </div>
      </div>

      {/* 6. नित्यपाठ (Nityapaath Quick Tiles) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-bold text-[#0F3460] text-sm sm:text-base font-devanagari flex items-center space-x-1.5">
            <TilakIcon size={18} className="text-[#F2994A]" />
            <span>नित्यपाठ एवं स्तोत्र</span>
          </h3>
          <button
            onClick={() => setActiveTab('learn')}
            className="text-xs text-[#1A535C] font-bold hover:underline flex items-center space-x-0.5 cursor-pointer"
          >
            <span>सम्पूर्ण पाठ्यक्रम</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {nityaPaaths.map((lesson) => {
            const isCompleted = progress[lesson.id]?.status === 'completed';
            return (
              <div
                key={lesson.id}
                onClick={() => {
                  setActiveLesson(lesson);
                  setActiveTab('learn');
                }}
                className="p-4 rounded-[24px] bg-white border border-[#D4AF37]/25 hover:border-[#1A535C] shadow-xs hover:shadow-md transition cursor-pointer flex flex-col justify-between space-y-3 group relative overflow-hidden"
              >
                {isCompleted && (
                  <div className="absolute top-2.5 right-2.5">
                    <CheckCircle2 size={16} className="text-[#1A535C]" />
                  </div>
                )}
                <div>
                  <span className="text-[10px] text-[#1A535C]/70 font-mono font-bold">
                    पाठ {lesson.lessonNumber}
                  </span>
                  <h4 className="text-xs sm:text-sm font-bold text-[#0F3460] font-devanagari line-clamp-2 mt-0.5 group-hover:text-[#1A535C] transition-colors">
                    {lesson.titleDevanagari}
                  </h4>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-[#D4AF37]/20">
                  <span className="text-[10px] text-[#2D3436]/60 font-mono font-medium">
                    {Math.round(lesson.audioDurationSeconds / 60)} मि.
                  </span>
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
                    }}
                    className="w-8 h-8 rounded-full bg-[#FDFBF7] hover:bg-[#F2994A] hover:text-white text-[#F2994A] flex items-center justify-center transition border border-[#D4AF37]/35 shadow-2xs cursor-pointer"
                  >
                    <Play size={12} className="fill-current ml-0.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 7. कथा संसार (Katha Sansar Highlight) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-bold text-[#0F3460] text-sm sm:text-base font-devanagari flex items-center space-x-1.5">
            <Sparkles size={18} className="text-[#F78FB3]" />
            <span>कथा संसार (Devotional Stories)</span>
          </h3>
          <button
            onClick={() => setActiveTab('katha')}
            className="text-xs text-[#1A535C] font-bold hover:underline flex items-center space-x-0.5 cursor-pointer"
          >
            <span>सभी कथाएँ</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {featuredKathas.map((katha) => (
            <div
              key={katha.id}
              onClick={() => {
                setActiveStory(katha);
                setActiveTab('katha');
              }}
              className="rounded-[24px] bg-white border border-[#D4AF37]/25 hover:border-[#F78FB3] shadow-xs hover:shadow-md transition cursor-pointer overflow-hidden flex flex-col justify-between group"
            >
              <div className="h-32 bg-[#0F3460] overflow-hidden relative">
                <img
                  src={katha.coverArtwork}
                  alt={katha.titleDevanagari}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#0F3460]/85 backdrop-blur-md text-[10px] font-bold text-[#FDFBF7] border border-[#D4AF37]/30">
                  {katha.categoryTitle}
                </div>
              </div>

              <div className="p-4 space-y-1.5">
                <h4 className="font-bold text-xs sm:text-sm text-[#0F3460] font-devanagari line-clamp-1 group-hover:text-[#F2994A] transition-colors">
                  {katha.titleDevanagari}
                </h4>
                <p className="text-[11px] text-[#2D3436]/70 line-clamp-2 leading-relaxed font-medium">
                  {katha.subtitle}
                </p>
                <div className="flex items-center justify-between text-[10px] text-[#1A535C] pt-1">
                  <span className="font-mono font-medium">{katha.ageGroup}</span>
                  <span className="font-bold text-[#1A535C] group-hover:text-[#F2994A] transition-colors">कहानी पढ़ें व सुनें →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 8. कीर्तन संग्रह (Kirtan Sangraha) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-bold text-[#0F3460] text-sm sm:text-base font-devanagari flex items-center space-x-1.5">
            <Music size={18} className="text-[#1A535C]" />
            <span>हवेली कीर्तन संग्रह (Kirtan Collection)</span>
          </h3>
          <button
            onClick={() => setActiveTab('listen')}
            className="text-xs text-[#1A535C] font-bold hover:underline flex items-center space-x-0.5 cursor-pointer"
          >
            <span>सभी कीर्तन</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="space-y-2.5">
          {kirtanItems.map((kirtan) => (
            <div
              key={kirtan.id}
              onClick={() => {
                playTrack({
                  id: kirtan.id,
                  title: kirtan.titleDevanagari,
                  subtitle: kirtan.subtitle,
                  audioUrl: kirtan.audioUrl,
                  durationSeconds: kirtan.audioDurationSeconds,
                  category: kirtan.category,
                  coverImage: kirtan.coverImage,
                  raga: kirtan.raga,
                  verses: kirtan.verses,
                  text: kirtan.devanagariText,
                  type: 'kirtan',
                });
              }}
              className="p-3.5 rounded-[24px] bg-white border border-[#D4AF37]/25 hover:border-[#1A535C] shadow-xs hover:shadow-md transition cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center space-x-3.5 min-w-0 pr-2">
                <div className="w-11 h-11 rounded-2xl bg-[#1A535C]/10 text-[#1A535C] flex items-center justify-center shrink-0 border border-[#1A535C]/20">
                  <Music size={18} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-xs sm:text-sm font-bold text-[#0F3460] font-devanagari truncate group-hover:text-[#1A535C] transition-colors">
                      {kirtan.titleDevanagari}
                    </h4>
                    {kirtan.raga && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D4AF37]/15 text-[#8A6707] font-bold">
                        {kirtan.raga}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#2D3436]/70 truncate mt-0.5 font-medium">
                    {kirtan.subtitle || kirtan.occasion}
                  </p>
                </div>
              </div>

              <div className="w-9 h-9 rounded-full bg-[#F2994A]/10 text-[#F2994A] group-hover:bg-[#F2994A] group-hover:text-white flex items-center justify-center transition shrink-0 shadow-2xs">
                <Play size={14} className="fill-current ml-0.5" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Decorative Bottom Pitchwai Border */}
      <PichwaiBorderDivider className="pt-2" />
    </div>
  );
};
