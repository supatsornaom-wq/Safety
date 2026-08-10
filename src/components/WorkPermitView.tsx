import React, { useState } from 'react';
import { 
  FileCheck2, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  ShieldAlert,
  ShieldCheck,
  Flame,
  Building,
  Calendar,
  UserCheck,
  Pencil,
  Trash2,
  FileSpreadsheet
} from 'lucide-react';
import { WorkPermit, WorkPermitType } from '../types';
import { exportToStyledExcel } from '../utils/excelExporter';
import { isDateMatchingSelection } from '../utils/dateUtils';

interface WorkPermitViewProps {
  selectedMonth?: string;
  workPermits: WorkPermit[];
  onAddPermit: (newPermit: WorkPermit) => void;
  onUpdatePermit?: (updatedPermit: WorkPermit) => void;
  onDeletePermit?: (id: string) => void;
  onUpdateStatus: (id: string, status: any) => void;
}

export const WorkPermitView: React.FC<WorkPermitViewProps> = ({
  selectedMonth = 'ALL',
  workPermits,
  onAddPermit,
  onUpdatePermit,
  onDeletePermit,
  onUpdateStatus,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WorkPermit | null>(null);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<WorkPermit | null>(null);

  // Form State
  const [permitType, setPermitType] = useState<WorkPermitType>('งานที่เกิดความร้อนหรือประกายไฟ (Hot Work)');
  const [location, setLocation] = useState('');
  const [department, setDepartment] = useState('ผู้รับเหมาภายนอก');
  const [applicant, setApplicant] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [approver, setApprover] = useState('จป.วิชาชีพ');
  const [status, setStatus] = useState<'อนุมัติ/กำลังทำงาน' | 'รออนุมัติ' | 'ปิดใบงานสำเร็จ'>('อนุมัติ/กำลังทำงาน');

  const filteredPermits = workPermits.filter(p => {
    const matchMonth = isDateMatchingSelection(p.startDate, undefined, selectedMonth);
    const searchLower = searchTerm.toLowerCase();
    const matchSearch = 
      p.permitNo.toLowerCase().includes(searchLower) ||
      p.permitType.toLowerCase().includes(searchLower) ||
      p.location.toLowerCase().includes(searchLower) ||
      p.department.toLowerCase().includes(searchLower) ||
      p.contractorOrApplicant.toLowerCase().includes(searchLower);
    return matchMonth && matchSearch;
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setPermitType('งานที่เกิดความร้อนหรือประกายไฟ (Hot Work)');
    setLocation('');
    setDepartment('ผู้รับเหมาภายนอก');
    setApplicant('');
    setStartDate('');
    setEndDate('');
    setApprover('จป.วิชาชีพ');
    setStatus('อนุมัติ/กำลังทำงาน');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: WorkPermit) => {
    setEditingItem(item);
    setPermitType(item.permitType);
    setLocation(item.location);
    setDepartment(item.department);
    setApplicant(item.contractorOrApplicant);
    setStartDate(item.startDate);
    setEndDate(item.endDate);
    setApprover(item.approver);
    setStatus(item.status);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const found = workPermits.find(p => p.id === id);
    if (found) {
      setDeleteConfirmItem(found);
    } else if (onDeletePermit) {
      onDeletePermit(id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location || !applicant) {
      alert('กรุณากรอกสถานที่ทำงาน และชื่อผู้ขออนุญาต/ปฏิบัติงาน');
      return;
    }

    if (editingItem && onUpdatePermit) {
      const updatedRecord: WorkPermit = {
        ...editingItem,
        permitType,
        location,
        department,
        contractorOrApplicant: applicant,
        startDate: startDate || editingItem.startDate,
        endDate: endDate || editingItem.endDate,
        status,
        approver,
      };
      onUpdatePermit(updatedRecord);
    } else {
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];

      const newPermitRecord: WorkPermit = {
        id: `WP-${today.getFullYear()}-${String(workPermits.length + 1).padStart(3, '0')}`,
        permitNo: `PTW-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}-${String(workPermits.length + 1).padStart(3, '0')}`,
        permitType,
        location,
        department,
        contractorOrApplicant: applicant,
        startDate: startDate || `${dateStr} 08:30`,
        endDate: endDate || `${dateStr} 17:00`,
        status: 'อนุมัติ/กำลังทำงาน',
        approver,
      };

      onAddPermit(newPermitRecord);
    }

    setIsModalOpen(false);
  };

  const handleExportExcel = () => {
    const headers = [
      'เลขที่ใบอนุญาต',
      'ประเภทงานเสี่ยง',
      'สถานที่ปฏิบัติงาน',
      'หน่วยงาน/สังกัด',
      'ผู้ขออนุญาต/บริษัท',
      'วันที่เริ่มงาน',
      'วันที่สิ้นสุด',
      'สถานะใบอนุญาต',
      'ผู้อนุมัติ',
    ];

    const rows = filteredPermits.map((p) => {
      let badgeStyle: 'success' | 'warning' | 'neutral' = 'success';
      if (p.status === 'รออนุมัติ') badgeStyle = 'warning';
      else if (p.status === 'ปิดใบงานสำเร็จ') badgeStyle = 'neutral';

      return [
        { text: p.permitNo, align: 'center' as const, isBold: true },
        { text: p.permitType, isBold: true },
        p.location,
        p.department,
        p.contractorOrApplicant,
        { text: p.startDate, align: 'center' as const },
        { text: p.endDate, align: 'center' as const },
        { text: p.status, badgeStyle, align: 'center' as const },
        p.approver,
      ];
    });

    const activeCount = workPermits.filter(p => p.status === 'อนุมัติ/กำลังทำงาน').length;
    const pendingCount = workPermits.filter(p => p.status === 'รออนุมัติ').length;

    exportToStyledExcel(
      `SHE_Work_Permit_Report_${new Date().toISOString().split('T')[0]}`,
      'รายงานใบอนุญาตทำงานเสี่ยงภัย (E-Work Permit Report)',
      [
        {
          title: 'รายการใบอนุญาตทำงานเสี่ยงสูง (High Hazard Work Permits)',
          headers,
          rows,
        },
      ],
      [
        { label: 'ใบอนุญาตทั้งหมด', value: workPermits.length },
        { label: 'กำลังทำงาน (Active)', value: activeCount },
        { label: 'รออนุมัติ (Pending)', value: pendingCount },
      ]
    );
  };

  const getStatusBadge = (st: string) => {
    switch (st) {
      case 'อนุมัติ/กำลังทำงาน':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            อนุมัติ/กำลังทำงาน
          </span>
        );
      case 'รออนุมัติ':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="w-3 h-3 mr-1" />
            รออนุมัติ
          </span>
        );
      case 'ปิดใบงานสำเร็จ':
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-300">
            ปิดใบงานแล้ว
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <FileCheck2 className="w-5 h-5 text-emerald-600 mr-2" />
            4. Work Permit System (ระบบขออนุญาตทำงานเสี่ยงภัย E-Permit)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            อนุมัติและควบคุมงานเสี่ยงสูง (Hot Work, Height, Confined Space, Electrical, Chemical)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-emerald-700 border border-slate-300 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer"
            title="ส่งออกรายงานใบอนุญาตทำงานเสี่ยงภัยเป็นไฟล์ Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>ส่งออก Excel</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>ออกใบ Work Permit ใหม่</span>
          </button>
        </div>
      </div>

      {/* Pastel KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-sky-50/90 via-indigo-50/50 to-sky-100/40 border border-sky-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-sky-800/80 block">ใบอนุญาตทั้งหมด</span>
            <span className="text-xl font-black text-sky-900">{filteredPermits.length} <span className="text-xs text-sky-600 font-medium">ฉบับ</span></span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-sky-100/80 border border-sky-200 flex items-center justify-center text-sky-700 shadow-2xs">
            <FileCheck2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50/90 via-teal-50/50 to-emerald-100/40 border border-emerald-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-emerald-800/80 block">อนุมัติ/กำลังทำงาน</span>
            <span className="text-xl font-black text-emerald-900">
              {filteredPermits.filter(p => p.status === 'อนุมัติ/กำลังทำงาน').length} <span className="text-xs text-emerald-600 font-medium">ฉบับ</span>
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-100/80 border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-2xs">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-amber-100/40 border border-amber-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-amber-800/80 block">รออนุมัติ</span>
            <span className="text-xl font-black text-amber-900">
              {filteredPermits.filter(p => p.status === 'รออนุมัติ').length} <span className="text-xs text-amber-700 font-medium">ฉบับ</span>
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-amber-100/80 border border-amber-200 flex items-center justify-center text-amber-700 shadow-2xs">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50/90 via-indigo-50/50 to-purple-100/40 border border-purple-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-purple-800/80 block">ปิดใบงานแล้ว</span>
            <span className="text-xl font-black text-purple-900">
              {filteredPermits.filter(p => p.status === 'ปิดใบงานสำเร็จ').length} <span className="text-xs text-purple-600 font-medium">ฉบับ</span>
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-purple-100/80 border border-purple-200 flex items-center justify-center text-purple-700 shadow-2xs">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Permits Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="ค้นหาเลขที่ใบงาน, ประเภทงาน หรือผู้ปฏิบัติ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <span className="text-xs text-slate-500">ทั้งหมด {filteredPermits.length} ใบงาน</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-700">
            <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">เลขที่ใบงาน / ประเภท</th>
                <th className="py-3 px-3">สถานที่ปฏิบัติงาน</th>
                <th className="py-3 px-3">แผนก / ผู้รับเหมา</th>
                <th className="py-3 px-3">ผู้ขออนุญาต / ปฏิบัติงาน</th>
                <th className="py-3 px-3">เวลาเริ่มต้น - สิ้นสุด</th>
                <th className="py-3 px-3 text-center">สถานะ</th>
                <th className="py-3 px-3 text-center">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredPermits.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-slate-900">
                    <span className="text-emerald-700 font-bold block">{item.permitNo}</span>
                    <span className="text-[10px] text-slate-600 font-sans font-medium">{item.permitType}</span>
                  </td>

                  <td className="py-3 px-3 text-slate-800 font-medium">
                    {item.location}
                  </td>

                  <td className="py-3 px-3 text-slate-700">
                    {item.department}
                  </td>

                  <td className="py-3 px-3 text-slate-800">
                    <div className="font-medium">{item.contractorOrApplicant}</div>
                    <div className="text-[10px] text-slate-500">ผู้อนุมัติ: {item.approver}</div>
                  </td>

                  <td className="py-3 px-3 text-slate-700 font-mono text-[11px]">
                    <div>เริ่ม: {item.startDate}</div>
                    <div className="text-slate-500">จบ: {item.endDate}</div>
                  </td>

                  <td className="py-3 px-3 text-center">
                    {getStatusBadge(item.status)}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center space-x-1.5">
                      {item.status === 'อนุมัติ/กำลังทำงาน' && (
                        <button
                          onClick={() => onUpdateStatus(item.id, 'ปิดใบงานสำเร็จ')}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] rounded border border-slate-300 cursor-pointer"
                        >
                          ปิดใบงาน
                        </button>
                      )}
                      {item.status === 'รออนุมัติ' && (
                        <button
                          onClick={() => onUpdateStatus(item.id, 'อนุมัติ/กำลังทำงาน')}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] rounded cursor-pointer font-bold"
                        >
                          อนุมัติ
                        </button>
                      )}
                      <button
                        onClick={() => handleOpenEdit(item)}
                        title="แก้ไขใบอนุญาต"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-amber-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        title="ลบใบอนุญาต"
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
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-2xl text-slate-800">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
              <FileCheck2 className="w-5 h-5 text-emerald-600 mr-2" />
              {editingItem ? 'แก้ไขใบอนุญาตทำงานเสี่ยงภัย' : 'ออกใบอนุญาตทำงานเสี่ยงภัย (E-Work Permit)'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-medium mb-1">ประเภทงานความเสี่ยงสูง *</label>
                <select
                  value={permitType}
                  onChange={(e) => setPermitType(e.target.value as WorkPermitType)}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                >
                  <option value="งานที่เกิดความร้อนหรือประกายไฟ (Hot Work)">งานที่เกิดความร้อนหรือประกายไฟ (Hot Work)</option>
                  <option value="งานในที่อับอากาศ (Confined Space)">งานในที่อับอากาศ (Confined Space)</option>
                  <option value="งานบนที่สูง (Working at Height)">งานบนที่สูง (Working at Height)</option>
                  <option value="งานเกี่ยวกับไฟฟ้าแรงสูง (Electrical Work)">งานเกี่ยวกับไฟฟ้าแรงสูง (Electrical Work)</option>
                  <option value="งานเกี่ยวกับสารเคมีอันตราย (Chemical Work)">งานเกี่ยวกับสารเคมีอันตราย (Chemical Work)</option>
                  <option value="งานขุดเจาะหรือรื้อถอน (Excavation/Demolition)">งานขุดเจาะหรือรื้อถอน (Excavation/Demolition)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">สถานที่ปฏิบัติงานรายละเอียด *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ถังเก็บ T-101 อาคาร B"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">สังกัด / ชื่อผู้รับเหมา</label>
                  <input
                    type="text"
                    placeholder="เช่น บจก. ปลอดภัยการช่าง"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ชื่อผู้ขออนุญาต / หัวหน้างาน *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น นายวิสิทธิ์ ช่างเชื่อม"
                    value={applicant}
                    onChange={(e) => setApplicant(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">วัน-เวลาเริ่มงาน</label>
                  <input
                    type="text"
                    placeholder="2026-07-22 08:30"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">วัน-เวลาสิ้นสุดงาน</label>
                  <input
                    type="text"
                    placeholder="2026-07-22 17:00"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ผู้อนุมัติอนุญาต (Safety Approver)</label>
                  <input
                    type="text"
                    value={approver}
                    onChange={(e) => setApprover(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">สถานะใบอนุญาต</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="อนุมัติ/กำลังทำงาน">อนุมัติ/กำลังทำงาน</option>
                    <option value="รออนุมัติ">รออนุมัติ</option>
                    <option value="ปิดใบงานสำเร็จ">ปิดใบงานสำเร็จ</option>
                  </select>
                </div>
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
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors cursor-pointer font-semibold shadow-xs"
                >
                  {editingItem ? 'บันทึกการแก้ไข' : 'ออกใบ Work Permit'}
                </button>
              </div>
            </form>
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
                <h3 className="text-base font-bold text-slate-900">ยืนยันการลบใบอนุญาตทำงาน</h3>
                <p className="text-xs text-slate-500">คุณต้องการลบข้อมูลใบอนุญาตนี้ใช่หรือไม่? การลบไม่สามารถย้อนกลับได้</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 my-4 text-xs space-y-1">
              <p className="text-slate-500 font-medium">เลขที่ใบอนุญาต: <span className="text-slate-800 font-bold font-mono">{deleteConfirmItem.permitNo}</span></p>
              <p className="text-slate-500 font-medium">ประเภทงาน: <span className="text-slate-800 font-bold">{deleteConfirmItem.permitType}</span></p>
              <p className="text-slate-500 font-medium">สถานที่: <span className="text-slate-800 font-bold">{deleteConfirmItem.location}</span></p>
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
                  if (onDeletePermit) onDeletePermit(deleteConfirmItem.id);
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
