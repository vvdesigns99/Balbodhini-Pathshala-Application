import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Users,
  Plus,
  Shield,
  Clock,
  BookOpen,
  CheckCircle2,
  Lock,
  ChevronRight,
  Sparkles,
  LogOut,
} from 'lucide-react';
import { TilakIcon, MorPankhIcon } from '../common/DevotionalMotif';
import { StudentProfile } from '../../types';

export const ParentPortalModal: React.FC = () => {
  const {
    isParentPortalOpen,
    setIsParentPortalOpen,
    studentProfiles,
    activeStudent,
    switchStudentWithPin,
    lessons,
    progress,
    assignments,
    logout,
    currentUser,
  } = useApp();

  const [selectedStudentId, setSelectedStudentId] = useState<string>(activeStudent.id);
  const [showAddChildModal, setShowAddChildModal] = useState<boolean>(false);
  const [newChildName, setNewChildName] = useState<string>('');
  const [newChildAge, setNewChildAge] = useState<number>(7);
  const [newChildPin, setNewChildPin] = useState<string>('1234');

  if (!isParentPortalOpen) return null;

  const currentViewingStudent =
    studentProfiles.find((s) => s.id === selectedStudentId) || activeStudent;

  const studentAssignments = assignments.filter((a) =>
    a.assignedStudentIds.includes(currentViewingStudent.id)
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#102A43]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-[#FAF7F2] w-full max-w-3xl rounded-3xl shadow-2xl border border-[#C59B27]/50 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-[#102A43] text-white flex items-center justify-between border-b border-[#C59B27]/30">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-[#E67E22]/20 text-[#E67E22] border border-[#E67E22]/40">
              <Users size={20} />
            </div>
            <div>
              <h2 className="font-bold text-base font-devanagari">
                अभिभावक एवं पालक नियंत्रण (Parent Dashboard)
              </h2>
              <p className="text-xs text-[#FAF7F2]/70">
                बालकों के अध्ययन, श्रवण समय एवं प्रगति की समीक्षा
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => {
                setIsParentPortalOpen(false);
                logout();
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-100 border border-red-400/40 text-xs font-bold transition cursor-pointer"
              title="अभिभावक सत्र से लॉगआउट करें (Logout)"
            >
              <LogOut size={13} />
              <span className="hidden sm:inline font-devanagari">लॉगआउट (Logout)</span>
            </button>
            <button
              onClick={() => setIsParentPortalOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* 1. Student Profiles Switcher Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs text-[#102A43] uppercase tracking-wider font-devanagari">
                पंजीकृत बाल विद्यार्थी ({studentProfiles.length})
              </h3>
              <button
                onClick={() => setShowAddChildModal(true)}
                className="text-xs text-[#0B6E64] font-bold hover:underline flex items-center space-x-1 cursor-pointer"
              >
                <Plus size={14} />
                <span>नया बालक जोड़ें</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {studentProfiles.map((student) => {
                const isSelected = student.id === currentViewingStudent.id;
                return (
                  <div
                    key={student.id}
                    onClick={() => setSelectedStudentId(student.id)}
                    className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-white border-[#0B6E64] ring-2 ring-[#0B6E64]/30 shadow-md'
                        : 'bg-[#FFFDF9] border-[#C59B27]/20 hover:border-[#C59B27]'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#102A43] to-[#0B6E64] text-white flex items-center justify-center font-bold text-base shadow-sm">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-[#102A43] font-devanagari">
                          {student.name}
                        </h4>
                        <span className="text-xs text-[#1E293B]/60">
                          आयु: {student.age} वर्ष • पिन: ****
                        </span>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0B6E64] text-white font-semibold">
                        सक्रिय
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Detailed Analytics for Selected Student */}
          <div className="p-5 rounded-3xl bg-white border border-[#C59B27]/30 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-black/5 pb-3">
              <div>
                <h4 className="font-bold text-base text-[#102A43] font-devanagari">
                  {currentViewingStudent.name} — प्रगति विश्लेषण
                </h4>
                <p className="text-xs text-[#1E293B]/60">
                  पाठशाला अध्ययन सत्र: २०२६-२०२७
                </p>
              </div>
              <button
                onClick={() => {
                  switchStudentWithPin(currentViewingStudent.id, currentViewingStudent.pin || '');
                  setIsParentPortalOpen(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-[#0B6E64] text-white text-xs font-semibold hover:bg-[#08544C] transition cursor-pointer"
              >
                इस बालक के रूप में लॉगिन करें
              </button>
            </div>

            {/* Metrics cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#C59B27]/20 text-center space-y-1">
                <Clock size={18} className="text-[#0B6E64] mx-auto" />
                <span className="text-xs text-[#1E293B]/70 block font-devanagari">कुल श्रवण समय</span>
                <span className="text-lg font-bold text-[#102A43] font-mono">
                  {currentViewingStudent.totalListeningMinutes} मिनट
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#C59B27]/20 text-center space-y-1">
                <CheckCircle2 size={18} className="text-[#0B6E64] mx-auto" />
                <span className="text-xs text-[#1E293B]/70 block font-devanagari">पूर्ण पाठ</span>
                <span className="text-lg font-bold text-[#102A43] font-mono">
                  {currentViewingStudent.completedLessonsCount} / {lessons.length}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#C59B27]/20 text-center space-y-1">
                <Sparkles size={18} className="text-[#E67E22] mx-auto" />
                <span className="text-xs text-[#1E293B]/70 block font-devanagari">गृहकार्य पूर्णता</span>
                <span className="text-lg font-bold text-[#E67E22] font-mono">
                  100%
                </span>
              </div>
            </div>

            {/* Assignments List */}
            <div className="space-y-2 pt-2">
              <h5 className="font-bold text-xs text-[#102A43] uppercase tracking-wider font-devanagari">
                शिक्षक द्वारा प्रदत्त अभ्यास (Assignments):
              </h5>
              {studentAssignments.length === 0 ? (
                <p className="text-xs text-[#1E293B]/60">कोई गृहकार्य लंबित नहीं है।</p>
              ) : (
                studentAssignments.map((a) => (
                  <div
                    key={a.id}
                    className="p-3 rounded-xl bg-[#FAF7F2] border border-[#C59B27]/20 flex items-center justify-between text-xs"
                  >
                    <div>
                      <h6 className="font-bold text-[#102A43] font-devanagari">{a.title}</h6>
                      <p className="text-[#1E293B]/70 mt-0.5">{a.teacherNote}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#0B6E64]/10 text-[#0B6E64] font-semibold shrink-0">
                      नियत: {a.dueDate}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-[#FAF3E3] border-t border-[#C59B27]/20 flex items-center justify-between text-xs text-[#102A43]/80">
          <span>सुरक्षित पालक नियंत्रण • कोई बाहरी ट्रैकिंग नहीं</span>
          <button
            onClick={() => setIsParentPortalOpen(false)}
            className="px-4 py-1.5 rounded-xl bg-[#102A43] text-white font-semibold hover:bg-[#0B1E32] transition cursor-pointer"
          >
            पूर्ण
          </button>
        </div>
      </div>
    </div>
  );
};
