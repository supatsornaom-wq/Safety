import React, { useState, useRef } from 'react';
import { 
  FileSpreadsheet, 
  FileText, 
  Upload, 
  X, 
  Check, 
  AlertCircle, 
  Download, 
  CheckCircle2, 
  Clock, 
  AlertOctagon, 
  Pencil, 
  Trash2,
  Plus,
  RefreshCw,
  Info,
  Search,
  ChevronDown,
  Sparkles,
  CheckSquare,
  Square
} from 'lucide-react';
import { LegalCompliance, LegalCategory, ComplianceStatus } from '../types';
import { 
  parseExcelFile, 
  parsePdfFile, 
  downloadSampleExcelTemplate, 
  getExcelSheetNames,
  cleanLegalText,
  cleanLawTitle,
  normalizeCategory,
  ParsedLegalItem 
} from '../utils/legalParser';

interface LegalImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingCount: number;
  onImportLegals: (importedItems: LegalCompliance[]) => void;
}

export const LegalImportModal: React.FC<LegalImportModalProps> = ({
  isOpen,
  onClose,
  existingCount,
  onImportLegals,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parsedItems, setParsedItems] = useState<ParsedLegalItem[]>([]);
  const [sheets, setSheets] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [isAiBatchSummarizing, setIsAiBatchSummarizing] = useState(false);
  const [aiSuccessMsg, setAiSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleBatchAiSummarize = async () => {
    const targetItems = parsedItems.filter(i => i.selected);
    const itemsToProcess = targetItems.length > 0 ? targetItems : parsedItems;

    if (itemsToProcess.length === 0) {
      alert('ไม่พบรายการกฎหมายเพื่อวิเคราะห์สรุป');
      return;
    }

    setIsAiBatchSummarizing(true);
    setParseError(null);
    setAiSuccessMsg(null);

    try {
      const response = await fetch('/api/legal/batch-summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: itemsToProcess.map(item => ({
            id: item.id,
            lawTitle: item.lawTitle,
            requirement: item.requirement || item.summary,
            category: item.category,
            observations: item.observations || item.gapDetails,
          }))
        })
      });

      const resData = await response.json();
      if (!resData.success) {
        throw new Error(resData.error || 'เกิดข้อผิดพลาดในการวิเคราะห์สรุปด้วย AI');
      }

      const summaries = resData.data || [];
      const summaryMap = new Map(summaries.map((s: any) => [s.id, s]));

      setParsedItems(prevItems => prevItems.map(item => {
        const aiSum = summaryMap.get(item.id) as any;
        if (!aiSum) return item;

        let formattedActions = '';
        if (aiSum.companyActionItems && aiSum.companyActionItems.length > 0) {
          formattedActions = aiSum.companyActionItems.map((act: any, idx: number) => 
            `• [${act.priority || 'ปานกลาง'}] ${act.action}: ${act.details}`
          ).join('\n');
        }

        const combinedObservations = formattedActions 
          ? `[สิ่งที่บริษัทต้องทำโดย AI]:\n${formattedActions}${aiSum.observations ? `\n\n[ข้อสังเกต]: ${aiSum.observations}` : ''}`
          : (aiSum.observations || item.observations);

        return {
          ...item,
          lawTitle: aiSum.title || item.lawTitle,
          category: (aiSum.category as LegalCategory) || item.category,
          summary: aiSum.lawSummary || item.summary,
          requirement: aiSum.keyRequirements || item.requirement,
          observations: combinedObservations,
          gapDetails: combinedObservations,
          actionPlan: aiSum.actionPlan || item.actionPlan,
          responsible: aiSum.responsible || item.responsible,
          selected: true
        };
      }));

      setAiSuccessMsg(`วิเคราะห์สรุปกฎหมายและสกัดรายการสิ่งที่บริษัทต้องทำด้วย AI สำเร็จแล้ว (${itemsToProcess.length} ฉบับ)`);
    } catch (err: any) {
      console.error('Batch AI summarize error:', err);
      setParseError(err.message || 'ไม่สามารถวิเคราะห์สรุปด้วย AI ได้');
    } finally {
      setIsAiBatchSummarizing(false);
    }
  };

  const handleFileChange = async (selectedFile: File, sheetName?: string) => {
    setFile(selectedFile);
    setParseError(null);
    setIsParsing(true);

    try {
      const ext = selectedFile.name.split('.').pop()?.toLowerCase();
      let items: ParsedLegalItem[] = [];

      if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
        const availableSheets = await getExcelSheetNames(selectedFile);
        setSheets(availableSheets);
        
        const activeSheet = sheetName || availableSheets[0] || '';
        setSelectedSheet(activeSheet);

        items = await parseExcelFile(selectedFile, existingCount, activeSheet);
      } else if (ext === 'pdf') {
        setSheets([]);
        setSelectedSheet('');
        items = await parsePdfFile(selectedFile, existingCount);
      } else {
        throw new Error('รองรับเฉพาะไฟล์ Excel (.xlsx, .xls, .csv) และ PDF (.pdf) เท่านั้น');
      }

      setParsedItems(items);
    } catch (err: any) {
      console.error('Import parse error:', err);
      setParseError(err.message || 'เกิดข้อผิดพลาดในการอ่านไฟล์');
      setParsedItems([]);
    } finally {
      setIsParsing(false);
    }
  };

  const handleSheetChange = (sheetName: string) => {
    if (file) {
      handleFileChange(file, sheetName);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const toggleSelectAll = (checked: boolean) => {
    setParsedItems(items => items.map(item => ({ ...item, selected: checked })));
  };

  const toggleSelectItem = (id: string) => {
    setParsedItems(items => items.map(item => item.id === id ? { ...item, selected: !item.selected } : item));
  };

  const handleItemChange = (id: string, field: keyof ParsedLegalItem, value: any) => {
    setParsedItems(items => items.map(item => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const handleDeleteItem = (id: string) => {
    setParsedItems(items => items.filter(item => item.id !== id));
  };

  const handleAutoCleanAll = () => {
    setParsedItems(items => items.map(item => ({
      ...item,
      docNo: cleanLegalText(item.docNo),
      lawTitle: cleanLawTitle(item.lawTitle),
      requirement: cleanLegalText(item.requirement),
      summary: cleanLegalText(item.summary),
      observations: cleanLegalText(item.observations),
      gapDetails: cleanLegalText(item.gapDetails),
      actionPlan: cleanLegalText(item.actionPlan),
      responsible: cleanLegalText(item.responsible),
    })));
  };

  const handleAutoCategorizeAll = () => {
    setParsedItems(items => items.map(item => ({
      ...item,
      category: normalizeCategory(item.category, item.lawTitle, `${item.requirement} ${item.summary} ${item.observations}`)
    })));
  };

  const handleAddBlankRow = () => {
    const newItem: ParsedLegalItem = {
      id: `LEG-NEW-${Date.now()}`,
      docNo: `SDL-LA-${String(existingCount + parsedItems.length + 1).padStart(2, '0')}`,
      category: 'กระทรวงแรงงาน',
      lawTitle: 'ระบุกฎหมายใหม่...',
      requirement: 'รายละเอียดข้อกำหนดกฎหมาย...',
      summary: 'สรุปใจความสำคัญ...',
      observations: '',
      status: 'สอดคล้อง',
      gapDetails: '',
      actionPlan: 'ปฏิบัติตามมาตรฐานต่อเนื่อง',
      responsible: 'จป.วิชาชีพ',
      dueDate: new Date().toISOString().split('T')[0],
      announceDate: '',
      selected: true,
    };
    setParsedItems(items => [newItem, ...items]);
  };

  const filteredItems = parsedItems.filter(item => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.lawTitle?.toLowerCase().includes(q) ||
      item.docNo?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q) ||
      item.requirement?.toLowerCase().includes(q) ||
      item.observations?.toLowerCase().includes(q)
    );
  });

  const selectedCount = parsedItems.filter(i => i.selected).length;

  const handleConfirmImport = () => {
    const itemsToImport = parsedItems.filter(i => i.selected);

    if (itemsToImport.length === 0) {
      alert('กรุณาเลือกอย่างน้อย 1 รายการเพื่อนำเข้า');
      return;
    }

    const formattedLegals: LegalCompliance[] = itemsToImport.map((item, idx) => ({
      id: `LEG-${String(existingCount + idx + 1).padStart(3, '0')}`,
      docNo: item.docNo || `SDL-LA-${String(existingCount + idx + 1).padStart(2, '0')}`,
      category: item.category || 'กระทรวงแรงงาน',
      lawTitle: item.lawTitle || 'ไม่ระบุชื่อกฎหมาย',
      requirement: item.requirement || item.summary || 'ไม่ระบุข้อกำหนด',
      summary: item.summary || item.requirement || item.lawTitle,
      observations: item.observations || item.gapDetails || '',
      status: item.status || 'สอดคล้อง',
      gapDetails: item.observations || item.gapDetails || '',
      actionPlan: item.actionPlan || 'ปฏิบัติตามมาตรฐานต่อเนื่อง',
      responsible: item.responsible || 'จป.วิชาชีพ',
      dueDate: item.dueDate || new Date().toISOString().split('T')[0],
      announceDate: item.announceDate || '',
    }));

    onImportLegals(formattedLegals);
    onClose();
  };

  const resetState = () => {
    setFile(null);
    setParsedItems([]);
    setParseError(null);
    setSheets([]);
    setSelectedSheet('');
    setSearchQuery('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-6xl w-full p-5 sm:p-6 shadow-2xl text-slate-800 my-auto flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 shrink-0">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center">
              <Upload className="w-5 h-5 text-emerald-600 mr-2" />
              นำเข้าข้อมูลทะเบียนกฎหมาย SHE (Excel & PDF)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              ระบบสกัดข้อมูล กฎหมาย, หมวดหมู่กระทรวง, สารสำคัญ, ข้อสังเกต และสถานะ ให้อัตโนมัติ พร้อมพรีวิวให้ตรวจสอบก่อนนำเข้า
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4">

          {/* Sample Download Bar */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2 text-slate-700">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>ดาวน์โหลดเเบบฟอร์ม Excel มาตรฐาน เพื่อจัดเตรียมข้อมูลนำเข้าได้ง่ายและถูกต้องที่สุด</span>
            </div>

            <button
              onClick={downloadSampleExcelTemplate}
              className="inline-flex items-center space-x-1.5 bg-white hover:bg-slate-100 text-emerald-700 border border-emerald-300 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer shrink-0 shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              <span>ดาวน์โหลดเเบบฟอร์ม Excel ตัวอย่าง</span>
            </button>
          </div>

          {/* Upload Dropzone */}
          {!parsedItems.length && !isParsing && (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-slate-100/50 rounded-2xl p-10 text-center transition-all cursor-pointer group"
            >
              <input
                type="file"
                ref={fileInputRef}
                accept=".xlsx,.xls,.csv,.pdf"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileChange(e.target.files[0]);
                  }
                }}
              />

              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-xs">
                <Upload className="w-8 h-8" />
              </div>

              <h4 className="text-base font-semibold text-slate-900">
                คลิกเพื่อเลือกไฟล์ หรือ ลากวางไฟล์ที่นี่
              </h4>
              <p className="text-xs text-slate-500 mt-1.5 max-w-md mx-auto leading-relaxed">
                รองรับ <span className="text-emerald-700 font-bold">Excel (.xlsx, .xls, .csv)</span> และ <span className="text-sky-700 font-bold">PDF (.pdf)</span>
                <br />ระบบรองรับเอกสารประกาศกฎหมายจากราชกิจจานุเบกษา และตารางทะเบียนกฎหมายเดิมทุกรูปแบบ
              </p>
            </div>
          )}

          {/* Loading parsing */}
          {isParsing && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-10 text-center space-y-3">
              <RefreshCw className="w-9 h-9 text-emerald-600 animate-spin mx-auto" />
              <p className="text-sm font-semibold text-slate-900">กำลังวิเคราะห์สกัดข้อมูลกฎหมาย...</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                ระบบกำลังจัดหมวดหมู่กระทรวง สรุปใจความสำคัญ แยกข้อสังเกต/สิ่งที่ต้องปฏิบัติ และตรวจสอบสถานะความสอดคล้อง
              </p>
            </div>
          )}

          {/* Parse Error */}
          {parseError && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs text-rose-900 flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold text-sm block mb-1">เกิดข้อผิดพลาดในการอ่านไฟล์:</span>
                <p className="text-slate-700">{parseError}</p>
                <div className="mt-3 flex items-center space-x-3">
                  <button
                    onClick={resetState}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-semibold transition-colors cursor-pointer"
                  >
                    ลองอัปโหลดใหม่อีกครั้ง
                  </button>
                  <span className="text-slate-500">หรือทดลองอัปโหลดไฟล์ Excel ตัวอย่างของเรา</span>
                </div>
              </div>
            </div>
          )}

          {/* Parsed Items Control Bar & Table */}
          {parsedItems.length > 0 && !isParsing && (
            <div className="space-y-3">
              
              {/* Sheet selector (if multi-sheet) & Filter & Actions */}
              <div className="flex flex-col lg:flex-row items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                
                {/* Left Info & Sheet Switcher */}
                <div className="flex flex-wrap items-center gap-2 text-xs w-full lg:w-auto">
                  <span className="font-semibold text-slate-900 flex items-center">
                    <FileText className="w-4 h-4 text-sky-600 mr-1.5" />
                    พบทั้งหมด <span className="text-emerald-700 font-bold mx-1">{parsedItems.length}</span> รายการ
                  </span>

                  {sheets.length > 1 && (
                    <div className="flex items-center space-x-1 ml-2 bg-white px-2 py-1 rounded-lg border border-slate-200">
                      <span className="text-slate-500 text-[11px]">เลือก Sheet:</span>
                      <select
                        value={selectedSheet}
                        onChange={(e) => handleSheetChange(e.target.value)}
                        className="bg-transparent text-emerald-700 font-semibold text-xs focus:outline-none cursor-pointer"
                      >
                        {sheets.map((s) => (
                          <option key={s} value={s} className="bg-white text-slate-800">
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <span className="text-slate-300">|</span>
                  <span className="text-slate-700">
                    เลือกอยู่: <span className="font-bold text-emerald-700">{selectedCount}</span> รายการ
                  </span>
                </div>

                {/* Right Actions & Search */}
                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end">
                  {/* Search box */}
                  <div className="relative flex-1 sm:w-52">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      placeholder="ค้นหากฎหมาย..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <button
                    onClick={handleBatchAiSummarize}
                    disabled={isAiBatchSummarizing}
                    className="inline-flex items-center space-x-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs px-3.5 py-1.5 rounded-lg transition-all cursor-pointer font-bold shadow-xs disabled:opacity-50"
                    title="ใช้ AI อ่านเนื้อหากฎหมายทุกฉบับในไฟล์ สรุปใจความสำคัญ และสกัดสิ่งที่บริษัทต้องทำโดยอัตโนมัติ"
                  >
                    {isAiBatchSummarizing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                        <span>AI กำลังสรุปกฎหมายทุกฉบับ...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                        <span>AI สรุปกฎหมาย & สิ่งที่บริษัทต้องทำ (ทุกฉบับ)</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleAutoCategorizeAll}
                    className="inline-flex items-center space-x-1 bg-white hover:bg-slate-100 text-sky-700 border border-sky-300 text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer font-semibold shadow-2xs"
                    title="วิเคราะห์และคัดแยกหมวดหมู่กระทรวงจากชื่อกฎหมายและสาระสำคัญด้วยความแม่นยำสูง"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                    <span>จัดหมวดหมู่แม่นยำ</span>
                  </button>

                  <button
                    onClick={handleAutoCleanAll}
                    className="inline-flex items-center space-x-1 bg-white hover:bg-slate-100 text-amber-700 border border-amber-300 text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer font-semibold shadow-2xs"
                    title="ปรับแก้ไขคำผิด ตัวสะกด และเว้นวรรคในตารางพรีวิวทั้งหมดให้อัตโนมัติ"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>แก้คำผิด & เว้นวรรค</span>
                  </button>

                  <button
                    onClick={handleAddBlankRow}
                    className="inline-flex items-center space-x-1 bg-white hover:bg-slate-100 text-sky-700 text-xs px-3 py-1.5 rounded-lg border border-slate-200 transition-colors cursor-pointer font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>เพิ่มรายการเปล่า</span>
                  </button>

                  <button
                    onClick={resetState}
                    className="inline-flex items-center space-x-1 bg-white hover:bg-slate-100 text-slate-700 text-xs px-3 py-1.5 rounded-lg border border-slate-200 transition-colors cursor-pointer font-medium"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                    <span>เปลี่ยนไฟล์</span>
                  </button>
                </div>

              </div>

              {aiSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between shadow-2xs">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-bold">{aiSuccessMsg}</span>
                  </div>
                  <button 
                    onClick={() => setAiSuccessMsg(null)}
                    className="text-emerald-700 hover:text-emerald-900 font-bold text-xs"
                  >
                    ปิด
                  </button>
                </div>
              )}

              {/* Table Container */}
              <div className="border border-slate-200 rounded-xl overflow-hidden max-h-[52vh] overflow-y-auto bg-white shadow-xs">
                <table className="w-full text-xs text-left text-slate-700">
                  <thead className="bg-slate-100 sticky top-0 z-10 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3 text-center w-10">
                        <input
                          type="checkbox"
                          checked={parsedItems.length > 0 && parsedItems.every(i => i.selected)}
                          onChange={(e) => toggleSelectAll(e.target.checked)}
                          className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                        />
                      </th>
                      <th className="py-2.5 px-3 w-28">รหัสเอกสาร</th>
                      <th className="py-2.5 px-3 w-36">หมวดหมู่กระทรวง</th>
                      <th className="py-2.5 px-4 w-64">ชื่อกฎหมาย / ประกาศ</th>
                      <th className="py-2.5 px-4">สรุปใจความสำคัญ</th>
                      <th className="py-2.5 px-4">ข้อสังเกต (สิ่งที่ต้องทำ)</th>
                      <th className="py-2.5 px-3 text-center w-32">สถานะการประเมิน</th>
                      <th className="py-2.5 px-3 text-center w-12">ลบ</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200">
                    {filteredItems.map((item) => (
                      <tr 
                        key={item.id} 
                        className={`transition-colors ${item.selected ? 'bg-slate-50/80' : 'bg-slate-100/40 opacity-50'}`}
                      >
                        {/* Checkbox */}
                        <td className="py-2.5 px-3 text-center align-top">
                          <input
                            type="checkbox"
                            checked={!!item.selected}
                            onChange={() => toggleSelectItem(item.id)}
                            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer mt-1"
                          />
                        </td>

                        {/* Doc No */}
                        <td className="py-2.5 px-3 align-top">
                          <input
                            type="text"
                            value={item.docNo || ''}
                            onChange={(e) => handleItemChange(item.id, 'docNo', e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs text-sky-700 font-mono focus:outline-none focus:border-emerald-500"
                          />
                        </td>

                        {/* Category */}
                        <td className="py-2.5 px-3 align-top">
                          <select
                            value={item.category}
                            onChange={(e) => handleItemChange(item.id, 'category', e.target.value as LegalCategory)}
                            className="w-full bg-white border border-slate-300 rounded px-1.5 py-1 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
                          >
                            <option value="กระทรวงแรงงาน">กระทรวงแรงงาน</option>
                            <option value="กระทรวงอุตสาหกรรม">กระทรวงอุตสาหกรรม</option>
                            <option value="กระทรวงสาธารณสุข">กระทรวงสาธารณสุข</option>
                            <option value="กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม">กระทรวงทรัพยากรธรรมชาติฯ</option>
                            <option value="กระทรวงมหาดไทย">กระทรวงมหาดไทย</option>
                            <option value="กระทรวงคมนาคม">กระทรวงคมนาคม</option>
                            <option value="กระทรวงพลังงาน">กระทรวงพลังงาน</option>
                          </select>
                        </td>

                        {/* Law Title */}
                        <td className="py-2.5 px-4 align-top">
                          <textarea
                            rows={2}
                            value={item.lawTitle}
                            onChange={(e) => handleItemChange(item.id, 'lawTitle', e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs text-slate-900 font-medium focus:outline-none focus:border-emerald-500"
                          />
                        </td>

                        {/* Summary */}
                        <td className="py-2.5 px-4 align-top">
                          <textarea
                            rows={2}
                            value={item.summary || item.requirement}
                            onChange={(e) => {
                              handleItemChange(item.id, 'summary', e.target.value);
                              handleItemChange(item.id, 'requirement', e.target.value);
                            }}
                            className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
                          />
                        </td>

                        {/* Observations / Gap */}
                        <td className="py-2.5 px-4 align-top">
                          <textarea
                            rows={2}
                            value={item.observations || item.gapDetails || ''}
                            placeholder="ข้อสังเกต / สิ่งที่ต้องจัดทำ..."
                            onChange={(e) => {
                              handleItemChange(item.id, 'observations', e.target.value);
                              handleItemChange(item.id, 'gapDetails', e.target.value);
                            }}
                            className="w-full bg-amber-50/50 border border-amber-300 rounded px-2 py-1 text-xs text-amber-900 focus:outline-none focus:border-amber-500"
                          />
                        </td>

                        {/* Status */}
                        <td className="py-2.5 px-3 align-top text-center">
                          <select
                            value={item.status}
                            onChange={(e) => handleItemChange(item.id, 'status', e.target.value as ComplianceStatus)}
                            className="w-full bg-white border border-slate-300 rounded px-1.5 py-1 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
                          >
                            <option value="สอดคล้อง">สอดคล้อง</option>
                            <option value="อยู่ระหว่างปรับปรุง">อยู่ระหว่างปรับปรุง</option>
                            <option value="ไม่สอดคล้อง">ไม่สอดคล้อง</option>
                          </select>
                        </td>

                        {/* Delete Row */}
                        <td className="py-2.5 px-3 align-top text-center">
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-1 text-rose-600 hover:text-rose-700 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                            title="ลบรายการนี้"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredItems.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-8 text-center text-slate-400">
                          ไม่พบรายการที่ค้นหา "{searchQuery}"
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200 shrink-0">
          <div className="text-xs text-slate-500">
            {parsedItems.length > 0 && (
              <span>พร้อมนำเข้าบันทึกเข้าสู่ทะเบียน <b className="text-emerald-700 font-bold">{selectedCount}</b> จากทั้งหมด {parsedItems.length} รายการ</span>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg transition-colors cursor-pointer font-medium"
            >
              ยกเลิก
            </button>

            {parsedItems.length > 0 && (
              <button
                onClick={handleConfirmImport}
                disabled={selectedCount === 0}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs rounded-xl transition-all cursor-pointer font-bold flex items-center space-x-2 shadow-sm"
              >
                <Check className="w-4 h-4" />
                <span>ยืนยันการนำเข้า ({selectedCount} รายการ)</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
