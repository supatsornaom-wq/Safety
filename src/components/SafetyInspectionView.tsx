import React, { useState } from 'react';
import { 
  SearchCheck, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  Building, 
  Truck,
  Pencil, 
  Trash2,
  FileSpreadsheet,
  Printer,
  FileText,
  CheckSquare,
  X,
  Eye,
  Download,
  ShieldCheck,
  Sparkles,
  RotateCcw,
  Check,
  XCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { SafetyInspection, InspectionChecklistCategory } from '../types';
import { exportToStyledExcel } from '../utils/excelExporter';
import { SHEStorage, INITIAL_CHECKLIST_ITEMS } from '../utils/storage';
import { isDateMatchingSelection } from '../utils/dateUtils';

interface SafetyInspectionViewProps {
  selectedMonth?: string;
  inspections: SafetyInspection[];
  onAddInspection: (newInspection: SafetyInspection) => void;
  onUpdateInspection: (updatedInspection: SafetyInspection) => void;
  onDeleteInspection: (id: string) => void;
}

// Standard Checklist Items for Blank Form
const BLANK_CHECKLIST_ITEMS = [
  {
    category: '1. หมวดความปลอดภัยด้านอาคาร ทางเดิน และสภาพแวดล้อม (Building & Environment)',
    items: [
      '1.1 ทางเดิน สัญจรปราศจากสิ่งกีดขวาง ไม่มีคราบน้ำมัน/น้ำหยดลื่นบนพื้น',
      '1.2 พื้นผิวทำความสะอาดเรียบร้อย ไม่ชำรุด หรือเป็นแอ่งเสี่ยงสะดุดล้ม',
      '1.3 แสงสว่างเพียงพอต่อการทำงาน และป้ายเตือนความปลอดภัยชัดเจน',
      '1.4 การจัดเก็บสิ่งของเป็นระเบียบตามหลัก 5ส (สะสาง สะดวก สะอาด สุขลักษณะ สร้างนิสัย)'
    ]
  },
  {
    category: '2. หมวดความปลอดภัยเครื่องจักรและอุปกรณ์ไฟฟ้า (Machinery & Electrical Safety)',
    items: [
      '2.1 เครื่องจักรมีการ์ดป้องกันส่วนหมุน/ส่วนเคลื่อนไหว (Machine Guarding) สมบูรณ์',
      '2.2 ตู้ควบคุมไฟฟ้าปิดฝามิดชิด มีป้ายเตือนอันตรายไฟฟ้าแรงสูง และไม่มีสิ่งกีดขวางหน้าตู้',
      '2.3 สายไฟ สวิตช์ ปลั๊กไฟอยู่ในสภาพสมบูรณ์ ไม่แตกหัก ชำรุด หรือเปลือย',
      '2.4 มีการติดตั้งระบบสายดิน (Grounding) และอุปกรณ์ป้องกันไฟรั่ว (ELCB) ทำงานปกติ'
    ]
  },
  {
    category: '3. หมวดวัตถุอันตราย สารเคมี และถังบรรจุก๊าซ (Chemicals & Compressed Gas)',
    items: [
      '3.1 สารเคมีมีป้ายระบุชื่อ ชนิด และสัญลักษณ์เตือนอันตราย GHS ชัดเจน',
      '3.2 มีถาดรองรับสารเคมีหกพั่วซึม (Secondary Containment) สภาพดี',
      '3.3 มีเอกสารข้อมูลความปลอดภัยสารเคมี (SDS) ติดตั้งบริเวณใช้งานอ่านง่าย',
      '3.4 ท่อและถังก๊าซยึดตรึงมั่นคงด้วยโซ่/สายรัด ไม่เสี่ยงต่อการล้มลุก'
    ]
  },
  {
    category: '4. หมวดอุปกรณ์ป้องกันอันตรายส่วนบุคคล (PPE)',
    items: [
      '4.1 พนักงานสวมใส่ PPE ถูกต้องตามมาตรฐานความเสี่ยง (หมวก, แว่น, รองเท้าเซฟตี้ ฯลฯ)',
      '4.2 อุปกรณ์ PPE อยู่ในสภาพดี พร้อมใช้งาน และจัดเก็บสะอาดเป็นระเบียบ'
    ]
  },
  {
    category: '5. หมวดระบบอัคคีภัยและการรับมือเหตุฉุกเฉิน (Fire & Emergency Systems)',
    items: [
      '5.1 ถังดับเพลิงมีเกจวัดแรงดันอยู่ในแถบสีเขียว มีสลักล็อก และตรวจเช็คการ์ดประจำเดือน',
      '5.2 ทางออกฉุกเฉิน บันไดหนีไฟ และตู้สัญญาณแจ้งเหตุเพลิงไหม้ไม่มีสิ่งกีดขวาง',
      '5.3 ป้ายบอกทางหนีไฟและไฟส่องสว่างฉุกเฉิน (Emergency Light) สว่างปกติ',
      '5.4 กล่องปฐมพยาบาลมีเวชภัณฑ์ครบถ้วน ไม่หมดอายุ และหยิบใช้ได้สะดวก'
    ]
  },
  {
    category: '6. หมวดการควบคุมผู้รับเหมาและการทำงานเสี่ยงสูง (Contractor & High Risk Work)',
    items: [
      '6.1 งานเสี่ยงสูง (ความร้อน, ที่สูง, อับอากาศ) มีใบอนุญาตทำงาน (Work Permit) ครบถ้วน',
      '6.2 มีการกั้นเขตพื้นที่ทำงานเสี่ยงและติดป้ายเตือนอันตรายชัดเจน'
    ]
  },
  {
    category: '7. หมวดข่าวสารและการสื่อสารด้านความปลอดภัย (Safety News & Communication)',
    items: [
      '7.1 มีการจัดทำบอร์ดประชาสัมพันธ์/ติดประกาศข่าวสารความปลอดภัย (Safety News) ล่าสุด',
      '7.2 พนักงานได้รับการสื่อสารข้อมูลแจ้งเตือนอันตราย (Safety Alert) และระเบียบปฏิบัติใหม่',
      '7.3 มีการพูดคุยความปลอดภัยก่อนเริ่มงาน (Safety Talk / Talk Meeting / KYT) เป็นประจำ'
    ]
  },
  {
    category: '8. หมวดการขยายผลและเรียนรู้จากบทเรียนอุบัติเหตุ (Yokoten Case & Incident Lessons Learned)',
    items: [
      '8.1 มีการนำบทเรียนอุบัติเหตุและเคสการขยายผล (Yokoten Case) มาทบทวนอบรมพนักงานก่อนเริ่มงาน',
      '8.2 มีการสำรวจและประเมินจุดเสี่ยงในพื้นที่ปฏิบัติงานเพื่อป้องกันเหตุเกิดซ้ำตามแนวทาง Yokoten',
      '8.3 มีการบันทึกติดตามมาตรการป้องกันและแก้ไขปรับปรุงอย่างต่อเนื่อง'
    ]
  }
];

export const SafetyInspectionView: React.FC<SafetyInspectionViewProps> = ({
  selectedMonth = 'ALL',
  inspections,
  onAddInspection,
  onUpdateInspection,
  onDeleteInspection,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBlankModalOpen, setIsBlankModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SafetyInspection | null>(null);

  // Checklist Categories & Items CRUD State
  const [checklistCategories, setChecklistCategories] = useState<InspectionChecklistCategory[]>(() => SHEStorage.getChecklist());
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');
  
  const [addingItemCatId, setAddingItemCatId] = useState<string | null>(null);
  const [newItemText, setNewItemText] = useState('');
  const [editingItemLocation, setEditingItemLocation] = useState<{ catId: string; itemIndex: number } | null>(null);
  const [editingItemText, setEditingItemText] = useState('');

  // Checklist CRUD Handlers
  const handleSaveNewCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const newCat: InspectionChecklistCategory = {
      id: `chk-cat-${Date.now()}`,
      category: newCategoryName.trim(),
      items: [],
    };
    const updated = [...checklistCategories, newCat];
    setChecklistCategories(updated);
    SHEStorage.setChecklist(updated);
    setNewCategoryName('');
    setIsAddCategoryOpen(false);
  };

  const handleSaveEditCategory = (catId: string) => {
    if (!editingCatName.trim()) return;
    const updated = checklistCategories.map(c => c.id === catId ? { ...c, category: editingCatName.trim() } : c);
    setChecklistCategories(updated);
    SHEStorage.setChecklist(updated);
    setEditingCatId(null);
    setEditingCatName('');
  };

  const [deleteConfirmItem, setDeleteConfirmItem] = useState<SafetyInspection | null>(null);

  const handleDeleteCategory = (catId: string) => {
    const updated = checklistCategories.filter(c => c.id !== catId);
    setChecklistCategories(updated);
    SHEStorage.setChecklist(updated);
  };

  const handleSaveNewItem = (catId: string) => {
    if (!newItemText.trim()) return;
    const updated = checklistCategories.map(c => {
      if (c.id === catId) {
        return { ...c, items: [...c.items, newItemText.trim()] };
      }
      return c;
    });
    setChecklistCategories(updated);
    SHEStorage.setChecklist(updated);
    setAddingItemCatId(null);
    setNewItemText('');
  };

  const handleSaveEditItem = (catId: string, itemIndex: number) => {
    if (!editingItemText.trim()) return;
    const updated = checklistCategories.map(c => {
      if (c.id === catId) {
        const newItems = [...c.items];
        newItems[itemIndex] = editingItemText.trim();
        return { ...c, items: newItems };
      }
      return c;
    });
    setChecklistCategories(updated);
    SHEStorage.setChecklist(updated);
    setEditingItemLocation(null);
    setEditingItemText('');
  };

  const handleDeleteItem = (catId: string, itemIndex: number) => {
    const updated = checklistCategories.map(c => {
      if (c.id === catId) {
        const newItems = c.items.filter((_, idx) => idx !== itemIndex);
        return { ...c, items: newItems };
      }
      return c;
    });
    setChecklistCategories(updated);
    SHEStorage.setChecklist(updated);
  };

  const handleResetChecklist = () => {
    setChecklistCategories(INITIAL_CHECKLIST_ITEMS);
    SHEStorage.setChecklist(INITIAL_CHECKLIST_ITEMS);
  };

  // Form State
  const [area, setArea] = useState('');
  const [inspector, setInspector] = useState('คณะกรรมการ คปอ.');
  const [category, setCategory] = useState('การตรวจประจำวัน');
  const [totalCheck, setTotalCheck] = useState(40);
  const [passCheck, setPassCheck] = useState(38);
  const [findingDetails, setFindingDetails] = useState('');
  const [status, setStatus] = useState<'ดำเนินการเสร็จสิ้น' | 'กำลังดำเนินการ'>('ดำเนินการเสร็จสิ้น');

  // Interactive Checklist Ticking State inside Modal
  const [itemStatuses, setItemStatuses] = useState<Record<string, 'PASS' | 'FAIL' | 'NA'>>({});
  const [itemNotes, setItemNotes] = useState<Record<string, string>>({});
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  // Recalculate total, passed, score, and findings from ticked checklist items
  const recalculateChecklist = (
    statuses: Record<string, 'PASS' | 'FAIL' | 'NA'>,
    notes: Record<string, string>
  ) => {
    let total = 0;
    let pass = 0;
    const failedItemsList: string[] = [];

    checklistCategories.forEach((cat, cIdx) => {
      cat.items.forEach((itemText, iIdx) => {
        const key = `${cIdx}-${iIdx}`;
        const st = statuses[key] || 'PASS';
        if (st === 'PASS') {
          total += 1;
          pass += 1;
        } else if (st === 'FAIL') {
          total += 1;
          const noteText = notes[key] ? ` (${notes[key]})` : '';
          failedItemsList.push(`[${cat.category.split(' ')[0]}] ${itemText}${noteText}`);
        }
        // 'NA' items are skipped from total evaluated items
      });
    });

    setTotalCheck(total);
    setPassCheck(pass);

    if (failedItemsList.length > 0) {
      setFindingDetails(
        `พบรายการไม่ผ่านเกณฑ์ ${failedItemsList.length} รายการ:\n` +
        failedItemsList.map((item, idx) => `${idx + 1}. ${item}`).join('\n')
      );
    } else {
      setFindingDetails('ตรวจประเมินเรียบร้อย ผ่านเกณฑ์ตามแบบฟอร์ม ไม่พบข้อบกพร่อง');
    }
  };

  const handlePassAllChecklist = () => {
    const newStatuses: Record<string, 'PASS' | 'FAIL' | 'NA'> = {};
    checklistCategories.forEach((cat, cIdx) => {
      cat.items.forEach((_, iIdx) => {
        newStatuses[`${cIdx}-${iIdx}`] = 'PASS';
      });
    });
    setItemStatuses(newStatuses);
    recalculateChecklist(newStatuses, itemNotes);
  };

  const handleResetChecklistStatus = () => {
    const newStatuses: Record<string, 'PASS' | 'FAIL' | 'NA'> = {};
    checklistCategories.forEach((cat, cIdx) => {
      cat.items.forEach((_, iIdx) => {
        newStatuses[`${cIdx}-${iIdx}`] = 'PASS';
      });
    });
    setItemStatuses(newStatuses);
    setItemNotes({});
    recalculateChecklist(newStatuses, {});
  };

  const handleSetItemStatus = (key: string, newStatus: 'PASS' | 'FAIL' | 'NA') => {
    const newStatuses = { ...itemStatuses, [key]: newStatus };
    setItemStatuses(newStatuses);
    recalculateChecklist(newStatuses, itemNotes);
  };

  const handleSetItemNote = (key: string, note: string) => {
    const newNotes = { ...itemNotes, [key]: note };
    setItemNotes(newNotes);
    recalculateChecklist(itemStatuses, newNotes);
  };

  const filteredInspections = inspections.filter(i => {
    const matchMonth = isDateMatchingSelection(i.date, i.month, selectedMonth);
    const searchLower = searchTerm.toLowerCase();
    const matchSearch = 
      i.area.toLowerCase().includes(searchLower) ||
      i.inspector.toLowerCase().includes(searchLower) ||
      i.category.toLowerCase().includes(searchLower);
    return matchMonth && matchSearch;
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setArea('');
    setInspector('คณะกรรมการ คปอ.');
    setCategory('การตรวจประจำวัน');
    setStatus('ดำเนินการเสร็จสิ้น');

    // Initialize all checklist items to PASS
    const initialStatuses: Record<string, 'PASS' | 'FAIL' | 'NA'> = {};
    checklistCategories.forEach((cat, cIdx) => {
      cat.items.forEach((_, iIdx) => {
        initialStatuses[`${cIdx}-${iIdx}`] = 'PASS';
      });
    });
    setItemStatuses(initialStatuses);
    setItemNotes({});
    recalculateChecklist(initialStatuses, {});

    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: SafetyInspection) => {
    setEditingItem(item);
    setArea(item.area);
    setInspector(item.inspector);
    setCategory(item.category);
    setTotalCheck(item.totalCheck);
    setPassCheck(item.passCheck);
    setFindingDetails(item.findingDetails);
    setStatus(item.status);

    // Initialize default statuses for editing
    const initialStatuses: Record<string, 'PASS' | 'FAIL' | 'NA'> = {};
    checklistCategories.forEach((cat, cIdx) => {
      cat.items.forEach((_, iIdx) => {
        initialStatuses[`${cIdx}-${iIdx}`] = 'PASS';
      });
    });
    setItemStatuses(initialStatuses);
    setItemNotes({});

    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const found = inspections.find(i => i.id === id);
    if (found) {
      setDeleteConfirmItem(found);
    } else {
      onDeleteInspection(id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!area || !findingDetails) {
      alert('กรุณากรอกทะเบียนรถ และรายละเอียดข้อพบเห็น');
      return;
    }

    const scorePercentage = totalCheck > 0 ? Math.round((passCheck / totalCheck) * 100) : 100;

    if (editingItem) {
      const updatedRecord: SafetyInspection = {
        ...editingItem,
        area,
        inspector,
        category,
        totalCheck,
        passCheck,
        scorePercentage,
        findingDetails,
        status,
        itemStatuses,
        itemNotes,
        checklistCategories,
      };
      onUpdateInspection(updatedRecord);
    } else {
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];
      const monthStr = dateStr.slice(0, 7);

      const newRecord: SafetyInspection = {
        id: `INS-${today.getFullYear()}-${String(inspections.length + 1).padStart(2, '0')}`,
        date: dateStr,
        month: monthStr,
        area,
        inspector,
        category,
        totalCheck,
        passCheck,
        scorePercentage,
        findingDetails,
        status,
        itemStatuses,
        itemNotes,
        checklistCategories,
      };

      onAddInspection(newRecord);
    }

    setIsModalOpen(false);
  };

  // Export to Styled Excel Spreadsheet
  const handleExportExcel = () => {
    const totalRecords = filteredInspections.length;
    const avgScore = totalRecords > 0 
      ? Math.round(filteredInspections.reduce((acc, curr) => acc + curr.scorePercentage, 0) / totalRecords)
      : 0;
    const completedCount = filteredInspections.filter(i => i.status === 'ดำเนินการเสร็จสิ้น').length;

    const headers = [
      'รหัสการตรวจ',
      'วันที่ตรวจ',
      'ทะเบียนรถ',
      'ทีมผู้ตรวจ',
      'หมวดหมู่การตรวจ',
      'ผลการตรวจ (ผ่าน/ทั้งหมด)',
      'คะแนนประเมิน (%)',
      'รายละเอียดข้อพบเห็นและการแก้ไข',
      'สถานะการดำเนินการ',
    ];

    const rows = filteredInspections.map((item) => {
      let badgeStyle: 'success' | 'warning' | 'danger' = 'success';
      if (item.scorePercentage < 80) badgeStyle = 'danger';
      else if (item.scorePercentage < 90) badgeStyle = 'warning';

      return [
        { text: item.id, align: 'center' as const, isBold: true },
        { text: item.date, align: 'center' as const },
        { text: item.area, isBold: true },
        item.inspector,
        item.category,
        { text: `${item.passCheck} / ${item.totalCheck} ข้อ`, align: 'center' as const },
        { text: `${item.scorePercentage}%`, badgeStyle, align: 'center' as const },
        item.findingDetails,
        { text: item.status, badgeStyle: item.status === 'ดำเนินการเสร็จสิ้น' ? 'success' as const : 'warning' as const, align: 'center' as const },
      ];
    });

    exportToStyledExcel(
      `Safety_Inspection_Report_${new Date().toISOString().split('T')[0]}`,
      'รายงานผลการตรวจประเมินความปลอดภัย สภาพแวดล้อม และ 5ส (Safety Inspection Report)',
      [
        {
          title: 'รายการบันทึกการตรวจประเมินความปลอดภัยประจำพื้นที่',
          headers,
          rows,
        },
      ],
      [
        { label: 'จำนวนครั้งที่ตรวจ', value: totalRecords },
        { label: 'คะแนนเฉลี่ยรวม', value: `${avgScore}%` },
        { label: 'แก้ไขเสร็จสิ้นแล้ว', value: completedCount },
      ]
    );
  };

  // Print Safety Inspection Summary Report (PDF)
  const handlePrintReport = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณายกเลิกบล็อกป๊อปอัป');
      return;
    }

    const totalRecords = filteredInspections.length;
    const avgScore = totalRecords > 0 
      ? Math.round(filteredInspections.reduce((acc, curr) => acc + curr.scorePercentage, 0) / totalRecords)
      : 0;
    const completedCount = filteredInspections.filter(i => i.status === 'ดำเนินการเสร็จสิ้น').length;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8">
        <title>รายงานผลการตรวจประเมินความปลอดภัย สภาพแวดล้อม และ 5ส</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
          body {
            font-family: 'Sarabun', sans-serif;
            color: #1e293b;
            margin: 20px;
            padding: 0;
            font-size: 13px;
            line-height: 1.5;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 12px;
            margin-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            font-size: 20px;
            color: #0f172a;
          }
          .header p {
            margin: 4px 0 0 0;
            font-size: 12px;
            color: #475569;
          }
          .summary-cards {
            display: flex;
            gap: 15px;
            margin-bottom: 20px;
          }
          .card {
            flex: 1;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 10px 14px;
            background-color: #f8fafc;
          }
          .card-title {
            font-size: 11px;
            color: #64748b;
            text-transform: uppercase;
            font-weight: 600;
          }
          .card-value {
            font-size: 20px;
            font-weight: 700;
            color: #0f172a;
            margin-top: 4px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          th, td {
            border: 1px solid #cbd5e1;
            padding: 8px 10px;
            text-align: left;
          }
          th {
            background-color: #0f172a;
            color: #ffffff;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
          }
          tr:nth-child(even) {
            background-color: #f8fafc;
          }
          .badge-pass {
            color: #15803d;
            font-weight: 700;
          }
          .badge-warn {
            color: #b45309;
            font-weight: 700;
          }
          .signatures {
            display: flex;
            justify-content: space-between;
            margin-top: 40px;
            page-break-inside: avoid;
          }
          .sig-box {
            width: 30%;
            text-align: center;
          }
          .sig-line {
            border-bottom: 1px dotted #475569;
            margin-bottom: 8px;
            height: 45px;
          }
          @media print {
            body { margin: 10mm; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 15px; text-align: right;">
          <button onclick="window.print()" style="background:#059669; color:white; border:none; padding:8px 16px; border-radius:4px; font-weight:bold; cursor:pointer;">
            🖨️ พิมพ์เอกสาร / บันทึกเป็น PDF
          </button>
        </div>

        <div class="header">
          <h1>รายงานสรุปผลการตรวจประเมินความปลอดภัย สภาพแวดล้อม และ 5ส (Safety Inspection)</h1>
          <p>หน่วยงานความปลอดภัย อาชีวอนามัย และสภาพแวดล้อมในการทำงาน (SHE Department) | ออกรายงานวันที่: ${new Date().toLocaleDateString('th-TH')}</p>
        </div>

        <div class="summary-cards">
          <div class="card">
            <div class="card-title">รอบการตรวจทั้งหมด</div>
            <div class="card-value">${totalRecords} รายการ</div>
          </div>
          <div class="card">
            <div class="card-title">คะแนนความปลอดภัยเฉลี่ย</div>
            <div class="card-value">${avgScore}%</div>
          </div>
          <div class="card">
            <div class="card-title">แก้ไขเสร็จสิ้นแล้ว</div>
            <div class="card-value" style="color:#15803d;">${completedCount} / ${totalRecords} รายการ</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 10%;">วันที่ / รหัส</th>
              <th style="width: 18%;">ทะเบียนรถ</th>
              <th style="width: 18%;">ประเภทการตรวจ</th>
              <th style="width: 12%; text-align: center;">คะแนน (%)</th>
              <th style="width: 30%;">ข้อพบเห็นและการแก้ไข</th>
              <th style="width: 12%; text-align: center;">สถานะ</th>
            </tr>
          </thead>
          <tbody>
            ${filteredInspections.map(item => `
              <tr>
                <td><b>${item.date}</b><br><span style="font-size:10px; color:#64748b;">${item.id}</span></td>
                <td><b>${item.area}</b><br><span style="font-size:10px; color:#64748b;">ผู้ตรวจ: ${item.inspector}</span></td>
                <td>${item.category}</td>
                <td style="text-align: center;" class="${item.scorePercentage >= 85 ? 'badge-pass' : 'badge-warn'}">
                  ${item.scorePercentage}%<br>
                  <span style="font-size:10px; color:#64748b;">(${item.passCheck}/${item.totalCheck} ข้อ)</span>
                </td>
                <td>${item.findingDetails}</td>
                <td style="text-align: center;">
                  ${item.status === 'ดำเนินการเสร็จสิ้น' 
                    ? '<span style="color:#15803d; font-weight:bold;">เสร็จสิ้น</span>' 
                    : '<span style="color:#b45309; font-weight:bold;">กำลังดำเนินการ</span>'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p style="margin:2px 0;">ผู้จัดทำรายงาน / ทีมผู้ตรวจประเมิน</p>
            <p style="font-size:11px; color:#64748b;">วันที่ ........ / ........ / .............</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p style="margin:2px 0;">เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</p>
            <p style="font-size:11px; color:#64748b;">วันที่ ........ / ........ / .............</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p style="margin:2px 0;">ประธาน คปอ. / ผู้ช่วยผู้จัดการโรงงาน</p>
            <p style="font-size:11px; color:#64748b;">วันที่ ........ / ........ / .............</p>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // Print Single Inspection Record
  const handlePrintSingleRecord = (item: SafetyInspection) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณายกเลิกบล็อกป๊อปอัป');
      return;
    }

    const categoriesToRender = (item.checklistCategories && item.checklistCategories.length > 0)
      ? item.checklistCategories
      : checklistCategories;

    const statuses = item.itemStatuses || {};
    const notes = item.itemNotes || {};

    // Build checklist rows table
    let checklistTableHtml = `
      <div class="box" style="margin-top:16px;">
        <div class="box-title" style="display:flex; justify-content:space-between; align-items:center;">
          <span>📋 รายการและหัวข้อประเมินความปลอดภัยที่ทำการตรวจ (Inspected Items Checklist)</span>
          <span style="font-size:11px; font-weight:normal; color:#475569;">
            ผ่าน ${item.passCheck} / ทั้งหมด ${item.totalCheck} ข้อ
          </span>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 11px; margin-top: 8px;">
          <thead>
            <tr style="background: #e2e8f0; text-align: left; color: #0f172a;">
              <th style="border: 1px solid #cbd5e1; padding: 6px 8px; width: 6%; text-align: center;">ลำดับ</th>
              <th style="border: 1px solid #cbd5e1; padding: 6px 8px;">รายการ / หัวข้อการตรวจประเมิน</th>
              <th style="border: 1px solid #cbd5e1; padding: 6px 8px; width: 14%; text-align: center;">ผลการตรวจ</th>
              <th style="border: 1px solid #cbd5e1; padding: 6px 8px; width: 25%;">หมายเหตุ / ข้อสังเกต</th>
            </tr>
          </thead>
          <tbody>
    `;

    categoriesToRender.forEach((cat, cIdx) => {
      checklistTableHtml += `
        <tr style="background-color: #f1f5f9; font-weight: bold;">
          <td colspan="4" style="border: 1px solid #cbd5e1; padding: 6px 8px; color: #0f172a;">
            ${cat.category}
          </td>
        </tr>
      `;

      cat.items.forEach((itemText, iIdx) => {
        const key = `${cIdx}-${iIdx}`;
        const st = statuses[key] || 'PASS';
        const nt = notes[key] || '';

        let statusBadge = '<span style="color: #15803d; font-weight: bold;">✓ ผ่าน</span>';
        if (st === 'FAIL') {
          statusBadge = '<span style="color: #dc2626; font-weight: bold;">✗ ไม่ผ่าน</span>';
        } else if (st === 'NA') {
          statusBadge = '<span style="color: #64748b; font-weight: normal;">- N/A</span>';
        }

        checklistTableHtml += `
          <tr>
            <td style="border: 1px solid #e2e8f0; padding: 5px 8px; text-align: center; color: #64748b;">
              ${cIdx + 1}.${iIdx + 1}
            </td>
            <td style="border: 1px solid #e2e8f0; padding: 5px 8px; color: #334155;">
              ${itemText}
            </td>
            <td style="border: 1px solid #e2e8f0; padding: 5px 8px; text-align: center;">
              ${statusBadge}
            </td>
            <td style="border: 1px solid #e2e8f0; padding: 5px 8px; color: #475569;">
              ${nt || (st === 'FAIL' ? 'พบข้อสังเกต' : '-')}
            </td>
          </tr>
        `;
      });
    });

    checklistTableHtml += `
          </tbody>
        </table>
      </div>
    `;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8">
        <title>ใบบันทึกผลการตรวจประเมินความปลอดภัย - ${item.id}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
          body { font-family: 'Sarabun', sans-serif; color: #0f172a; margin: 25px; font-size: 13px; line-height: 1.6; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 20px; }
          .header h2 { margin: 0; font-size: 18px; color: #0f172a; }
          .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 8px; }
          .meta-item strong { color: #475569; }
          .box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 12px; margin-bottom: 16px; background: #fff; }
          .box-title { font-weight: bold; color: #0f172a; font-size: 14px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 8px; }
          .score-box { font-size: 24px; font-weight: bold; color: ${item.scorePercentage >= 85 ? '#15803d' : '#b45309'}; text-align: center; padding: 12px; background: #f0fdf4; border-radius: 8px; border: 1px solid #bbf7d0; }
          .signatures { display: flex; justify-content: space-between; margin-top: 40px; page-break-inside: avoid; }
          .sig-box { width: 45%; text-align: center; }
          .sig-line { border-bottom: 1px dotted #475569; margin-bottom: 8px; height: 50px; }
          @media print { .no-print { display: none; } body { margin: 10mm; } }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 15px; text-align: right;">
          <button onclick="window.print()" style="background:#059669; color:white; border:none; padding:8px 16px; border-radius:4px; font-weight:bold; cursor:pointer;">
            🖨️ พิมพ์เอกสาร / บันทึกเป็น PDF
          </button>
        </div>

        <div class="header">
          <h2>ใบบันทึกผลการตรวจประเมินความปลอดภัย อาชีวอนามัย และ 5ส</h2>
          <p style="margin:2px 0; font-size:12px; color:#64748b;">รหัสอ้างอิง: ${item.id} | SHE Inspection Record</p>
        </div>

        <div class="meta-grid">
          <div class="meta-item"><strong>วันที่ตรวจ:</strong> ${item.date}</div>
          <div class="meta-item"><strong>ทะเบียนรถ:</strong> ${item.area}</div>
          <div class="meta-item"><strong>หมวดหมู่การตรวจ:</strong> ${item.category}</div>
          <div class="meta-item"><strong>คณะผู้ตรวจประเมิน:</strong> ${item.inspector}</div>
        </div>

        <div class="score-box">
          คะแนนที่ได้: ${item.scorePercentage}% 
          <span style="font-size:14px; font-weight:normal; color:#475569;">(${item.passCheck} จากทั้งหมด ${item.totalCheck} หัวข้อ)</span>
        </div>

        ${checklistTableHtml}

        <div class="box" style="margin-top:16px;">
          <div class="box-title">รายละเอียดข้อพบเห็นและมาตรการแก้ไข (Findings & Actions)</div>
          <p style="white-space: pre-line; margin:0;">${item.findingDetails}</p>
        </div>

        <div class="box">
          <div class="box-title">สถานะการดำเนินงาน (Status)</div>
          <p style="margin:0;">
            <strong>สถานะปัจจุบัน:</strong> 
            <span style="color: ${item.status === 'ดำเนินการเสร็จสิ้น' ? '#15803d' : '#b45309'}; font-weight:bold;">
              ${item.status}
            </span>
          </p>
        </div>

        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p>ผู้ตรวจประเมินความปลอดภัย</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p>เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</p>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // Print Blank Safety Inspection Checklist Form (แบบฟอร์มตรวจเปล่าสำหรับติ๊กตรวจด้วยมือ)
  const handlePrintBlankChecklist = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณายกเลิกบล็อกป๊อปอัป');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8">
        <title>แบบฟอร์มตรวจประเมินความปลอดภัย สภาพแวดล้อม และ 5ส (Blank Inspection Checklist)</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
          body {
            font-family: 'Sarabun', sans-serif;
            color: #0f172a;
            margin: 15px;
            padding: 0;
            font-size: 12px;
            line-height: 1.4;
          }
          .header-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
          }
          .header-table td {
            border: 1px solid #0f172a;
            padding: 6px 10px;
          }
          .doc-title {
            text-align: center;
            font-size: 15px;
            font-weight: bold;
          }
          .doc-no {
            font-size: 10px;
            text-align: right;
            color: #475569;
          }
          .info-box {
            border: 1px solid #0f172a;
            padding: 8px 12px;
            margin-bottom: 12px;
            background: #fafafa;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 6px;
          }
          .info-row:last-child {
            margin-bottom: 0;
          }
          .dotted-line {
            border-bottom: 1px dotted #0f172a;
            display: inline-block;
            min-width: 150px;
          }
          table.checklist {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
          }
          table.checklist th, table.checklist td {
            border: 1px solid #0f172a;
            padding: 6px 8px;
            vertical-align: middle;
          }
          table.checklist th {
            background-color: #f1f5f9;
            font-size: 11px;
            font-weight: bold;
            text-align: center;
          }
          .cat-header {
            background-color: #e2e8f0;
            font-weight: bold;
            font-size: 11px;
          }
          .checkbox-cell {
            text-align: center;
            width: 45px;
          }
          .box-square {
            display: inline-block;
            width: 13px;
            height: 13px;
            border: 1px solid #0f172a;
            border-radius: 2px;
          }
          .summary-box {
            border: 1px solid #0f172a;
            padding: 8px 12px;
            margin-top: 10px;
            background-color: #fafafa;
            page-break-inside: avoid;
          }
          .signatures {
            display: flex;
            justify-content: space-between;
            margin-top: 25px;
            page-break-inside: avoid;
          }
          .sig-box {
            width: 31%;
            text-align: center;
          }
          .sig-line {
            border-bottom: 1px dotted #0f172a;
            margin-bottom: 6px;
            height: 40px;
          }
          @media print {
            .no-print { display: none; }
            body { margin: 8mm; }
          }
        </style>
      </head>
      <body>

        <div class="no-print" style="margin-bottom: 12px; text-align: right;">
          <button onclick="window.print()" style="background:#059669; color:white; border:none; padding:8px 18px; border-radius:4px; font-weight:bold; cursor:pointer; font-size:13px;">
            🖨️ พิมพ์แบบฟอร์ม / บันทึกเป็น PDF
          </button>
        </div>

        <table class="header-table">
          <tr>
            <td style="width:20%; text-align:center; font-weight:bold;">
              SHE CENTER
            </td>
            <td class="doc-title" style="width:60%;">
              แบบฟอร์มตรวจประเมินความปลอดภัย สภาพแวดล้อม และ 5ส<br>
              <span style="font-size:11px; font-weight:normal;">(Safety, Health, Environment & 5S Field Checklist)</span>
            </td>
            <td class="doc-no" style="width:20%;">
              <b>รหัสเอกสาร:</b> SHE-FM-INS-001<br>
              <b>แก้ไขครั้งที่:</b> 02<br>
              <b>วันที่บังคับใช้:</b> 01/01/2026
            </td>
          </tr>
        </table>

        <div class="info-box">
          <div class="info-row">
            <div><strong>วันที่เข้าตรวจ:</strong> ....................................................</div>
            <div><strong>เวลาที่ตรวจ:</strong> ......... : ......... น.</div>
            <div><strong>แผนกผู้รับผิดชอบพื้นที่:</strong> ....................................................</div>
          </div>
          <div class="info-row" style="margin-top:6px;">
            <div style="flex:1;"><strong>ทะเบียนรถที่ตรวจ:</strong> ........................................................................................................................................................</div>
          </div>
          <div class="info-row" style="margin-top:6px;">
            <div style="flex:1;"><strong>รายชื่อผู้ตรวจประเมิน:</strong> 1) ......................................................... 2) ......................................................... 3) .........................................................</div>
          </div>
        </div>

        <table class="checklist">
          <thead>
            <tr>
              <th style="width: 50%;">หัวข้อการตรวจประเมินความปลอดภัยและ 5ส</th>
              <th style="width: 7%;">ผ่าน</th>
              <th style="width: 7%;">ไม่ผ่าน</th>
              <th style="width: 7%;">N/A</th>
              <th style="width: 29%;">รายละเอียดข้อพบเห็น / สิ่งที่ต้องแก้ไข</th>
            </tr>
          </thead>
          <tbody>
            ${checklistCategories.map(cat => `
              <tr class="cat-header">
                <td colspan="5">${cat.category}</td>
              </tr>
              ${cat.items.map(item => `
                <tr>
                  <td>${item}</td>
                  <td class="checkbox-cell"><span class="box-square"></span></td>
                  <td class="checkbox-cell"><span class="box-square"></span></td>
                  <td class="checkbox-cell"><span class="box-square"></span></td>
                  <td></td>
                </tr>
              `).join('')}
            `).join('')}
          </tbody>
        </table>

        <div class="summary-box">
          <table style="width:100%; border-collapse:collapse; font-size:11px;">
            <tr>
              <td style="width:25%;"><strong>จำนวนข้อที่ตรวจทั้งหมด:</strong> .......... ข้อ</td>
              <td style="width:25%;"><strong>จำนวนข้อที่ผ่านเกณฑ์:</strong> .......... ข้อ</td>
              <td style="width:25%;"><strong>คะแนนรวมเปอร์เซ็นต์:</strong> .......... %</td>
              <td style="width:25%;">
                <strong>ผลสรุปการประเมิน:</strong><br>
                <span class="box-square" style="vertical-align:middle;"></span> ผ่านเกณฑ์ (≥85%) &nbsp;&nbsp;
                <span class="box-square" style="vertical-align:middle;"></span> ไม่ผ่านเกณฑ์
              </td>
            </tr>
          </table>
        </div>

        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p style="margin:2px 0;">ผู้ตรวจประเมินความปลอดภัย</p>
            <p style="font-size:10px; color:#475569;">วันที่ ........ / ........ / .............</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p style="margin:2px 0;">หัวหน้าแผนกผู้รับการตรวจ</p>
            <p style="font-size:10px; color:#475569;">วันที่ ........ / ........ / .............</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p style="margin:2px 0;">เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</p>
            <p style="font-size:10px; color:#475569;">วันที่ ........ / ........ / .............</p>
          </div>
        </div>

      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <SearchCheck className="w-5 h-5 text-emerald-600 mr-2" />
            1. Safety Inspection (การตรวจประเมินความปลอดภัยและ 5ส)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            การตรวจตราความปลอดภัยประจำเดือน (Safety Audit) บันทึกคะแนน ข้อพบเห็น และส่งออกพิมพ์แบบฟอร์มตรวจความปลอดภัย
          </p>
        </div>

        {/* Top Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Print Blank Form Button */}
          <button
            onClick={() => setIsBlankModalOpen(true)}
            className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-sky-700 border border-slate-300 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer"
            title="พิมพ์แบบฟอร์มตรวจเปล่าสำหรับนำไปติ๊กตรวจด้วยมือ"
          >
            <CheckSquare className="w-4 h-4 text-sky-600" />
            <span>แบบฟอร์มเปล่า (ติ๊กตรวจ)</span>
          </button>

          {/* Export Excel Button */}
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-emerald-700 border border-slate-300 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer"
            title="ส่งออกรายการตรวจความปลอดภัยเป็น Excel CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>ส่งออก Excel</span>
          </button>

          {/* Print Summary PDF Report */}
          <button
            onClick={handlePrintReport}
            className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-amber-800 border border-slate-300 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer"
            title="พิมพ์รายงานสรุปเป็น PDF"
          >
            <Printer className="w-4 h-4 text-amber-600" />
            <span>พิมพ์รายงาน PDF</span>
          </button>

          {/* Add Record Button */}
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>บันทึกผลการตรวจ</span>
          </button>
        </div>
      </div>

      {/* Pastel KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-emerald-50/90 via-teal-50/50 to-emerald-100/40 border border-emerald-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-emerald-800/80 block">รอบการตรวจทั้งหมด</span>
            <span className="text-xl font-black text-emerald-900">{filteredInspections.length} <span className="text-xs text-emerald-600 font-medium">ครั้ง</span></span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-100/80 border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-2xs">
            <SearchCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-sky-50/90 via-blue-50/50 to-sky-100/40 border border-sky-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-sky-800/80 block">คะแนนความปลอดภัยเฉลี่ย</span>
            <span className="text-xl font-black text-sky-900">
              {filteredInspections.length > 0 
                ? Math.round(filteredInspections.reduce((acc, curr) => acc + curr.scorePercentage, 0) / filteredInspections.length)
                : 0}%
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-sky-100/80 border border-sky-200 flex items-center justify-center text-sky-700 shadow-2xs">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-teal-50/90 via-cyan-50/50 to-teal-100/40 border border-teal-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-teal-800/80 block">แก้ไขเสร็จสิ้นแล้ว</span>
            <span className="text-xl font-black text-teal-900">
              {filteredInspections.filter(i => i.status === 'ดำเนินการเสร็จสิ้น').length} <span className="text-xs text-teal-600 font-medium">รายการ</span>
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-teal-100/80 border border-teal-200 flex items-center justify-center text-teal-700 shadow-2xs">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-amber-100/40 border border-amber-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-amber-800/80 block">กำลังดำเนินการ</span>
            <span className="text-xl font-black text-amber-900">
              {filteredInspections.filter(i => i.status === 'กำลังดำเนินการ').length} <span className="text-xs text-amber-700 font-medium">รายการ</span>
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-amber-100/80 border border-amber-200 flex items-center justify-center text-amber-700 shadow-2xs">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* List & Search */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="ค้นหาทะเบียนรถ, ผู้ตรวจ หรือประเภทการตรวจ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <span className="text-xs text-slate-500">ทั้งหมด {filteredInspections.length} รอบการตรวจ</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-700">
            <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">วันที่ / รหัส</th>
                <th className="py-3 px-3">ทะเบียนรถ</th>
                <th className="py-3 px-4">ประเภทการตรวจ</th>
                <th className="py-3 px-3 text-center">คะแนนความปลอดภัย (%)</th>
                <th className="py-3 px-4">ข้อพบเห็นและการแก้ไข (Findings & Actions)</th>
                <th className="py-3 px-3 text-center">สถานะ</th>
                <th className="py-3 px-3 text-center">การจัดการ / พิมพ์</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredInspections.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-slate-900">
                    <div>{item.date}</div>
                    <span className="text-[10px] text-slate-400">{item.id}</span>
                  </td>

                  <td className="py-3 px-3 font-semibold text-slate-800">
                    <div className="flex items-center">
                      <Truck className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                      {item.area}
                    </div>
                    <div className="text-[10px] text-slate-500 font-normal mt-0.5">ผู้ตรวจ: {item.inspector}</div>
                  </td>

                  <td className="py-3 px-4 text-slate-700">
                    {item.category}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-black border ${
                      item.scorePercentage >= 95
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : item.scorePercentage >= 85
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : 'bg-rose-100 text-rose-800 border-rose-300'
                    }`}>
                      {item.scorePercentage}%
                    </span>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {item.passCheck}/{item.totalCheck} ข้อ
                    </div>
                  </td>

                  <td className="py-3 px-4 text-slate-700 max-w-sm">
                    {item.findingDetails}
                  </td>

                  <td className="py-3 px-3 text-center">
                    {item.status === 'ดำเนินการเสร็จสิ้น' ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-100 text-emerald-800 border border-emerald-300">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        เสร็จสิ้น
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-100 text-amber-800 border border-amber-300">
                        <Clock className="w-3 h-3 mr-1" />
                        กำลังดำเนินการ
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center space-x-1.5">
                      <button
                        onClick={() => handlePrintSingleRecord(item)}
                        title="พิมพ์ใบบันทึกผลตรวจเฉพาะรายการนี้"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-sky-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenEdit(item)}
                        title="แก้ไขรายการ"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-amber-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        title="ลบรายการ"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-rose-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full p-6 shadow-2xl text-slate-800 my-6 max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4 shrink-0">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-emerald-100 rounded-xl text-emerald-700">
                  <SearchCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingItem ? 'แก้ไขผลการตรวจประเมินความปลอดภัย' : 'บันทึกผลการตรวจประเมินความปลอดภัย'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    กรอกข้อมูลการตรวจ และสามารถติ๊กเลือกผลตรวจ [ผ่าน / ไม่ผ่าน / N/A] รายข้อในแบบฟอร์มได้ทันที
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-5 pr-1 text-xs">
              {/* Top General Info Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="md:col-span-1">
                  <label className="block text-slate-700 font-semibold mb-1">ทะเบียนรถ *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น 70-1234 กทม. / 1กข-5678"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">ทีมผู้ตรวจประเมิน</label>
                  <input
                    type="text"
                    value={inspector}
                    onChange={(e) => setInspector(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">ประเภทการตรวจ</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500 font-medium"
                  >
                    <option value="การตรวจประจำวัน">การตรวจประจำวัน</option>
                    <option value="การตรวจประจำเดือน">การตรวจประจำเดือน</option>
                  </select>
                </div>
              </div>

              {/* Embedded Interactive Checklist Section */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div className="flex items-center space-x-2">
                    <CheckSquare className="w-5 h-5 text-emerald-600" />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">
                        แบบฟอร์มรายการตรวจความปลอดภัย (Interactive Inspection Checklist)
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        ติ๊กเลือก [ผ่าน / ไม่ผ่าน / N/A] เพื่อคำนวณคะแนนและสรุปผลให้อัตโนมัติ
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={handlePassAllChecklist}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 cursor-pointer transition-colors shadow-2xs"
                      title="ตั้งค่าทุกข้อเป็นผ่านเกณฑ์ทั้งหมด"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>ติ๊กผ่านทั้งหมด</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetChecklistStatus}
                      className="px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-medium flex items-center space-x-1 cursor-pointer transition-colors"
                      title="คืนค่าผลการตรวจย่อยเป็นเริ่มต้น"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>รีเซ็ต</span>
                    </button>
                  </div>
                </div>

                {/* Live Scores Bar */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 bg-white p-3 rounded-xl border border-slate-200 text-center shadow-2xs">
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-medium">ข้อที่ตรวจทั้งหมด</div>
                    <div className="text-base font-bold text-slate-800">{totalCheck} ข้อ</div>
                  </div>
                  <div className="bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                    <div className="text-[10px] text-emerald-700 font-semibold">ผ่านเกณฑ์</div>
                    <div className="text-base font-bold text-emerald-700">{passCheck} ข้อ</div>
                  </div>
                  <div className="bg-rose-50 p-2 rounded-lg border border-rose-200">
                    <div className="text-[10px] text-rose-700 font-semibold">ไม่ผ่านเกณฑ์</div>
                    <div className="text-base font-bold text-rose-700">{Math.max(0, totalCheck - passCheck)} ข้อ</div>
                  </div>
                  <div className="bg-indigo-50 p-2 rounded-lg border border-indigo-200">
                    <div className="text-[10px] text-indigo-700 font-semibold">คะแนนประเมินรวม</div>
                    <div className="text-base font-bold text-indigo-700">
                      {totalCheck > 0 ? Math.round((passCheck / totalCheck) * 100) : 100}%
                    </div>
                  </div>
                </div>

                {/* Scrollable Categories List */}
                <div className="max-h-[380px] overflow-y-auto space-y-3 pr-1">
                  {checklistCategories.map((cat, cIdx) => {
                    const isCollapsed = collapsedCategories[cat.id];

                    return (
                      <div key={cat.id} className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2.5 shadow-2xs">
                        <div
                          className="flex items-center justify-between cursor-pointer select-none"
                          onClick={() => setCollapsedCategories(prev => ({ ...prev, [cat.id]: !prev[cat.id] }))}
                        >
                          <h5 className="font-bold text-xs text-emerald-800 flex items-center space-x-1.5">
                            <span>{cat.category}</span>
                          </h5>
                          <div className="flex items-center space-x-1.5 text-slate-400">
                            <span className="text-[11px] text-slate-500 font-medium">({cat.items.length} ข้อ)</span>
                            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                          </div>
                        </div>

                        {!isCollapsed && (
                          <div className="space-y-2 pt-1 border-t border-slate-100">
                            {cat.items.map((itemText, iIdx) => {
                              const key = `${cIdx}-${iIdx}`;
                              const currentStatus = itemStatuses[key] || 'PASS';
                              const currentNote = itemNotes[key] || '';

                              return (
                                <div key={iIdx} className={`p-2.5 rounded-xl border transition-all ${
                                  currentStatus === 'PASS' 
                                    ? 'bg-emerald-50/40 border-emerald-200' 
                                    : currentStatus === 'FAIL' 
                                    ? 'bg-rose-50/90 border-rose-300 shadow-2xs' 
                                    : 'bg-slate-50 border-slate-200 opacity-75'
                                }`}>
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <div className="flex-1 text-xs text-slate-800 font-medium leading-relaxed">
                                      {itemText}
                                    </div>

                                    {/* Ticking Controls */}
                                    <div className="flex items-center space-x-1 shrink-0 self-end sm:self-auto">
                                      <button
                                        type="button"
                                        onClick={() => handleSetItemStatus(key, 'PASS')}
                                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1 ${
                                          currentStatus === 'PASS'
                                            ? 'bg-emerald-600 text-white shadow-xs'
                                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                                        }`}
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                        <span>ผ่าน</span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleSetItemStatus(key, 'FAIL')}
                                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1 ${
                                          currentStatus === 'FAIL'
                                            ? 'bg-rose-600 text-white shadow-xs'
                                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-700'
                                        }`}
                                      >
                                        <XCircle className="w-3.5 h-3.5" />
                                        <span>ไม่ผ่าน</span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleSetItemStatus(key, 'NA')}
                                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                          currentStatus === 'NA'
                                            ? 'bg-slate-600 text-white shadow-xs'
                                            : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-100'
                                        }`}
                                      >
                                        <span>N/A</span>
                                      </button>
                                    </div>
                                  </div>

                                  {/* Defect Note Input if FAIL */}
                                  {currentStatus === 'FAIL' && (
                                    <div className="mt-2 pt-2 border-t border-rose-200 flex items-center space-x-2">
                                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                                      <input
                                        type="text"
                                        placeholder="ระบุรายละเอียดข้อพบเห็น/จุดชำรุดเพิ่มเติม..."
                                        value={currentNote}
                                        onChange={(e) => handleSetItemNote(key, e.target.value)}
                                        className="flex-1 bg-white border border-rose-300 rounded-lg px-2.5 py-1 text-xs text-slate-800 focus:outline-none focus:border-rose-500"
                                      />
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Findings Summary & Manual Overrides */}
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">จำนวนข้อที่ตรวจทั้งหมด (ปรับแก้ได้)</label>
                    <input
                      type="number"
                      value={totalCheck}
                      onChange={(e) => setTotalCheck(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">จำนวนข้อที่ผ่านเกณฑ์ (ปรับแก้ได้)</label>
                    <input
                      type="number"
                      value={passCheck}
                      onChange={(e) => setPassCheck(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500 font-semibold text-emerald-700"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">สถานะการแก้ไข</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as 'ดำเนินการเสร็จสิ้น' | 'กำลังดำเนินการ')}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500 font-semibold"
                    >
                      <option value="ดำเนินการเสร็จสิ้น">ดำเนินการเสร็จสิ้น</option>
                      <option value="กำลังดำเนินการ">กำลังดำเนินการ</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">รายละเอียดข้อพบเห็นและการแก้ไข (Findings) *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="สรุปข้อพบเห็นจากการตรวจประเมิน..."
                    value={findingDetails}
                    onChange={(e) => setFindingDetails(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:border-emerald-500 leading-relaxed"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition-colors cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors cursor-pointer shadow-xs flex items-center space-x-1.5"
                >
                  <SearchCheck className="w-4 h-4" />
                  <span>{editingItem ? 'บันทึกการแก้ไข' : 'บันทึกผลการตรวจ'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Blank Form Modal */}
      {isBlankModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 shadow-2xl text-slate-800 my-6">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-200">
              <div className="flex items-center space-x-2">
                <CheckSquare className="w-6 h-6 text-sky-600" />
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    ตัวอย่างแบบฟอร์มตรวจประเมินความปลอดภัยเปล่า (Blank Inspection Checklist)
                  </h3>
                  <p className="text-xs text-slate-500">
                    พิมพ์เอกสารลงกระดาษเพื่อให้นำไปติ๊กตรวจความปลอดภัยและ 5ส ในพื้นที่จริง
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsBlankModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Checklist Overview Preview & Interactive Editor */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-4 max-h-[60vh] overflow-y-auto">
              <div className="bg-white border border-slate-200 rounded-lg p-3 text-slate-700 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
                <div>
                  <div className="font-bold text-sky-700 text-sm">จัดการหัวข้อและรายการตรวจความปลอดภัย SHE & 5S</div>
                  <p className="text-slate-500 text-[11px]">
                    คุณสามารถแก้ไข ลบ หรือเพิ่มหัวข้อหลักและข้อตรวจย่อยเพิ่มเติมได้ตลอดเวลา (ระบบบันทึกอัตโนมัติ)
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsAddCategoryOpen(true)}
                    className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 cursor-pointer transition-colors shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>เพิ่มหมวดหมู่ใหม่</span>
                  </button>
                  <button
                    onClick={handleResetChecklist}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs border border-slate-300 flex items-center space-x-1 cursor-pointer transition-colors"
                    title="คืนค่าหมวดหมู่มาตรฐานเริ่มต้น"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>รีเซ็ตมาตรฐาน</span>
                  </button>
                </div>
              </div>

              {/* Add Category Form */}
              {isAddCategoryOpen && (
                <form onSubmit={handleSaveNewCategory} className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 space-y-2">
                  <div className="font-semibold text-indigo-900 text-xs">เพิ่มหมวดหมู่ความปลอดภัยใหม่ (หัวข้อหลัก)</div>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="เช่น 8. หมวดการจัดการขยะและสิ่งแวดล้อม..."
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                      required
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg cursor-pointer"
                    >
                      บันทึก
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddCategoryOpen(false)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer border border-slate-300"
                    >
                      ยกเลิก
                    </button>
                  </div>
                </form>
              )}

              {checklistCategories.map((cat) => (
                <div key={cat.id} className="bg-white border border-slate-200 rounded-lg p-3 space-y-2 shadow-2xs">
                  {/* Category Header */}
                  <div className="flex items-center justify-between">
                    {editingCatId === cat.id ? (
                      <div className="flex items-center space-x-2 flex-1 mr-2">
                        <input
                          type="text"
                          value={editingCatName}
                          onChange={(e) => setEditingCatName(e.target.value)}
                          className="flex-1 bg-white border border-slate-300 rounded p-1 text-xs text-slate-800"
                        />
                        <button
                          onClick={() => handleSaveEditCategory(cat.id)}
                          className="px-2 py-1 bg-emerald-600 text-white text-[11px] rounded font-semibold cursor-pointer"
                        >
                          บันทึก
                        </button>
                        <button
                          onClick={() => setEditingCatId(null)}
                          className="px-2 py-1 bg-slate-100 text-slate-700 border border-slate-300 text-[11px] rounded cursor-pointer"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    ) : (
                      <h4 className="font-semibold text-slate-900 text-xs text-emerald-700 flex items-center">
                        <span>{cat.category}</span>
                      </h4>
                    )}

                    <div className="flex items-center space-x-1 shrink-0">
                      {editingCatId !== cat.id && (
                        <>
                          <button
                            onClick={() => {
                              setEditingCatId(cat.id);
                              setEditingCatName(cat.category);
                            }}
                            className="p-1 hover:bg-slate-100 text-slate-400 hover:text-amber-600 rounded transition-colors cursor-pointer"
                            title="แก้ไขชื่อหมวดหมู่"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="p-1 hover:bg-slate-100 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                            title="ลบหมวดหมู่นี้"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Checklist Items */}
                  <ul className="space-y-1.5 pl-2">
                    {cat.items.map((itemText, iIdx) => {
                      const isEditingThisItem = editingItemLocation?.catId === cat.id && editingItemLocation?.itemIndex === iIdx;

                      return (
                        <li key={iIdx} className="text-slate-700 flex items-start justify-between group space-x-2 bg-slate-50 p-1.5 rounded border border-slate-200">
                          {isEditingThisItem ? (
                            <div className="flex items-center space-x-2 w-full">
                              <input
                                type="text"
                                value={editingItemText}
                                onChange={(e) => setEditingItemText(e.target.value)}
                                className="flex-1 bg-white border border-slate-300 rounded p-1 text-xs text-slate-800"
                              />
                              <button
                                onClick={() => handleSaveEditItem(cat.id, iIdx)}
                                className="px-2 py-0.5 bg-emerald-600 text-white text-[10px] rounded cursor-pointer"
                              >
                                บันทึก
                              </button>
                              <button
                                onClick={() => setEditingItemLocation(null)}
                                className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-300 text-[10px] rounded cursor-pointer"
                              >
                                ยกเลิก
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-start space-x-2">
                                <span className="w-3.5 h-3.5 rounded border border-slate-300 bg-white shrink-0 mt-0.5"></span>
                                <span className="text-[11px] leading-snug">{itemText}</span>
                              </div>
                              <div className="flex items-center space-x-1 shrink-0 opacity-80 group-hover:opacity-100">
                                <button
                                  onClick={() => {
                                    setEditingItemLocation({ catId: cat.id, itemIndex: iIdx });
                                    setEditingItemText(itemText);
                                  }}
                                  className="p-1 hover:bg-slate-200 text-slate-400 hover:text-amber-600 rounded cursor-pointer"
                                  title="แก้ไขข้อความ"
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => handleDeleteItem(cat.id, iIdx)}
                                  className="p-1 hover:bg-slate-200 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                                  title="ลบข้อตรวจนี้"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  {/* Add Item Button & Form */}
                  {addingItemCatId === cat.id ? (
                    <div className="pt-2 flex items-center space-x-2">
                      <input
                        type="text"
                        placeholder="พิมพ์รายละเอียดข้อตรวจย่อยเพิ่มเติม..."
                        value={newItemText}
                        onChange={(e) => setNewItemText(e.target.value)}
                        className="flex-1 bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        onClick={() => handleSaveNewItem(cat.id)}
                        className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold cursor-pointer"
                      >
                        เพิ่ม
                      </button>
                      <button
                        onClick={() => {
                          setAddingItemCatId(null);
                          setNewItemText('');
                        }}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded text-xs cursor-pointer"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setAddingItemCatId(cat.id);
                        setNewItemText('');
                      }}
                      className="text-[11px] text-indigo-600 hover:text-indigo-800 flex items-center space-x-1 pt-1 font-medium cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>+ เพิ่มข้อตรวจย่อยในหมวดนี้</span>
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Modal Actions */}
            <div className="flex justify-between items-center pt-4 border-t border-slate-200 mt-4">
              <div className="text-xs text-slate-500 flex items-center">
                <ShieldCheck className="w-4 h-4 text-emerald-600 mr-1.5" />
                <span>พร้อมพิมพ์ช่องลงนามผู้ตรวจ, ผู้รับการตรวจ และ จป.วิชาชีพ</span>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => setIsBlankModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer text-xs"
                >
                  ปิดหน้าต่าง
                </button>
                <button
                  onClick={() => {
                    setIsBlankModalOpen(false);
                    handlePrintBlankChecklist();
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-colors cursor-pointer text-xs flex items-center space-x-1.5 shadow-2xs"
                >
                  <Printer className="w-4 h-4" />
                  <span>พิมพ์แบบฟอร์มเปล่า (PDF / Paper)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center space-x-3 text-rose-600 mb-2">
              <div className="p-2.5 bg-rose-100 rounded-full">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">ยืนยันการลบรายงานการตรวจ</h3>
                <p className="text-xs text-slate-500">คุณต้องการลบข้อมูลนี้ใช่หรือไม่? การลบไม่สามารถย้อนกลับได้</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 my-4 text-xs space-y-1">
              <p className="text-slate-500 font-medium">ทะเบียนรถ: <span className="text-slate-800 font-bold">{deleteConfirmItem.area}</span></p>
              <p className="text-slate-500 font-medium">ประเภทการตรวจ: <span className="text-slate-800 font-bold">{deleteConfirmItem.category}</span></p>
              <p className="text-slate-500 font-medium">วันที่: <span className="text-slate-800 font-bold">{deleteConfirmItem.date}</span></p>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setDeleteConfirmItem(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  onDeleteInspection(deleteConfirmItem.id);
                  setDeleteConfirmItem(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-xs"
              >
                ยืนยันลบข้อมูล
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
