import React, { useState, useMemo } from 'react';
import { 
  Scale, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertOctagon, 
  Calendar, 
  Pencil, 
  Trash2, 
  Printer, 
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  Layers,
  Info,
  AlertTriangle,
  Upload,
  Sparkles,
  Loader2
} from 'lucide-react';
import { LegalCompliance, LegalCategory, ComplianceStatus } from '../types';
import { exportToStyledExcel } from '../utils/excelExporter';
import { LegalImportModal } from './LegalImportModal';
import { LegalSummarizerModal } from './LegalSummarizerModal';
import { isDateMatchingSelection } from '../utils/dateUtils';

interface LegalComplianceViewProps {
  selectedMonth?: string;
  legals: LegalCompliance[];
  onAddLegal: (newLegal: LegalCompliance) => void;
  onBatchAddLegals?: (newLegals: LegalCompliance[]) => void;
  onUpdateLegal: (updatedLegal: LegalCompliance) => void;
  onDeleteLegal: (id: string) => void;
}

export const LegalComplianceView: React.FC<LegalComplianceViewProps> = ({
  selectedMonth = 'ALL',
  legals,
  onAddLegal,
  onBatchAddLegals,
  onUpdateLegal,
  onDeleteLegal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterYear, setFilterYear] = useState<string>('ALL');
  const [sortOrder, setSortOrder] = useState<'NEWEST' | 'OLDEST'>('NEWEST');
  const [groupByCategory, setGroupByCategory] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isSummarizerModalOpen, setIsSummarizerModalOpen] = useState(false);
  const [isFormAiLoading, setIsFormAiLoading] = useState(false);
  const [editingItem, setEditingItem] = useState<LegalCompliance | null>(null);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<LegalCompliance | null>(null);

  const handleFormAiSummarize = async () => {
    if (!lawTitle && !requirement) {
      alert('กรุณากรอกชื่อกฎหมายหรือสาระสำคัญเพื่อประมวลผลสรุปด้วย AI');
      return;
    }

    setIsFormAiLoading(true);
    try {
      const response = await fetch('/api/legal/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lawTitle,
          documentText: requirement || lawTitle,
        }),
      });

      const resData = await response.json();
      if (!resData.success) throw new Error(resData.error || 'AI Error');

      const data = resData.data;
      if (data.title) setLawTitle(data.title);
      if (data.category) setCategory(data.category as LegalCategory);
      if (data.lawSummary) setSummary(data.lawSummary);
      if (data.observations) setObservations(data.observations);
      if (data.keyRequirements) setRequirement(data.keyRequirements);
      
      if (data.companyActionItems && data.companyActionItems.length > 0) {
        const formattedActions = data.companyActionItems.map((item: any, i: number) => 
          `${i + 1}. [ความสำคัญ: ${item.priority || 'ปานกลาง'}] ${item.action}\n   รายละเอียด: ${item.details}`
        ).join('\n\n');
        setActionPlan(formattedActions);
      }
      if (data.suggestedResponsible) setResponsible(data.suggestedResponsible);
      if (data.suggestedDocNo && !docNo) setDocNo(data.suggestedDocNo);

    } catch (err: any) {
      alert(`เกิดข้อผิดพลาดในการสรุปด้วย AI: ${err.message}`);
    } finally {
      setIsFormAiLoading(false);
    }
  };

  // Extract available years from legal items
  const availableYears = useMemo(() => {
    const yearsSet = new Set<string>();
    legals.forEach(l => {
      if (l.announceDate) {
        const match = l.announceDate.match(/\b(25\d\d|20\d\d)\b/);
        if (match) {
          yearsSet.add(match[1]);
        }
      }
    });
    return Array.from(yearsSet).sort((a, b) => parseInt(b) - parseInt(a));
  }, [legals]);

  // Form State
  const [category, setCategory] = useState<LegalCategory>('กระทรวงแรงงาน');
  const [docNo, setDocNo] = useState('');
  const [lawTitle, setLawTitle] = useState('');
  const [requirement, setRequirement] = useState('');
  const [summary, setSummary] = useState('');
  const [observations, setObservations] = useState('');
  const [status, setStatus] = useState<ComplianceStatus>('สอดคล้อง');
  const [gapDetails, setGapDetails] = useState('');
  const [actionPlan, setActionPlan] = useState('');
  const [responsible, setResponsible] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [announceDate, setAnnounceDate] = useState('');

  // Helper to extract year for sorting
  const getParsedDateScore = (item: LegalCompliance): number => {
    if (item.announceDate) {
      // Handles 2568-09-14 or YYYY-MM-DD or DD/MM/YYYY
      const parts = item.announceDate.split(/[-/]/);
      if (parts.length === 3) {
        let yr = parseInt(parts[0], 10);
        let mo = parseInt(parts[1], 10);
        let dy = parseInt(parts[2], 10);
        // If year is in Thai BE (e.g. 2568)
        if (yr > 2400) yr -= 543;
        // If format was DD/MM/YYYY
        if (dy > 2400) {
          const tmp = yr;
          yr = dy - 543;
          dy = tmp;
        }
        return yr * 10000 + mo * 100 + dy;
      }
    }
    // Fallback based on ID or docNo number
    const numMatch = (item.docNo || item.id).match(/\d+/);
    const num = numMatch ? parseInt(numMatch[0], 10) : 0;
    return num;
  };

  // Filtered & Sorted Legals
  const filteredAndSortedLegals = useMemo(() => {
    const list = legals.filter(l => {
      const matchMonth = isDateMatchingSelection(l.announceDate || l.dueDate, undefined, selectedMonth);
      const term = searchTerm.toLowerCase();
      const matchesSearch = 
        l.lawTitle.toLowerCase().includes(term) ||
        (l.docNo && l.docNo.toLowerCase().includes(term)) ||
        l.requirement.toLowerCase().includes(term) ||
        (l.summary && l.summary.toLowerCase().includes(term)) ||
        (l.observations && l.observations.toLowerCase().includes(term)) ||
        l.responsible.toLowerCase().includes(term);
      
      const matchesCat = filterCategory === 'ALL' || l.category === filterCategory;
      const matchesYear = filterYear === 'ALL' || (l.announceDate && l.announceDate.includes(filterYear));

      return matchMonth && matchesSearch && matchesCat && matchesYear;
    });

    return list.sort((a, b) => {
      const scoreA = getParsedDateScore(a);
      const scoreB = getParsedDateScore(b);
      return sortOrder === 'NEWEST' ? scoreB - scoreA : scoreA - scoreB;
    });
  }, [legals, searchTerm, filterCategory, filterYear, sortOrder, selectedMonth]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredAndSortedLegals.length / itemsPerPage) || 1;
  
  const paginatedLegals = useMemo(() => {
    if (itemsPerPage === 0) return filteredAndSortedLegals; // All
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedLegals.slice(start, start + itemsPerPage);
  }, [filteredAndSortedLegals, currentPage, itemsPerPage]);

  // Grouped items if Grouping is enabled
  const groupedLegals = useMemo(() => {
    const map: Record<string, LegalCompliance[]> = {};
    const sourceList = groupByCategory ? filteredAndSortedLegals : paginatedLegals;
    
    sourceList.forEach(item => {
      const cat = item.category || 'อื่นๆ';
      if (!map[cat]) map[cat] = [];
      map[cat].push(item);
    });
    return map;
  }, [groupByCategory, filteredAndSortedLegals, paginatedLegals]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setCategory('กระทรวงแรงงาน');
    setDocNo(`SDL-LA-${String(legals.length + 1).padStart(2, '0')}`);
    setLawTitle('');
    setRequirement('');
    setSummary('');
    setObservations('');
    setStatus('สอดคล้อง');
    setGapDetails('');
    setActionPlan('');
    setResponsible('จป.วิชาชีพ');
    setDueDate(new Date().toISOString().split('T')[0]);
    setAnnounceDate('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: LegalCompliance) => {
    setEditingItem(item);
    setCategory(item.category);
    setDocNo(item.docNo || '');
    setLawTitle(item.lawTitle);
    setRequirement(item.requirement);
    setSummary(item.summary || '');
    setObservations(item.observations || '');
    setStatus(item.status);
    setGapDetails(item.gapDetails || '');
    setActionPlan(item.actionPlan || '');
    setResponsible(item.responsible);
    setDueDate(item.dueDate);
    setAnnounceDate(item.announceDate || '');
    setIsModalOpen(true);
  };

  const handleDelete = (item: LegalCompliance) => {
    setDeleteConfirmItem(item);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lawTitle || !requirement) {
      alert('กรุณากรอกชื่อกฎหมายและข้อกำหนดสำคัญ');
      return;
    }

    if (editingItem) {
      const updatedRecord: LegalCompliance = {
        ...editingItem,
        category,
        docNo: docNo || editingItem.docNo,
        lawTitle,
        requirement,
        summary: summary || requirement,
        observations: observations || gapDetails,
        status,
        gapDetails,
        actionPlan: actionPlan || 'ปฏิบัติตามมาตรฐานต่อเนื่อง',
        responsible: responsible || 'จป.วิชาชีพ',
        dueDate: dueDate || new Date().toISOString().split('T')[0],
        announceDate,
      };
      onUpdateLegal(updatedRecord);
    } else {
      const newRecord: LegalCompliance = {
        id: `LEG-${String(legals.length + 1).padStart(3, '0')}`,
        docNo: docNo || `SDL-LA-${String(legals.length + 1).padStart(2, '0')}`,
        category,
        lawTitle,
        requirement,
        summary: summary || requirement,
        observations: observations || gapDetails,
        status,
        gapDetails,
        actionPlan: actionPlan || 'ปฏิบัติตามมาตรฐานต่อเนื่อง',
        responsible: responsible || 'จป.วิชาชีพ',
        dueDate: dueDate || new Date().toISOString().split('T')[0],
        announceDate,
      };

      onAddLegal(newRecord);
    }

    setIsModalOpen(false);
  };

  const handleBatchImport = (importedItems: LegalCompliance[]) => {
    if (onBatchAddLegals) {
      onBatchAddLegals(importedItems);
    } else {
      importedItems.forEach(item => onAddLegal(item));
    }
  };

  // Export Legal Register to Styled Excel Spreadsheet
  const handleExportExcel = () => {
    const totalCount = filteredAndSortedLegals.length;
    const compliantCount = filteredAndSortedLegals.filter(l => l.status === 'สอดคล้อง').length;
    const pendingCount = filteredAndSortedLegals.filter(l => l.status === 'อยู่ระหว่างปรับปรุง').length;
    const nonCompliantCount = filteredAndSortedLegals.filter(l => l.status === 'ไม่สอดคล้อง').length;
    const compliantRate = totalCount > 0 ? ((compliantCount / totalCount) * 100).toFixed(1) : '0';

    const headers = [
      'ลำดับเอกสาร',
      'หมวดหมู่กฎหมาย',
      'ชื่อกฎหมาย / ประกาศ',
      'สรุปใจความสำคัญ',
      'ข้อสังเกต (สิ่งที่จะต้องมี/ต้องทำ)',
      'สถานะการประเมิน',
      'แผนงานปรับปรุง (Action Plan)',
      'ผู้รับผิดชอบ',
      'กำหนดเสร็จ',
    ];

    const rows = filteredAndSortedLegals.map((item) => {
      let badgeStyle: 'success' | 'warning' | 'danger' = 'success';
      if (item.status === 'อยู่ระหว่างปรับปรุง') badgeStyle = 'warning';
      if (item.status === 'ไม่สอดคล้อง') badgeStyle = 'danger';

      return [
        { text: item.docNo || item.id, align: 'center' as const, isBold: true },
        item.category,
        { text: item.lawTitle, isBold: true },
        item.summary || item.requirement,
        item.observations || item.gapDetails || '-',
        { text: item.status, badgeStyle, align: 'center' as const },
        item.actionPlan || '-',
        item.responsible,
        { text: item.dueDate, align: 'center' as const },
      ];
    });

    exportToStyledExcel(
      `SHE_Legal_Register_${new Date().toISOString().split('T')[0]}`,
      'ทะเบียนกฎหมายความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อม (SHE Legal Register)',
      [
        {
          title: 'รายการสรุปใจความสำคัญและประเมินความสอดคล้องตามกฎหมาย',
          headers,
          rows,
        },
      ],
      [
        { label: 'กฎหมายทั้งหมด', value: totalCount },
        { label: 'สอดคล้อง', value: compliantCount },
        { label: 'อยู่ระหว่างปรับปรุง', value: pendingCount },
        { label: 'ไม่สอดคล้อง', value: nonCompliantCount },
        { label: 'อัตราความสอดคล้องรวม', value: `${compliantRate}%` },
      ]
    );
  };

  // Print Full Legal Register PDF Report
  const handlePrintLegalRegister = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณายกเลิกบล็อกป๊อปอัป');
      return;
    }

    const totalCount = filteredAndSortedLegals.length;
    const compliantCount = filteredAndSortedLegals.filter(l => l.status === 'สอดคล้อง').length;
    const pendingCount = filteredAndSortedLegals.filter(l => l.status === 'อยู่ระหว่างปรับปรุง').length;
    const nonCompliantCount = filteredAndSortedLegals.filter(l => l.status === 'ไม่สอดคล้อง').length;
    const compliantRate = totalCount > 0 ? ((compliantCount / totalCount) * 100).toFixed(1) : '0';

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8">
        <title>ทะเบียนสรุปใจความสำคัญกฎหมายความปลอดภัย และการประเมินความสอดคล้อง</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
          body { font-family: 'Sarabun', sans-serif; color: #0f172a; margin: 20px; font-size: 11px; line-height: 1.5; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 16px; }
          .header h1 { margin: 0; font-size: 18px; color: #0f172a; font-weight: 700; }
          .header p { margin: 4px 0 0 0; font-size: 11px; color: #475569; }
          
          .summary-cards { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 16px; background: #f8fafc; padding: 12px; border: 1px solid #e2e8f0; border-radius: 6px; }
          .stat-item { text-align: center; flex: 1; }
          .stat-item .val { font-size: 16px; font-weight: bold; color: #0f172a; }
          .stat-item .lbl { font-size: 10px; color: #64748b; }

          table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 10.5px; }
          th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
          th { background-color: #0f172a; color: #ffffff; font-size: 10px; font-weight: 600; text-transform: uppercase; }
          tr:nth-child(even) { background-color: #f8fafc; }
          
          .status-compliant { color: #166534; font-weight: bold; background-color: #dcfce7; padding: 2px 6px; border-radius: 4px; display: inline-block; font-size: 9.5px; }
          .status-pending { color: #9a3412; font-weight: bold; background-color: #ffedd5; padding: 2px 6px; border-radius: 4px; display: inline-block; font-size: 9.5px; }
          .status-noncompliant { color: #991b1b; font-weight: bold; background-color: #fee2e2; padding: 2px 6px; border-radius: 4px; display: inline-block; font-size: 9.5px; }

          .obs-box { margin-top: 4px; padding: 4px 6px; background-color: #fffbeb; border-left: 3px solid #f59e0b; color: #92400e; font-size: 10px; border-radius: 2px; }

          .signatures { display: flex; justify-content: space-between; margin-top: 35px; page-break-inside: avoid; }
          .sig-box { width: 30%; text-align: center; font-size: 11px; }
          .sig-line { border-bottom: 1px dotted #475569; margin-bottom: 8px; height: 40px; }
          @media print { .no-print { display: none; } body { margin: 8mm; } }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 15px; text-align: right;">
          <button onclick="window.print()" style="background:#059669; color:white; border:none; padding:8px 16px; border-radius:4px; font-weight:bold; cursor:pointer;">
            🖨️ พิมพ์ทะเบียนกฎหมาย / บันทึกเป็น PDF
          </button>
        </div>

        <div class="header">
          <h1>ทะเบียนสรุปใจความสำคัญกฎหมายความปลอดภัย และการประเมินความสอดคล้อง</h1>
          <p>เรียงลำดับจากใหม่ล่าสุดไปหาเก่า (แยกตามหมวดหมู่กฎหมาย พร้อมบันทึกข้อสังเกตและสิ่งที่ต้องทำ)</p>
          <p style="font-size: 10px; color: #64748b; margin-top: 2px;">วันที่พิมพ์รายงาน: ${new Date().toLocaleDateString('th-TH')} | จำนวนกฎหมายในทะเบียน: ${totalCount} รายการ</p>
        </div>

        <div class="summary-cards">
          <div class="stat-item">
            <div class="val" style="color: #2563eb;">${totalCount}</div>
            <div class="lbl">กฎหมายทั้งหมด</div>
          </div>
          <div class="stat-item">
            <div class="val" style="color: #16a34a;">${compliantCount}</div>
            <div class="lbl">สอดคล้อง (Conform)</div>
          </div>
          <div class="stat-item">
            <div class="val" style="color: #ea580c;">${pendingCount}</div>
            <div class="lbl">อยู่ระหว่างปรับปรุง</div>
          </div>
          <div class="stat-item">
            <div class="val" style="color: #dc2626;">${nonCompliantCount}</div>
            <div class="lbl">ไม่สอดคล้อง</div>
          </div>
          <div class="stat-item">
            <div class="val" style="color: #059669;">${compliantRate}%</div>
            <div class="lbl">อัตราความสอดคล้องรวม</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 6%; text-align: center;">ลำดับ</th>
              <th style="width: 22%;">หมวดหมู่ / ชื่อกฎหมาย</th>
              <th style="width: 28%;">สรุปใจความสำคัญกฎหมาย</th>
              <th style="width: 22%;">ข้อสังเกต (สิ่งที่จะต้องมี/ต้องทำ)</th>
              <th style="width: 10%; text-align: center;">สถานะ</th>
              <th style="width: 12%;">แผนงาน / ผู้รับผิดชอบ</th>
            </tr>
          </thead>
          <tbody>
            ${filteredAndSortedLegals.map((item, idx) => `
              <tr>
                <td style="text-align: center;">
                  <b>${item.docNo || item.id}</b><br>
                  <span style="font-size:9px; color:#64748b;">#${idx + 1}</span>
                </td>
                <td>
                  <strong style="color: #0284c7;">${item.category}</strong><br>
                  <b>${item.lawTitle}</b>
                  ${item.announceDate ? `<br><span style="font-size: 9px; color: #64748b;">ประกาศ: ${item.announceDate}</span>` : ''}
                </td>
                <td>${item.summary || item.requirement}</td>
                <td>
                  <div class="obs-box">
                    <strong>📌 ข้อสังเกต:</strong> ${item.observations || item.gapDetails || '-'}
                  </div>
                </td>
                <td style="text-align: center;">
                  <span class="${
                    item.status === 'สอดคล้อง' ? 'status-compliant' :
                    item.status === 'อยู่ระหว่างปรับปรุง' ? 'status-pending' : 'status-noncompliant'
                  }">
                    ${item.status}
                  </span>
                </td>
                <td>
                  <b>${item.actionPlan || '-'}</b><br>
                  <span style="font-size: 9.5px; color: #64748b;">ผู้รับผิดชอบ: ${item.responsible}</span>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p>ผู้ประเมินความสอดคล้องกฎหมาย</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p>เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p>ประธาน คปอ. / ผู้บริหารระดับสูง</p>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const getStatusBadge = (st: ComplianceStatus) => {
    switch (st) {
      case 'สอดคล้อง':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 whitespace-nowrap">
            <CheckCircle2 className="w-3 h-3 mr-1 shrink-0 text-emerald-600" />
            สอดคล้อง
          </span>
        );
      case 'อยู่ระหว่างปรับปรุง':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 whitespace-nowrap">
            <Clock className="w-3 h-3 mr-1 shrink-0 text-amber-600" />
            กำลังปรับปรุง
          </span>
        );
      case 'ไม่สอดคล้อง':
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200 whitespace-nowrap">
            <AlertOctagon className="w-3 h-3 mr-1 shrink-0 text-rose-600" />
            ไม่สอดคล้อง
          </span>
        );
    }
  };

  // Render Table Row
  const renderLegalRow = (item: LegalCompliance, idx: number) => (
    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
      <td className="py-3 px-3 text-center align-top font-mono text-xs text-sky-700 font-bold">
        {item.docNo || item.id}
      </td>

      <td className="py-3 px-4 align-top max-w-xs">
        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-sky-800 border border-slate-200 mb-1">
          {item.category}
        </span>
        <p className="font-semibold text-slate-900 text-xs leading-snug">{item.lawTitle}</p>
        {item.announceDate && (
          <p className="text-[10px] text-slate-500 mt-1 flex items-center">
            <Calendar className="w-3 h-3 mr-1 text-slate-400" />
            ประกาศ: {item.announceDate}
          </p>
        )}
      </td>

      <td className="py-3 px-4 align-top text-slate-700 max-w-md">
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          <p className="text-xs text-slate-800 leading-relaxed font-medium">
            {item.summary || item.requirement}
          </p>
        </div>
      </td>

      <td className="py-3 px-4 align-top max-w-sm">
        {(item.observations || item.gapDetails) ? (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-amber-900 text-xs flex items-start space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-amber-800 block text-[11px] mb-0.5">ข้อสังเกต (สิ่งที่จะต้องมี/ต้องทำ):</span>
              <p className="leading-relaxed">{item.observations || item.gapDetails}</p>
            </div>
          </div>
        ) : (
          <span className="text-slate-400 text-[11px] italic">- ไม่มีข้อสังเกตพิเศษ -</span>
        )}
      </td>

      <td className="py-3 px-3 align-top text-center">
        {getStatusBadge(item.status)}
      </td>

      <td className="py-3 px-3 align-top text-slate-700 max-w-xs">
        <p className="text-xs font-medium text-slate-900">{item.actionPlan || '-'}</p>
        <div className="text-[10px] text-slate-500 mt-1">
          <span className="text-slate-400">ผู้รับผิดชอบ:</span> <span className="text-slate-700 font-semibold">{item.responsible}</span>
        </div>
      </td>

      <td className="py-3 px-3 align-top text-center">
        <div className="flex items-center justify-center space-x-1">
          <button
            onClick={() => handleOpenEdit(item)}
            title="แก้ไขรายการ"
            className="p-1.5 bg-slate-100 hover:bg-amber-100 text-amber-700 rounded-lg transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleDelete(item)}
            title="ลบรายการ"
            className="p-1.5 bg-slate-100 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <Scale className="w-5 h-5 text-sky-600 mr-2" />
            3. Legal Compliance (ทะเบียนกฎหมาย SHE สรุปใจความสำคัญ และข้อสังเกต)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            นำเข้าและประเมินกฎหมาย เรียงลำดับจากใหม่ล่าสุดไปเก่า พร้อมสรุปใจความสำคัญ และข้อสังเกตสิ่งที่ต้องทำครบถ้วน ({filteredAndSortedLegals.length} รายการ)
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Group Toggle */}
          <button
            onClick={() => setGroupByCategory(!groupByCategory)}
            className={`inline-flex items-center space-x-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer border ${
              groupByCategory 
                ? 'bg-sky-600 text-white border-sky-600 shadow-2xs' 
                : 'bg-white hover:bg-slate-50 text-sky-700 border-slate-200'
            }`}
            title="เปิด/ปิด การจัดกลุ่มตามหมวดหมู่กฎหมาย"
          >
            <Layers className="w-4 h-4" />
            <span>{groupByCategory ? 'แสดงแบบรายการตาราง' : 'จัดกลุ่มตามหมวดหมู่'}</span>
          </button>

          {/* Export Excel */}
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center space-x-1.5 bg-white hover:bg-slate-50 text-emerald-700 border border-emerald-300 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer shadow-2xs"
            title="ส่งออกทะเบียนกฎหมายเป็นไฟล์ Excel CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>ส่งออก Excel</span>
          </button>

          {/* Print Legal Register PDF */}
          <button
            onClick={handlePrintLegalRegister}
            className="inline-flex items-center space-x-1.5 bg-white hover:bg-slate-50 text-sky-700 border border-sky-300 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer shadow-2xs"
            title="พิมพ์ทะเบียนกฎหมายฉบับเต็มเป็นเอกสาร PDF"
          >
            <Printer className="w-4 h-4 text-sky-600" />
            <span>พิมพ์ทะเบียนกฎหมาย (PDF)</span>
          </button>

          {/* AI Legal Summarizer */}
          <button
            onClick={() => setIsSummarizerModalOpen(true)}
            className="inline-flex items-center space-x-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white text-xs font-bold px-3.5 py-2 rounded-lg transition-all cursor-pointer shadow-sm hover:shadow-md border border-indigo-400/30"
            title="อ่านรายละเอียดเอกสารกฎหมาย และสรุปใจความสำคัญพร้อมรายการสิ่งที่บริษัทต้องทำด้วย AI"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>สรุปกฎหมาย & สิ่งที่บริษัทต้องทำด้วย AI</span>
          </button>

          {/* Import Legal Data (PDF / Excel) */}
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="inline-flex items-center space-x-1.5 bg-sky-600 hover:bg-sky-500 text-white border border-sky-500 text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors cursor-pointer shadow-2xs"
            title="นำเข้าข้อมูลทะเบียนกฎหมายจากไฟล์ Excel หรือ PDF"
          >
            <Upload className="w-4 h-4 text-white" />
            <span>นำเข้าข้อมูลกฎหมาย (PDF / Excel)</span>
          </button>

          {/* Add Legal Evaluation */}
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors shadow-2xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>ประเมินกฎหมายเพิ่ม</span>
          </button>
        </div>
      </div>

      {/* Pastel KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-sky-50/90 via-indigo-50/50 to-sky-100/40 border border-sky-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-sky-800/80 block">กฎหมายทั้งหมด</span>
            <span className="text-xl font-black text-sky-900">{filteredAndSortedLegals.length} <span className="text-xs text-sky-600 font-medium">ฉบับ</span></span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-sky-100/80 border border-sky-200 flex items-center justify-center text-sky-700 shadow-2xs">
            <Scale className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50/90 via-teal-50/50 to-emerald-100/40 border border-emerald-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-emerald-800/80 block">สอดคล้อง (Conform)</span>
            <span className="text-xl font-black text-emerald-800">
              {filteredAndSortedLegals.filter(l => l.status === 'สอดคล้อง').length} <span className="text-xs text-emerald-600 font-medium">ฉบับ</span>
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-100/80 border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-2xs">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-amber-100/40 border border-amber-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-amber-800/80 block">กำลังปรับปรุง</span>
            <span className="text-xl font-black text-amber-900">
              {filteredAndSortedLegals.filter(l => l.status === 'อยู่ระหว่างปรับปรุง').length} <span className="text-xs text-amber-700 font-medium">ฉบับ</span>
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-amber-100/80 border border-amber-200 flex items-center justify-center text-amber-700 shadow-2xs">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-rose-50/90 via-pink-50/50 to-rose-100/40 border border-rose-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-rose-800/80 block">ไม่สอดคล้อง</span>
            <span className="text-xl font-black text-rose-900">
              {filteredAndSortedLegals.filter(l => l.status === 'ไม่สอดคล้อง').length} <span className="text-xs text-rose-600 font-medium">ฉบับ</span>
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-rose-100/80 border border-rose-200 flex items-center justify-center text-rose-700 shadow-2xs">
            <AlertOctagon className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter, Search, Sort & Items Per Page Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-center justify-between shadow-2xs">
        
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="ค้นหากฎหมาย สรุปใจความสำคัญ ข้อสังเกต..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Filter and Sorting Options */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          
          {/* Category Filter */}
          <div className="flex items-center space-x-1.5">
            <span className="text-xs text-slate-600 font-medium">หมวดหมู่:</span>
            <select
              value={filterCategory}
              onChange={(e) => {
                setFilterCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="ALL">ทุกหมวดหมู่กฎหมาย</option>
              <option value="กระทรวงแรงงาน">กระทรวงแรงงาน</option>
              <option value="กระทรวงอุตสาหกรรม">กระทรวงอุตสาหกรรม</option>
              <option value="กระทรวงสาธารณสุข">กระทรวงสาธารณสุข</option>
              <option value="กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม">กระทรวงทรัพยากรธรรมชาติฯ</option>
              <option value="กระทรวงมหาดไทย">กระทรวงมหาดไทย</option>
              <option value="กระทรวงคมนาคม">กระทรวงคมนาคม</option>
              <option value="กระทรวงพลังงาน">กระทรวงพลังงาน</option>
            </select>
          </div>

          {/* Filter Year/Month */}
          <div className="flex items-center space-x-1.5">
            <span className="text-xs text-slate-600 font-medium">เดือนและปี:</span>
            <select
              value={filterYear}
              onChange={(e) => {
                setFilterYear(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="ALL">ทุกปี/เดือน</option>
              {availableYears.map(yr => (
                <option key={yr} value={yr}>ปี {yr}</option>
              ))}
            </select>
          </div>

          {/* Sort Order */}
          <div className="flex items-center space-x-1.5">
            <span className="text-xs text-slate-600 font-medium">เรียงตามเดือน และ ปี:</span>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-emerald-700 focus:outline-none focus:border-emerald-500 cursor-pointer font-bold"
            >
              <option value="NEWEST">ใหม่ล่าสุด ไป เก่าสุด ⬇</option>
              <option value="OLDEST">เก่าสุด ไป ใหม่ล่าสุด ⬆</option>
            </select>
          </div>

          {/* Items Per Page */}
          {!groupByCategory && (
            <div className="flex items-center space-x-1.5">
              <span className="text-xs text-slate-600 font-medium">แสดงหน้าละ:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value={10}>10 รายการ</option>
                <option value={15}>15 รายการ</option>
                <option value={20}>20 รายการ</option>
                <option value={0}>แสดงทั้งหมด ({filteredAndSortedLegals.length})</option>
              </select>
            </div>
          )}

        </div>
      </div>

      {/* Main Table Display */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        
        {groupByCategory ? (
          /* Grouped view by Category */
          <div className="divide-y divide-slate-200">
            {Object.entries(groupedLegals).map(([catName, rawItems]) => {
              const items = rawItems as LegalCompliance[];
              return (
                <div key={catName} className="p-4 space-y-3">
                  <div className="flex items-center justify-between bg-slate-50 px-4 py-2.5 rounded-lg border border-slate-200">
                    <h3 className="text-sm font-bold text-sky-700 flex items-center">
                      <Scale className="w-4 h-4 mr-2 text-sky-600" />
                      หมวดหมู่: {catName}
                    </h3>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200">
                      {items.length} รายการ
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left text-slate-700">
                      <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3 text-center w-24">รหัสเอกสาร</th>
                          <th className="py-2.5 px-4">ชื่อกฎหมาย / ประกาศ</th>
                          <th className="py-2.5 px-4">สรุปใจความสำคัญกฎหมาย</th>
                          <th className="py-2.5 px-4">ข้อสังเกต (สิ่งที่จะต้องมี/ต้องทำ)</th>
                          <th className="py-2.5 px-3 text-center">สถานะ</th>
                          <th className="py-2.5 px-3">แผนงาน / ผู้รับผิดชอบ</th>
                          <th className="py-2.5 px-3 text-center">การจัดการ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {items.map((item, idx) => renderLegalRow(item, idx))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Standard Paginated View */
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-700">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3 text-center w-24">รหัสเอกสาร</th>
                  <th className="py-3 px-4">หมวดหมู่ / ชื่อกฎหมาย</th>
                  <th className="py-3 px-4">สรุปใจความสำคัญกฎหมาย</th>
                  <th className="py-3 px-4">ข้อสังเกต (สิ่งที่จะต้องมี/ต้องทำ)</th>
                  <th className="py-3 px-3 text-center">สถานะ</th>
                  <th className="py-3 px-3">แผนงาน / ผู้รับผิดชอบ</th>
                  <th className="py-3 px-3 text-center">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginatedLegals.length > 0 ? (
                  paginatedLegals.map((item, idx) => renderLegalRow(item, idx))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      ไม่พบข้อมูลกฎหมายที่ตรงกับเงื่อนไขการค้นหา
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar (1, 2, 3, 4, 5...) */}
        {!groupByCategory && itemsPerPage > 0 && totalPages > 1 && (
          <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <div>
              แสดงรายการที่ <span className="font-bold text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> ถึง{' '}
              <span className="font-bold text-slate-900">
                {Math.min(currentPage * itemsPerPage, filteredAndSortedLegals.length)}
              </span>{' '}
              จากทั้งหมด <span className="font-bold text-emerald-700">{filteredAndSortedLegals.length}</span> รายการ
            </div>

            {/* Page Buttons */}
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 transition-colors cursor-pointer"
                title="หน้าก่อนหน้า"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer border ${
                    currentPage === pageNum
                      ? 'bg-emerald-600 text-white font-bold border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 transition-colors cursor-pointer"
                title="หน้าถัดไป"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Add / Edit Legal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 shadow-2xl text-slate-800 my-8">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center pb-3 border-b border-slate-200">
              <Scale className="w-5 h-5 text-sky-600 mr-2" />
              {editingItem ? 'แก้ไขทะเบียนกฎหมาย SHE' : 'เพิ่มรายการประเมินกฎหมาย SHE'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">หมวดหมู่อย่างเป็นทางการ</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="กระทรวงแรงงาน">กระทรวงแรงงาน</option>
                    <option value="กระทรวงอุตสาหกรรม">กระทรวงอุตสาหกรรม</option>
                    <option value="กระทรวงสาธารณสุข">กระทรวงสาธารณสุข</option>
                    <option value="กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม">กระทรวงทรัพยากรธรรมชาติฯ</option>
                    <option value="กระทรวงมหาดไทย">กระทรวงมหาดไทย</option>
                    <option value="กระทรวงคมนาคม">กระทรวงคมนาคม</option>
                    <option value="กระทรวงพลังงาน">กระทรวงพลังงาน</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">รหัสเอกสาร (Doc No.)</label>
                  <input
                    type="text"
                    placeholder="เช่น SDL-LA-01"
                    value={docNo}
                    onChange={(e) => setDocNo(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">วันที่ประกาศใช้ (Announce Date)</label>
                  <input
                    type="text"
                    placeholder="เช่น 2568-09-14 หรือ YYYY-MM-DD"
                    value={announceDate}
                    onChange={(e) => setAnnounceDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">ชื่อกฎหมาย / พระราชบัญญัติ / กฎกระทรวง *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น กฎกระทรวง การอนุญาตเป็นผู้ชำนาญการด้านความปลอดภัย พ.ศ. 2567"
                  value={lawTitle}
                  onChange={(e) => setLawTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">สรุปใจความสำคัญกฎหมาย *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="สรุปเนื้อหาสำคัญฉบับย่อของกฎหมายฉบับนี้..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-amber-800 font-medium mb-1 flex items-center">
                  <AlertTriangle className="w-3.5 h-3.5 mr-1 text-amber-600" />
                  ข้อสังเกต (สิ่งที่จะต้องมี/ต้องทำตามกฎหมาย)
                </label>
                <textarea
                  rows={2}
                  placeholder="ระบุสิ่งที่สถานประกอบการจะต้องมี ต้องจัดทำ หรือกำหนดเวลาบังคับใช้..."
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  className="w-full bg-slate-50 border border-amber-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">สาระสำคัญ / ข้อกำหนดฉบับเต็ม</label>
                <textarea
                  rows={2}
                  placeholder="รายละเอียดข้อกำหนดตามกฎหมาย..."
                  value={requirement}
                  onChange={(e) => setRequirement(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ผลการประเมินสอดคล้อง</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ComplianceStatus)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="สอดคล้อง">สอดคล้อง (Conform)</option>
                    <option value="อยู่ระหว่างปรับปรุง">อยู่ระหว่างปรับปรุง</option>
                    <option value="ไม่สอดคล้อง">ไม่สอดคล้อง</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ผู้รับผิดชอบ</label>
                  <input
                    type="text"
                    placeholder="เช่น จป.วิชาชีพ / ฝ่ายบุคคล"
                    value={responsible}
                    onChange={(e) => setResponsible(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">แผนงานปรับปรุง (Action Plan)</label>
                <input
                  type="text"
                  placeholder="รายละเอียดแผนการดำเนินงานเพื่อให้สอดคล้อง 100%"
                  value={actionPlan}
                  onChange={(e) => setActionPlan(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors cursor-pointer font-semibold shadow-2xs"
                >
                  {editingItem ? 'บันทึกการแก้ไข' : 'บันทึกรายการกฎหมาย'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import Legal Modal */}
      <LegalImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        existingCount={legals.length}
        onImportLegals={handleBatchImport}
      />

      {/* AI Legal Summarizer Modal */}
      <LegalSummarizerModal
        isOpen={isSummarizerModalOpen}
        onClose={() => setIsSummarizerModalOpen(false)}
        existingLegals={legals}
        onAddLegal={(newLegal) => {
          onAddLegal(newLegal);
        }}
      />

      {/* Custom Confirmation Modal for Deletion */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-2xl text-slate-800 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center space-x-3 text-rose-600 mb-4">
              <div className="p-2.5 bg-rose-50 rounded-xl border border-rose-200 shrink-0">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">ยืนยันการลบรายการกฎหมาย</h3>
                <p className="text-xs text-slate-500">การดำเนินการนี้จะลบรายการออกจากระบบทันที</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 my-4 text-xs space-y-1.5">
              <p className="text-slate-500">
                รหัสเอกสาร: <span className="text-sky-700 font-mono font-bold">{deleteConfirmItem.docNo || deleteConfirmItem.id}</span>
              </p>
              <p className="text-slate-800 font-medium line-clamp-2">
                {deleteConfirmItem.lawTitle}
              </p>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setDeleteConfirmItem(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg transition-colors cursor-pointer font-medium"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  onDeleteLegal(deleteConfirmItem.id);
                  setDeleteConfirmItem(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs rounded-lg transition-colors font-bold cursor-pointer shadow-xs"
              >
                ยืนยันลบรายการ
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
