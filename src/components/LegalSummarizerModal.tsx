import React, { useState, useRef } from 'react';
import { 
  Sparkles, 
  X, 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  Loader2, 
  Copy, 
  Check, 
  Plus, 
  BookOpen, 
  ListChecks, 
  Briefcase, 
  FileSpreadsheet,
  Info,
  ShieldCheck,
  Tag
} from 'lucide-react';
import { LegalCompliance, LegalCategory, ComplianceStatus } from '../types';
import { parsePdfFile, parseExcelFile } from '../utils/legalParser';

interface LegalSummarizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingLegals?: LegalCompliance[];
  onAddLegal: (newLegal: LegalCompliance) => void;
}

export interface AISummaryResult {
  title: string;
  category: LegalCategory;
  lawSummary: string;
  keyRequirements: string;
  companyActionItems: {
    action: string;
    details: string;
    priority?: 'สูง' | 'ปานกลาง' | 'ต่ำ' | string;
  }[];
  suggestedActionPlan: string;
  suggestedResponsible: string;
  suggestedDocNo: string;
  observations: string;
}

const PRESET_LAWS = [
  {
    label: 'พ.ร.บ. ความปลอดภัย อาชีวอนามัย และสภาพแวดล้อมในการทำงาน พ.ศ. 2554',
    text: `พระราชบัญญัติ ความปลอดภัย อาชีวอนามัย และสภาพแวดล้อมในการทำงาน พ.ศ. 2554
กำหนดให้นายจ้างมีหน้าที่จัดและดูแลสถานประกอบกิจการให้มีความปลอดภัย เหมาะสมแก่การทำงาน และดูแลสวัสดิภาพของลูกจ้าง
1. นายจ้างต้องจัดให้มีเจ้าหน้าที่ความปลอดภัยในการทำงาน (จป.) ตามประเภทและขนาดของสถานประกอบกิจการ
2. จัดให้มีการประเมินความเสี่ยงและแผนดำเนินงานด้านความปลอดภัย
3. จัดให้มีการตรวจสุขภาพตามปัจจัยเสี่ยงของลูกจ้างอย่างน้อยปีละ 1 ครั้ง และส่งผลการตรวจให้กรมสวัสดิการและคุ้มครองแรงงาน
4. จัดและมอบอุปกรณ์คุ้มครองความปลอดภัยส่วนบุคคล (PPE) ให้แก่ลูกจ้างโดยไม่คิดค่าใช้จ่าย
5. จัดให้มีการฝึกอบรมด้านความปลอดภัยในการทำงานแก่ลูกจ้างทุกคนก่อนเริ่มงาน หรือเปลี่ยนงาน`
  },
  {
    label: 'กฎกระทรวง การบริหาร จัดการ ด้านสารเคมีอันตราย พ.ศ. 2556',
    text: `กฎกระทรวง กำหนดมาตรฐานในการบริหาร จัดการ และดำเนินการด้านความปลอดภัย อาชีวอนามัย และสภาพแวดล้อมในการทำงานเกี่ยวกับสารเคมีอันตราย พ.ศ. 2556
1. นายจ้างที่มีสารเคมีอันตรายอยู่ในครอบครองต้องจัดทำคู่มือความปลอดภัย (SDS - Safety Data Sheet) เป็นภาษาไทยและปิดประกาศไว้ที่ทำงาน
2. จัดทำบัญชีรายชื่อสารเคมีอันตรายและรายละเอียดข้อมูลความปลอดภัย ส่งกรมสวัสดิการและคุ้มครองแรงงาน
3. จัดทำป้ายเตือนอันตรายและสัญลักษณ์ GHS ติดไว้ที่ภาชนะบรรจุสารเคมีอันตรายทุกชนิด
4. จัดให้มีการวัดวิเคราะห์ความเข้มข้นของสารเคมีอันตรายในบรรยากาศทำงานอย่างน้อยปีละ 1 ครั้ง
5. จัดเตรียมอุปกรณ์ผจญภัยฉุกเฉิน ชุดฝักบัวและที่ล้างตาฉุกเฉิน (Emergency Shower & Eyewash) ในบริเวณที่ทำงานกับสารเคมี`
  },
  {
    label: 'ประกาศกระทรวงอุตสาหกรรม เรื่อง การจัดทำรายงานชนิดและปริมาณสารมลพิษ พ.ศ. 2558',
    text: `ประกาศกระทรวงอุตสาหกรรม เรื่อง การจัดทำรายงานเกี่ยวกับชนิดและปริมาณสารมลพิษที่ปลดปล่อยออกจากโรงงาน พ.ศ. 2558
1. โรงงานตามประเภทที่กำหนดต้องจัดทำรายงานการปลดปล่อยและเคลื่อนย้ายสารมลพิษ (PRTR)
2. ทำการวัดผลคุณภาพน้ำทิ้งและมลพิษทางอากาศจากปล่องระบายอย่างน้อยปีละ 2 ครั้ง
3. รายงานข้อมูลผ่านระบบอิเล็กทรอนิกส์ของกรมโรงงานอุตสาหกรรมภายในวันที่ 1 มีนาคม ของทุกปี
4. แต่งตั้งผู้ควบคุมระบบบำบัดมลพิษน้ำ อากาศ และกากอุตสาหกรรมที่ผ่านการรับรองขึ้นทะเบียน`
  }
];

