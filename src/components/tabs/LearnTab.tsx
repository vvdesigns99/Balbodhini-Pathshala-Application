import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Play,
  Search,
  Filter,
  Layers,
  ChevronRight,
  Headphones,
  Sparkles,
  Award,
  HelpCircle,
  Volume2,
} from 'lucide-react';
import { LESSON_SECTIONS } from '../../data/curriculumData';
import { LessonDetailView } from '../views/LessonDetailView';
import { ShlokQuizView } from '../views/ShlokQuizView';
import { TilakIcon, MorPankhIcon, LotusIcon } from '../common/DevotionalMotif';
import { LearningProgress } from '../../types';

export const LearnTab: React.FC = () => {
  const {
    activeLesson,
    setActiveLesson,
    lessons,
    progress,
    playTrack,
    setLessonMode,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'curriculum' | 'quiz'>('curriculum');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('all');

  // If a lesson is active, render the lesson detail view
  if (activeLesson) {
    return <LessonDetailView />;
  }

  // If quiz is active, render ShlokQuizView
  if (activeSubTab === 'quiz') {
    return (
      <div className="space-y-4 pb-28">
        <ShlokQuizView onBackToCurriculum={() => setActiveSubTab('curriculum')} />
      </div>
    );
  }

  // Filter lessons by section
  const filteredLessons =
    selectedSectionId === 'all'
      ? lessons
      : lessons.filter((l) => l.sectionId === selectedSectionId);

  // Completed count
  const completedCount = (Object.values(progress) as LearningProgress[]).filter(
    (p) => p && p.status === 'completed'
  ).length;

  return (
    <div className="space-y-5 pb-28 animate-in fade-in duration-150">
      {/* Top SubTab Navigation: Curriculum vs Shlok Quiz */}
      <div className="flex items-center p-1.5 rounded-[22px] bg-[#F4F1EA] border border-[#D4AF37]/30 shadow-2xs">
        <button
          onClick={() => setActiveSubTab('curriculum')}
          className={`flex-1 py-2.5 px-3 rounded-[18px] text-xs sm:text-sm font-bold transition flex items-center justify-center space-x-2 cursor-pointer font-devanagari ${
            activeSubTab === 'curriculum'
              ? 'bg-[#0F3460] text-white shadow-sm'
              : 'text-[#0F3460] hover:text-[#1A535C]'
          }`}
        >
          <BookOpen size={16} />
          <span>सम्पूर्ण पाठ्यक्रम (३० पाठ)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('quiz')}
          className={`flex-1 py-2.5 px-3 rounded-[18px] text-xs sm:text-sm font-bold transition flex items-center justify-center space-x-2 cursor-pointer font-devanagari relative ${
            activeSubTab === 'quiz'
              ? 'bg-[#F2994A] text-white shadow-sm'
              : 'text-[#0F3460] hover:text-[#F2994A]'
          }`}
        >
          <Volume2 size={16} />
          <span>श्लोक प्रश्नोत्तरी (Audio Quiz)</span>
          <span className="hidden sm:inline-block px-1.5 py-0.2 rounded-full bg-white/20 text-[10px] font-mono">
            नया
          </span>
        </button>
      </div>

      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-[32px] bg-white text-[#0F3460] border border-[#D4AF37]/25 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 opacity-10 bg-[#1A535C] rounded-bl-full pointer-events-none" />

        <div className="space-y-1 relative z-10">
          <div className="flex items-center space-x-1.5 text-xs text-[#F2994A] font-bold">
            <TilakIcon size={14} className="text-[#F2994A]" />
            <span className="font-devanagari tracking-wider uppercase">पुष्टिमार्ग सम्पूर्ण पाठ्यक्रम</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-devanagari text-[#0F3460]">
            बाल संस्कार एवं नित्यपाठ विद्या
          </h2>
          <p className="text-xs sm:text-sm text-[#1A535C] font-medium">
            कुल ३० प्रमाणित पाठ, स्तोत्र, आचरण, धोळ एवं कीर्तन
          </p>
        </div>

        {/* Progress Badge */}
        <div className="px-5 py-2.5 rounded-[20px] bg-[#FDFBF7] border border-[#D4AF37]/35 text-center shrink-0 shadow-2xs relative z-10">
          <span className="text-[10px] text-[#1A535C] uppercase tracking-wider block font-bold">
            अध्ययन प्रगति
          </span>
          <span className="text-base sm:text-lg font-bold text-[#F2994A] font-mono">
            {completedCount} / {lessons.length} पूर्ण
          </span>
        </div>
      </div>

      {/* Interactive Shlok Quiz Spotlight Card */}
      <div className="p-4 sm:p-5 rounded-[26px] bg-gradient-to-r from-[#0F3460] via-[#1A535C] to-[#0B6E64] text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#D4AF37]/40 relative overflow-hidden">
        <div className="flex items-center space-x-3.5 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-[#D4AF37]/40 text-[#D4AF37] shrink-0">
            <Award size={24} />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center space-x-1.5">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F2994A] text-white font-bold uppercase tracking-wider">
                स्मृति एवं श्रवण परीक्षा
              </span>
              <span className="text-xs text-[#D4AF37] font-bold font-devanagari">
                ऑडियो श्लोक क्विज
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold font-devanagari text-white">
              ऑडियो श्लोक सुनकर सही पाठ पहचानें
            </h3>
            <p className="text-[11px] text-white/80 font-devanagari">
              यमुनाष्टकम्, मधुराष्टकम्, मंगलाचरण व षोडश ग्रन्थों की कंठस्थ परीक्षा
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveSubTab('quiz')}
          className="px-5 py-2.5 rounded-full bg-[#F2994A] hover:bg-[#E08537] text-white text-xs font-bold font-devanagari transition flex items-center justify-center space-x-1.5 shadow-md shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <span>प्रश्नोत्तरी प्रारम्भ करें</span>
          <ChevronRight size={15} />
        </button>
      </div>

      {/* Section Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs no-scrollbar">
        <button
          onClick={() => setSelectedSectionId('all')}
          className={`px-4 py-2 rounded-full font-bold transition whitespace-nowrap cursor-pointer ${
            selectedSectionId === 'all'
              ? 'bg-[#0F3460] text-[#FDFBF7] shadow-sm'
              : 'bg-white border border-[#D4AF37]/30 text-[#0F3460] hover:bg-[#FDFBF7]'
          }`}
        >
          सम्पूर्ण (सभी ३०)
        </button>

        {LESSON_SECTIONS.map((sec) => (
          <button
            key={sec.id}
            onClick={() => setSelectedSectionId(sec.id)}
            className={`px-4 py-2 rounded-full font-bold transition whitespace-nowrap cursor-pointer font-devanagari ${
              selectedSectionId === sec.id
                ? 'bg-[#1A535C] text-white shadow-sm'
                : 'bg-white border border-[#D4AF37]/30 text-[#0F3460] hover:bg-[#FDFBF7]'
            }`}
          >
            {sec.title}
          </button>
        ))}
      </div>

      {/* Lessons List */}
      <div className="space-y-3">
        {filteredLessons.map((lesson) => {
          const lessonProgress = progress[lesson.id]?.status || 'not_started';
          const isDone = lessonProgress === 'completed';
          const isLearning = lessonProgress === 'learning';

          return (
            <div
              key={lesson.id}
              onClick={() => {
                setActiveLesson(lesson);
                setLessonMode('listen_and_read');
              }}
              className={`p-4 sm:p-5 rounded-[24px] border transition cursor-pointer shadow-xs hover:shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 group bg-white ${
                isDone
                  ? 'border-[#1A535C]/50 hover:border-[#1A535C]'
                  : isLearning
                  ? 'border-[#F2994A]/50 hover:border-[#F2994A]'
                  : 'border-[#D4AF37]/25 hover:border-[#0F3460]'
              }`}
            >
              {/* Left: Info */}
              <div className="flex items-start space-x-3.5 min-w-0 pr-2">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border text-sm font-bold font-mono shadow-2xs mt-0.5 ${
                    isDone
                      ? 'bg-[#1A535C] text-white border-[#1A535C]'
                      : isLearning
                      ? 'bg-[#F2994A] text-[#0F3460] border-[#F2994A]'
                      : 'bg-[#FDFBF7] text-[#0F3460] border-[#D4AF37]/35 group-hover:border-[#0F3460]'
                  }`}
                >
                  {isDone ? <CheckCircle2 size={20} /> : lesson.lessonNumber}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D4AF37]/15 text-[#8A6707] font-bold">
                      {lesson.sectionTitle}
                    </span>
                    {isDone && (
                      <span className="text-[10px] text-[#1A535C] font-bold flex items-center space-x-0.5">
                        <CheckCircle2 size={12} />
                        <span>पूर्ण</span>
                      </span>
                    )}
                    {isLearning && (
                      <span className="text-[10px] text-[#F2994A] font-bold">
                        • प्रगति पर
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-[#0F3460] font-devanagari truncate mt-1 group-hover:text-[#1A535C] transition-colors">
                    {lesson.titleDevanagari}
                  </h3>

                  <p className="text-xs text-[#2D3436]/70 truncate mt-0.5 font-medium">
                    {lesson.subtitle || lesson.hindiTranslation}
                  </p>
                </div>
              </div>

              {/* Right: Actions */}
              <div className="flex items-center space-x-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#D4AF37]/20 justify-between sm:justify-end">
                <span className="text-xs text-[#2D3436]/60 font-mono font-medium">
                  {Math.round(lesson.audioDurationSeconds / 60)} मि.
                </span>

                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveLesson(lesson);
                      setLessonMode('listen');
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
                    className="p-2 rounded-full bg-[#1A535C]/10 text-[#1A535C] hover:bg-[#1A535C] hover:text-white transition cursor-pointer"
                    title="सुनें"
                  >
                    <Headphones size={16} />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveLesson(lesson);
                      setLessonMode('read');
                    }}
                    className="p-2 rounded-full bg-[#FDFBF7] text-[#0F3460] border border-[#D4AF37]/30 hover:bg-[#0F3460] hover:text-white transition cursor-pointer"
                    title="पढ़ें"
                  >
                    <BookOpen size={16} />
                  </button>

                  <button
                    onClick={() => {
                      setActiveLesson(lesson);
                      setLessonMode('listen_and_read');
                    }}
                    className="px-4 py-1.5 rounded-full bg-[#F2994A] hover:bg-[#E08537] text-white text-xs font-bold transition flex items-center space-x-1 shadow-2xs cursor-pointer"
                  >
                    <span>अभ्यास</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
