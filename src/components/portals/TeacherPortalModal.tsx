import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  GraduationCap,
  Plus,
  BookOpen,
  Send,
  Users,
  CheckCircle2,
  Calendar,
  Sparkles,
  LogOut,
} from 'lucide-react';
import { TilakIcon } from '../common/DevotionalMotif';
import { Assignment } from '../../types';

export const TeacherPortalModal: React.FC = () => {
  const {
    isTeacherPortalOpen,
    setIsTeacherPortalOpen,
    classes,
    studentProfiles,
    lessons,
    assignments,
    addAssignment,
    logout,
    currentUser,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'roster' | 'assignments' | 'new_assignment'>('roster');
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || 'class-1');

  // Form for new assignment
  const [newTitle, setNewTitle] = useState('');
  const [newLessonId, setNewLessonId] = useState(lessons[2]?.id || '');
  const [newDueDate, setNewDueDate] = useState('2026-09-10');
  const [newTeacherNote, setNewTeacherNote] = useState('');
  const [targetStudentId, setTargetStudentId] = useState('all');

  if (!isTeacherPortalOpen) return null;

  const currentClass = classes.find((c) => c.id === selectedClassId) || classes[0];

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const selectedLesson = lessons.find((l) => l.id === newLessonId);
    const assignedIds =
      targetStudentId === 'all'
        ? currentClass.studentIds
        : [targetStudentId];

    const created: Assignment = {
      id: `assign-${Date.now()}`,
      title: newTitle,
      lessonId: newLessonId,
      lessonTitleDevanagari: selectedLesson?.titleDevanagari || 'पाठ अभ्यास',
      classId: selectedClassId,
      assignedStudentIds: assignedIds,
      assignedDate: new Date().toISOString().split('T')[0],
      dueDate: newDueDate,
      status: 'assigned',
      teacherNote: newTeacherNote,
    };

    addAssignment(created);
    setNewTitle('');
    setNewTeacherNote('');
    setActiveTab('assignments');
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#102A43]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-[#FAF7F2] w-full max-w-3xl rounded-3xl shadow-2xl border border-[#0B6E64]/50 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-[#102A43] text-white flex items-center justify-between border-b border-[#0B6E64]/40">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-[#0B6E64]/30 text-[#0B6E64] border border-[#0B6E64]/50">
              <GraduationCap size={20} className="text-[#FAF7F2]" />
            </div>
            <div>
              <h2 className="font-bold text-base font-devanagari">
                आचार्य एवं शिक्षक पोर्टल (Teacher Dashboard)
              </h2>
              <p className="text-xs text-[#FAF7F2]/75">
                कक्षा प्रबंधन, गृहकार्य निर्माण एवं बाल प्रगति अवलोकन
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => {
                setIsTeacherPortalOpen(false);
                logout();
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-100 border border-red-400/40 text-xs font-bold transition cursor-pointer"
              title="शिक्षक सत्र से लॉगआउट करें (Logout)"
            >
              <LogOut size={13} />
              <span className="hidden sm:inline font-devanagari">लॉगआउट (Logout)</span>
            </button>
            <button
              onClick={() => setIsTeacherPortalOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Navigation Sub-tabs */}
        <div className="p-3 bg-[#FFFDF9] border-b border-[#C59B27]/20 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('roster')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer font-devanagari ${
                activeTab === 'roster'
                  ? 'bg-[#0B6E64] text-white shadow-sm'
                  : 'bg-white border border-[#C59B27]/20 text-[#102A43] hover:bg-[#FAF7F2]'
              }`}
            >
              कक्षा नामावली (Roster)
            </button>
            <button
              onClick={() => setActiveTab('assignments')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer font-devanagari ${
                activeTab === 'assignments'
                  ? 'bg-[#0B6E64] text-white shadow-sm'
                  : 'bg-white border border-[#C59B27]/20 text-[#102A43] hover:bg-[#FAF7F2]'
              }`}
            >
              दिए गए अभ्यास ({assignments.length})
            </button>
            <button
              onClick={() => setActiveTab('new_assignment')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer font-devanagari ${
                activeTab === 'new_assignment'
                  ? 'bg-[#E67E22] text-white shadow-sm'
                  : 'bg-white border border-[#C59B27]/20 text-[#102A43] hover:bg-[#FAF7F2]'
              }`}
            >
              + नया अभ्यास बनाएं
            </button>
          </div>

          {/* Class Switcher */}
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="text-xs bg-white border border-[#C59B27]/40 rounded-xl px-2.5 py-1.5 font-bold text-[#102A43] focus:outline-none"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameDevanagari}
              </option>
            ))}
          </select>
        </div>

        {/* Body Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* Tab 1: Class Roster */}
          {activeTab === 'roster' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white border border-[#C59B27]/25 shadow-sm flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-[#102A43] font-devanagari">
                    {currentClass.nameDevanagari} ({currentClass.ageGroup})
                  </h3>
                  <p className="text-xs text-[#1E293B]/70 mt-0.5">
                    आचार्य: {currentClass.teacherName} • कुल विद्यार्थी: {currentClass.studentIds.length}
                  </p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#0B6E64]/10 text-[#0B6E64] font-semibold">
                  सक्रिय सत्र २०२६
                </span>
              </div>

              {/* Student table */}
              <div className="space-y-2">
                <h4 className="font-bold text-xs text-[#102A43] uppercase tracking-wider font-devanagari">
                  विद्यार्थी सूची एवं कण्ठस्थ प्रगति:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {studentProfiles.map((student) => (
                    <div
                      key={student.id}
                      className="p-3 rounded-2xl bg-white border border-[#C59B27]/20 shadow-xs flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-[#102A43] text-[#FAF7F2] flex items-center justify-center font-bold text-sm">
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <h5 className="font-bold text-xs sm:text-sm text-[#102A43] font-devanagari">
                            {student.name}
                          </h5>
                          <span className="text-[11px] text-[#1E293B]/60">
                            {student.completedLessonsCount} पाठ पूर्ण • {student.totalListeningMinutes} मि. श्रवण
                          </span>
                        </div>
                      </div>
                      <span className="text-xs text-[#0B6E64] font-semibold">उत्कृष्ट</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Existing Assignments */}
          {activeTab === 'assignments' && (
            <div className="space-y-3">
              {assignments.map((a) => (
                <div
                  key={a.id}
                  className="p-4 rounded-2xl bg-white border border-[#C59B27]/25 shadow-sm space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0B6E64]/10 text-[#0B6E64] font-bold">
                      {a.lessonTitleDevanagari}
                    </span>
                    <span className="text-xs text-[#1E293B]/60 font-mono">
                      नियत तिथि: {a.dueDate}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-[#102A43] font-devanagari">{a.title}</h4>
                  <p className="text-xs text-[#1E293B]/70">{a.teacherNote}</p>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Create Assignment Form */}
          {activeTab === 'new_assignment' && (
            <form onSubmit={handleCreateAssignment} className="space-y-4 bg-white p-5 rounded-3xl border border-[#C59B27]/30 shadow-sm">
              <h3 className="font-bold text-sm text-[#102A43] font-devanagari border-b pb-2">
                नया अभ्यास एवं गृहकार्य जारी करें (Create Homework)
              </h3>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#102A43] font-devanagari">
                  अभ्यास का शीर्षक (Title) *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="उदा: श्रीयमुनाष्टकम् प्रथम ३ श्लोक कण्ठस्थ करें"
                  className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari focus:outline-[#0B6E64]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    संबद्ध पाठ (Lesson)
                  </label>
                  <select
                    value={newLessonId}
                    onChange={(e) => setNewLessonId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari focus:outline-[#0B6E64]"
                  >
                    {lessons.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.lessonNumber}. {l.titleDevanagari}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    अंतिम समर्पण तिथि (Due Date)
                  </label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs focus:outline-[#0B6E64]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#102A43] font-devanagari">
                  विद्यार्थियों के लिए निर्देश (Teacher's Note)
                </label>
                <textarea
                  rows={3}
                  value={newTeacherNote}
                  onChange={(e) => setNewTeacherNote(e.target.value)}
                  placeholder="उदा: प्रतिदिन सायंकाल तानपूरे के साथ ३ बार श्रवण एवं शुद्ध उच्चारण अभ्यास करें।"
                  className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari focus:outline-[#0B6E64]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-[#0B6E64] hover:bg-[#08544C] text-white font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 transition cursor-pointer shadow-md"
              >
                <Send size={16} />
                <span>अभ्यास जारी करें (Publish Assignment)</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