export const LegalSummarizerModal: React.FC<LegalSummarizerModalProps> = ({
  isOpen,
  onClose,
  existingLegals = [],
  onAddLegal,
}) => {
  const [activeTab, setActiveTab] = useState<'NEW' | 'EXISTING'>('NEW');
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null);
  const [lawTitle, setLawTitle] = useState('');
  const [documentText, setDocumentText] = useState('');
  const [selectedExistingId, setSelectedExistingId] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summaryResult, setSummaryResult] = useState<AISummaryResult | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setError(null);
    setIsLoading(true);

    try {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
        const parsed = await parseExcelFile(file);
        if (parsed.length > 0) {
          const combinedText = parsed.map((p, i) => `${i + 1}. [${p.category || 'หมวดหมู่ไม่ระบุ'}] ${p.lawTitle}\n   ข้อกำหนด: ${p.requirement || p.summary || '-'}\n   ข้อสังเกต: ${p.observations || '-'}`).join('\n\n');
          setDocumentText(combinedText);
          setLawTitle(`สรุปไฟล์นำเข้ากฎหมาย (${parsed.length} ฉบับ): ${file.name}`);
        } else {
          setError('ไม่พบข้อมูลรายการกฎหมายในไฟล์ Excel');
        }
      } else if (ext === 'pdf') {
        const parsed = await parsePdfFile(file, 0);
        const combinedText = parsed.map((p, i) => `${i + 1}. ${p.lawTitle}\n${p.requirement}\n${p.summary}`).join('\n\n');
        setDocumentText(combinedText);
        if (parsed[0]?.lawTitle) {
          setLawTitle(parsed.length > 1 ? `สรุปเอกสารกฎหมาย PDF (${parsed.length} ฉบับ): ${file.name}` : parsed[0].lawTitle);
        }
      } else if (ext === 'txt') {
        const text = await file.text();
        setDocumentText(text);
        if (!lawTitle) {
          setLawTitle(file.name.replace('.txt', ''));
        }
      } else {
        const text = await file.text();
        setDocumentText(text);
      }
    } catch (err: any) {
      console.error('File read error:', err);
      setError('ไม่สามารถอ่านเนื้อหาไฟล์ได้ โปรดวางข้อความโดยตรง');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPreset = (idx: number) => {
    setSelectedPreset(idx);
    setLawTitle(PRESET_LAWS[idx].label);
    setDocumentText(PRESET_LAWS[idx].text);
    setUploadedFileName('');
  };

  const handleSelectExisting = (id: string) => {
    setSelectedExistingId(id);
    const found = existingLegals.find(l => l.id === id);
    if (found) {
      setLawTitle(found.lawTitle);
      setDocumentText(`หมวดหมู่: ${found.category}\nชื่อกฎหมาย: ${found.lawTitle}\nสาระสำคัญ: ${found.requirement}\nสรุปเดิม: ${found.summary || ''}\nข้อสังเกตเดิม: ${found.observations || ''}`);
    }
  };

  const handleSummarize = async () => {
    if (!lawTitle.trim() && !documentText.trim()) {
      setError('โปรดกรอกชื่อกฎหมาย หรือเนื้อหาในเอกสารที่ต้องการให้ระบบช่วยอ่านและสรุป');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSummaryResult(null);
    setIsSaved(false);

    try {
      const response = await fetch('/api/legal/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lawTitle,
          documentText: documentText || lawTitle
        }),
      });

      const resData = await response.json();
      if (!resData.success) {
        throw new Error(resData.error || 'เกิดข้อผิดพลาดในการวิเคราะห์ข้อมูล');
      }

      setSummaryResult(resData.data);
    } catch (err: any) {
      console.error('Summarize error:', err);
      setError(err.message || 'ไม่สามารถเชื่อมต่อระบบสรุปกฎหมาย AI ได้');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveToLegalList = () => {
    if (!summaryResult) return;

    // Combine action items into structured text
    const formattedActionPlan = summaryResult.companyActionItems.map((item, idx) => 
      `${idx + 1}. [ความสำคัญ: ${item.priority || 'ปานกลาง'}] ${item.action}\n   รายละเอียด: ${item.details}`
    ).join('\n\n') + (summaryResult.suggestedActionPlan ? `\n\nข้อแนะนำแผนการดำเนินงาน:\n${summaryResult.suggestedActionPlan}` : '');

    const newRecord: LegalCompliance = {
      id: `LEGAL-AI-${Date.now()}`,
      category: (summaryResult.category as LegalCategory) || 'กระทรวงแรงงาน',
      lawTitle: summaryResult.title || lawTitle,
      requirement: summaryResult.keyRequirements || summaryResult.lawSummary,
      summary: summaryResult.lawSummary,
      observations: summaryResult.observations,
      status: 'อยู่ระหว่างปรับปรุง',
      gapDetails: 'รอดำเนินการตามรายการสิ่งที่บริษัทฯ ต้องทำจากผลวิเคราะห์ AI',
      actionPlan: formattedActionPlan,
      responsible: summaryResult.suggestedResponsible || 'จป.วิชาชีพ / ผู้รับผิดชอบที่เกี่ยวข้อง',
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      announceDate: new Date().toISOString().split('T')[0],
      docNo: summaryResult.suggestedDocNo || `SDL-LA-${Math.floor(Math.random() * 90 + 10)}`
    };

    onAddLegal(newRecord);
    setIsSaved(true);
  };

  const copyActionItemsText = () => {
    if (!summaryResult) return;
    const text = summaryResult.companyActionItems.map((item, i) => `${i + 1}. ${item.action}: ${item.details}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopiedIndex(-1);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-100">
        
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-800 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
              <Sparkles className="w-6 h-6 text-amber-300 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                ระบบอ่านและสรุปใจความสำคัญกฎหมายด้วย AI
                <span className="text-xs bg-amber-400 text-slate-900 font-extrabold px-2 py-0.5 rounded-full shadow-xs">
                  Gemini AI
                </span>
              </h2>
              <p className="text-xs text-blue-100 mt-0.5">
                ถอดรหัสข้อบังคับกฎหมาย พัฒนาเป็นรายการสิ่งที่บริษัทฯ ต้องปฏิบัติตามโดยอัตโนมัติ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-blue-100 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">
          
          {/* Mode Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <button
              onClick={() => { setActiveTab('NEW'); setSelectedPreset(null); }}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'NEW'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              อ่านจากเอกสารใหม่ / วางข้อความ
            </button>
            {existingLegals.length > 0 && (
              <button
                onClick={() => setActiveTab('EXISTING')}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'EXISTING'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                เลือกจากกฎหมายในระบบ ({existingLegals.length} รายการ)
              </button>
            )}
          </div>

          {/* Form Inputs */}
          {activeTab === 'NEW' ? (
            <div className="space-y-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              
              {/* Presets Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-blue-600" />
                  ตัวอย่างกฎหมาย SHE ยอดนิยม (คลิกเพื่อทดสอบสรุป):
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {PRESET_LAWS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectPreset(idx)}
                      className={`p-2.5 text-left text-xs rounded-lg border transition-all cursor-pointer ${
                        selectedPreset === idx
                          ? 'bg-blue-50 border-blue-500 text-blue-900 font-medium ring-1 ring-blue-500'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50/50 hover:border-blue-300'
                      }`}
                    >
                      <p className="line-clamp-2 font-semibold">{preset.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Law Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ชื่อกฎหมาย / ชื่อเอกสารข้อบังคับ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={lawTitle}
                  onChange={(e) => setLawTitle(e.target.value)}
                  placeholder="เช่น พระราชบัญญัติความปลอดภัย อาชีวอนามัย และสภาพแวดล้อมในการทำงาน พ.ศ. 2554"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                />
              </div>

              {/* Upload Document or Paste Content */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    รายละเอียดเนื้อหาในเอกสารกฎหมาย (หรือแนบไฟล์ PDF/TXT)
                  </label>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    แนบไฟล์เอกสาร (.pdf, .txt)
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                {uploadedFileName && (
                  <div className="mb-2 p-2 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-medium">
                      <FileText className="w-4 h-4 text-blue-600" />
                      อ่านไฟล์แล้ว: {uploadedFileName}
                    </span>
                    <button
                      type="button"
                      onClick={() => { setUploadedFileName(''); setDocumentText(''); }}
                      className="text-blue-600 hover:text-blue-900 font-bold"
                    >
                      ยกเลิก
                    </button>
                  </div>
                )}

                <textarea
                  rows={5}
                  value={documentText}
                  onChange={(e) => setDocumentText(e.target.value)}
                  placeholder="คัดลอกรายละเอียด หมวดมาตรา หรือสาระสำคัญของกฎหมายมาวางที่นี่เพื่อให้ AI อ่านและประมวลผล..."
                  className="w-full px-3.5 py-2.5 text-xs font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white leading-relaxed"
                />
              </div>

            </div>
          ) : (
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <label className="block text-xs font-bold text-slate-700">
                เลือกกฎหมายที่บันทึกอยู่ในระบบ เพื่อให้ AI วิเคราะห์สกัดรายการสิ่งที่บริษัทต้องทำ:
              </label>
              <select
                value={selectedExistingId}
                onChange={(e) => handleSelectExisting(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">-- กรุณาเลือกรายการกฎหมาย --</option>
                {existingLegals.map((item) => (
                  <option key={item.id} value={item.id}>
                    [{item.category}] {item.lawTitle}
                  </option>
                ))}
              </select>

              {selectedExistingId && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                  <p className="font-bold text-slate-800">{lawTitle}</p>
                  <p className="text-slate-600 line-clamp-3">{documentText}</p>
                </div>
              )}
            </div>
          )}

          {/* Action Trigger Button */}
          <div className="flex items-center justify-end">
            <button
              onClick={handleSummarize}
              disabled={isLoading}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-amber-300" />
                  กำลังอ่านและวิเคราะห์กฎหมายด้วย AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-amber-300" />
                  อ่านเอกสาร & สรุปวิเคราะห์สิ่งที่บริษัทฯ ต้องทำ
                </>
              )}
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <div>
                <p className="font-bold">เกิดข้อผิดพลาดในการประมวลผล</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* AI Output Result Section */}
          {summaryResult && (
            <div className="space-y-5 animate-fade-in">
              
              <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-900 text-xs font-bold">
                  <ShieldCheck className="w-5 h-5 text-amber-600" />
                  ประมวลผลสำเร็จ! สรุปใจความสำคัญและสกัดรายการสิ่งที่บริษัทต้องทำเรียบร้อยแล้ว
                </div>
                {isSaved ? (
                  <span className="px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    บันทึกเข้าสู่ระบบแล้ว
                  </span>
                ) : (
                  <button
                    onClick={handleSaveToLegalList}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    บันทึกเป็นรายการกฎหมายในระบบ
                  </button>
                )}
              </div>

              {/* Title & Category Badge */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 bg-blue-100 text-blue-800 text-xs font-extrabold rounded-md">
                    {summaryResult.category || 'หมวดหมู่ทั่วไป'}
                  </span>
                  {summaryResult.suggestedDocNo && (
                    <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 text-xs font-mono rounded-md">
                      {summaryResult.suggestedDocNo}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                  {summaryResult.title}
                </h3>
              </div>

              {/* Key Summary Box */}
              <div className="bg-gradient-to-br from-blue-50/80 to-indigo-50/80 p-5 rounded-2xl border border-blue-200/70 shadow-xs space-y-2">
                <h4 className="text-xs font-extrabold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-blue-700" />
                  สรุปใจความสำคัญของกฎหมาย (Law Summary)
                </h4>
                <p className="text-sm text-slate-800 leading-relaxed font-medium">
                  {summaryResult.lawSummary}
                </p>
                {summaryResult.keyRequirements && (
                  <div className="mt-3 pt-3 border-t border-blue-200/60 text-xs text-slate-700 space-y-1">
                    <span className="font-bold text-blue-900">สาระสำคัญและขอบเขตข้อบังคับ:</span>
                    <p className="whitespace-pre-line leading-relaxed">{summaryResult.keyRequirements}</p>
                  </div>
                )}
              </div>

              {/* COMPANY ACTION ITEMS (Main Requirement) */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg">
                      <ListChecks className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                        รายการสิ่งที่บริษัทฯ จะต้องดำเนินการ (Company Compliance Action Items)
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
                          {summaryResult.companyActionItems?.length || 0} ข้อปฏิบัติ
                        </span>
                      </h4>
                      <p className="text-xs text-slate-500">
                        ข้อบังคับและเกณฑ์มาตรฐานที่องค์กรต้องจัดให้มีเพื่อความสอดคล้องตามกฎหมาย
                      </p>
                    </div>
                  </div>
                  
                  <button
                    type="button"
                    onClick={copyActionItemsText}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedIndex === -1 ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        คัดลอกรายการแล้ว
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        คัดลอกข้อความ
                      </>
                    )}
                  </button>
                </div>

                {/* List of Action Items */}
                <div className="space-y-3">
                  {summaryResult.companyActionItems?.map((item, idx) => {
                    const isHigh = item.priority === 'สูง';
                    const isMedium = item.priority === 'ปานกลาง';
                    return (
                      <div 
                        key={idx}
                        className="p-4 bg-slate-50 hover:bg-blue-50/30 border border-slate-200/80 rounded-xl transition-all space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <div>
                              <h5 className="text-sm font-bold text-slate-900 leading-snug">
                                {item.action}
                              </h5>
                              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                                {item.details}
                              </p>
                            </div>
                          </div>

                          <span className={`px-2.5 py-1 text-xs font-bold rounded-lg shrink-0 ${
                            isHigh 
                              ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                              : isMedium
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}>
                            ความสำคัญ: {item.priority || 'ปานกลาง'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Plan & Observations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Action Plan */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
                  <h5 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                    <Briefcase className="w-4 h-4 text-indigo-600" />
                    แนวทางการดำเนินงาน & ผู้รับผิดชอบ
                  </h5>
                  <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                    {summaryResult.suggestedActionPlan}
                  </p>
                  <div className="pt-2 text-xs text-slate-500 font-medium">
                    ผู้รับผิดชอบหลักแนะนำ: <span className="font-bold text-slate-800">{summaryResult.suggestedResponsible}</span>
                  </div>
                </div>

                {/* Observations & Penalties */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
                  <h5 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                    <Info className="w-4 h-4 text-amber-600" />
                    ข้อสังเกต & บทกำหนดโทษหากฝ่าฝืน
                  </h5>
                  <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                    {summaryResult.observations || 'ไม่พบข้อสังเกตเพิ่มเติม'}
                  </p>
                </div>

              </div>

            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-100 border-t border-slate-200 flex items-center justify-between shrink-0">
          <p className="text-xs text-slate-500">
            ระบบวิเคราะห์ด้วย Gemini AI — ควรได้รับการตรวจสอบซ้ำโดยผู้เชี่ยวชาญด้านกฎหมาย SHE
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg border border-slate-300 transition-colors cursor-pointer"
            >
              ปิดหน้าต่าง
            </button>
            {summaryResult && !isSaved && (
              <button
                onClick={handleSaveToLegalList}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                บันทึกเข้าสู่รายการกฎหมาย
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
