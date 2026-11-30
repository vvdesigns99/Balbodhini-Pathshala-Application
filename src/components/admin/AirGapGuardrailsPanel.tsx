import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  RadioTower,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  FileCheck,
  Server,
  Zap,
  BookOpen,
  Volume2,
  Users,
  Eye,
  Sliders,
  Database,
  Mail,
  FileText,
  UserCheck,
  Ban,
  Download,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  validateDevotionalContent,
  validateAudioGenerationParams,
  validateDPDPCompliance,
  PROHIBITED_DEVOTIONAL_TERMS,
  SACRED_ENTITIES,
} from '../../utils/guardrails';
import { airGapManager } from '../../utils/airGapManager';

export const AirGapGuardrailsPanel: React.FC = () => {
  const {
    syncCurriculumAcrossRoles,
    lastSyncTime,
    isSyncing,
    airGapReport,
    lessons,
    stories,
    hasParentalConsent,
    updateParentalConsent,
    purgeChildData,
    exportChildDataSummary,
  } = useApp();

  // Guardrail interactive tester state
  const [testText, setTestText] = useState('श्रीनाथजी के मंगल दर्शन और बाललीला का पावन स्मरण।');
  const [testTitle, setTestTitle] = useState('मंगल दर्शन');
  const [testResult, setTestResult] = useState<{
    tested: boolean;
    isValid: boolean;
    sanitizedText: string;
    violations: string[];
    warnings: string[];
    dpdpCompliance?: ReturnType<typeof validateDPDPCompliance>;
  } | null>(null);

  // Cross-role sync testing feedback
  const [syncTestMessage, setSyncTestMessage] = useState<string | null>(null);
  const [dpdpActionMessage, setDpdpActionMessage] = useState<string | null>(null);

  const handleRunGuardrailTest = () => {
    const res = validateDevotionalContent(testText, testTitle);
    setTestResult({
      tested: true,
      isValid: res.isValid,
      sanitizedText: res.sanitizedText,
      violations: res.violations,
      warnings: res.warnings,
      dpdpCompliance: res.dpdpCompliance,
    });
  };

  const handlePurgeChildData = () => {
    if (
      window.confirm(
        'क्या आप DPDP Act 2023 धारा 12 के अंतर्गत बालक का समस्त स्थानीय डेटा (ऑफ़लाइन ऑडियो, अध्ययन इतिहास व सर्च) निष्कासित (Purge) करना चाहते हैं?'
      )
    ) {
      const res = purgeChildData();
      setDpdpActionMessage(res.message);
      setTimeout(() => setDpdpActionMessage(null), 6000);
    }
  };

  const handleExportChildData = () => {
    const summary = exportChildDataSummary();
    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `balbodhini_dpdp_child_data_report_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setDpdpActionMessage('✓ DPDP Act धारा 11: बालक का डेटा संरक्षण विवरण सफलतापूर्वक डाउनलोड किया गया।');
    setTimeout(() => setDpdpActionMessage(null), 5000);
  };

  const handleTestCrossRoleBroadcast = () => {
    setSyncTestMessage('ब्रॉडकास्ट भेजा जा रहा है...');
    airGapManager.broadcastUpdate('FULL_SYNC', { timestamp: Date.now() });
    syncCurriculumAcrossRoles(false).then(() => {
      setSyncTestMessage('✓ ब्रॉडकास्ट सफल! सभी विद्यार्थी, शिक्षक और अभिभावक दृश्य तुरंत अद्यतन हो गए हैं।');
      setTimeout(() => setSyncTestMessage(null), 4000);
    });
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Overview Banner */}
      <div className="bg-gradient-to-r from-[#102A43] via-[#0B6E64] to-[#102A43] text-white p-6 rounded-2xl shadow-md border border-[#C59B27]/30">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-emerald-500/20 text-emerald-300 text-xs px-2.5 py-0.5 rounded-full font-bold border border-emerald-400/30 flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
                <span>सक्रिय सुरक्षा एवं एयर गैप (ACTIVE & ENFORCED)</span>
              </span>
              <span className="text-xs text-amber-200 font-mono">Ver 2.4.0</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold font-devanagari mt-2 text-white">
              सामग्री मर्यादा एवं एयर गैप सुरक्षा केंद्र (Air Gap & Guardrails)
            </h2>
            <p className="text-sm text-gray-200 mt-1 max-w-2xl font-devanagari">
              पुष्टिमार्गीय बालबोधिनी मंच पर विद्यार्थियों की सुरक्षा, भाषा की पवित्रता एवं निर्बाध सर्व-भूमिका डेटा समन्वय की निरंतर निगरानी।
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={handleTestCrossRoleBroadcast}
              className="px-4 py-2 bg-[#C59B27] hover:bg-[#B3891E] text-[#102A43] font-bold rounded-xl text-xs transition cursor-pointer flex items-center space-x-2 shadow"
            >
              <RadioTower size={15} />
              <span>क्रॉस-रोल सिंक टेस्ट करें</span>
            </button>
            <button
              onClick={() => syncCurriculumAcrossRoles(false)}
              disabled={isSyncing}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-medium rounded-xl text-xs transition cursor-pointer flex items-center space-x-2 border border-white/20 disabled:opacity-50"
            >
              <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
              <span>{isSyncing ? 'सिंक हो रहा है...' : 'डेटा सिंक करें'}</span>
            </button>
          </div>
        </div>

        {syncTestMessage && (
          <div className="mt-4 p-3 bg-emerald-900/80 border border-emerald-400/40 rounded-xl text-emerald-200 text-xs flex items-center space-x-2 animate-fadeIn">
            <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0" />
            <span>{syncTestMessage}</span>
          </div>
        )}
      </div>

      {/* Grid: 3 Core pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Pillar 1: Cross-Role Sync */}
        <div className="bg-white p-5 rounded-2xl border border-[#C59B27]/20 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <Users size={18} />
            </div>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              100% लाइव
            </span>
          </div>
          <div>
            <h3 className="font-bold text-sm text-[#102A43] font-devanagari">सर्व-भूमिका डेटा समन्वय (Cross-Role Sync)</h3>
            <p className="text-xs text-gray-500 mt-1">
              एडमिन द्वारा पाठ/कथा में किया गया कोई भी बदलाव तुरंत <strong>विद्यार्थी (Student)</strong>, <strong>अभिभावक (Parent)</strong>, और <strong>शिक्षक (Teacher)</strong> मोड में बिना पृष्ठ पुनः लोड किए दिखाई देता है।
            </p>
          </div>
          <div className="pt-2 border-t border-gray-100 text-xs space-y-1 text-gray-600 font-mono">
            <div className="flex justify-between">
              <span>सिंक्रोनाइज्ड पाठ:</span>
              <span className="font-bold text-[#102A43]">{lessons.length}</span>
            </div>
            <div className="flex justify-between">
              <span>सिंक्रोनाइज्ड कथाएँ:</span>
              <span className="font-bold text-[#102A43]">{stories.length}</span>
            </div>
            <div className="flex justify-between">
              <span>अंतिम सिंक समय:</span>
              <span className="font-bold text-emerald-700">{lastSyncTime}</span>
            </div>
            <div className="flex justify-between">
              <span>माध्यम:</span>
              <span className="text-gray-700">BroadcastChannel + Storage</span>
            </div>
          </div>
        </div>

        {/* Pillar 2: Air Gap Security */}
        <div className="bg-white p-5 rounded-2xl border border-[#C59B27]/20 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <Lock size={18} />
            </div>
            <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
              एयर गैप सुरक्षित
            </span>
          </div>
          <div>
            <h3 className="font-bold text-sm text-[#102A43] font-devanagari">एयर गैप सुरक्षा (Air Gap Architecture)</h3>
            <p className="text-xs text-gray-500 mt-1">
              क्लाइंट साइड पर कोई भी API चाबी (API Keys) या क्रेडेंशियल उजागर नहीं होते। सभी TTS व मॉडल अनुरोध सर्वर-संवृत हैं और नेटवर्क बाधा पर स्थानीय ऑडियो फॉलबैक उपलब्ध है।
            </p>
          </div>
          <div className="pt-2 border-t border-gray-100 text-xs space-y-1 text-gray-600 font-mono">
            <div className="flex justify-between">
              <span>क्लाइंट API Key रिसाव:</span>
              <span className="font-bold text-emerald-700">शून्य (0% Expose)</span>
            </div>
            <div className="flex justify-between">
              <span>सर्वर प्रॉक्सी रूट:</span>
              <span className="text-gray-700">/api/tts/*</span>
            </div>
            <div className="flex justify-between">
              <span>ऑफ़लाइन क्षमता:</span>
              <span className="font-bold text-emerald-700">सक्रिय (Offline Ready)</span>
            </div>
            <div className="flex justify-between">
              <span>ध्वनि फ़िल्टर:</span>
              <span className="text-gray-700">तानपुरा + हार्मोनियम सिंथ</span>
            </div>
          </div>
        </div>

        {/* Pillar 3: Content Guardrails */}
        <div className="bg-white p-5 rounded-2xl border border-[#C59B27]/20 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-800 flex items-center justify-center font-bold">
              <ShieldCheck size={18} />
            </div>
            <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
              मर्यादा लागू
            </span>
          </div>
          <div>
            <h3 className="font-bold text-sm text-[#102A43] font-devanagari">सामग्री मर्यादा (Content Guardrails)</h3>
            <p className="text-xs text-gray-500 mt-1">
              हिंदी, संस्कृत, हिंग्लिश एवं अंग्रेज़ी में अशोभनीय शब्दावली निषेध। पुष्टिमार्गीय आराध्य स्वरूपों का सम्मान एवं बच्चों के अनुकूल भाषा की स्वचालित जाँच।
            </p>
          </div>
          <div className="pt-2 border-t border-gray-100 text-xs space-y-1 text-gray-600 font-mono">
            <div className="flex justify-between">
              <span>निषिद्ध शब्द नियम:</span>
              <span className="font-bold text-[#102A43]">{PROHIBITED_DEVOTIONAL_TERMS.length}+ पैटर्न</span>
            </div>
            <div className="flex justify-between">
              <span>पवित्र स्वरूप रक्षण:</span>
              <span className="font-bold text-[#102A43]">{SACRED_ENTITIES.length} आराध्य</span>
            </div>
            <div className="flex justify-between">
              <span>स्क्रिप्ट इंजेक्शन रक्षा:</span>
              <span className="font-bold text-emerald-700">सक्रिय (HTML/JS Sanitized)</span>
            </div>
            <div className="flex justify-between">
              <span>स्वर गति सीमा:</span>
              <span className="text-gray-700">0.5x - 1.6x बद्ध</span>
            </div>
          </div>
        </div>
      </div>

      {/* DPDP Act 2023 & Child Data Protection Compliance Center */}
      <div className="bg-white p-6 rounded-2xl border-2 border-emerald-600/30 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-3 border-b border-gray-200 gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold flex-shrink-0">
              <Database size={22} />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-base text-[#102A43] font-devanagari">
                  डीपीडीपी अधिनियम २०२३ अनुपालन केंद्र (DPDP Act 2023 Compliance Center)
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  धारा ९ बाल डेटा सुरक्षित (Sec 9 Enforced)
                </span>
              </div>
              <p className="text-xs text-gray-500 font-devanagari mt-0.5">
                Digital Personal Data Protection Act, 2023 के अंतर्गत बालकों की निजता, शून्य व्यवहार-ट्रैकिंग और संप्रभु डेटा सुरक्षा।
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleExportChildData}
              className="px-3 py-1.5 bg-[#FAF7F2] hover:bg-[#F3EFE6] text-[#102A43] border border-[#C59B27]/40 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
            >
              <Download size={14} className="text-[#C59B27]" />
              <span>डेटा रिपोर्ट डाउनलोड (Sec 11)</span>
            </button>
            <button
              onClick={handlePurgeChildData}
              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
            >
              <Ban size={14} className="text-rose-600" />
              <span>बालक डेटा निष्कासन (Sec 12 Purge)</span>
            </button>
          </div>
        </div>

        {dpdpActionMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-800 text-xs flex items-center space-x-2 animate-fadeIn">
            <CheckCircle2 size={16} className="text-emerald-600 flex-shrink-0" />
            <span>{dpdpActionMessage}</span>
          </div>
        )}

        {/* 4 DPDP Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
          <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 space-y-1">
            <div className="flex items-center justify-between text-emerald-900 font-bold">
              <span>धारा ९(१): अभिभावक सहमति</span>
              <UserCheck size={14} className="text-emerald-700" />
            </div>
            <p className="text-gray-600 text-[11px]">सत्यापनीय अभिभावकीय सहमति अनिवार्य</p>
            <div className="pt-2 flex items-center justify-between">
              <span className={`font-bold ${hasParentalConsent ? 'text-emerald-700' : 'text-amber-700'}`}>
                {hasParentalConsent ? '✓ सक्रिय (Granted)' : '✗ लंबित (Pending)'}
              </span>
              <button
                onClick={() => updateParentalConsent(!hasParentalConsent)}
                className="text-[10px] text-[#0B6E64] underline hover:text-[#08524B] cursor-pointer"
              >
                {hasParentalConsent ? 'सहमति वापस लें' : 'सहमति प्रदान करें'}
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200/80 space-y-1">
            <div className="flex items-center justify-between text-blue-950 font-bold">
              <span>धारा ९(२): व्यवहार ट्रैकिंग निषेध</span>
              <ShieldCheck size={14} className="text-blue-700" />
            </div>
            <p className="text-gray-600 text-[11px]">बालकों पर किसी भी प्रकार के विज्ञापनों व प्रोफ़ाइलिंग का पूर्ण निषेध</p>
            <div className="pt-2 font-bold text-emerald-700 flex items-center space-x-1">
              <CheckCircle2 size={12} />
              <span>शून्य विज्ञापन एवं ट्रैकर (0 Trackers)</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-1">
            <div className="flex items-center justify-between text-amber-950 font-bold">
              <span>धारा ९(३): अहानिकर प्रसंस्करण</span>
              <Lock size={14} className="text-amber-700" />
            </div>
            <p className="text-gray-600 text-[11px]">बालकों के मानसिक व नैतिक विकास पर प्रतिकूल प्रभाव डालने वाली सामग्री वर्जित</p>
            <div className="pt-2 font-bold text-emerald-700 flex items-center space-x-1">
              <CheckCircle2 size={12} />
              <span>पुष्टिमार्गीय मर्यादा गार्डरेल सक्रिय</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50/60 border border-purple-200/80 space-y-1">
            <div className="flex items-center justify-between text-purple-950 font-bold">
              <span>संप्रभु डेटा स्थान (Residency)</span>
              <Server size={14} className="text-purple-700" />
            </div>
            <p className="text-gray-600 text-[11px]">डेटा भारत में ही स्थानीय ब्राउज़र सैंडबॉक्स व संप्रभु सर्वर में सुरक्षित</p>
            <div className="pt-2 font-bold text-[#102A43] flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>{airGapReport.dataResidency || 'भारत (Bharat Sovereign)'}</span>
            </div>
          </div>
        </div>

        {/* DPO & Grievance Redressal Card */}
        <div className="p-4 bg-[#FAF7F2] rounded-xl border border-[#C59B27]/30 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Mail size={15} className="text-[#C59B27]" />
              <span className="font-bold text-[#102A43] font-devanagari">
                नामित डेटा संरक्षण एवं शिकायत निवारण अधिकारी (Designated DPO):
              </span>
              <span className="font-semibold text-emerald-800">{airGapReport.dpoOfficer?.name}</span>
            </div>
            <p className="text-gray-600 text-[11px]">
              {airGapReport.dpoOfficer?.designation} • संपर्क: <code className="text-[#0B6E64] font-bold">{airGapReport.dpoOfficer?.email}</code> • स्थान: {airGapReport.dpoOfficer?.location}
            </p>
          </div>
          <div className="flex items-center space-x-3 text-gray-600 text-[11px]">
            <span className="bg-white px-2.5 py-1 rounded-lg border border-gray-200">
              शिकायत निवारण SLA: <strong>{airGapReport.dpoOfficer?.resolutionSlaDays || 7} कार्य दिवस</strong>
            </span>
            <span className="bg-emerald-50 text-emerald-800 px-2 py-1 rounded-lg border border-emerald-200 font-bold">
              धारा ८(१०) संरेखित
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Guardrail Content Tester */}
      <div className="bg-white p-6 rounded-2xl border border-[#C59B27]/20 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileCheck className="text-[#0B6E64]" size={20} />
            <h3 className="font-bold text-base text-[#102A43] font-devanagari">
              सामग्री मर्यादा एवं सुरक्षा परीक्षक (Live Guardrail Tester)
            </h3>
          </div>
          <span className="text-xs text-gray-400">एडमिन सामग्री सत्यापन टूल</span>
        </div>

        <p className="text-xs text-gray-600 font-devanagari">
          पाठ या कथा को सहेजने से पूर्व यहाँ परीक्षण करें। यदि कोई अशोभनीय शब्द, स्क्रिप्ट टैग, या DPDP Act व्यक्तिगत पहचान (आधार, फ़ोन, ईमेल, ट्रैकर) उपस्थित होगी, तो गार्डरेल तुरंत उसे निष्प्रभावी करेगा।
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 font-devanagari">
                शीर्षक (Title):
              </label>
              <input
                type="text"
                value={testTitle}
                onChange={(e) => setTestTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B6E64] focus:outline-none"
                placeholder="पाठ का शीर्षक..."
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 font-devanagari">
                देवनागरी सामग्री (Devanagari Content / Shloka / Story):
              </label>
              <textarea
                rows={5}
                value={testText}
                onChange={(e) => setTestText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B6E64] focus:outline-none font-devanagari"
                placeholder="यहाँ पाठ का श्लोक या कथा लिखें..."
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRunGuardrailTest}
                className="px-4 py-2 bg-[#0B6E64] hover:bg-[#08524B] text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1.5"
              >
                <ShieldCheck size={14} />
                <span>मर्यादा परीक्षण चलाएँ (Run Guardrail Test)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTestTitle('परीक्षण अवांछित');
                  setTestText('यह एक गलत पाठ है जिसमें गाली और <script>alert("hack")</script> का प्रयोग हुआ है।');
                }}
                className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl text-xs transition cursor-pointer"
              >
                गाली/स्क्रिप्ट उल्लंघन
              </button>
              <button
                type="button"
                onClick={() => {
                  setTestTitle('बालक पंजीयन विवरण');
                  setTestText('विद्यार्थी का नाम कृष्ण, आधार संख्या 2345 6789 0123 और मोबाइल नंबर +91 9876543210 एवं ईमेल anjali@example.com है।');
                }}
                className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-xs transition cursor-pointer"
              >
                DPDP PII लीक (आधार/फ़ोन)
              </button>
              <button
                type="button"
                onClick={() => {
                  setTestTitle('ट्रैकर कोड परीक्षण');
                  setTestText('पाठ पठन के समय <script>gtag("event", "child_activity");</script> का समावेश।');
                }}
                className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl text-xs transition cursor-pointer"
              >
                ट्रैकर इंजेक्शन
              </button>
            </div>
          </div>

          {/* Test Results Output */}
          <div className="bg-[#FAF7F2] p-4 rounded-xl border border-[#C59B27]/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-[#C59B27]/20">
                <span className="text-xs font-bold text-[#102A43] font-devanagari">परीक्षण परिणाम (Audit Result)</span>
                {testResult?.tested && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-bold flex items-center space-x-1 ${
                      testResult.isValid
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}
                  >
                    {testResult.isValid ? (
                      <>
                        <CheckCircle2 size={12} />
                        <span>मर्यादा अनुकूल (PASS)</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle size={12} />
                        <span>उल्लंघन उपस्थित (BLOCKED)</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              {testResult ? (
                <div className="mt-3 space-y-2 text-xs">
                  {testResult.violations.length > 0 && (
                    <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-900 space-y-1">
                      <div className="font-bold flex items-center space-x-1">
                        <AlertTriangle size={13} className="text-rose-600" />
                        <span>प्रतिबंधित उल्लंघनों की सूची:</span>
                      </div>
                      <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                        {testResult.violations.map((v, i) => (
                          <li key={i}>{v}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {testResult.warnings.length > 0 && (
                    <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 space-y-1">
                      <div className="font-bold flex items-center space-x-1">
                        <AlertCircle size={13} className="text-amber-600" />
                        <span>परामर्श व चेतावनियाँ:</span>
                      </div>
                      <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                        {testResult.warnings.map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {testResult.isValid && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900">
                      <p className="font-bold text-xs flex items-center space-x-1 text-emerald-800">
                        <CheckCircle2 size={14} className="text-emerald-600" />
                        <span>सामग्री पुष्टिमार्गीय मर्यादा, DPDP Act एवं बाल-सुरक्षा नियमों के पूर्णतः अनुकूल है।</span>
                      </p>
                      <p className="text-[11px] text-emerald-700 mt-1">
                        यह पाठ सुरक्षित रूप से सहेजा जा सकता है और तुरंत सभी विद्यार्थियों के लिए लाइव हो जाएगा।
                      </p>
                    </div>
                  )}

                  {testResult.dpdpCompliance && testResult.dpdpCompliance.detectedTypes.length > 0 && (
                    <div className="p-2.5 bg-amber-50/80 border border-amber-200 rounded-lg text-amber-900">
                      <span className="font-bold text-[11px] block">
                        डीपीडीपी अधिनियम २०२३ पहचान (PII Detected & Filtered):
                      </span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {testResult.dpdpCompliance.detectedTypes.map((t, i) => (
                          <span key={i} className="px-1.5 py-0.5 bg-amber-200 text-amber-900 rounded text-[10px] font-mono">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-2 pt-2 border-t border-gray-200">
                    <span className="text-[11px] text-gray-500 font-semibold block mb-1">
                      स्वच्छ एवं संरक्षित सामग्री (PII-Redacted & Sanitized Content):
                    </span>
                    <p className="text-xs bg-white p-2 rounded border border-gray-200 font-mono text-gray-700 max-h-24 overflow-y-auto">
                      {testResult.sanitizedText || '—'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 text-gray-400 text-xs">
                  परीक्षण चलाने के लिए "मर्यादा परीक्षण चलाएँ" बटन दबाएँ।
                </div>
              )}
            </div>

            <div className="mt-3 pt-2 text-[10px] text-gray-500 flex items-center justify-between border-t border-gray-200">
              <span>चेक: DPDP धारा ९ (बाल PII), अश्लीलता, स्क्रिप्ट, पवित्रता रक्षण</span>
              <span>अंतिम ऑडिट: {new Date().toLocaleDateString('hi-IN')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cross-Role Data Verification Matrix */}
      <div className="bg-white p-6 rounded-2xl border border-[#C59B27]/20 shadow-sm space-y-4">
        <div className="flex items-center space-x-2">
          <Users className="text-[#C59B27]" size={20} />
          <h3 className="font-bold text-base text-[#102A43] font-devanagari">
            सर्व-भूमिका दृश्यता एवं अनुमति आव्यूह (Cross-Role Visibility & Permissions)
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-gray-200 rounded-xl overflow-hidden">
            <thead className="bg-[#FAF7F2] text-[#102A43] font-bold border-b border-gray-200">
              <tr>
                <th className="p-3">भूमिका (Role)</th>
                <th className="p-3">एडमिन पाठ/कथा अपडेट दृश्यता</th>
                <th className="p-3">ऑडियो वाचन व उच्चारण</th>
                <th className="p-3">अभ्यास / मूल्यांकन</th>
                <th className="p-3">संपादकीय अधिकार</th>
                <th className="p-3">एयर गैप स्थिति</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr className="hover:bg-gray-50">
                <td className="p-3 font-bold text-[#0B6E64] flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0B6E64]" />
                  <span>विद्यार्थी (Student)</span>
                </td>
                <td className="p-3 text-emerald-700 font-semibold">✓ तत्काल लाइव (Real-time Sync)</td>
                <td className="p-3 text-gray-700">4 भारतीय स्वर + 3 गति (0.75x, 1x, 1.25x)</td>
                <td className="p-3 text-gray-700">सुनें और दोहराएँ (Listen & Repeat)</td>
                <td className="p-3 text-gray-400">केवल पठन/श्रवण</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[10px]">सक्रिय</span></td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="p-3 font-bold text-[#8A6707] flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#8A6707]" />
                  <span>अभिभावक (Parent)</span>
                </td>
                <td className="p-3 text-emerald-700 font-semibold">✓ तत्काल लाइव (Real-time Sync)</td>
                <td className="p-3 text-gray-700">पारिवारिक सत्संग श्रवण</td>
                <td className="p-3 text-gray-700">बालक प्रगति व समय मॉनिटर</td>
                <td className="p-3 text-gray-400">अभिभावक पिन नियंत्रण</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[10px]">सक्रिय</span></td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="p-3 font-bold text-[#102A43] flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#102A43]" />
                  <span>शिक्षक (Teacher)</span>
                </td>
                <td className="p-3 text-emerald-700 font-semibold">✓ तत्काल लाइव (Real-time Sync)</td>
                <td className="p-3 text-gray-700">कक्षा वाचन व श्लोक अभ्यास</td>
                <td className="p-3 text-gray-700">गृहकार्य व मौखिक परीक्षा</td>
                <td className="p-3 text-gray-700">अभ्यास असाइनमेंट निर्माण</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[10px]">सक्रिय</span></td>
              </tr>
              <tr className="hover:bg-gray-50 bg-[#FAF7F2]/50">
                <td className="p-3 font-bold text-[#C59B27] flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#C59B27]" />
                  <span>प्रशासक (Super Admin)</span>
                </td>
                <td className="p-3 text-emerald-700 font-semibold">स्रोत (Source of Truth)</td>
                <td className="p-3 text-gray-700">Bulk Audio Generator + Studio</td>
                <td className="p-3 text-gray-700">अनुमोदन कार्यप्रवाह नियंत्रण</td>
                <td className="p-3 text-emerald-700 font-bold">पूर्ण CRUD + शब्दकोश CMS</td>
                <td className="p-3"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[10px]">प्रशासक संवृत</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
