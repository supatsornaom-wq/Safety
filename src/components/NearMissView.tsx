import React, { useState, useRef } from 'react';
import { 
  Zap, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  Pencil, 
  Trash2,
  Image as ImageIcon,
  Upload,
  X,
  Eye,
  Camera,
  ArrowRight,
  Maximize2,
  AlertTriangle
} from 'lucide-react';
import { NearMissRecord, RiskLevel, StatusType } from '../types';
import { isDateMatchingSelection } from '../utils/dateUtils';

interface NearMissViewProps {
  selectedMonth?: string;
  nearMisses: NearMissRecord[];
  onAddNearMiss: (newNM: NearMissRecord) => void;
  onUpdateNearMiss: (updatedNM: NearMissRecord) => void;
  onDeleteNearMiss: (id: string) => void;
}

export const NearMissView: React.FC<NearMissViewProps> = ({
  selectedMonth = 'ALL',
  nearMisses,
  onAddNearMiss,
  onUpdateNearMiss,
  onDeleteNearMiss,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NearMissRecord | null>(null);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<NearMissRecord | null>(null);

  // Lightbox Preview Modal State
  const [previewModalItem, setPreviewModalItem] = useState<NearMissRecord | null>(null);

  // Form State
  const [department, setDepartment] = useState('ฝ่ายผลิต');
  const [location, setLocation] = useState('');
  const [hazardType, setHazardType] = useState('');
  const [description, setDescription] = useState('');
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('สูง');
  const [reportedBy, setReportedBy] = useState('');
  const [correctiveAction, setCorrectiveAction] = useState('');
  const [status, setStatus] = useState<StatusType>('ดำเนินการเสร็จสิ้น');
  const [beforeImage, setBeforeImage] = useState<string>('');
  const [afterImage, setAfterImage] = useState<string>('');

  const beforeFileInputRef = useRef<HTMLInputElement>(null);
  const afterFileInputRef = useRef<HTMLInputElement>(null);

  const filteredNM = nearMisses.filter(n => {
    const matchMonth = isDateMatchingSelection(n.date, n.month, selectedMonth);
    const searchLower = searchTerm.toLowerCase();
    const matchSearch = 
      n.hazardType.toLowerCase().includes(searchLower) ||
      n.description.toLowerCase().includes(searchLower) ||
      n.department.toLowerCase().includes(searchLower) ||
      n.location.toLowerCase().includes(searchLower);
    return matchMonth && matchSearch;
  });

  // Helper to compress and convert image to base64
  const processImageFile = (file: File, callback: (base64: string) => void) => {
    if (!file.type.startsWith('image/')) {
      alert('กรุณาเลือกไฟล์รูปภาพเท่านั้น (JPG, PNG, GIF, WEBP)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1000;
        const MAX_HEIGHT = 1000;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          callback(dataUrl);
        }
      };
      if (event.target?.result) {
        img.src = event.target.result as string;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setDepartment('ฝ่ายผลิต');
    setLocation('');
    setHazardType('');
    setDescription('');
    setRiskLevel('สูง');
    setReportedBy('');
    setCorrectiveAction('');
    setStatus('ดำเนินการเสร็จสิ้น');
    setBeforeImage('');
    setAfterImage('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: NearMissRecord) => {
    setEditingItem(item);
    setDepartment(item.department);
    setLocation(item.location);
    setHazardType(item.hazardType);
    setDescription(item.description);
    setRiskLevel(item.riskLevel);
    setReportedBy(item.reportedBy);
    setCorrectiveAction(item.correctiveAction);
    setStatus(item.status);
    setBeforeImage(item.beforeImage || '');
    setAfterImage(item.afterImage || '');
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const found = nearMisses.find(n => n.id === id);
    if (found) {
      setDeleteConfirmItem(found);
    } else {
      onDeleteNearMiss(id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location || !hazardType || !description) {
      alert('กรุณากรอกสถานที่ สภาพอันตราย และรายละเอียดเหตุการณ์');
      return;
    }

    if (editingItem) {
      const updatedRecord: NearMissRecord = {
        ...editingItem,
        department,
        location,
        hazardType,
        description,
        riskLevel,
        reportedBy: reportedBy || 'พนักงานนิรนาม',
        correctiveAction: correctiveAction || 'อยู่ระหว่างการประเมินแก้ไข',
        status,
        beforeImage: beforeImage || undefined,
        afterImage: afterImage || undefined,
      };
      onUpdateNearMiss(updatedRecord);
    } else {
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];
      const monthStr = dateStr.slice(0, 7);

      const newRecord: NearMissRecord = {
        id: `NM-${today.getFullYear()}-${String(nearMisses.length + 1).padStart(3, '0')}`,
        date: dateStr,
        month: monthStr,
        department,
        location,
        hazardType,
        description,
        riskLevel,
        reportedBy: reportedBy || 'พนักงานนิรนาม',
        correctiveAction: correctiveAction || 'อยู่ระหว่างการประเมินแก้ไข',
        status,
        beforeImage: beforeImage || undefined,
        afterImage: afterImage || undefined,
      };

      onAddNearMiss(newRecord);
    }

    setIsModalOpen(false);
  };

  const getRiskBadge = (level: RiskLevel) => {
    switch (level) {
      case 'สูงมาก':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">สูงมาก</span>;
      case 'สูง':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">สูง</span>;
      case 'ปานกลาง':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-300">ปานกลาง</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">ต่ำ</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <Zap className="w-5 h-5 text-amber-600 mr-2" />
            2. Nearmiss (บันทึกเหตุการณ์เกือบเกิดอุบัติเหตุ)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            รายงานและแก้ไขเหตุการณ์เกือบเกิดอุบัติเหตุก่อนกลายเป็นอุบัติเหตุจริง พร้อมแนบภาพเปรียบเทียบ Before / After
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-xs cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>รายงาน Near Miss ใหม่</span>
        </button>
      </div>

      {/* Pastel KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-amber-100/40 border border-amber-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-amber-800/80 block">Near Miss รวม</span>
            <span className="text-xl font-black text-amber-900">{filteredNM.length} <span className="text-xs text-amber-700 font-medium">รายการ</span></span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-amber-100/80 border border-amber-200 flex items-center justify-center text-amber-700 shadow-2xs">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-rose-50/90 via-pink-50/50 to-rose-100/40 border border-rose-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-rose-800/80 block">ความเสี่ยงสูง/สูงมาก</span>
            <span className="text-xl font-black text-rose-900">
              {filteredNM.filter(n => n.riskLevel === 'สูง' || n.riskLevel === 'สูงมาก').length} <span className="text-xs text-rose-600 font-medium">รายการ</span>
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-rose-100/80 border border-rose-200 flex items-center justify-center text-rose-700 shadow-2xs">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50/90 via-teal-50/50 to-emerald-100/40 border border-emerald-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-emerald-800/80 block">แก้ไขเสร็จสิ้น</span>
            <span className="text-xl font-black text-emerald-800">
              {filteredNM.filter(n => n.status === 'เสร็จสิ้น').length} <span className="text-xs text-emerald-600 font-medium">รายการ</span>
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-100/80 border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-2xs">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-sky-50/90 via-blue-50/50 to-sky-100/40 border border-sky-200/80 p-3.5 rounded-xl flex items-center justify-between shadow-2xs hover:shadow-md transition-all">
          <div>
            <span className="text-[11px] font-bold text-sky-800/80 block">กำลังดำเนินการ</span>
            <span className="text-xl font-black text-sky-900">
              {filteredNM.filter(n => n.status === 'กำลังดำเนินการ').length} <span className="text-xs text-sky-600 font-medium">รายการ</span>
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-sky-100/80 border border-sky-200 flex items-center justify-center text-sky-700 shadow-2xs">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Near Miss Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="ค้นหาสภาพอันตราย, สถานที่ หรือแผนก..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <span className="text-xs text-slate-500">พบ {filteredNM.length} รายการ</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-700">
            <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">วันที่ / รหัส</th>
                <th className="py-3 px-3">รูปภาพ Before / After</th>
                <th className="py-3 px-3">แผนก / สถานที่</th>
                <th className="py-3 px-3">ประเภทอันตราย</th>
                <th className="py-3 px-4">รายละเอียดเหตุการณ์ (Near Miss)</th>
                <th className="py-3 px-3 text-center">ระดับความเสี่ยง</th>
                <th className="py-3 px-4">การแก้ไขและการป้องกัน</th>
                <th className="py-3 px-3 text-center">สถานะ</th>
                <th className="py-3 px-3 text-center">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredNM.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-slate-900">
                    <div>{item.date}</div>
                    <span className="text-[10px] text-slate-400">{item.id}</span>
                  </td>

                  {/* Before / After Images Column */}
                  <td className="py-3 px-3">
                    {item.beforeImage || item.afterImage ? (
                      <button
                        onClick={() => setPreviewModalItem(item)}
                        className="group flex items-center space-x-1.5 bg-slate-50 hover:bg-slate-100 p-1.5 rounded-lg border border-slate-200 transition-all cursor-pointer"
                        title="คลิกเพื่อดูรูปเปรียบเทียบ Before & After ขนาดใหญ่"
                      >
                        <div className="relative w-10 h-10 rounded overflow-hidden bg-slate-100 border border-rose-300">
                          {item.beforeImage ? (
                            <img src={item.beforeImage} alt="Before" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[8px] text-slate-400">ไม่มีรูป</div>
                          )}
                          <span className="absolute bottom-0 left-0 right-0 bg-rose-600 text-white text-[7px] font-bold text-center py-0.5">BEFORE</span>
                        </div>

                        <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />

                        <div className="relative w-10 h-10 rounded overflow-hidden bg-slate-100 border border-emerald-300">
                          {item.afterImage ? (
                            <img src={item.afterImage} alt="After" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[8px] text-slate-400">ไม่มีรูป</div>
                          )}
                          <span className="absolute bottom-0 left-0 right-0 bg-emerald-600 text-white text-[7px] font-bold text-center py-0.5">AFTER</span>
                        </div>

                        <div className="p-1 text-slate-400 group-hover:text-slate-800">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="inline-flex items-center space-x-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-amber-700 border border-slate-300 border-dashed rounded text-[11px] transition-colors cursor-pointer"
                      >
                        <Camera className="w-3 h-3 text-amber-600" />
                        <span>+ แนบรูปภาพ</span>
                      </button>
                    )}
                  </td>

                  <td className="py-3 px-3 text-slate-800">
                    <div className="font-semibold">{item.department}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{item.location}</div>
                  </td>

                  <td className="py-3 px-3 text-amber-700 font-medium">
                    {item.hazardType}
                  </td>

                  <td className="py-3 px-4 text-slate-700 max-w-xs">
                    <p>{item.description}</p>
                    <span className="text-[10px] text-slate-500 block mt-1">ผู้แจ้ง: {item.reportedBy}</span>
                  </td>

                  <td className="py-3 px-3 text-center">
                    {getRiskBadge(item.riskLevel)}
                  </td>

                  <td className="py-3 px-4 text-slate-700 max-w-xs">
                    {item.correctiveAction}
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
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 shadow-2xl text-slate-800 my-8">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center">
                <Zap className="w-5 h-5 text-amber-600 mr-2" />
                {editingItem ? 'แก้ไขรายการ Near Miss' : 'รายงานเหตุการณ์เกือบเกิดอุบัติเหตุ (Near Miss)'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">แผนกที่เกิดเหตุ</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="ฝ่ายผลิต">ฝ่ายผลิต</option>
                    <option value="คลังสินค้า">คลังสินค้า</option>
                    <option value="ฝ่ายซ่อมบำรุง">ฝ่ายซ่อมบำรุง</option>
                    <option value="วิศวกรรม">วิศวกรรม</option>
                    <option value="สำนักงาน">สำนักงาน</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">สถานที่เกิดเหตุรายละเอียด *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น ทางเดินหน้าตู้ MDB"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ประเภทสภาพอันตราย *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น น้ำมันรั่วซึมบนพื้น"
                    value={hazardType}
                    onChange={(e) => setHazardType(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ระดับความเสี่ยงคาดการณ์</label>
                  <select
                    value={riskLevel}
                    onChange={(e) => setRiskLevel(e.target.value as RiskLevel)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="สูงมาก">สูงมาก</option>
                    <option value="สูง">สูง</option>
                    <option value="ปานกลาง">ปานกลาง</option>
                    <option value="ต่ำ">ต่ำ</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">รายละเอียดเหตุการณ์ Near Miss *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="เช่น พนักงานเดินเกือบสไลด์ล้มเนื่องจากพบคราบน้ำมันบนพื้น..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">การแก้ไขเบื้องต้น / มาตรการป้องกัน *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="เช่น เช็ดทำความสะอาดทันที และนำซับน้ำมันไปซ่อมแซม"
                  value={correctiveAction}
                  onChange={(e) => setCorrectiveAction(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Before & After Image Attachments */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800 flex items-center space-x-1.5">
                    <Camera className="w-4 h-4 text-emerald-600" />
                    <span>แนบรูปภาพเปรียบเทียบ Before & After</span>
                  </span>
                  <span className="text-[10px] text-slate-500">(รองรับการอัปโหลดรูปภาพ หรือใส่ URL)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Before Image Input */}
                  <div className="bg-white border border-rose-200 rounded-lg p-3 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-rose-700 font-bold text-[11px] flex items-center">
                        <span className="w-2 h-2 rounded-full bg-rose-500 mr-1.5"></span>
                        รูปภาพก่อนแก้ไข (Before)
                      </span>
                      {beforeImage && (
                        <button
                          type="button"
                          onClick={() => setBeforeImage('')}
                          className="text-rose-600 hover:text-rose-700 text-[10px] underline flex items-center"
                        >
                          <X className="w-3 h-3 mr-0.5" /> ลบรูป
                        </button>
                      )}
                    </div>

                    {beforeImage ? (
                      <div className="relative group rounded-lg overflow-hidden border border-slate-200 aspect-video bg-slate-100">
                        <img src={beforeImage} alt="Before Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity gap-2">
                          <button
                            type="button"
                            onClick={() => beforeFileInputRef.current?.click()}
                            className="p-1.5 bg-white text-slate-800 rounded-md text-[10px] flex items-center hover:bg-slate-100"
                          >
                            <Pencil className="w-3 h-3 mr-1" /> เปลี่ยนรูป
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-slate-300 hover:border-rose-400 rounded-lg p-3 text-center transition-colors bg-slate-50">
                        <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                        <p className="text-[10px] text-slate-500 mb-2">อัปโหลดรูปก่อนแก้ไข</p>
                        <button
                          type="button"
                          onClick={() => beforeFileInputRef.current?.click()}
                          className="px-3 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 rounded text-[10px] font-medium transition-colors cursor-pointer"
                        >
                          เลือกไฟล์รูป
                        </button>
                      </div>
                    )}

                    <input
                      ref={beforeFileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) processImageFile(file, setBeforeImage);
                      }}
                    />

                    <input
                      type="text"
                      placeholder="หรือวาง URL รูปภาพ Before..."
                      value={beforeImage}
                      onChange={(e) => setBeforeImage(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded p-1.5 text-[10px] text-slate-700 focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* After Image Input */}
                  <div className="bg-white border border-emerald-200 rounded-lg p-3 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-700 font-bold text-[11px] flex items-center">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5"></span>
                        รูปภาพหลังแก้ไข (After)
                      </span>
                      {afterImage && (
                        <button
                          type="button"
                          onClick={() => setAfterImage('')}
                          className="text-rose-600 hover:text-rose-700 text-[10px] underline flex items-center"
                        >
                          <X className="w-3 h-3 mr-0.5" /> ลบรูป
                        </button>
                      )}
                    </div>

                    {afterImage ? (
                      <div className="relative group rounded-lg overflow-hidden border border-slate-200 aspect-video bg-slate-100">
                        <img src={afterImage} alt="After Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity gap-2">
                          <button
                            type="button"
                            onClick={() => afterFileInputRef.current?.click()}
                            className="p-1.5 bg-white text-slate-800 rounded-md text-[10px] flex items-center hover:bg-slate-100"
                          >
                            <Pencil className="w-3 h-3 mr-1" /> เปลี่ยนรูป
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-slate-300 hover:border-emerald-400 rounded-lg p-3 text-center transition-colors bg-slate-50">
                        <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                        <p className="text-[10px] text-slate-500 mb-2">อัปโหลดรูปหลังแก้ไขเสร็จ</p>
                        <button
                          type="button"
                          onClick={() => afterFileInputRef.current?.click()}
                          className="px-3 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border border-emerald-300 rounded text-[10px] font-medium transition-colors cursor-pointer"
                        >
                          เลือกไฟล์รูป
                        </button>
                      </div>
                    )}

                    <input
                      ref={afterFileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) processImageFile(file, setAfterImage);
                      }}
                    />

                    <input
                      type="text"
                      placeholder="หรือวาง URL รูปภาพ After..."
                      value={afterImage}
                      onChange={(e) => setAfterImage(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded p-1.5 text-[10px] text-slate-700 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ชื่อผู้รายงาน</label>
                  <input
                    type="text"
                    placeholder="เช่น นายสมชาย ปลอดภัย"
                    value={reportedBy}
                    onChange={(e) => setReportedBy(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">สถานะการแก้ไข</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as StatusType)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="ดำเนินการเสร็จสิ้น">ดำเนินการเสร็จสิ้น</option>
                    <option value="กำลังดำเนินการ">กำลังดำเนินการ</option>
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
                  {editingItem ? 'บันทึกการแก้ไข' : 'บันทึก Near Miss'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Side-by-Side Comparison Preview Modal */}
      {previewModalItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full p-6 shadow-2xl text-slate-800 my-6 relative">
            <div className="flex justify-between items-start mb-4 pb-3 border-b border-slate-200">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                    {previewModalItem.id}
                  </span>
                  <span className="text-xs text-slate-500">{previewModalItem.date}</span>
                  {getRiskBadge(previewModalItem.riskLevel)}
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-1">
                  {previewModalItem.hazardType} ({previewModalItem.department} - {previewModalItem.location})
                </h3>
              </div>

              <button
                onClick={() => setPreviewModalItem(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Side by side image container */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
              {/* BEFORE */}
              <div className="bg-slate-50 border border-rose-200 rounded-xl overflow-hidden flex flex-col">
                <div className="bg-rose-100 border-b border-rose-200 px-3 py-2 flex justify-between items-center">
                  <span className="font-bold text-xs text-rose-800 flex items-center">
                    <span className="w-2 h-2 rounded-full bg-rose-500 mr-2"></span>
                     BEFORE (สภาพอันตรายก่อนแก้ไข)
                  </span>
                </div>
                <div className="p-3 flex-1 flex items-center justify-center bg-slate-100 min-h-[220px]">
                  {previewModalItem.beforeImage ? (
                    <img
                      src={previewModalItem.beforeImage}
                      alt="Before Hazard"
                      className="max-h-72 w-auto object-contain rounded-lg shadow-sm"
                    />
                  ) : (
                    <div className="text-center p-6 text-slate-400 text-xs">
                      <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      ไม่มีรูปภาพสภาพก่อนแก้ไข
                    </div>
                  )}
                </div>
                <div className="p-3 bg-white border-t border-slate-200 text-xs text-slate-700">
                  <p className="font-medium text-slate-500 text-[10px] uppercase">รายละเอียดสภาพอันตราย:</p>
                  <p className="mt-0.5">{previewModalItem.description}</p>
                </div>
              </div>

              {/* AFTER */}
              <div className="bg-slate-50 border border-emerald-200 rounded-xl overflow-hidden flex flex-col">
                <div className="bg-emerald-100 border-b border-emerald-200 px-3 py-2 flex justify-between items-center">
                  <span className="font-bold text-xs text-emerald-800 flex items-center">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span>
                    AFTER (สภาพหลังแก้ไข/ป้องกัน)
                  </span>
                </div>
                <div className="p-3 flex-1 flex items-center justify-center bg-slate-100 min-h-[220px]">
                  {previewModalItem.afterImage ? (
                    <img
                      src={previewModalItem.afterImage}
                      alt="After Action"
                      className="max-h-72 w-auto object-contain rounded-lg shadow-sm"
                    />
                  ) : (
                    <div className="text-center p-6 text-slate-400 text-xs">
                      <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      ไม่มีรูปภาพหลังแก้ไข
                    </div>
                  )}
                </div>
                <div className="p-3 bg-white border-t border-slate-200 text-xs text-slate-700">
                  <p className="font-medium text-slate-500 text-[10px] uppercase">มาตรการแก้ไขและป้องกัน:</p>
                  <p className="mt-0.5">{previewModalItem.correctiveAction}</p>
                </div>
              </div>
            </div>

            {/* Footer information */}
            <div className="flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 pt-3 border-t border-slate-200 gap-2">
              <div>
                <span>ผู้แจ้งเหตุการณ์: </span>
                <span className="text-slate-800 font-medium">{previewModalItem.reportedBy}</span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    const item = previewModalItem;
                    setPreviewModalItem(null);
                    handleOpenEdit(item);
                  }}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-amber-800 border border-slate-300 rounded-lg transition-colors flex items-center space-x-1 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>แก้ไขรูปภาพ/ข้อมูล</span>
                </button>
                <button
                  onClick={() => setPreviewModalItem(null)}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors font-medium cursor-pointer shadow-xs"
                >
                  ปิดหน้าต่าง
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
                <h3 className="text-base font-bold text-slate-900">ยืนยันการลบรายการ Near Miss</h3>
                <p className="text-xs text-slate-500">คุณต้องการลบข้อมูลนี้ใช่หรือไม่? การลบไม่สามารถย้อนกลับได้</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 my-4 text-xs space-y-1">
              <p className="text-slate-500 font-medium">รหัสรายการ: <span className="text-slate-800 font-bold font-mono">{deleteConfirmItem.id}</span></p>
              <p className="text-slate-500 font-medium">สถานที่: <span className="text-slate-800 font-bold">{deleteConfirmItem.location}</span></p>
              <p className="text-slate-500 font-medium">สภาพอันตราย: <span className="text-slate-800 font-bold">{deleteConfirmItem.hazardType}</span></p>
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
                  onDeleteNearMiss(deleteConfirmItem.id);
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
