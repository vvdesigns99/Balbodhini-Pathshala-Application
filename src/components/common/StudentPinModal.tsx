import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import { MorPankhIcon, LotusIcon, TilakIcon } from './DevotionalMotif';
import { StudentProfile } from '../../types';

export const StudentPinModal: React.FC = () => {
  const {
    isStudentPinOpen,
    setIsStudentPinOpen,
    studentProfiles,
    switchStudentWithPin,
    pendingStudentToSwitch,
    setPendingStudentToSwitch,
    activeStudent,
  } = useApp();

  const [selectedStudent, setSelectedStudent] = useState<StudentProfile>(
    pendingStudentToSwitch || activeStudent
  );
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  if (!isStudentPinOpen) return null;

  const handleSelectStudent = (student: StudentProfile) => {
    setSelectedStudent(student);
    setPin('');
    setError(false);
  };

  const handleNumberPress = (num: string) => {
    if (pin.length < 4) {
      const nextPin = pin + num;
      setPin(nextPin);
      if (nextPin.length === 4) {
        // Auto verify
        setTimeout(() => {
          const success = switchStudentWithPin(selectedStudent.id, nextPin);
          if (success) {
            setIsStudentPinOpen(false);
            setPendingStudentToSwitch(null);
            setPin('');
            setError(false);
          } else {
            setError(true);
            setPin('');
          }
        }, 150);
      }
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F3460]/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-[#FDFBF7] w-full max-w-sm rounded-[32px] shadow-2xl border-2 border-[#D4AF37]/40 overflow-hidden text-[#2D3436]">
        {/* Header */}
        <div className="p-4 bg-[#0F3460] text-white flex items-center justify-between border-b border-[#D4AF37]/30">
          <div className="flex items-center space-x-2">
            <TilakIcon size={18} className="text-[#F2994A]" />
            <h3 className="font-bold text-sm font-devanagari text-[#FDFBF7]">
              बालक प्रोफ़ाइल चुनें (Switch Profile)
            </h3>
          </div>
          <button
            onClick={() => {
              setIsStudentPinOpen(false);
              setPendingStudentToSwitch(null);
            }}
            className="p-1 rounded-full hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Student Avatars Grid */}
        <div className="p-5 text-center space-y-4">
          <p className="text-xs text-[#2D3436]/70 font-devanagari font-medium">
            अध्ययन आरम्भ करने के लिए अपनी प्रोफ़ाइल चुनें:
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            {studentProfiles.map((student) => {
              const isSelected = selectedStudent.id === student.id;
              return (
                <button
                  key={student.id}
                  onClick={() => handleSelectStudent(student)}
                  className={`p-3 rounded-[20px] border flex flex-col items-center space-y-1.5 transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#1A535C]/10 border-[#1A535C] ring-2 ring-[#1A535C]/30 shadow-xs'
                      : 'bg-white border-[#D4AF37]/25 hover:border-[#D4AF37]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-[#1A535C] text-[#FDFBF7] flex items-center justify-center font-bold text-base shadow-xs relative border border-[#D4AF37]/40">
                    {student.name.charAt(0)}
                    {isSelected && (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#1A535C] text-white flex items-center justify-center border border-white">
                        <CheckCircle2 size={12} />
                      </div>
                    )}
                  </div>
                  <span className="text-xs font-bold font-devanagari truncate w-full text-[#0F3460]">
                    {student.name.split(' ')[0]}
                  </span>
                  <span className="text-[10px] text-[#2D3436]/60 font-medium">{student.age} वर्ष</span>
                </button>
              );
            })}
          </div>

          {/* PIN Dots Display */}
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-center space-x-1 text-xs text-[#2D3436]/70 font-medium">
              <Lock size={12} className="text-[#D4AF37]" />
              <span>४ अंकों का बाल पिन (PIN):</span>
            </div>

            <div className="flex justify-center space-x-3">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`w-3.5 h-3.5 rounded-full border transition-all ${
                    pin.length > idx
                      ? 'bg-[#F2994A] border-[#F2994A] scale-110'
                      : 'bg-white border-[#D4AF37]/40'
                  }`}
                />
              ))}
            </div>

            {error && (
              <p className="text-xs text-red-600 font-bold flex items-center justify-center space-x-1 animate-shake">
                <AlertCircle size={13} />
                <span>पिन सही नहीं है (डिफ़ॉल्ट पिन: 1234)</span>
              </p>
            )}
          </div>

          {/* Numpad */}
          <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto pt-1">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                onClick={() => handleNumberPress(digit)}
                className="w-full py-2.5 rounded-[16px] bg-white border border-[#D4AF37]/25 hover:bg-[#FAF7F2] font-bold text-base text-[#0F3460] active:scale-95 transition shadow-2xs cursor-pointer"
              >
                {digit}
              </button>
            ))}
            <button
              onClick={() => {
                // Direct bypass for quick child access
                switchStudentWithPin(selectedStudent.id, selectedStudent.pin || '');
                setIsStudentPinOpen(false);
              }}
              className="py-2.5 rounded-[16px] text-[11px] text-[#1A535C] font-bold hover:bg-[#1A535C]/10 transition cursor-pointer"
            >
              सीधा प्रवेश
            </button>
            <button
              onClick={() => handleNumberPress('0')}
              className="py-2.5 rounded-[16px] bg-white border border-[#D4AF37]/25 hover:bg-[#FAF7F2] font-bold text-base text-[#0F3460] active:scale-95 transition shadow-2xs cursor-pointer"
            >
              0
            </button>
            <button
              onClick={handleDelete}
              className="py-2.5 rounded-[16px] text-xs text-[#2D3436]/70 hover:bg-black/5 active:scale-95 transition cursor-pointer font-bold"
            >
              हटाएं
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
