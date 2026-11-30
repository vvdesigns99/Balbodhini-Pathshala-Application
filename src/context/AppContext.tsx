import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  UserRole,
  NavigationTab,
  StudentProfile,
  ParentAccount,
  Lesson,
  Story,
  Assignment,
  AppNotification,
  DownloadedItem,
  OfflineToastInfo,
  LearningProgress,
  ReaderSettings,
  AudioTrack,
  VoicePersona,
  NarrationMode,
  PronunciationEntry,
  TimestampVerse,
  MemberUser,
} from '../types';
import { INITIAL_LESSONS } from '../data/curriculumData';
import { INITIAL_STORIES } from '../data/kathaData';
import { MEMBER_LOGIN_PRESETS } from '../data/memberPresets';
import {
  INITIAL_STUDENT_PROFILES,
  INITIAL_PARENT_ACCOUNT,
  INITIAL_ASSIGNMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_CLASSES,
} from '../data/assignmentsAndClasses';
import { INITIAL_PRONUNCIATION_DICTIONARY } from '../data/pronunciationData';
import { devotionalAudioEngine, mapVoiceSelectionToPersona } from '../utils/audioEngine';
import { airGapManager, AirGapSecurityReport } from '../utils/airGapManager';
import { validateDevotionalContent } from '../utils/guardrails';
import { setAdminToken, getAdminAuthHeaders } from '../utils/adminAuth';
import confetti from 'canvas-confetti';

interface AppContextType {
  // Navigation & Role
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  activeLesson: Lesson | null;
  setActiveLesson: (lesson: Lesson | null) => void;
  activeStory: Story | null;
  setActiveStory: (story: Story | null) => void;
  lessonMode: 'listen' | 'read' | 'listen_and_read';
  setLessonMode: (mode: 'listen' | 'read' | 'listen_and_read') => void;

  // Open Public Access & Single Admin Auth
  isAuthenticated: boolean;
  isAdminAuthenticated: boolean;
  isAdminLoginModalOpen: boolean;
  setIsAdminLoginModalOpen: (open: boolean) => void;
  loginAsAdmin: (token: string) => void;
  logoutAdmin: () => void;
  currentUser: MemberUser | null;
  loginAsMember: (role: UserRole, customUser?: Partial<MemberUser>) => void;
  logout: () => void;
  isLoginPageActive: boolean;
  setIsLoginPageActive: (active: boolean) => void;
  studentProfiles: StudentProfile[];
  activeStudent: StudentProfile;
  setActiveStudent: (student: StudentProfile) => void;
  parentAccount: ParentAccount;
  switchStudentWithPin: (studentId: string, pin: string) => boolean;

  // Content state
  lessons: Lesson[];
  setLessons: React.Dispatch<React.SetStateAction<Lesson[]>>;
  stories: Story[];
  setStories: React.Dispatch<React.SetStateAction<Story[]>>;
  updateLessonStatus: (lessonId: string, status: Lesson['status']) => void;
  addLesson: (lesson: Lesson) => void;
  updateLesson: (lesson: Lesson) => void;
  updateLessonAudio: (lessonId: string, audioUrl: string, durationSeconds?: number, verseIndex?: number) => void;
  deleteLesson: (lessonId: string) => void;
  saveNewLesson: (lesson: Lesson) => void;
  addStory: (story: Story) => void;
  updateStory: (story: Story) => void;
  deleteStory: (storyId: string) => void;
  saveNewStory: (story: Story) => void;

  // Cross-Role & Persistent Synchronization & DPDP Act 2023 Compliance
  syncCurriculumAcrossRoles: (silent?: boolean) => Promise<void>;
  lastSyncTime: string;
  isSyncing: boolean;
  airGapReport: AirGapSecurityReport;
  hasParentalConsent: boolean;
  updateParentalConsent: (granted: boolean, guardianName?: string) => void;
  purgeChildData: (studentId?: string) => { success: boolean; purgedRecords: string[]; message: string };
  exportChildDataSummary: (studentId?: string) => any;

  // Pronunciation Dictionary CMS
  pronunciationDictionary: PronunciationEntry[];
  addPronunciationEntry: (entry: PronunciationEntry) => void;
  updatePronunciationEntry: (entry: PronunciationEntry) => void;
  deletePronunciationEntry: (id: string) => void;
  resetPronunciationDictionary: () => void;

  // Progress & Favourites & Bookmarks
  isLoadingProgress: boolean;
  setIsLoadingProgress: (loading: boolean) => void;
  refreshStudentProgress: () => Promise<void>;
  progress: Record<string, LearningProgress>;
  updateLessonProgress: (lessonId: string, status: 'not_started' | 'learning' | 'completed') => void;
  favourites: string[];
  toggleFavourite: (contentId: string) => void;
  isFavourite: (contentId: string) => boolean;
  bookmarks: string[];
  toggleBookmark: (storyId: string) => void;
  isBookmarked: (storyId: string) => boolean;

  // Audio Player State & Controls
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackSpeed: number;
  setPlaybackSpeed: (speed: number) => void;
  voicePersona: VoicePersona;
  setVoicePersona: (persona: VoicePersona) => void;
  narrationMode: NarrationMode;
  setNarrationMode: (mode: NarrationMode) => void;
  activeSpokenChunk: string;
  activeSpokenChunkIndex: number;
  totalSpokenChunks: number;
  testVoiceSample: (persona: VoicePersona) => void;
  activeVerseIndex: number;
  isTanpuraActive: boolean;
  toggleTanpura: () => void;
  sleepTimerMinutes: number | null;
  setSleepTimer: (minutes: number | null) => void;
  playTrack: (track: AudioTrack, startSeconds?: number) => void;
  playQueue: (tracks: AudioTrack[], startIndex?: number) => void;
  togglePlayPause: () => void;
  seekTo: (seconds: number) => void;
  skipTenSeconds: (forward: boolean) => void;
  playNextTrack: () => void;
  playPreviousTrack: () => void;
  queue: AudioTrack[];
  addToQueue: (track: AudioTrack) => void;
  isPlayerModalOpen: boolean;
  setIsPlayerModalOpen: (open: boolean) => void;

  // Listen and Repeat ("सुनें और दोहराएँ") Engine
  isListenAndRepeatActive: boolean;
  isWaitingForStudentRepeat: boolean;
  repeatCountdownSeconds: number;
  startListenAndRepeat: (lesson?: Lesson | null) => void;
  stopListenAndRepeat: () => void;
  repeatCurrentVerse: () => void;
  nextRepeatVerse: () => void;

