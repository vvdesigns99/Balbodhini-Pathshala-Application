import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  Sparkles,
  RotateCcw,
  Send,
  Radio,
  HelpCircle,
  ShieldCheck,
  Headphones,
  User,
  HeartHandshake,
} from 'lucide-react';
import { TilakIcon, MorPankhIcon } from './DevotionalMotif';

interface ConversationTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  audioUrl?: string;
  voiceId?: string;
  suggestedFollowUps?: string[];
}

const CURATED_VOICES = [
  { id: 'vaani', nameDevanagari: 'वाणी (अध्यापिका)', gender: 'female', roleDesc: 'सरल, स्नेही शिक्षिका स्वर', pitch: 1.15, rate: 0.92 },
  { id: 'meera', nameDevanagari: 'मीरा (कथा वाचिका)', gender: 'female', roleDesc: 'भक्तिमय, भावपूर्ण कथा स्वर', pitch: 1.05, rate: 0.88 },
  { id: 'madhav', nameDevanagari: 'माधव (शिक्षक)', gender: 'male', roleDesc: 'गंभीर, सुस्पष्ट बाल शिक्षक', pitch: 0.95, rate: 0.92 },
  { id: 'keshav', nameDevanagari: 'केशव (स्तोत्र वाचक)', gender: 'male', roleDesc: 'शांत, वैदिक स्तोत्र स्वर', pitch: 0.88, rate: 0.82 },
];

const STARTER_PROMPTS = [
  'श्रीकृष्ण शरणं मम का क्या अर्थ है?',
  'माखनचोरी की प्यारी कथा सुनाओ',
  'श्रीमहाप्रभुजी कौन हैं?',
  'यमुनाष्टकम् का भावार्थ बताओ',
  'श्रीनाथजी के आठ समय कौन से हैं?',
  'पुष्टिमार्ग में सेवा का क्या महत्व है?',
];

