import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Sparkles,
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronRight,
  ArrowLeft,
  Flame,
  Music,
  BookOpen,
  Filter,
  Check,
  Trophy,
  Share2,
  RefreshCw,
  Sliders,
  Sparkle,
} from 'lucide-react';
import {
  SHLOK_QUIZ_QUESTIONS,
} from '../../data/shlokQuizData';
import {
  ShlokQuizQuestion,
  ShlokQuizOption,
  ShlokQuizMode,
  ShlokQuizDifficulty,
  VoicePersona,
} from '../../types';
import { devotionalAudioEngine, VOICE_OPTIONS } from '../../utils/audioEngine';
import { TilakIcon, LotusIcon, MorPankhIcon } from '../common/DevotionalMotif';
import confetti from 'canvas-confetti';

interface ShlokQuizViewProps {
  onBackToCurriculum?: () => void;
}

export const ShlokQuizView: React.FC<ShlokQuizViewProps> = ({ onBackToCurriculum }) => {
  const { voicePersona, setVoicePersona, isTanpuraActive, toggleTanpura } = useApp();

  // Mode and difficulty filters
  const [selectedMode, setSelectedMode] = useState<ShlokQuizMode>('mixed');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | ShlokQuizDifficulty>('all');

  // Quiz active session state
  const [questionList, setQuestionList] = useState<ShlokQuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  // Audio Playback state
  const [isPlayingSnippet, setIsPlayingSnippet] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [selectedVoice, setSelectedVoice] = useState<VoicePersona>(voicePersona || 'didi');

  // Session Statistics
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [earnedCoins, setEarnedCoins] = useState(0);
  const [isQuizCompleted, setIsQuizCompleted] = useState(false);
  const [answersHistory, setAnswersHistory] = useState<{
    question: ShlokQuizQuestion;
    selectedOption: ShlokQuizOption | undefined;
    isCorrect: boolean;
  }[]>([]);

  // Stop audio on unmount or question change
  useEffect(() => {
    return () => {
      devotionalAudioEngine.stopSpeaking();
    };
  }, []);

  // Initialize or restart quiz session
  const initializeQuiz = useCallback(() => {
    devotionalAudioEngine.stopSpeaking();
    setIsPlayingSnippet(false);

    let filtered = [...SHLOK_QUIZ_QUESTIONS];
    if (selectedMode !== 'mixed') {
      filtered = filtered.filter((q) => q.type === selectedMode);
    }
    if (selectedDifficulty !== 'all') {
      filtered = filtered.filter((q) => q.difficulty === selectedDifficulty);
    }

    // Shuffle questions
    const shuffled = [...filtered].sort(() => Math.random() - 0.5);
    const finalSet = shuffled.slice(0, 5); // 5 questions per round

    setQuestionList(finalSet);
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setIsAnswerSubmitted(false);
    setShowHint(false);
    setShowExplanation(false);
    setScore(0);
    setStreak(0);
    setEarnedCoins(0);
    setIsQuizCompleted(false);
    setAnswersHistory([]);
  }, [selectedMode, selectedDifficulty]);

  useEffect(() => {
    initializeQuiz();
  }, [initializeQuiz]);

  const currentQuestion = questionList[currentIndex];

  // Play audio snippet
  const handlePlayAudioSnippet = () => {
    if (!currentQuestion) return;

    if (isPlayingSnippet) {
      devotionalAudioEngine.stopSpeaking();
      setIsPlayingSnippet(false);
      return;
    }

    setIsPlayingSnippet(true);
    devotionalAudioEngine.speakDevanagari(
      currentQuestion.audioPromptText,
      selectedVoice,
      playbackSpeed,
      'paath_shloka',
      () => {
        setIsPlayingSnippet(false);
      }
    );
  };

  // Auto-play snippet on new question if desired
  useEffect(() => {
    if (currentQuestion && !isQuizCompleted) {
      // Small timeout to allow render
      const timer = setTimeout(() => {
        handlePlayAudioSnippet();
      }, 350);
      return () => {
        clearTimeout(timer);
        devotionalAudioEngine.stopSpeaking();
        setIsPlayingSnippet(false);
      };
    }
  }, [currentIndex, currentQuestion]);

  // Handle Option Click
  const handleOptionSelect = (option: ShlokQuizOption) => {
    if (isAnswerSubmitted || !currentQuestion) return;

    devotionalAudioEngine.stopSpeaking();
    setIsPlayingSnippet(false);

    setSelectedOptionId(option.id);
    setIsAnswerSubmitted(true);

    const isCorrect = option.id === currentQuestion.correctOptionId;

    if (isCorrect) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > bestStreak) setBestStreak(newStreak);
      const points = 10 + (newStreak >= 3 ? 5 : 0);
      setScore((prev) => prev + 1);
      setEarnedCoins((prev) => prev + points);

      // Play soft temple bell chime
      devotionalAudioEngine.playTempleBellChime();

      // Confetti on milestone streaks
      if (newStreak % 3 === 0) {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#D4AF37', '#F2994A', '#0B6E64', '#FFFFFF'],
        });
      }
    } else {
      setStreak(0);
    }

    setAnswersHistory((prev) => [
      ...prev,
      {
        question: currentQuestion,
        selectedOption: option,
        isCorrect,
      },
    ]);
  };

  // Next Question or Finish
  const handleNextQuestion = () => {
    devotionalAudioEngine.stopSpeaking();
    setIsPlayingSnippet(false);

    if (currentIndex < questionList.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOptionId(null);
      setIsAnswerSubmitted(false);
      setShowHint(false);
      setShowExplanation(false);
    } else {
      // Quiz complete!
      setIsQuizCompleted(true);
      if (score >= Math.floor(questionList.length * 0.7)) {
        confetti({
          particleCount: 80,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#D4AF37', '#F2994A', '#1A535C', '#E0A96D'],
        });
      }
    }
  };

  if (!currentQuestion && !isQuizCompleted) {
    return (
      <div className="p-8 text-center bg-white rounded-[28px] border border-[#D4AF37]/30 space-y-4">
        <LotusIcon size={40} className="mx-auto text-[#D4AF37]" />
        <h3 className="text-lg font-bold font-devanagari text-[#0F3460]">
          इस श्रेणी में कोई प्रश्न उपलब्ध नहीं है
        </h3>
        <p className="text-xs text-[#1A535C]">कृपया अन्य स्तर या श्रेणी का चयन करें।</p>
        <button
          onClick={() => {
            setSelectedMode('mixed');
            setSelectedDifficulty('all');
          }}
          className="px-5 py-2 rounded-full bg-[#0F3460] text-white text-xs font-bold font-devanagari cursor-pointer"
        >
          सभी प्रश्न देखें
        </button>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // COMPLETED SUMMARY VIEW
  // ---------------------------------------------------------------------------
  if (isQuizCompleted) {
    const totalQuestions = questionList.length;
    const percentage = Math.round((score / (totalQuestions || 1)) * 100);
    const isPerfect = percentage === 100;
    const isHigh = percentage >= 70;

    let badgeTitle = 'श्लोक जिज्ञासु';
    let badgeSubtitle = 'शुभ प्रयास! नित्य अभ्यास से कंठस्थ ज्ञान दृढ़ होता है।';
    if (isPerfect) {
      badgeTitle = 'परम प्रवीण श्लोक विशारद';
      badgeSubtitle = 'अद्भुत! आपने सभी श्लोकों के शुद्ध पाठ की सटीक पहचान की है।';
    } else if (isHigh) {
      badgeTitle = 'पुष्टिमार्ग श्लोक साधक';
      badgeSubtitle = 'उत्तम अभ्यास! आपकी श्रवण एवं श्लोक पहचान क्षमता अत्यंत उत्तम है।';
    }

    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        {/* Results Header Card */}
        <div className="p-6 sm:p-8 rounded-[32px] bg-gradient-to-br from-[#0F3460] via-[#1A535C] to-[#0B6E64] text-white border border-[#D4AF37]/40 shadow-xl relative overflow-hidden text-center space-y-4">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="inline-flex items-center justify-center p-3.5 bg-white/10 backdrop-blur-md rounded-2xl border border-[#D4AF37]/40 text-[#D4AF37] shadow-md">
            <Trophy size={36} />
          </div>

          <div className="space-y-1">
            <span className="text-xs uppercase font-bold tracking-widest text-[#D4AF37] font-devanagari">
              प्रश्नोत्तरी परिणाम • Quiz Result
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-devanagari text-[#FDFBF7]">
              {badgeTitle}
            </h2>
            <p className="text-xs sm:text-sm text-white/80 max-w-md mx-auto font-devanagari">
              {badgeSubtitle}
            </p>
          </div>

          {/* Score Meters */}
          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-2">
            <div className="p-3 rounded-2xl bg-white/10 border border-white/15">
              <span className="text-[10px] text-white/70 block font-devanagari">अंक प्राप्तांक</span>
              <span className="text-xl sm:text-2xl font-bold font-mono text-[#D4AF37]">
                {score} / {totalQuestions}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 border border-white/15">
              <span className="text-[10px] text-white/70 block font-devanagari">सटीकता दर</span>
              <span className="text-xl sm:text-2xl font-bold font-mono text-emerald-300">
                {percentage}%
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 border border-white/15">
              <span className="text-[10px] text-white/70 block font-devanagari">प्रसाद सिक्के</span>
              <span className="text-xl sm:text-2xl font-bold font-mono text-[#F2994A]">
                +{earnedCoins}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <button
              onClick={initializeQuiz}
              className="px-6 py-2.5 rounded-full bg-[#F2994A] hover:bg-[#E08537] text-white font-bold text-xs sm:text-sm transition flex items-center space-x-2 shadow-md cursor-pointer font-devanagari"
            >
              <RefreshCw size={16} />
              <span>पुनः नया अभ्यास करें</span>
            </button>

            {onBackToCurriculum && (
              <button
                onClick={onBackToCurriculum}
                className="px-6 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/20 font-bold text-xs sm:text-sm transition flex items-center space-x-2 cursor-pointer font-devanagari"
              >
                <ArrowLeft size={16} />
                <span>पाठ्यक्रम पर लौटें</span>
              </button>
            )}
          </div>
        </div>

        {/* Detailed Question Review */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm sm:text-base font-bold font-devanagari text-[#0F3460] flex items-center space-x-2">
              <BookOpen size={16} className="text-[#F2994A]" />
              <span>प्रश्नों की समीक्षा एवं शुद्ध पाठ (Review & Answers)</span>
            </h3>
            <span className="text-xs text-[#1A535C] font-bold">
              कुल {answersHistory.length} प्रश्न
            </span>
          </div>

          <div className="space-y-3">
            {answersHistory.map((item, idx) => {
              const q = item.question;
              const correctOpt = q.options.find((o) => o.id === q.correctOptionId);

              return (
                <div
                  key={q.id || idx}
                  className={`p-4 sm:p-5 rounded-[24px] border bg-white shadow-2xs space-y-3 transition ${
                    item.isCorrect
                      ? 'border-emerald-500/30 bg-emerald-50/20'
                      : 'border-rose-500/30 bg-rose-50/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${
                          item.isCorrect ? 'bg-emerald-600' : 'bg-rose-500'
                        }`}
                      >
                        {item.isCorrect ? <Check size={14} /> : '✕'}
                      </span>
                      <span className="text-xs font-bold font-mono text-[#0F3460]">
                        प्रश्न {idx + 1}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D4AF37]/15 text-[#8A6707] font-bold">
                        {q.scripture}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        devotionalAudioEngine.speakDevanagari(
                          q.audioPromptText,
                          selectedVoice,
                          1.0,
                          'paath_shloka'
                        );
                      }}
                      className="p-1.5 rounded-full bg-[#1A535C]/10 text-[#1A535C] hover:bg-[#1A535C] hover:text-white transition cursor-pointer"
                      title="उच्चारण पुनः सुनें"
                    >
                      <Volume2 size={14} />
                    </button>
                  </div>

                  {/* Audio Prompt text */}
                  <div className="p-2.5 rounded-xl bg-[#FDFBF7] border border-[#D4AF37]/20 text-xs font-devanagari text-[#0F3460] font-semibold">
                    <span className="text-[10px] text-[#F2994A] block uppercase font-bold">
                      श्रवण ऑडियो पाठ:
                    </span>
                    {q.audioPromptText}
                  </div>

                  {/* Correct answer text */}
                  <div className="text-xs font-devanagari space-y-1">
                    <div className="flex items-baseline space-x-1.5 text-emerald-800 font-bold">
                      <CheckCircle2 size={14} className="shrink-0 text-emerald-600 mt-0.5" />
                      <span>शुद्ध पाठ: {correctOpt?.textDevanagari}</span>
                    </div>
                    {item.selectedOption && !item.isCorrect && (
                      <div className="flex items-baseline space-x-1.5 text-rose-700">
                        <XCircle size={14} className="shrink-0 text-rose-500 mt-0.5" />
                        <span>आपका चयन: {item.selectedOption.textDevanagari}</span>
                      </div>
                    )}
                    <p className="text-[11px] text-[#2D3436]/80 pt-1 border-t border-[#D4AF37]/20 leading-relaxed">
                      <strong className="text-[#0F3460]">सरल अर्थ:</strong> {q.hindiMeaning}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // ACTIVE QUIZ INTERFACE
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-5 animate-in fade-in duration-150">
      {/* Header Banner & Navigation Controls */}
      <div className="p-5 sm:p-6 rounded-[32px] bg-white border border-[#D4AF37]/30 shadow-md relative overflow-hidden space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1 text-xs text-[#F2994A] font-bold font-devanagari">
                <TilakIcon size={14} className="text-[#F2994A]" />
                <span>श्रवण एवं श्लोक पहचान परीक्षा</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#1A535C]/10 text-[#1A535C] font-bold">
                Interactive Shlok Quiz
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-devanagari text-[#0F3460]">
              दिव्य श्लोक श्रवण प्रश्नोत्तरी
            </h2>
            <p className="text-xs text-[#1A535C] font-medium">
              ऑडियो सुनें, शुद्ध संस्कृत छंद पहचानें एवं पुष्टिमार्गीय ज्ञान परखें
            </p>
          </div>

          {/* Top Controls: Voice Selector & Tanpura */}
          <div className="flex items-center flex-wrap gap-2 shrink-0">
            {/* Voice Dropdown */}
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-[#FDFBF7] border border-[#D4AF37]/30 text-xs text-[#0F3460] font-bold">
              <Volume2 size={14} className="text-[#F2994A]" />
              <select
                value={selectedVoice}
                onChange={(e) => {
                  const newVoice = e.target.value as VoicePersona;
                  setSelectedVoice(newVoice);
                  setVoicePersona(newVoice);
                  devotionalAudioEngine.setVoicePersona(newVoice);
                  if (currentQuestion) {
                    setIsPlayingSnippet(true);
                    devotionalAudioEngine.speakDevanagari(
                      currentQuestion.audioPromptText,
                      newVoice,
                      playbackSpeed,
                      'paath_shloka',
                      () => setIsPlayingSnippet(false)
                    );
                  } else {
                    devotionalAudioEngine.testVoiceSample(newVoice);
                  }
                }}
                className="bg-transparent outline-none cursor-pointer text-xs font-devanagari font-bold text-[#0F3460]"
              >
                {VOICE_OPTIONS.filter((v) => ['vaani', 'meera', 'madhav', 'keshav'].includes(v.id)).map((v) => (
                  <option key={v.id} value={v.id} className="text-[#0F3460] bg-white">
                    {v.gender === 'female' ? '🌸' : '🕉️'} {v.hindiName} ({v.gender === 'female' ? 'महिला' : 'पुरुष'})
                  </option>
                ))}
              </select>
            </div>

            {/* Tanpura drone button */}
            <button
              onClick={toggleTanpura}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer font-devanagari ${
                isTanpuraActive
                  ? 'bg-[#1A535C] text-white shadow-xs'
                  : 'bg-[#FDFBF7] text-[#0F3460] border border-[#D4AF37]/30 hover:bg-[#FDFBF7]'
              }`}
              title="तानपुरा संगत"
            >
              <Music size={13} />
              <span>तानपुरा {isTanpuraActive ? 'चालू' : 'बंद'}</span>
            </button>

            {onBackToCurriculum && (
              <button
                onClick={onBackToCurriculum}
                className="p-1.5 rounded-full bg-[#FDFBF7] text-[#0F3460] border border-[#D4AF37]/30 hover:bg-[#0F3460] hover:text-white transition cursor-pointer"
                title="पाठ्यक्रम पर लौटें"
              >
                <ArrowLeft size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Mode Filter Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pt-1 no-scrollbar text-xs">
          <button
            onClick={() => setSelectedMode('mixed')}
            className={`px-3.5 py-1.5 rounded-full font-bold transition whitespace-nowrap cursor-pointer font-devanagari ${
              selectedMode === 'mixed'
                ? 'bg-[#0F3460] text-white shadow-xs'
                : 'bg-[#FDFBF7] border border-[#D4AF37]/30 text-[#0F3460] hover:bg-white'
            }`}
          >
            मिश्रित परीक्षा (सभी)
          </button>
          <button
            onClick={() => setSelectedMode('identify_shlok')}
            className={`px-3.5 py-1.5 rounded-full font-bold transition whitespace-nowrap cursor-pointer font-devanagari ${
              selectedMode === 'identify_shlok'
                ? 'bg-[#1A535C] text-white shadow-xs'
                : 'bg-[#FDFBF7] border border-[#D4AF37]/30 text-[#0F3460] hover:bg-white'
            }`}
          >
            श्लोक पहचान
          </button>
          <button
            onClick={() => setSelectedMode('complete_line')}
            className={`px-3.5 py-1.5 rounded-full font-bold transition whitespace-nowrap cursor-pointer font-devanagari ${
              selectedMode === 'complete_line'
                ? 'bg-[#1A535C] text-white shadow-xs'
                : 'bg-[#FDFBF7] border border-[#D4AF37]/30 text-[#0F3460] hover:bg-white'
            }`}
          >
            चरण पूर्ति
          </button>
          <button
            onClick={() => setSelectedMode('scripture_deity')}
            className={`px-3.5 py-1.5 rounded-full font-bold transition whitespace-nowrap cursor-pointer font-devanagari ${
              selectedMode === 'scripture_deity'
                ? 'bg-[#1A535C] text-white shadow-xs'
                : 'bg-[#FDFBF7] border border-[#D4AF37]/30 text-[#0F3460] hover:bg-white'
            }`}
          >
            ग्रन्थ एवं विषय
          </button>
        </div>
      </div>

      {/* Quiz Progress & Score Bar */}
      <div className="flex items-center justify-between px-2 text-xs font-bold text-[#0F3460]">
        <div className="flex items-center space-x-2">
          <span className="font-mono bg-[#0F3460] text-white px-2.5 py-0.5 rounded-full text-[11px]">
            प्रश्न {currentIndex + 1} / {questionList.length}
          </span>
          <span className="text-[#1A535C] font-devanagari">
            {currentQuestion.scripture}
          </span>
        </div>

        <div className="flex items-center space-x-3">
          {streak > 1 && (
            <span className="flex items-center space-x-1 text-[#F2994A] bg-[#F2994A]/10 px-2 py-0.5 rounded-full font-mono text-[11px] animate-pulse">
              <Flame size={13} className="text-[#F2994A]" />
              <span>{streak}x Streak</span>
            </span>
          )}
          <span className="text-[#8A6707] font-mono">
            अंक: {score}
          </span>
        </div>
      </div>

      {/* Active Question Card */}
      <div className="p-5 sm:p-7 rounded-[32px] bg-white border border-[#D4AF37]/35 shadow-lg space-y-5 relative">
        {/* Audio Snippet Reciter Card */}
        <div className="p-4 sm:p-5 rounded-[24px] bg-gradient-to-r from-[#0F3460] to-[#1A535C] text-white shadow-md space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="p-1 rounded-md bg-white/10 text-[#D4AF37]">
                <Volume2 size={16} />
              </span>
              <span className="text-xs font-bold font-devanagari text-[#D4AF37]">
                {currentQuestion.audioSnippetLabel}
              </span>
            </div>

            {/* Speed Toggle */}
            <div className="flex items-center space-x-1 bg-white/10 rounded-full p-0.5 text-[10px] font-mono">
              {[0.75, 1.0, 1.25].map((spd) => (
                <button
                  key={spd}
                  onClick={() => {
                    setPlaybackSpeed(spd);
                    if (isPlayingSnippet) {
                      handlePlayAudioSnippet();
                    }
                  }}
                  className={`px-2 py-0.5 rounded-full font-bold cursor-pointer transition ${
                    playbackSpeed === spd
                      ? 'bg-[#F2994A] text-white shadow-xs'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {/* Big Audio Play Button with Live Waveform Animation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="flex items-center space-x-3.5">
              <button
                onClick={handlePlayAudioSnippet}
                className={`w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-white transition transform active:scale-95 shadow-md cursor-pointer shrink-0 ${
                  isPlayingSnippet
                    ? 'bg-[#F2994A] ring-4 ring-[#F2994A]/30'
                    : 'bg-[#D4AF37] hover:bg-[#C29E2F] text-[#0F3460]'
                }`}
                title={isPlayingSnippet ? 'रोकें' : 'उच्चारण श्रवण करें'}
              >
                {isPlayingSnippet ? (
                  <VolumeX size={24} className="text-white" />
                ) : (
                  <Play size={24} className="ml-1 text-[#0F3460]" />
                )}
              </button>

              <div className="space-y-0.5">
                <span className="text-xs sm:text-sm font-bold font-devanagari block text-[#FDFBF7]">
                  {isPlayingSnippet ? 'श्लोक गान चल रहा है...' : 'ऑडियो श्लोक सुनें (Play Snippet)'}
                </span>
                <span className="text-[11px] text-white/70 font-devanagari">
                  स्वर: {VOICE_OPTIONS.find((v) => v.id === selectedVoice)?.hindiName || 'मीरा दीदी'}
                </span>
              </div>
            </div>

            {/* Visualizer bars */}
            <div className="flex items-center space-x-1 self-center sm:self-auto h-7 px-3 py-1 bg-white/10 rounded-full">
              {[40, 75, 100, 60, 90, 50, 80, 45, 95, 65, 30].map((h, i) => (
                <div
                  key={i}
                  className={`w-1 rounded-full transition-all duration-200 ${
                    isPlayingSnippet ? 'bg-[#D4AF37] animate-pulse' : 'bg-white/30'
                  }`}
                  style={{
                    height: isPlayingSnippet ? `${Math.max(20, (h * (i % 2 === 0 ? 1 : 0.7)))}%` : '25%',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Question Prompt */}
        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-bold font-devanagari text-[#0F3460] leading-snug">
            {currentQuestion.questionPromptDevanagari}
          </h3>
          {currentQuestion.questionPromptEnglish && (
            <p className="text-xs text-[#1A535C]/80 font-medium">
              {currentQuestion.questionPromptEnglish}
            </p>
          )}
        </div>

        {/* Options List */}
        <div className="space-y-2.5">
          {currentQuestion.options.map((option, optIdx) => {
            const letterBadge = ['क', 'ख', 'ग', 'घ'][optIdx] || `${optIdx + 1}`;
            const isSelected = selectedOptionId === option.id;
            const isCorrectOption = option.id === currentQuestion.correctOptionId;

            let cardStyle =
              'bg-[#FDFBF7] border-[#D4AF37]/30 hover:border-[#0F3460] hover:bg-white text-[#0F3460]';
            let badgeStyle = 'bg-[#0F3460]/10 text-[#0F3460]';

            if (isAnswerSubmitted) {
              if (isCorrectOption) {
                cardStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-xs ring-1 ring-emerald-400';
                badgeStyle = 'bg-emerald-600 text-white';
              } else if (isSelected && !isCorrectOption) {
                cardStyle = 'bg-rose-50 border-rose-400 text-rose-950 shadow-xs';
                badgeStyle = 'bg-rose-500 text-white';
              } else {
                cardStyle = 'bg-gray-50 border-gray-200 text-gray-400 opacity-60';
                badgeStyle = 'bg-gray-200 text-gray-500';
              }
            }

            return (
              <button
                key={option.id}
                type="button"
                disabled={isAnswerSubmitted}
                onClick={() => handleOptionSelect(option)}
                className={`w-full p-3.5 sm:p-4 rounded-[20px] border transition-all text-left flex items-start space-x-3 cursor-pointer ${cardStyle} ${
                  isAnswerSubmitted ? 'cursor-default' : 'active:scale-[0.99]'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 font-devanagari transition-colors ${badgeStyle}`}
                >
                  {isAnswerSubmitted && isCorrectOption ? (
                    <Check size={16} />
                  ) : isAnswerSubmitted && isSelected ? (
                    '✕'
                  ) : (
                    letterBadge
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-bold font-devanagari leading-relaxed">
                    {option.textDevanagari}
                  </p>
                  {option.subtext && (
                    <p className="text-[11px] text-[#1A535C] font-devanagari mt-0.5">
                      {option.subtext}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Hint and Action Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#D4AF37]/20">
          <div className="flex items-center space-x-2">
            {!isAnswerSubmitted && (
              <button
                onClick={() => setShowHint((prev) => !prev)}
                className="text-xs font-bold font-devanagari text-[#8A6707] hover:text-[#0F3460] flex items-center space-x-1.5 py-1 px-2.5 rounded-lg bg-[#D4AF37]/10 transition cursor-pointer"
              >
                <HelpCircle size={14} />
                <span>{showHint ? 'संकेत छिपाएँ' : 'संकेत देखें (Hint)'}</span>
              </button>
            )}

            {isAnswerSubmitted && (
              <button
                onClick={() => setShowExplanation((prev) => !prev)}
                className="text-xs font-bold font-devanagari text-[#1A535C] hover:text-[#0F3460] flex items-center space-x-1.5 py-1 px-2.5 rounded-lg bg-[#1A535C]/10 transition cursor-pointer"
              >
                <BookOpen size={14} />
                <span>{showExplanation ? 'भावार्थ छिपाएँ' : 'विस्तृत भावार्थ व पदच्छेद'}</span>
              </button>
            )}
          </div>

          {/* Next Question Button */}
          {isAnswerSubmitted && (
            <button
              onClick={handleNextQuestion}
              className="px-6 py-2.5 rounded-full bg-[#F2994A] hover:bg-[#E08537] text-white text-xs sm:text-sm font-bold font-devanagari transition flex items-center justify-center space-x-2 shadow-md cursor-pointer self-stretch sm:self-auto"
            >
              <span>{currentIndex < questionList.length - 1 ? 'अगला प्रश्न' : 'परिणाम देखें'}</span>
              <ChevronRight size={16} />
            </button>
          )}
        </div>

        {/* Hint Box */}
        {showHint && !isAnswerSubmitted && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-devanagari space-y-1 animate-in fade-in duration-150">
            <span className="font-bold flex items-center space-x-1 text-amber-800">
              <Sparkles size={14} />
              <span>संकेत (Guidance):</span>
            </span>
            <p className="leading-relaxed">{currentQuestion.hint}</p>
          </div>
        )}

        {/* Detailed Explanation Box */}
        {(isAnswerSubmitted && showExplanation) && (
          <div className="p-4 sm:p-5 rounded-[24px] bg-[#FDFBF7] border border-[#D4AF37]/35 space-y-3 animate-in fade-in duration-150 text-xs font-devanagari text-[#0F3460]">
            <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-2">
              <span className="font-bold text-sm text-[#0F3460]">
                {currentQuestion.scripture}
              </span>
              <span className="text-[11px] text-[#1A535C] font-bold">
                रचयिता: {currentQuestion.author}
              </span>
            </div>

            {/* Sanskrit Shlok Text */}
            <div className="p-3 rounded-xl bg-white border border-[#D4AF37]/20 text-center font-serif text-xs sm:text-sm text-[#0F3460] font-bold whitespace-pre-line leading-relaxed">
              {currentQuestion.fullShlok}
            </div>

            {/* Word by word meanings */}
            {currentQuestion.wordMeanings && currentQuestion.wordMeanings.length > 0 && (
              <div className="space-y-1 pt-1">
                <span className="font-bold text-[11px] text-[#8A6707] block">
                  पदच्छेद एवं शब्दार्थ:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
                  {currentQuestion.wordMeanings.map((wm, i) => (
                    <div key={i} className="p-1.5 rounded-lg bg-white/70 border border-[#D4AF37]/15">
                      <strong className="text-[#0F3460]">{wm.word}:</strong> {wm.meaning}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Hindi Meaning */}
            <div className="pt-1 space-y-0.5">
              <span className="font-bold text-[11px] text-[#F2994A] block">
                सरल हिन्दी भावार्थ:
              </span>
              <p className="text-[#2D3436]/90 leading-relaxed">
                {currentQuestion.hindiMeaning}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