  // Offline Downloads & Caching
  downloads: DownloadedItem[];
  isDownloaded: (contentId: string) => boolean;
  isCaching: (contentId: string) => boolean;
  downloadTrack: (item: AudioTrack) => Promise<void> | void;
  deleteDownload: (contentId: string) => void;
  totalDownloadSizeMb: number;
  offlineToast: OfflineToastInfo | null;
  dismissOfflineToast: () => void;
  showOfflineToast: (info: Omit<OfflineToastInfo, 'id' | 'timestamp'>) => void;

  // Assignments & Classes
  classes: typeof INITIAL_CLASSES;
  assignments: Assignment[];
  toggleAssignmentCompletion: (assignmentId: string) => void;
  addAssignment: (newAssign: Assignment) => void;
  createAssignment: (newAssign: Assignment) => void;

  // Notifications
  notifications: AppNotification[];
  unreadNotifCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Reader Settings
  readerSettings: ReaderSettings;
  setReaderSettings: React.Dispatch<React.SetStateAction<ReaderSettings>>;

  // Modals
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isRoleSwitcherOpen: boolean;
  setIsRoleSwitcherOpen: (open: boolean) => void;
  isStudentPinOpen: boolean;
  setIsStudentPinOpen: (open: boolean) => void;
  isNotificationOpen: boolean;
  setIsNotificationOpen: (open: boolean) => void;
  pendingStudentToSwitch: StudentProfile | null;
  setPendingStudentToSwitch: (student: StudentProfile | null) => void;
  isParentPortalOpen: boolean;
  setIsParentPortalOpen: (open: boolean) => void;
  isTeacherPortalOpen: boolean;
  setIsTeacherPortalOpen: (open: boolean) => void;
  isAdminPortalOpen: boolean;
  setIsAdminPortalOpen: (open: boolean) => void;
  isVoiceConversationOpen: boolean;
  setIsVoiceConversationOpen: (open: boolean) => void;

  // Search helper
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Open Public Mode by default — zero login required for learners; optional single Admin login for syllabus entry
  const [currentRole, setCurrentRole] = useState<UserRole>('student');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState<boolean>(false);
  const [isAuthenticated] = useState<boolean>(true);
  const [currentUser, setCurrentUser] = useState<MemberUser | null>(null);
  const [isLoginPageActive, setIsLoginPageActive] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<NavigationTab>('home');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [lessonMode, setLessonMode] = useState<'listen' | 'read' | 'listen_and_read'>('listen_and_read');

  // Profiles
  const [studentProfiles, setStudentProfiles] = useState<StudentProfile[]>(INITIAL_STUDENT_PROFILES);
  const [activeStudent, setActiveStudent] = useState<StudentProfile>(INITIAL_STUDENT_PROFILES[0]);
  const [parentAccount] = useState<ParentAccount>(INITIAL_PARENT_ACCOUNT);

