import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  ShieldAlert,
  ArrowRight,
  User,
  Building,
  Pencil,
  Trash2
} from 'lucide-react';
import { RiskAssessment, RiskLevel, StatusType } from '../types';
import { isDateMatchingSelection } from '../utils/dateUtils';

interface RiskAssessmentViewProps {
  selectedMonth?: string;
  risks: RiskAssessment[];
  onAddRisk: (newRisk: RiskAssessment) => void;
  onUpdateRisk: (updatedRisk: RiskAssessment) => void;
  onDeleteRisk: (id: string) => void;
}

export const RiskAssessmentView: React.FC<RiskAssessmentViewProps> = ({
  selectedMonth = 'ALL',
  risks,
  onAddRisk,
  onUpdateRisk,
  onDeleteRisk,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RiskAssessment | null>(null);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<RiskAssessment | null>(null);

  // New Risk Form State
  const [activity, setActivity] = useState('');
  const [department, setDepartment] = useState('ฝ่ายผลิต');
  const [hazard, setHazard] = useState('');
  const [riskBefore, setRiskBefore] = useState<RiskLevel>('สูง');
  const [controlMeasure, setControlMeasure] = useState('');
  const [riskAfter, setRiskAfter] = useState<RiskLevel>('ต่ำ');
  const [assessor, setAssessor] = useState('');

  const filteredRisks = risks.filter(r => {
    const matchMonth = isDateMatchingSelection(r.reviewDate, undefined, selectedMonth);
    const searchLower = searchTerm.toLowerCase();
    const matchSearch = 
      r.activity.toLowerCase().includes(searchLower) ||
      r.department.toLowerCase().includes(searchLower) ||
      r.hazard.toLowerCase().includes(searchLower);
    return matchMonth && matchSearch;
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setActivity('');
    setDepartment('ฝ่ายผลิต');
    setHazard('');
    setRiskBefore('สูง');
    setControlMeasure('');
    setRiskAfter('ต่ำ');
    setAssessor('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: RiskAssessment) => {
    setEditingItem(item);
    setActivity(item.activity);
    setDepartment(item.department);
    setHazard(item.hazard);
    setRiskBefore(item.riskBefore);
    setControlMeasure(item.controlMeasure);
    setRiskAfter(item.riskAfter);
    setAssessor(item.assessor);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const found = risks.find(r => r.id === id);
    if (found) {
      setDeleteConfirmItem(found);
    } else {
      onDeleteRisk(id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity || !hazard || !controlMeasure) {
      alert('กรุณากรอกข้อมูลสำคัญให้ครบถ้วน');
      return;
    }

    if (editingItem) {
      const updatedRecord: RiskAssessment = {
        ...editingItem,
        activity,
        department,
        hazard,
        riskBefore,
        controlMeasure,
        riskAfter,
        assessor: assessor || 'จป.วิชาชีพ',
      };
      onUpdateRisk(updatedRecord);
    } else {
      const newRiskRecord: RiskAssessment = {
        id: `RA-${String(risks.length + 1).padStart(3, '0')}`,
        activity,
        department,
        hazard,
        riskBefore,
        controlMeasure,
        riskAfter,
        assessor: assessor || 'จป.วิชาชีพ',
        reviewDate: new Date().toISOString().split('T')[0],
        status: 'ดำเนินการเสร็จสิ้น',
      };

      onAddRisk(newRiskRecord);
    }

    setIsModalOpen(false);
  };

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case 'สูงมาก':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'สูง':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'ปานกลาง':
        return 'bg-sky-100 text-sky-800 border-sky-300';
      case 'ต่ำ':
      default:
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <AlertTriangle className="w-5 h-5 text-amber-600 mr-2" />
            2. Risk Assessment (ทะเบียนประเมินความเสี่ยงและมาตรการควบคุม)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            ระบุอันตราย ประเมินระดับความเสี่ยงก่อนและหลังควบคุม (Risk Matrix) ตามมาตรฐาน ISO 45001
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-xs cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มรายการประเมินความเสี่ยง</span>
        </button>
      </div>

      {/* Risk Matrix Legend Cards with Pastel Gradients */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-rose-50/90 via-pink-50/50 to-rose-100/40 border border-rose-200/80 p-3.5 rounded-xl flex items-center space-x-3 shadow-2xs hover:shadow-md transition-all">
          <div className="w-9 h-9 rounded-xl bg-rose-100 border border-rose-200 flex items-center justify-center font-black text-xs text-rose-700 shrink-0 shadow-2xs">
            VH
          </div>
          <div>
            <span className="text-xs font-bold text-rose-900 block">สูงมาก (Very High)</span>
            <span className="text-[10px] text-rose-700 font-medium">หยุดงานปรับปรุงทันที</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-amber-100/40 border border-amber-200/80 p-3.5 rounded-xl flex items-center space-x-3 shadow-2xs hover:shadow-md transition-all">
          <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center font-black text-xs text-amber-800 shrink-0 shadow-2xs">
            H
          </div>
          <div>
            <span className="text-xs font-bold text-amber-900 block">สูง (High Risk)</span>
            <span className="text-[10px] text-amber-700 font-medium">มีมาตรการเร่งด่วน</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-sky-50/90 via-blue-50/50 to-sky-100/40 border border-sky-200/80 p-3.5 rounded-xl flex items-center space-x-3 shadow-2xs hover:shadow-md transition-all">
          <div className="w-9 h-9 rounded-xl bg-sky-100 border border-sky-200 flex items-center justify-center font-black text-xs text-sky-700 shrink-0 shadow-2xs">
            M
          </div>
          <div>
            <span className="text-xs font-bold text-sky-900 block">ปานกลาง (Medium)</span>
            <span className="text-[10px] text-sky-700 font-medium">เฝ้าระวังและควบคุม</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50/90 via-teal-50/50 to-emerald-100/40 border border-emerald-200/80 p-3.5 rounded-xl flex items-center space-x-3 shadow-2xs hover:shadow-md transition-all">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center font-black text-xs text-emerald-700 shrink-0 shadow-2xs">
            L
          </div>
          <div>
            <span className="text-xs font-bold text-emerald-900 block">ต่ำ (Low Risk)</span>
            <span className="text-[10px] text-emerald-700 font-medium">ยอมรับได้/ปฏิบัติตาม SOP</span>
          </div>
        </div>
      </div>

      {/* Table & Search */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        
        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="ค้นหากิจกรรม, แผนก หรืออันตราย..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <span className="text-xs text-slate-500">พบ {filteredRisks.length} รายการ</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">รหัส / กิจกรรมงาน</th>
                <th className="py-3 px-3">แผนก</th>
                <th className="py-3 px-4">อันตรายที่อาจเกิดขึ้น (Hazard)</th>
                <th className="py-3 px-3 text-center">ความเสี่ยงเดิม</th>
                <th className="py-3 px-4">มาตรการควบคุมความปลอดภัย</th>
                <th className="py-3 px-3 text-center">ความเสี่ยงหลังควบคุม</th>
                <th className="py-3 px-3 text-center">สถานะ</th>
                <th className="py-3 px-3 text-center">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRisks.map((risk) => (
                <tr key={risk.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-medium text-slate-900">
                    <span className="font-mono text-[10px] text-slate-400 block">{risk.id}</span>
                    {risk.activity}
                  </td>

                  <td className="py-3 px-3 text-slate-700">
                    {risk.department}
                  </td>

                  <td className="py-3 px-4 text-slate-700">
                    {risk.hazard}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getRiskColor(risk.riskBefore)}`}>
                      {risk.riskBefore}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-slate-700 max-w-xs">
                    {risk.controlMeasure}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getRiskColor(risk.riskAfter)}`}>
                      {risk.riskAfter}
                    </span>
                  </td>

                  <td className="py-3 px-3 text-center">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                      ควบคุมแล้ว
                    </span>
                  </td>

                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center space-x-1.5">
                      <button
                        onClick={() => handleOpenEdit(risk)}
                        title="แก้ไขรายการ"
                        className="p-1.5 bg-slate-100 hover:bg-amber-100 text-amber-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(risk.id)}
                        title="ลบรายการ"
                        className="p-1.5 bg-slate-100 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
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
              <AlertTriangle className="w-5 h-5 text-amber-600 mr-2" />
              {editingItem ? 'แก้ไขการประเมินความเสี่ยง' : 'ประเมินความเสี่ยงใหม่ (New Risk Assessment)'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-medium mb-1">กิจกรรม / ลักษณะงานที่ประเมิน *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น การยกร้ายสินค้าด้วยเครน 5 ตัน"
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">แผนกที่รับผิดชอบ</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="ฝ่ายผลิต">ฝ่ายผลิต</option>
                    <option value="คลังสินค้า">คลังสินค้า</option>
                    <option value="ฝ่ายซ่อมบำรุง">ฝ่ายซ่อมบำรุง</option>
                    <option value="วิศวกรรม">วิศวกรรม</option>
                    <option value="สำนักงาน">สำนักงาน</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ผู้ประเมินความเสี่ยง</label>
                  <input
                    type="text"
                    placeholder="เช่น จป.วิชาชีพ"
                    value={assessor}
                    onChange={(e) => setAssessor(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">อันตรายที่อาจเกิดขึ้น (Hazard Description) *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="เช่น สิ่งของหล่นใส่ร่าง สารเคมีกระเด็นเข้าตา"
                  value={hazard}
                  onChange={(e) => setHazard(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ระดับความเสี่ยงก่อนควบคุม</label>
                  <select
                    value={riskBefore}
                    onChange={(e) => setRiskBefore(e.target.value as RiskLevel)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="สูงมาก">สูงมาก (Very High)</option>
                    <option value="สูง">สูง (High)</option>
                    <option value="ปานกลาง">ปานกลาง (Medium)</option>
                    <option value="ต่ำ">ต่ำ (Low)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ระดับความเสี่ยงหลังควบคุม</label>
                  <select
                    value={riskAfter}
                    onChange={(e) => setRiskAfter(e.target.value as RiskLevel)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="ต่ำ">ต่ำ (Low)</option>
                    <option value="ปานกลาง">ปานกลาง (Medium)</option>
                    <option value="สูง">สูง (High)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">มาตรการควบคุมความปลอดภัย (Control Measures) *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="เช่น กำหนดสวม PPE สี่ชิ้น ตีเส้นกั้นเขต และทำ SOP"
                  value={controlMeasure}
                  onChange={(e) => setControlMeasure(e.target.value)}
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
                  {editingItem ? 'บันทึกการแก้ไข' : 'บันทึกความเสี่ยง'}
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
                <h3 className="text-base font-bold text-slate-900">ยืนยันการลบรายการประเมินความเสี่ยง</h3>
                <p className="text-xs text-slate-500">คุณต้องการลบข้อมูลประเมินความเสี่ยงนี้ใช่หรือไม่? การลบไม่สามารถย้อนกลับได้</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 my-4 text-xs space-y-1">
              <p className="text-slate-500 font-medium">รหัส: <span className="text-slate-800 font-bold font-mono">{deleteConfirmItem.id}</span></p>
              <p className="text-slate-500 font-medium">งาน/กิจกรรม: <span className="text-slate-800 font-bold">{deleteConfirmItem.activity}</span></p>
              <p className="text-slate-500 font-medium">อันตราย: <span className="text-slate-800 font-bold">{deleteConfirmItem.hazard}</span></p>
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
                  onDeleteRisk(deleteConfirmItem.id);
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