export const VoiceConversationModal: React.FC = () => {
  const { isVoiceConversationOpen, setIsVoiceConversationOpen, activeStudent } = useApp();

  const [conversation, setConversation] = useState<ConversationTurn[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      text: `जय श्री कृष्ण ${activeStudent?.name?.split(' ')[0] || 'बालक'}! मैं आपकी 'श्रीवल्लभ बाल मित्र' वाणी हूँ। आप मुझसे पुष्टिमार्ग, श्रीकृष्ण बाल लीला, यमुनाष्टकम्, श्लोक या सेवा के विषय में कुछ भी बोलकर पूछ सकते हैं। बोलिए, मैं सुन रही हूँ!`,
      timestamp: 'अभी',
      suggestedFollowUps: [
        'श्रीकृष्ण शरणं मम का क्या अर्थ है?',
        'माखनचोरी की प्यारी कथा सुनाओ',
        'श्रीमहाप्रभुजी का संक्षिप्त परिचय दो',
      ],
    },
  ]);

  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('vaani');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechTranscript, setSpeechTranscript] = useState<string>('');
  const [typedInput, setTypedInput] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [handsFreeMode, setHandsFreeMode] = useState<boolean>(true);
  const [speechRecognitionSupported, setSpeechRecognitionSupported] = useState<boolean>(true);
  const [micPermissionDenied, setMicPermissionDenied] = useState<boolean>(false);

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechRecognitionSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'hi-IN';

      recognition.onstart = () => {
        setIsListening(true);
        setMicPermissionDenied(false);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          currentTranscript += event.results[i][0].transcript;
        }
        setSpeechTranscript(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setMicPermissionDenied(true);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch (e) {
      console.warn('Error setting up speech recognition:', e);
      setSpeechRecognitionSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      stopSpeaking();
    };
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (isVoiceConversationOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversation, isVoiceConversationOpen, isListening]);

  // Stop listening or speaking when modal closes
  useEffect(() => {
    if (!isVoiceConversationOpen) {
      stopListening();
      stopSpeaking();
    }
  }, [isVoiceConversationOpen]);

  const startListening = () => {
    stopSpeaking();
    setSpeechTranscript('');
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn('Recognition start retry:', err);
        try {
          recognitionRef.current.stop();
          setTimeout(() => recognitionRef.current.start(), 150);
        } catch {
          // ignore
        }
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
    }
    setIsSpeaking(false);
  };

  // Speak text in authentic Hindi voice
  const speakText = (text: string, voiceIdToUse?: string) => {
    stopSpeaking();
    const activeVoice = CURATED_VOICES.find((v) => v.id === (voiceIdToUse || selectedVoiceId)) || CURATED_VOICES[0];

    if (!('speechSynthesis' in window)) {
      return;
    }

    // Clean text of markdown or symbols for smooth spoken delivery
    const cleanSpeech = text
      .replace(/[#*`_~[\]()]/g, '')
      .replace(/जय श्री कृष्ण/g, 'जय श्री कृष्ण!')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    utterance.lang = 'hi-IN';
    utterance.pitch = activeVoice.pitch;
    utterance.rate = activeVoice.rate;

    // Try to pick an authentic Hindi voice if available in browser
    const voices = window.speechSynthesis.getVoices();
    const hindiVoice = voices.find((v) => v.lang.includes('hi') || v.lang.includes('Hindi') || v.name.includes('Hindi'));
    if (hindiVoice) {
      utterance.voice = hindiVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      // If Hands-free mode is on, auto-listen for child's reply after a gentle pause!
      if (handsFreeMode && isVoiceConversationOpen) {
        setTimeout(() => {
          startListening();
        }, 700);
      }
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
    };

    synthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  // Send message to voice conversation endpoint
  const sendMessage = async (userText: string) => {
    const trimmed = userText.trim();
    if (!trimmed || isProcessing) return;

    stopListening();
    stopSpeaking();
    setSpeechTranscript('');
    setTypedInput('');
    setIsProcessing(true);

    const userTurn: ConversationTurn = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Optimistically update conversation
    const updatedHistory = [...conversation, userTurn];
    setConversation(updatedHistory);

    try {
      // Build server request payload
      const response = await fetch('/api/conversation/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          voiceId: selectedVoiceId,
          conversationHistory: updatedHistory.map((t) => ({
            role: t.role === 'user' ? 'user' : 'model',
            content: t.text,
          })),
          studentName: activeStudent?.name?.split(' ')[0] || 'बालक',
        }),
      });

      const data = await response.json();

      if (data.success && data.replyText) {
        const assistantTurn: ConversationTurn = {
          id: `asst-${Date.now()}`,
          role: 'assistant',
          text: data.replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          audioUrl: data.audioUrl,
          voiceId: selectedVoiceId,
          suggestedFollowUps: data.suggestedFollowUps || [],
        };

        setConversation((prev) => [...prev, assistantTurn]);

        // Speak aloud
        speakText(data.replyText, selectedVoiceId);
      } else {
        throw new Error(data.error || 'उत्तर प्राप्त नहीं हो सका');
      }
    } catch (err: any) {
      console.warn('Voice API issue, falling back to local guidance:', err);
      const fallbackReply = `जय श्री कृष्ण! आपका प्रश्न बहुत उत्तम है। पुष्टिमार्ग में प्रभु श्रीकृष्ण की प्रेममयी सेवा एवं नित्य सत्संग ही सर्वोपरि है। कृपया अपना प्रश्न पुनः बोलें।`;
      const assistantTurn: ConversationTurn = {
        id: `asst-${Date.now()}`,
        role: 'assistant',
        text: fallbackReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowUps: STARTER_PROMPTS.slice(0, 3),
      };
      setConversation((prev) => [...prev, assistantTurn]);
      speakText(fallbackReply, selectedVoiceId);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVoiceSend = () => {
    if (speechTranscript.trim()) {
      sendMessage(speechTranscript);
    } else {
      stopListening();
    }
  };

  if (!isVoiceConversationOpen) return null;

  const currentVoiceObj = CURATED_VOICES.find((v) => v.id === selectedVoiceId) || CURATED_VOICES[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#FAF7F2] w-full max-w-2xl max-h-[90vh] rounded-[32px] border-2 border-[#D4AF37]/50 shadow-2xl flex flex-col overflow-hidden">
        {/* Top Header Bar */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#0F3460] via-[#1A535C] to-[#0F3460] text-white flex items-center justify-between border-b border-[#D4AF37]/40">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-white/10 border border-[#D4AF37] flex items-center justify-center shadow-inner">
              <TilakIcon size={20} className="text-[#F2994A]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base sm:text-lg font-bold font-devanagari tracking-wide text-white">
                  आचार्य वाणी एवं बाल-संवाद
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F2994A] text-white font-bold uppercase tracking-wider">
                  Voice AI
                </span>
              </div>
              <p className="text-[11px] text-[#FDFBF7]/80 font-medium">
                Pushtimarg Interactive Voice Conversation
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Hands Free Voice Mode Toggle */}
            <button
              onClick={() => setHandsFreeMode(!handsFreeMode)}
              className={`hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer border ${
                handsFreeMode
                  ? 'bg-[#0B6E64] text-white border-[#D4AF37]/50 shadow-xs'
                  : 'bg-white/10 text-white/70 border-white/20 hover:bg-white/20'
              }`}
              title="हैंड्स-फ्री मोड (Hands-free automatic voice turn-taking)"
            >
              <Radio size={12} className={handsFreeMode ? 'animate-pulse text-[#F2994A]' : ''} />
              <span className="text-[11px]">हैंड्स-फ्री: {handsFreeMode ? 'चालू' : 'बंद'}</span>
            </button>

            {/* Close Button */}
            <button
              onClick={() => setIsVoiceConversationOpen(false)}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              aria-label="संवाद बंद करें"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Voice Selector Strip */}
        <div className="px-4 py-2.5 bg-white border-b border-[#D4AF37]/20 flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center space-x-1.5 text-xs text-[#0F3460] font-bold shrink-0 font-devanagari">
            <Headphones size={14} className="text-[#0B6E64]" />
            <span>स्वर साथी:</span>
          </div>

          <div className="flex items-center space-x-1.5 shrink-0">
            {CURATED_VOICES.map((voice) => (
              <button
                key={voice.id}
                onClick={() => {
                  stopSpeaking();
                  setSelectedVoiceId(voice.id);
                }}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition cursor-pointer font-devanagari flex items-center space-x-1 ${
                  selectedVoiceId === voice.id
                    ? 'bg-[#0F3460] text-white font-bold shadow-xs'
                    : 'bg-[#FDFBF7] text-[#0F3460]/75 hover:bg-[#FAF7F2] border border-[#D4AF37]/30'
                }`}
              >
                <span>{voice.nameDevanagari}</span>
              </button>
            ))}
          </div>

          {isSpeaking && (
            <button
              onClick={stopSpeaking}
              className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[11px] font-bold hover:bg-red-200 transition cursor-pointer"
            >
              <VolumeX size={12} />
              <span>रोकें</span>
            </button>
          )}
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-[#FAF7F2]">
          {conversation.map((turn) => {
            const isUser = turn.role === 'user';
            return (
              <div
                key={turn.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
              >
                <div className="flex items-center space-x-1.5 text-[11px] text-[#0F3460]/60 px-1 font-devanagari">
                  {isUser ? (
                    <>
                      <span>{turn.timestamp}</span>
                      <span className="font-bold text-[#F2994A]">{activeStudent?.name || 'विद्यार्थी'}</span>
                      <User size={11} className="text-[#F2994A]" />
                    </>
                  ) : (
                    <>
                      <Sparkles size={11} className="text-[#0B6E64]" />
                      <span className="font-bold text-[#0B6E64]">{currentVoiceObj.nameDevanagari}</span>
                      <span>{turn.timestamp}</span>
                    </>
                  )}
                </div>

                <div
                  className={`max-w-[85%] sm:max-w-[78%] p-3.5 sm:p-4 rounded-2xl text-sm sm:text-base font-devanagari leading-relaxed shadow-xs ${
                    isUser
                      ? 'bg-[#0F3460] text-white rounded-tr-none'
                      : 'bg-white text-[#0F3460] border border-[#D4AF37]/35 rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-line">{turn.text}</p>

                  {!isUser && (
                    <div className="mt-2.5 pt-2 border-t border-[#D4AF37]/20 flex items-center justify-between">
                      <button
                        onClick={() => speakText(turn.text, turn.voiceId)}
                        className="inline-flex items-center space-x-1 text-xs text-[#0B6E64] hover:text-[#0F3460] font-bold cursor-pointer transition"
                        title="पुनः सुनें (Listen again)"
                      >
                        <Volume2 size={13} />
                        <span>पुनः सुनें</span>
                      </button>

                      <div className="flex items-center space-x-1 text-[10px] text-[#0F3460]/50 font-sans">
                        <ShieldCheck size={11} className="text-emerald-600" />
                        <span>पुष्टिमार्ग मर्यादा स्वीकृत</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Follow-up question chips */}
                {!isUser && turn.suggestedFollowUps && turn.suggestedFollowUps.length > 0 && (
                  <div className="pt-1.5 pl-1 flex flex-wrap gap-1.5 max-w-[90%]">
                    {turn.suggestedFollowUps.map((prompt, idx) => (
                      <button
                        key={idx}
                        onClick={() => sendMessage(prompt)}
                        className="px-2.5 py-1 rounded-full bg-white hover:bg-[#FDFBF7] border border-[#D4AF37]/40 text-xs text-[#0F3460] hover:text-[#0B6E64] transition cursor-pointer font-devanagari flex items-center space-x-1"
                      >
                        <HelpCircle size={11} className="text-[#F2994A]" />
                        <span>{prompt}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Live listening / Speech transcript bubble */}
          {isListening && (
            <div className="flex flex-col items-end space-y-1 animate-in fade-in">
              <span className="text-[11px] text-[#F2994A] font-bold px-1 font-devanagari flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-[#F2994A] animate-ping" />
                <span>आप बोल रहे हैं...</span>
              </span>
              <div className="p-3.5 rounded-2xl rounded-tr-none bg-[#FDFBF7] border-2 border-[#F2994A] text-sm font-devanagari text-[#0F3460] max-w-[85%] shadow-md">
                <p className="italic">{speechTranscript || 'आपकी आवाज़ सुनी जा रही है...'}</p>
                <div className="mt-2 flex items-center justify-end space-x-2">
                  <button
                    onClick={handleVoiceSend}
                    disabled={!speechTranscript.trim()}
                    className="px-3 py-1 rounded-full bg-[#F2994A] text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                  >
                    पूरा हुआ (भेजें)
                  </button>
                  <button
                    onClick={stopListening}
                    className="px-2.5 py-1 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-semibold transition cursor-pointer"
                  >
                    रद्द करें
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Processing spinner */}
          {isProcessing && (
            <div className="flex items-center space-x-2 p-3 bg-white/70 rounded-2xl border border-[#D4AF37]/30 text-xs text-[#0F3460] font-devanagari w-fit">
              <Sparkles size={14} className="text-[#F2994A] animate-spin" />
              <span>श्रीवल्लभ बाल मित्र विचार कर रहे हैं एवं स्वर तैयार हो रहा है...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Mic Permission Warning if Denied */}
        {micPermissionDenied && (
          <div className="px-4 py-2 bg-amber-50 border-t border-amber-200 text-xs text-amber-800 flex items-center justify-between">
            <span>माइक्रोफोन अनुमति अस्वीकृत है। कृपया ब्राउज़र सेटिंग्स में माइक्रोफोन की अनुमति दें या नीचे लिखकर पूछें।</span>
            <button
              onClick={() => setMicPermissionDenied(false)}
              className="text-amber-900 font-bold ml-2 underline"
            >
              ठीक है
            </button>
          </div>
        )}

        {/* Bottom Interactive Voice & Input Controller */}
        <div className="p-3 sm:p-4 bg-white border-t border-[#D4AF37]/30 space-y-2.5">
          {/* Quick Starter Prompts Strip */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-xs">
            <span className="text-[11px] font-bold text-[#0F3460]/70 font-devanagari shrink-0">सुझाव:</span>
            {STARTER_PROMPTS.slice(0, 4).map((p, i) => (
              <button
                key={i}
                onClick={() => sendMessage(p)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-[#FAF7F2] hover:bg-[#FDFBF7] border border-[#D4AF37]/30 text-[#0F3460] hover:text-[#0B6E64] transition cursor-pointer font-devanagari text-[11px]"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Large Voice Action Orb and Input */}
          <div className="flex items-center space-x-2.5">
            {/* Big Pulsing Mic Button */}
            <button
              id="voice-conversation-mic-btn"
              onClick={isListening ? handleVoiceSend : startListening}
              className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer shrink-0 shadow-md ${
                isListening
                  ? 'bg-red-500 text-white ring-4 ring-red-300 scale-105'
                  : 'bg-gradient-to-tr from-[#0F3460] via-[#0B6E64] to-[#1A535C] text-white hover:scale-105 border-2 border-[#D4AF37]'
              }`}
              title={isListening ? 'बोलना बंद करें और भेजें' : 'बोलकर पूछें (Click to speak)'}
              aria-label={isListening ? 'बोलना समाप्त करें' : 'माइक चालू करें'}
            >
              {isListening ? (
                <>
                  <Mic size={22} className="animate-bounce" />
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#F2994A] rounded-full ring-2 ring-white animate-ping" />
                </>
              ) : (
                <Mic size={22} className="text-[#F2994A]" />
              )}
            </button>

            {/* Typed Input Fallback */}
            <div className="flex-1 relative flex items-center">
              <input
                type="text"
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    sendMessage(typedInput);
                  }
                }}
                placeholder={isListening ? 'आपकी आवाज़ सुनी जा रही है...' : 'यहाँ बोलें या प्रश्न टाइप करें...'}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-full border border-[#D4AF37]/40 text-xs sm:text-sm font-devanagari focus:outline-none focus:ring-2 focus:ring-[#0B6E64] bg-[#FAF7F2]"
              />
              <button
                onClick={() => sendMessage(typedInput)}
                disabled={!typedInput.trim() || isProcessing}
                className="absolute right-1.5 p-1.5 rounded-full bg-[#0F3460] hover:bg-[#1A535C] text-white disabled:opacity-30 transition cursor-pointer"
                title="संदेश भेजें"
              >
                <Send size={14} />
              </button>
            </div>

            {/* Clear conversation */}
            <button
              onClick={() => {
                stopSpeaking();
                stopListening();
                setConversation([
                  {
                    id: `turn-init-${Date.now()}`,
                    role: 'assistant',
                    text: `जय श्री कृष्ण! नया संवाद प्रारंभ हुआ। आप क्या पूछना चाहते हैं?`,
                    timestamp: 'अभी',
                    suggestedFollowUps: STARTER_PROMPTS.slice(0, 3),
                  },
                ]);
              }}
              className="p-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition cursor-pointer shrink-0"
              title="नया संवाद प्रारंभ करें"
            >
              <RotateCcw size={16} />
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#0F3460]/60 px-2 font-devanagari">
            <span className="flex items-center space-x-1">
              <Sparkles size={11} className="text-[#F2994A]" />
              <span>माइक दबाएं और हिंदी में सहजता से बातचीत करें</span>
            </span>
            <span className="hidden sm:inline">हैंड्स-फ्री मोड में उत्तर के बाद स्वतः सुनना शुरू होता है</span>
          </div>
        </div>
      </div>
    </div>
  );
};