  // Content with LocalStorage persistence & Cross-Role Sync
  const [lessons, setLessons] = useState<Lesson[]>(() => {
    try {
      const saved = localStorage.getItem('balbodhini_lessons_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Merge with INITIAL_LESSONS to ensure updated canonical lessons (e.g. Mangalacharan v2) take immediate effect
          const upgraded = parsed.map((item: Lesson) => {
            const initial = INITIAL_LESSONS.find((l) => l.id === item.id);
            if (
              initial &&
              ((initial.version || 1) > (item.version || 1) ||
                (initial.id === 'lesson-2' && (!item.devanagariText || !item.devanagariText.includes('प्रातः स्मरण'))) ||
                (initial.id === 'lesson-3' &&
                  (!item.devanagariText ||
                    !item.devanagariText.includes('कलिन्द गिरि') ||
                    (item.verses && item.verses.length < 9))))
            ) {
              return initial;
            }
            return item;
          });
          return upgraded;
        }
      }
    } catch {
      // Ignored
    }
    return INITIAL_LESSONS;
  });

  const [stories, setStories] = useState<Story[]>(() => {
    try {
      const saved = localStorage.getItem('balbodhini_stories_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignored
    }
    return INITIAL_STORIES;
  });

  const [assignments, setAssignments] = useState<Assignment[]>(INITIAL_ASSIGNMENTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [classes] = useState(INITIAL_CLASSES);

  const [lastSyncTime, setLastSyncTime] = useState<string>(() => new Date().toLocaleTimeString('hi-IN'));
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [airGapReport, setAirGapReport] = useState<AirGapSecurityReport>(() => airGapManager.getSecurityReport());
  const [hasParentalConsent, setHasParentalConsent] = useState<boolean>(() => airGapManager.hasVerifiableParentalConsent());

  const updateParentalConsent = useCallback((granted: boolean, guardianName = 'अभिभावक') => {
    airGapManager.setVerifiableParentalConsent(granted, guardianName);
    setHasParentalConsent(granted);
    setAirGapReport(airGapManager.getSecurityReport());
  }, []);

  // Function to pull latest curriculum from server & synchronize across all roles
  const syncCurriculumAcrossRoles = useCallback(async (silent = false) => {
    if (!silent) setIsSyncing(true);
    try {
      const res = await fetch('/api/curriculum/sync');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          if (Array.isArray(data.lessons) && data.lessons.length > 0) {
            setLessons(data.lessons);
            try {
              localStorage.setItem('balbodhini_lessons_v1', JSON.stringify(data.lessons));
            } catch {}
          }
          if (Array.isArray(data.stories) && data.stories.length > 0) {
            setStories(data.stories);
            try {
              localStorage.setItem('balbodhini_stories_v1', JSON.stringify(data.stories));
            } catch {}
          }
          setLastSyncTime(new Date().toLocaleTimeString('hi-IN'));
          setAirGapReport(airGapManager.getSecurityReport());
        }
      }
    } catch (e) {
      console.warn('[AppContext] Offline/Air-Gapped mode active - operating on local stores', e);
      setAirGapReport(airGapManager.getSecurityReport());
    } finally {
      if (!silent) setIsSyncing(false);
    }
  }, []);

  // Sync on startup
  useEffect(() => {
    syncCurriculumAcrossRoles(true);
  }, [syncCurriculumAcrossRoles]);

  // Subscribe to AirGapManager cross-role broadcast channel and storage events
  useEffect(() => {
    const unsubscribe = airGapManager.subscribe((event) => {
      if (event.type === 'LESSONS_UPDATED' || event.type === 'STORIES_UPDATED' || event.type === 'FULL_SYNC') {
        try {
          const localL = localStorage.getItem('balbodhini_lessons_v1');
          if (localL) {
            const parsedL = JSON.parse(localL);
            if (Array.isArray(parsedL)) setLessons(parsedL);
          }
          const localS = localStorage.getItem('balbodhini_stories_v1');
          if (localS) {
            const parsedS = JSON.parse(localS);
            if (Array.isArray(parsedS)) setStories(parsedS);
          }
        } catch {}
        syncCurriculumAcrossRoles(true);
      }
    });
    return unsubscribe;
  }, [syncCurriculumAcrossRoles]);

  // When currentRole changes (e.g. Admin switches to Student or Parent), immediately refresh
  useEffect(() => {
    try {
      localStorage.setItem('balbodhini_current_role', currentRole);
      const localL = localStorage.getItem('balbodhini_lessons_v1');
      if (localL) {
        const parsedL = JSON.parse(localL);
        if (Array.isArray(parsedL) && parsedL.length > 0) setLessons(parsedL);
      }
      const localS = localStorage.getItem('balbodhini_stories_v1');
      if (localS) {
        const parsedS = JSON.parse(localS);
        if (Array.isArray(parsedS) && parsedS.length > 0) setStories(parsedS);
      }
    } catch {}
    syncCurriculumAcrossRoles(true);
  }, [currentRole, syncCurriculumAcrossRoles]);

  // Progress (key = studentId + '_' + lessonId)
  const [isLoadingProgress, setIsLoadingProgress] = useState<boolean>(false);
  const [progressMap, setProgressMap] = useState<Record<string, LearningProgress>>(() => {
    return {
      'student-1_lesson-1-1': { lessonId: 'lesson-1-1', status: 'completed', lastListenedSeconds: 42, listenedCount: 5 },
      'student-1_lesson-1-2': { lessonId: 'lesson-1-2', status: 'completed', lastListenedSeconds: 45, listenedCount: 3 },
      'student-1_lesson-2': { lessonId: 'lesson-2', status: 'completed', lastListenedSeconds: 58, listenedCount: 8 },
      'student-1_lesson-3': { lessonId: 'lesson-3', status: 'learning', lastListenedSeconds: 90, listenedCount: 4 },
      'student-1_lesson-22': { lessonId: 'lesson-22', status: 'completed', lastListenedSeconds: 115, listenedCount: 2 },
      'student-1_lesson-23': { lessonId: 'lesson-23', status: 'learning', lastListenedSeconds: 60, listenedCount: 1 },
      'student-2_lesson-1-1': { lessonId: 'lesson-1-1', status: 'completed', lastListenedSeconds: 42, listenedCount: 2 },
    };
  });

  const [favourites, setFavourites] = useState<string[]>(['lesson-1-1', 'lesson-2', 'story-1']);
  const [bookmarks, setBookmarks] = useState<string[]>(['story-1', 'story-2']);

  // Pronunciation Dictionary CMS State with localStorage persistence
  const [pronunciationDictionary, setPronunciationDictionary] = useState<PronunciationEntry[]>(() => {
    try {
      const saved = localStorage.getItem('pushtimarg_pronunciation_dict');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Ignored
    }
    return INITIAL_PRONUNCIATION_DICTIONARY;
  });

  // Sync active dictionary to audio engine
  useEffect(() => {
    devotionalAudioEngine.setCustomDictionary(pronunciationDictionary);
    try {
      localStorage.setItem('pushtimarg_pronunciation_dict', JSON.stringify(pronunciationDictionary));
    } catch {
      // Ignored
    }
  }, [pronunciationDictionary]);

  const addPronunciationEntry = useCallback((entry: PronunciationEntry) => {
    setPronunciationDictionary((prev) => {
      const exists = prev.some((e) => e.id === entry.id || e.word.trim() === entry.word.trim());
      if (exists) {
        return prev.map((e) => (e.id === entry.id || e.word.trim() === entry.word.trim() ? entry : e));
      }
      return [entry, ...prev];
    });
  }, []);

  const updatePronunciationEntry = useCallback((entry: PronunciationEntry) => {
    setPronunciationDictionary((prev) => prev.map((e) => (e.id === entry.id ? entry : e)));
  }, []);

  const deletePronunciationEntry = useCallback((id: string) => {
    setPronunciationDictionary((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const resetPronunciationDictionary = useCallback(() => {
    setPronunciationDictionary(INITIAL_PRONUNCIATION_DICTIONARY);
    try {
      localStorage.removeItem('pushtimarg_pronunciation_dict');
    } catch {
      // Ignored
    }
  }, []);

  // Audio Playback
  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(180);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [voicePersona, setVoicePersonaState] = useState<VoicePersona>('didi');
  const [narrationMode, setNarrationModeState] = useState<NarrationMode>('paath_shloka');
  const [activeSpokenChunk, setActiveSpokenChunk] = useState<string>('');
  const [activeSpokenChunkIndex, setActiveSpokenChunkIndex] = useState<number>(0);
  const [totalSpokenChunks, setTotalSpokenChunks] = useState<number>(0);
  const [activeVerseIndex, setActiveVerseIndex] = useState<number>(0);
  const [isTanpuraActive, setIsTanpuraActive] = useState<boolean>(false);
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const [queue, setQueue] = useState<AudioTrack[]>([]);

  // Listen and Repeat state machine
  const [isListenAndRepeatActive, setIsListenAndRepeatActive] = useState<boolean>(false);
  const [isWaitingForStudentRepeat, setIsWaitingForStudentRepeat] = useState<boolean>(false);
  const [repeatCountdownSeconds, setRepeatCountdownSeconds] = useState<number>(0);

  const setNarrationMode = useCallback((mode: NarrationMode) => {
    setNarrationModeState(mode);
    devotionalAudioEngine.setNarrationMode(mode);
  }, []);

  // Modals & UI States
  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isRoleSwitcherOpen, setIsRoleSwitcherOpen] = useState<boolean>(false);
  const [isStudentPinOpen, setIsStudentPinOpen] = useState<boolean>(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState<boolean>(false);
  const [pendingStudentToSwitch, setPendingStudentToSwitch] = useState<StudentProfile | null>(null);
  const [isParentPortalOpen, setIsParentPortalOpen] = useState<boolean>(false);
  const [isTeacherPortalOpen, setIsTeacherPortalOpen] = useState<boolean>(false);
  const [isAdminPortalOpen, setIsAdminPortalOpen] = useState<boolean>(false);
  const [isVoiceConversationOpen, setIsVoiceConversationOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Single Admin Authentication (in-memory Bearer token only; public users never need login)
  const loginAsAdmin = useCallback((token: string) => {
    setAdminToken(token);
    setIsAdminAuthenticated(true);
    setCurrentRole('super_admin');
    setCurrentUser({
      id: 'admin-single',
      name: 'Pathshala Admin',
      nameDevanagari: 'पाठशाला एडमिन',
      role: 'super_admin',
      roleTitle: 'Syllabus Administrator',
      roleTitleDevanagari: 'पाठ्यक्रम व्यवस्थापक',
      memberTypeLabel: 'Admin',
      badgeColor: '#C59B27',
      loginTimestamp: new Date().toISOString(),
    });
    setIsAdminLoginModalOpen(false);
    setIsAdminPortalOpen(true);
  }, []);

  const logoutAdmin = useCallback(() => {
    const authHeaders = getAdminAuthHeaders();
    if (authHeaders.Authorization) {
      fetch('/api/admin/auth/logout', {
        method: 'POST',
        headers: authHeaders,
      }).catch(() => {});
    }
    setAdminToken(null);
    setIsAdminAuthenticated(false);
    setCurrentRole('student');
    setCurrentUser(null);
    setIsAdminPortalOpen(false);
    setIsAdminLoginModalOpen(false);
    setIsRoleSwitcherOpen(false);
  }, []);

  // Kept for compatibility; only opens Admin Login if super_admin is requested
  const loginAsMember = useCallback((role: UserRole) => {
    if (role === 'super_admin') {
      setIsAdminLoginModalOpen(true);
    } else {
      setCurrentRole('student');
      setIsLoginPageActive(false);
    }
  }, []);

  const logout = logoutAdmin;

  // Offline downloads
  const [downloads, setDownloads] = useState<DownloadedItem[]>([
    {
      id: 'dl-1',
      contentId: 'lesson-1-1',
      contentType: 'lesson',
      title: 'श्री नवनीतप्रियजी मंगलाचरण',
      category: 'दैनिक आचरण',
      durationSeconds: 42,
      fileSizeBytes: 2100000,
      sizeMb: 2.1,
      downloadedAt: '2026-08-15',
      audioUrl: 'https://actions.google.com/sounds/v1/water/stream_water.ogg',
    },
    {
      id: 'dl-2',
      contentId: 'lesson-2',
      contentType: 'lesson',
      title: 'श्रीयमुनाष्टकम् (श्रीवल्लभाचार्यजी विरचित)',
      category: 'नित्यपाठ एवं स्तोत्र',
      durationSeconds: 245,
      fileSizeBytes: 5400000,
      sizeMb: 5.4,
      downloadedAt: '2026-08-20',
      audioUrl: 'https://actions.google.com/sounds/v1/water/stream_water.ogg',
    },
  ]);

  const [cachingTrackIds, setCachingTrackIds] = useState<string[]>([]);
  const [offlineToast, setOfflineToast] = useState<OfflineToastInfo | null>(null);

  const isCaching = useCallback(
    (contentId: string) => cachingTrackIds.includes(contentId),
    [cachingTrackIds]
  );

  const dismissOfflineToast = useCallback(() => {
    setOfflineToast(null);
  }, []);

  const showOfflineToast = useCallback((info: Omit<OfflineToastInfo, 'id' | 'timestamp'>) => {
    setOfflineToast({
      ...info,
      id: `toast-${Date.now()}`,
      timestamp: Date.now(),
    });
  }, []);

  // DPDP Act 2023 Child Data Rights: Right to Erasure & Right to Access
  const purgeChildData = useCallback((studentId?: string) => {
    const result = airGapManager.purgeChildPersonalData(studentId);
    setDownloads([]);
    setFavourites([]);
    setBookmarks([]);
    setAirGapReport(airGapManager.getSecurityReport());
    return result;
  }, []);

  const exportChildDataSummary = useCallback((studentId?: string) => {
    return airGapManager.exportChildDataSummary(studentId);
  }, []);

  // Auto dismiss offline toast after 4.5 seconds
  useEffect(() => {
    if (!offlineToast) return;
    const timer = setTimeout(() => {
      setOfflineToast(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [offlineToast]);

  const [readerSettings, setReaderSettings] = useState<ReaderSettings>({
    fontSize: 'medium',
    lineSpacing: 'relaxed',
    theme: 'ivory',
  });

  // Calculate total download size
  const totalDownloadSizeMb = useMemo(() => {
    return parseFloat(downloads.reduce((acc, curr) => acc + (curr.sizeMb || curr.fileSizeBytes / 1000000), 0).toFixed(1));
  }, [downloads]);

  // Track progress mapping for active student
  const studentProgress = useMemo(() => {
    const res: Record<string, LearningProgress> = {};
    const prefix = `${activeStudent.id}_`;
    Object.entries(progressMap).forEach(([key, val]) => {
      if (key.startsWith(prefix) && val) {
        const item = val as LearningProgress;
        res[item.lessonId] = item;
      }
    });
    return res;
  }, [progressMap, activeStudent.id]);

  // Audio Playback Timer Loop
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying && currentTrack) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          const nextTime = prev + 1 * playbackSpeed;
          if (nextTime >= duration) {
            setIsPlaying(false);
            if (activeLesson) {
              updateLessonProgress(activeLesson.id, 'completed');
            }
            return 0;
          }
          return nextTime;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentTrack, duration, playbackSpeed, activeLesson]);

  // Highlight active verse based on timestamp
  useEffect(() => {
    if (currentTrack && currentTrack.verses && currentTrack.verses.length > 0) {
      const idx = currentTrack.verses.findIndex((v, index) => {
        const start = v.startTime || v.timestampSeconds || 0;
        const nextVerse = currentTrack.verses![index + 1];
        const end = v.endTime || (nextVerse ? (nextVerse.startTime || nextVerse.timestampSeconds || start + 25) : 9999);
        return currentTime >= start && currentTime < end;
      });
      if (idx !== -1) {
        setActiveVerseIndex(idx);
      }
    }
  }, [currentTime, currentTrack]);

  // Sleep Timer countdown
  useEffect(() => {
    if (!sleepTimerMinutes) return;
    const timeout = setTimeout(() => {
      setIsPlaying(false);
      setSleepTimerMinutes(null);
      if (isTanpuraActive) {
        devotionalAudioEngine.stopTanpura();
        setIsTanpuraActive(false);
      }
    }, sleepTimerMinutes * 60 * 1000);

    return () => clearTimeout(timeout);
  }, [sleepTimerMinutes, isTanpuraActive]);

  // Set Indian Voice Persona
  const setVoicePersona = useCallback((persona: VoicePersona) => {
    setVoicePersonaState(persona);
    devotionalAudioEngine.setVoicePersona(persona);
  }, []);

  // Set Playback Speed with engine sync
  const handleSetPlaybackSpeed = useCallback((speed: number) => {
    setPlaybackSpeed(speed);
    devotionalAudioEngine.setPlaybackRate(speed);
    devotionalAudioEngine.setRecordedAudioPlaybackRate(speed);
  }, []);

  // Test Indian voice sample
  const testVoiceSample = useCallback((persona: VoicePersona) => {
    devotionalAudioEngine.testVoiceSample(persona);
  }, []);

  // Lesson Progress
  const updateLessonProgress = useCallback((lessonId: string, status: 'not_started' | 'learning' | 'completed') => {
    const key = `${activeStudent.id}_${lessonId}`;

    setProgressMap((prev) => {
      const existing = prev[key];
      if (status === 'completed' && (!existing || existing.status !== 'completed')) {
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#0B6E64', '#C59B27', '#E67E22', '#FAF7F2'],
          });
        } catch {
          // fallback
        }
      }

      return {
        ...prev,
        [key]: {
          lessonId,
          status,
          lastListenedSeconds: existing?.lastListenedSeconds || 0,
          listenedCount: (existing?.listenedCount || 0) + (status === 'completed' ? 1 : 0),
          completedAt: status === 'completed' ? new Date().toISOString() : existing?.completedAt,
        },
      };
    });

    setStudentProfiles((prev) =>
      prev.map((s) => {
        if (s.id === activeStudent.id) {
          return {
            ...s,
            completedLessonsCount: status === 'completed' ? s.completedLessonsCount + 1 : s.completedLessonsCount,
            lastActiveLessonId: lessonId,
          };
        }
        return s;
      })
    );
  }, [activeStudent.id]);

  // Listen and Repeat Engine Functions
  const startListenAndRepeat = useCallback((lesson?: Lesson | null) => {
    const targetLesson = lesson || activeLesson;
    if (!targetLesson || !targetLesson.verses || targetLesson.verses.length === 0) {
      return;
    }

    setIsListenAndRepeatActive(true);
    setIsPlaying(true);

    const defaultTrack: AudioTrack = {
      id: targetLesson.id,
      title: `${targetLesson.titleDevanagari} (सुनें और दोहराएँ)`,
      subtitle: 'वाचन एवं दोहरान अभ्यास',
      audioUrl: targetLesson.audioUrl,
      durationSeconds: targetLesson.audioDurationSeconds,
      category: targetLesson.category,
      raga: targetLesson.raga,
      verses: targetLesson.verses,
      text: targetLesson.devanagariText,
      type: 'lesson',
    };
    setCurrentTrack(defaultTrack);

    devotionalAudioEngine.startListenAndRepeatMode(
      targetLesson.verses,
      voicePersona,
      playbackSpeed,
      (vIndex) => {
        setActiveVerseIndex(vIndex);
      },
      (isWaiting, remainingSecs) => {
        setIsWaitingForStudentRepeat(isWaiting);
        setRepeatCountdownSeconds(remainingSecs);
      },
      () => {
        setIsListenAndRepeatActive(false);
        setIsWaitingForStudentRepeat(false);
        setIsPlaying(false);
        if (targetLesson) {
          updateLessonProgress(targetLesson.id, 'completed');
        }
      }
    );
  }, [activeLesson, voicePersona, playbackSpeed, updateLessonProgress]);

  const stopListenAndRepeat = useCallback(() => {
    setIsListenAndRepeatActive(false);
    setIsWaitingForStudentRepeat(false);
    setRepeatCountdownSeconds(0);
    devotionalAudioEngine.stopSpeaking();
    setIsPlaying(false);
  }, []);

  const repeatCurrentVerse = useCallback(() => {
    devotionalAudioEngine.repeatCurrentVerse();
  }, []);

  const nextRepeatVerse = useCallback(() => {
    devotionalAudioEngine.nextRepeatVerse();
  }, []);

  // Controls
  const playTrack = useCallback((track: AudioTrack, startSeconds: number = 0) => {
    setCurrentTrack(track);
    setCurrentTime(startSeconds);
    setDuration(track.durationSeconds || 180);
    setIsPlaying(true);

    // Identify if track belongs to a lesson or story to get voice and narration mode preference
    const matchedLesson = lessons.find((l) => l.id === track.id);
    const matchedStory = stories.find((s) => s.id === track.id);

    // Respect the user's chosen voice persona, falling back to lesson/story default only if not set
    let effectivePersona: VoicePersona = voicePersona || 'didi';
    if (!voicePersona) {
      if (matchedLesson?.preferredVoice) {
        effectivePersona = matchedLesson.preferredVoice;
      } else if (matchedLesson?.voiceSelection) {
        effectivePersona = mapVoiceSelectionToPersona(matchedLesson.voiceSelection);
      } else if (matchedStory?.preferredVoice) {
        effectivePersona = matchedStory.preferredVoice;
      } else if (matchedStory?.voiceSelection) {
        effectivePersona = mapVoiceSelectionToPersona(matchedStory.voiceSelection);
      }
    }

    let effectiveMode: NarrationMode = narrationMode;
    if (matchedLesson?.narrationMode) {
      effectiveMode = matchedLesson.narrationMode;
    } else if (matchedStory?.narrationMode) {
      effectiveMode = matchedStory.narrationMode;
    } else if (track.type === 'story') {
      effectiveMode = 'storytelling';
    }

    setVoicePersonaState(effectivePersona);
    setNarrationModeState(effectiveMode);

    // Build Devanagari text to narrate in authentic Indian tone
    let narrativeText = '';
    if (track.type === 'story') {
      narrativeText = track.text || '';
    } else if (track.verses && track.verses.length > 0) {
      narrativeText = track.verses
        .map((v) => `${v.sanskrit}। ${v.meaning || v.hindi || ''}`)
        .join('\n\n');
    } else {
      narrativeText = track.text || track.title || '';
    }

    devotionalAudioEngine.updateMediaSession(
      track.title,
      track.subtitle || 'बालबोधिनी पाठशाला',
      track.category,
      track.coverImage
    );

    // If track has recorded / custom uploaded audio (or user uploaded custom audio for chapter/story), play actual audio file
    const customAudioUrl = track.audioUrl || matchedLesson?.audioUrl || matchedStory?.audioUrl;
    const isRecordedAudio =
      track.audioType === 'recorded_upload' ||
      matchedLesson?.audioType === 'recorded_upload' ||
      matchedStory?.audioType === 'recorded_upload' ||
      (customAudioUrl && (
        customAudioUrl.startsWith('data:audio') ||
        customAudioUrl.startsWith('blob:') ||
        /\.(mp3|wav|m4a|aac|ogg|opus|flac)($|\?)/i.test(customAudioUrl)
      ));

    if (isRecordedAudio && customAudioUrl) {
      devotionalAudioEngine.stopSpeaking();
      devotionalAudioEngine.playRecordedAudio(customAudioUrl, {
        rate: playbackSpeed,
        startSeconds,
        onTimeUpdate: (curr, dur) => {
          setCurrentTime(Math.round(curr));
          if (dur && dur > 0) {
            setDuration(Math.round(dur));
          }
        },
        onEnded: () => {
          setIsPlaying(false);
          if (activeLesson) {
            updateLessonProgress(activeLesson.id, 'completed');
          }
        },
        onError: (err) => {
          console.warn('Recorded audio playback notice, falling back to TTS voiceover:', err);
          if (narrativeText) {
            devotionalAudioEngine.startNarrativePlayback(
              narrativeText,
              effectivePersona,
              playbackSpeed,
              effectiveMode,
              (idx, total, chunk) => {
                setActiveSpokenChunkIndex(idx);
                setTotalSpokenChunks(total);
                setActiveSpokenChunk(chunk);
              },
              () => {
                setIsPlaying(false);
                if (activeLesson) {
                  updateLessonProgress(activeLesson.id, 'completed');
                }
              }
            );
          }
        },
      });
      return;
    }

    if (narrativeText) {
      devotionalAudioEngine.startNarrativePlayback(
        narrativeText,
        effectivePersona,
        playbackSpeed,
        effectiveMode,
        (idx, total, chunk) => {
          setActiveSpokenChunkIndex(idx);
          setTotalSpokenChunks(total);
          setActiveSpokenChunk(chunk);
        },
        () => {
          setIsPlaying(false);
          if (activeLesson) {
            updateLessonProgress(activeLesson.id, 'completed');
          }
        }
      );
    }
  }, [lessons, stories, voicePersona, playbackSpeed, narrationMode, activeLesson, updateLessonProgress]);

  const playQueue = useCallback((tracks: AudioTrack[], startIndex: number = 0) => {
    if (!tracks || tracks.length === 0) return;
    setQueue(tracks);
    const startTrack = tracks[startIndex] || tracks[0];
    playTrack(startTrack);
  }, [playTrack]);

  const togglePlayPause = useCallback(() => {
    if (!currentTrack) {
      if (lessons.length > 0) {
        const first = lessons[0];
        const defaultTrack: AudioTrack = {
          id: first.id,
          title: first.titleDevanagari,
          subtitle: first.subtitle,
          audioUrl: first.audioUrl,
          durationSeconds: first.audioDurationSeconds,
          category: first.category,
          raga: first.raga,
          verses: first.verses,
          text: first.devanagariText,
          type: 'lesson',
        };
        playTrack(defaultTrack);
      }
      return;
    }

    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        if (devotionalAudioEngine.getActiveAudioElement()) {
          devotionalAudioEngine.resumeRecordedAudio();
        } else if (devotionalAudioEngine.isSpeakingActive()) {
          devotionalAudioEngine.resumeSpeaking();
        } else {
          // Restart narration for current track
          playTrack(currentTrack, currentTime);
        }
      } else {
        if (devotionalAudioEngine.getActiveAudioElement()) {
          devotionalAudioEngine.pauseRecordedAudio();
        } else {
          devotionalAudioEngine.pauseSpeaking();
        }
      }
      return next;
    });
  }, [currentTrack, lessons, playTrack, currentTime]);

  const seekTo = useCallback((seconds: number) => {
    const clamped = Math.max(0, Math.min(seconds, duration));
    setCurrentTime(clamped);
    if (devotionalAudioEngine.getActiveAudioElement()) {
      devotionalAudioEngine.seekRecordedAudio(clamped);
    }
  }, [duration]);

  const skipTenSeconds = useCallback((forward: boolean) => {
    setCurrentTime((prev) => {
      const target = forward ? prev + 10 : prev - 10;
      return Math.max(0, Math.min(target, duration));
    });
  }, [duration]);

  const playNextTrack = useCallback(() => {
    if (queue.length === 0 || !currentTrack) return;
    const currentIndex = queue.findIndex((t) => t.id === currentTrack.id);
    if (currentIndex !== -1 && currentIndex < queue.length - 1) {
      playTrack(queue[currentIndex + 1]);
    }
  }, [queue, currentTrack, playTrack]);

  const playPreviousTrack = useCallback(() => {
    if (queue.length === 0 || !currentTrack) return;
    const currentIndex = queue.findIndex((t) => t.id === currentTrack.id);
    if (currentIndex > 0) {
      playTrack(queue[currentIndex - 1]);
    }
  }, [queue, currentTrack, playTrack]);

  const addToQueue = useCallback((track: AudioTrack) => {
    setQueue((prev) => [...prev, track]);
  }, []);

  const toggleTanpura = useCallback(() => {
    if (isTanpuraActive) {
      devotionalAudioEngine.stopTanpura();
      setIsTanpuraActive(false);
    } else {
      devotionalAudioEngine.startTanpura('C#');
      setIsTanpuraActive(true);
    }
  }, [isTanpuraActive]);

  const setSleepTimer = useCallback((minutes: number | null) => {
    setSleepTimerMinutes(minutes);
  }, []);

  // Refresh progress simulated async loading
  const refreshStudentProgress = useCallback(async () => {
    setIsLoadingProgress(true);
    await new Promise((resolve) => setTimeout(resolve, 550));
    setIsLoadingProgress(false);
  }, []);

  // Student Switcher with PIN
  const switchStudentWithPin = useCallback((studentId: string, enteredPin: string): boolean => {
    const target = studentProfiles.find((s) => s.id === studentId);
    if (!target) return false;

    if (!target.pin || target.pin === enteredPin) {
      setIsLoadingProgress(true);
      setActiveStudent(target);
      setTimeout(() => {
        setIsLoadingProgress(false);
      }, 500);
      return true;
    }
    return false;
  }, [studentProfiles]);

  // Favourites
  const toggleFavourite = useCallback((contentId: string) => {
    setFavourites((prev) =>
      prev.includes(contentId) ? prev.filter((id) => id !== contentId) : [...prev, contentId]
    );
  }, []);

  const isFavourite = useCallback((contentId: string) => {
    return favourites.includes(contentId);
  }, [favourites]);

  // Bookmarks
  const toggleBookmark = useCallback((storyId: string) => {
    setBookmarks((prev) =>
      prev.includes(storyId) ? prev.filter((id) => id !== storyId) : [...prev, storyId]
    );
  }, []);

  const isBookmarked = useCallback((storyId: string) => {
    return bookmarks.includes(storyId);
  }, [bookmarks]);

  // Offline Downloads & Caching
  const isDownloaded = useCallback((contentId: string) => {
    return downloads.some((d) => d.contentId === contentId);
  }, [downloads]);

  const downloadTrack = useCallback(async (item: AudioTrack) => {
    if (isDownloaded(item.id)) return;

    // Set active in-progress caching status
    setCachingTrackIds((prev) => [...prev, item.id]);

    // Cache in Cache API if browser supports and audioUrl is a fetchable URL
    if (typeof window !== 'undefined' && 'caches' in window && item.audioUrl && item.audioUrl.startsWith('http')) {
      try {
        const cache = await caches.open('balbodhini-audio-cache-v1');
        await cache.add(item.audioUrl);
      } catch {
        // Dynamic audio generator fallback
      }
    }

    // Brief tactile transition delay so user notices the status indicator change
    await new Promise((r) => setTimeout(r, 400));

    const newItem: DownloadedItem = {
      id: `down-${Date.now()}`,
      contentId: item.id,
      contentType: item.type,
      title: item.title,
      category: item.category,
      durationSeconds: item.durationSeconds,
      fileSizeBytes: (item.durationSeconds || 120) * 20000,
      sizeMb: parseFloat(((item.durationSeconds / 60) * 1.4).toFixed(1)) || 2.5,
      downloadedAt: new Date().toISOString().split('T')[0],
      audioUrl: item.audioUrl,
    };

    setDownloads((prev) => [...prev, newItem]);
    setCachingTrackIds((prev) => prev.filter((id) => id !== item.id));

    // Show small toast notification that track is fully cached locally
    setOfflineToast({
      id: `toast-${Date.now()}`,
      title: item.title,
      subtitle: item.subtitle || item.category,
      sizeMb: newItem.sizeMb,
      timestamp: Date.now(),
    });
  }, [isDownloaded]);

  const deleteDownload = useCallback((contentId: string) => {
    setDownloads((prev) => prev.filter((d) => d.contentId !== contentId));
    if (typeof window !== 'undefined' && 'caches' in window) {
      caches.open('balbodhini-audio-cache-v1').then((cache) => {
        cache.keys().then((keys) => {
          // Clean up cache entry if matching
        });
      }).catch(() => {});
    }
  }, []);

  // Assignments
  const toggleAssignmentCompletion = useCallback((assignmentId: string) => {
    setAssignments((prev) =>
      prev.map((a) => {
        if (a.id === assignmentId) {
          const completedList = a.completedStudentIds || [];
          const isDone = completedList.includes(activeStudent.id);
          return {
            ...a,
            completedStudentIds: isDone
              ? completedList.filter((id) => id !== activeStudent.id)
              : [...completedList, activeStudent.id],
          };
        }
        return a;
      })
    );
  }, [activeStudent.id]);

  const addAssignment = useCallback((newAssign: Assignment) => {
    setAssignments((prev) => [newAssign, ...prev]);
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      type: 'assignment',
      title: `नया अभ्यास: ${newAssign.title}`,
      description: `${newAssign.teacherName || 'शिक्षक'} ने नया अभ्यास सौंपा है।`,
      timestamp: 'अभी',
      read: false,
      targetAssignmentId: newAssign.id,
    };
    setNotifications((prev) => [notif, ...prev]);
  }, []);

  const createAssignment = addAssignment;

  // Notifications
  const unreadNotifCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  // Content Approval & Save with LocalStorage and Public Live Synchronization (Admin-only writes)
  const updateLessonStatus = useCallback((lessonId: string, status: Lesson['status']) => {
    setLessons((prev) => {
      const next = prev.map((l) => (l.id === lessonId ? { ...l, status, version: l.version + 1 } : l));
      try {
        localStorage.setItem('balbodhini_lessons_v1', JSON.stringify(next));
      } catch {}
      airGapManager.broadcastUpdate('LESSONS_UPDATED', next);
      const target = next.find((l) => l.id === lessonId);
      if (target) {
        fetch(`/api/curriculum/lessons/${lessonId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
          body: JSON.stringify(target),
        }).catch((e) => console.warn('[AppContext] Offline lesson status update', e));
      }
      return next;
    });
  }, []);

  const addLesson = useCallback((newLesson: Lesson) => {
    setLessons((prev) => {
      const exists = prev.some((l) => l.id === newLesson.id);
      const next = exists
        ? prev.map((l) => (l.id === newLesson.id ? newLesson : l))
        : [newLesson, ...prev];
      try {
        localStorage.setItem('balbodhini_lessons_v1', JSON.stringify(next));
      } catch {}
      airGapManager.broadcastUpdate('LESSONS_UPDATED', next);
      fetch('/api/curriculum/lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify(newLesson),
      }).catch((e) => console.warn('[AppContext] Offline lesson save', e));
      return next;
    });
  }, []);

  const updateLesson = useCallback((updatedLesson: Lesson) => {
    setLessons((prev) => {
      const next = prev.map((l) => (l.id === updatedLesson.id ? updatedLesson : l));
      try {
        localStorage.setItem('balbodhini_lessons_v1', JSON.stringify(next));
      } catch {}
      airGapManager.broadcastUpdate('LESSONS_UPDATED', next);
      setActiveLesson((current) => (current && current.id === updatedLesson.id ? updatedLesson : current));
      fetch(`/api/curriculum/lessons/${updatedLesson.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify(updatedLesson),
      }).catch((e) => console.warn('[AppContext] Offline lesson update', e));
      return next;
    });
  }, []);

  const updateLessonAudio = useCallback(
    (lessonId: string, audioUrl: string, durationSeconds?: number, verseIndex?: number) => {
      setLessons((prev) => {
        const next = prev.map((l) => {
          if (l.id !== lessonId) return l;
          if (verseIndex !== undefined && verseIndex >= 0 && l.verses && l.verses[verseIndex]) {
            const updatedVerses = [...l.verses];
            updatedVerses[verseIndex] = {
              ...updatedVerses[verseIndex],
              audioUrl,
              audioType: 'recorded_upload',
            };
            return {
              ...l,
              verses: updatedVerses,
            };
          }
          return {
            ...l,
            audioUrl,
            audioDurationSeconds: durationSeconds || l.audioDurationSeconds,
            audioType: 'recorded_upload' as const,
          };
        });
        try {
          localStorage.setItem('balbodhini_lessons_v1', JSON.stringify(next));
        } catch {}
        airGapManager.broadcastUpdate('LESSONS_UPDATED', next);
        const updated = next.find((l) => l.id === lessonId);
        if (updated) {
          setActiveLesson((current) => (current && current.id === lessonId ? updated : current));
          fetch(`/api/curriculum/lessons/${lessonId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
            body: JSON.stringify(updated),
          }).catch((e) => console.warn('[AppContext] Offline audio update', e));
        }
        return next;
      });
    },
    []
  );

  const deleteLesson = useCallback((lessonId: string) => {
    setLessons((prev) => {
      const next = prev.filter((l) => l.id !== lessonId);
      try {
        localStorage.setItem('balbodhini_lessons_v1', JSON.stringify(next));
      } catch {}
      airGapManager.broadcastUpdate('LESSONS_UPDATED', next);
      setActiveLesson((current) => (current && current.id === lessonId ? null : current));
      fetch(`/api/curriculum/lessons/${lessonId}`, {
        method: 'DELETE',
        headers: { ...getAdminAuthHeaders() },
      }).catch((e) => console.warn('[AppContext] Offline lesson delete', e));
      return next;
    });
  }, []);

  const saveNewLesson = addLesson;

  const addStory = useCallback((newStory: Story) => {
    setStories((prev) => {
      const exists = prev.some((s) => s.id === newStory.id);
      const next = exists
        ? prev.map((s) => (s.id === newStory.id ? newStory : s))
        : [newStory, ...prev];
      try {
        localStorage.setItem('balbodhini_stories_v1', JSON.stringify(next));
      } catch {}
      airGapManager.broadcastUpdate('STORIES_UPDATED', next);
      fetch('/api/curriculum/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify(newStory),
      }).catch((e) => console.warn('[AppContext] Offline story save', e));
      return next;
    });
  }, []);

  const updateStory = useCallback((updatedStory: Story) => {
    setStories((prev) => {
      const next = prev.map((s) => (s.id === updatedStory.id ? updatedStory : s));
      try {
        localStorage.setItem('balbodhini_stories_v1', JSON.stringify(next));
      } catch {}
      airGapManager.broadcastUpdate('STORIES_UPDATED', next);
      setActiveStory((current) => (current && current.id === updatedStory.id ? updatedStory : current));
      fetch(`/api/curriculum/stories/${updatedStory.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify(updatedStory),
      }).catch((e) => console.warn('[AppContext] Offline story update', e));
      return next;
    });
  }, []);

  const deleteStory = useCallback((storyId: string) => {
    setStories((prev) => {
      const next = prev.filter((s) => s.id !== storyId);
      try {
        localStorage.setItem('balbodhini_stories_v1', JSON.stringify(next));
      } catch {}
      airGapManager.broadcastUpdate('STORIES_UPDATED', next);
      setActiveStory((current) => (current && current.id === storyId ? null : current));
      fetch(`/api/curriculum/stories/${storyId}`, {
        method: 'DELETE',
        headers: { ...getAdminAuthHeaders() },
      }).catch((e) => console.warn('[AppContext] Offline story delete', e));
      return next;
    });
  }, []);

  const saveNewStory = addStory;

  return (
    <AppContext.Provider
      value={{
        currentRole,
        setCurrentRole,
        activeTab,
        setActiveTab,
        activeLesson,
        setActiveLesson,
        activeStory,
        setActiveStory,
        lessonMode,
        setLessonMode,
        studentProfiles,
        activeStudent,
        setActiveStudent,
        parentAccount,
        switchStudentWithPin,
        lessons,
        setLessons,
        stories,
        setStories,
        updateLessonStatus,
        addLesson,
        updateLesson,
        updateLessonAudio,
        deleteLesson,
        saveNewLesson,
        addStory,
        updateStory,
        deleteStory,
        saveNewStory,
        pronunciationDictionary,
        addPronunciationEntry,
        updatePronunciationEntry,
        deletePronunciationEntry,
        resetPronunciationDictionary,
        isLoadingProgress,
        setIsLoadingProgress,
        refreshStudentProgress,
        progress: studentProgress,
        updateLessonProgress,
        favourites,
        toggleFavourite,
        isFavourite,
        bookmarks,
        toggleBookmark,
        isBookmarked,
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        playbackSpeed,
        setPlaybackSpeed: handleSetPlaybackSpeed,
        voicePersona,
        setVoicePersona,
        narrationMode,
        setNarrationMode,
        activeSpokenChunk,
        activeSpokenChunkIndex,
        totalSpokenChunks,
        testVoiceSample,
        activeVerseIndex,
        isTanpuraActive,
        toggleTanpura,
        sleepTimerMinutes,
        setSleepTimer,
        playTrack,
        playQueue,
        togglePlayPause,
        seekTo,
        skipTenSeconds,
        playNextTrack,
        playPreviousTrack,
        queue,
        addToQueue,
        isPlayerModalOpen,
        setIsPlayerModalOpen,
        isListenAndRepeatActive,
        isWaitingForStudentRepeat,
        repeatCountdownSeconds,
        startListenAndRepeat,
        stopListenAndRepeat,
        repeatCurrentVerse,
        nextRepeatVerse,
        downloads,
        isDownloaded,
        isCaching,
        downloadTrack,
        deleteDownload,
        totalDownloadSizeMb,
        offlineToast,
        dismissOfflineToast,
        showOfflineToast,
        classes,
        assignments,
        toggleAssignmentCompletion,
        addAssignment,
        createAssignment,
        notifications,
        unreadNotifCount,
        markNotificationRead,
        markAllNotificationsRead,
        readerSettings,
        setReaderSettings,
        isSearchOpen,
        setIsSearchOpen,
        isRoleSwitcherOpen,
        setIsRoleSwitcherOpen,
        isStudentPinOpen,
        setIsStudentPinOpen,
        isNotificationOpen,
        setIsNotificationOpen,
        pendingStudentToSwitch,
        setPendingStudentToSwitch,
        isParentPortalOpen,
        setIsParentPortalOpen,
        isTeacherPortalOpen,
        setIsTeacherPortalOpen,
        isAdminPortalOpen,
        setIsAdminPortalOpen,
        isVoiceConversationOpen,
        setIsVoiceConversationOpen,
        searchQuery,
        setSearchQuery,
        syncCurriculumAcrossRoles,
        lastSyncTime,
        isSyncing,
        airGapReport,
        hasParentalConsent,
        updateParentalConsent,
        purgeChildData,
        exportChildDataSummary,
        isAuthenticated,
        isAdminAuthenticated,
        isAdminLoginModalOpen,
        setIsAdminLoginModalOpen,
        loginAsAdmin,
        logoutAdmin,
        currentUser,
        loginAsMember,
        logout,
        isLoginPageActive,
        setIsLoginPageActive,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
