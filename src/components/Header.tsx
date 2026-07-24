import React from 'react';
import { 
  ShieldCheck, 
  FileSpreadsheet, 
  Download, 
  RotateCcw, 
  Calendar,
  AlertTriangle,
  Award
} from 'lucide-react';
import { SHEStorage } from '../utils/storage';
import { calculateSafeWorkingDaysStats } from '../utils/dateUtils';
import { AccidentRecord } from '../types';

interface HeaderProps {
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  onOpenExportModal: () => void;
  totalLTI: number;
  totalNLTI: number;
  accidents?: AccidentRecord[];
}

export const Header: React.FC<HeaderProps> = ({
  selectedMonth,
  setSelectedMonth,
  onOpenExportModal,
  totalLTI,
  totalNLTI,
  accidents = [],
}) => {
  const safeDaysStats = calculateSafeWorkingDaysStats(accidents);

  const monthsOptions = [
    { value: 'ALL', label: '📊 สรุปภาพรวมทุกปี (2024 - 2026)' },
    { value: '2026', label: '📅 สรุปภาพรวมปี 2569 (2026)' },
    { value: '2025', label: '📅 สรุปภาพรวมปี 2568 (2025)' },
    { value: '2024', label: '📅 สรุปภาพรวมปี 2567 (2024)' },
    
    // 2026 Months
    { value: '2026-01', label: 'มกราคม 2026' },
    { value: '2026-02', label: 'กุมภาพันธ์ 2026' },
    { value: '2026-03', label: 'มีนาคม 2026' },
    { value: '2026-04', label: 'เมษายน 2026' },
    { value: '2026-05', label: 'พฤษภาคม 2026' },
    { value: '2026-06', label: 'มิถุนายน 2026' },
    { value: '2026-07', label: 'กรกฎาคม 2026' },
    { value: '2026-08', label: 'สิงหาคม 2026' },
    { value: '2026-09', label: 'กันยายน 2026' },
    { value: '2026-10', label: 'ตุลาคม 2026' },
    { value: '2026-11', label: 'พฤศจิกายน 2026' },
    { value: '2026-12', label: 'ธันวาคม 2026' },

    // 2025 Months
    { value: '2025-01', label: 'มกราคม 2025' },
    { value: '2025-02', label: 'กุมภาพันธ์ 2025' },
    { value: '2025-03', label: 'มีนาคม 2025' },
    { value: '2025-04', label: 'เมษายน 2025' },
    { value: '2025-05', label: 'พฤษภาคม 2025' },
    { value: '2025-06', label: 'มิถุนายน 2025' },
    { value: '2025-07', label: 'กรกฎาคม 2025' },
    { value: '2025-08', label: 'สิงหาคม 2025' },
    { value: '2025-09', label: 'กันยายน 2025' },
    { value: '2025-10', label: 'ตุลาคม 2025' },
    { value: '2025-11', label: 'พฤศจิกายน 2025' },
    { value: '2025-12', label: 'ธันวาคม 2025' },

    // 2024 Months
    { value: '2024-01', label: 'มกราคม 2024' },
    { value: '2024-02', label: 'กุมภาพันธ์ 2024' },
    { value: '2024-03', label: 'มีนาคม 2024' },
    { value: '2024-04', label: 'เมษายน 2024' },
    { value: '2024-05', label: 'พฤษภาคม 2024' },
    { value: '2024-06', label: 'มิถุนายน 2024' },
    { value: '2024-07', label: 'กรกฎาคม 2024' },
    { value: '2024-08', label: 'สิงหาคม 2024' },
    { value: '2024-09', label: 'กันยายน 2024' },
    { value: '2024-10', label: 'ตุลาคม 2024' },
    { value: '2024-11', label: 'พฤศจิกายน 2024' },
    { value: '2024-12', label: 'ธันวาคม 2024' },
  ];

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                  ระบบ SHE Compliance & Safety Dashboard
                </h1>
                <span className="bg-emerald-500/20 text-emerald-300 text-xs px-2 py-0.5 rounded-full border border-emerald-500/30 font-medium">
                  v2.5 Thai Standard
                </span>
              </div>
              <p className="text-xs text-slate-400">
                บริหารจัดการความปลอดภัย สุขอนามัย สิ่งแวดล้อม และสถิติตามกฎหมาย
              </p>
            </div>
          </div>

          {/* Quick Metrics Bar & Filter */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            
            {/* Safe Days Badge */}
            <div className="hidden lg:flex items-center space-x-2 bg-slate-800/80 border border-slate-700/60 rounded-lg px-3 py-1.5 text-xs text-slate-300">
              <Award className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <div className="flex items-center space-x-1">
                  <span className="text-slate-400 block text-[10px]">เราทำงานมาแล้ว</span>
                  <span className="text-[9px] text-emerald-400/90 font-medium">(นับตั้งแต่ 1 ม.ค. 69)</span>
                </div>
                <span className="font-bold text-emerald-400 text-sm">
                  {safeDaysStats.currentSafeDays.toLocaleString()} วัน
                </span>
              </div>
            </div>

            {/* LTI & NLTI Badge */}
            <div className="hidden sm:flex items-center space-x-3 bg-slate-800/80 border border-slate-700/60 rounded-lg px-3 py-1.5 text-xs">
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                <span className="text-slate-300">หยุดงาน (LTI):</span>
                <span className="font-bold text-rose-400">{totalLTI}</span>
              </div>
              <div className="h-3 w-[1px] bg-slate-700"></div>
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span className="text-slate-300">ไม่หยุดงาน (NLTI):</span>
                <span className="font-bold text-amber-400">{totalNLTI}</span>
              </div>
            </div>

            {/* Month Selector Filter */}
            <div className="relative flex items-center bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1">
              <Calendar className="w-4 h-4 text-emerald-400 mr-2 shrink-0" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent text-xs text-slate-100 font-medium focus:outline-none cursor-pointer pr-2"
              >
                {monthsOptions.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-slate-900 text-slate-100">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Export & Sheets button */}
            <button
              onClick={onOpenExportModal}
              className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors shadow-sm cursor-pointer"
              title="ส่งออกข้อมูลไปยัง Google Sheets / CSV"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span className="hidden xs:inline">ส่งออก Google Sheets</span>
            </button>

            {/* Reset Data Button */}
            <button
              onClick={() => {
                if (confirm('ต้องการรีเซ็ตข้อมูลตัวอย่าง SHE ทั้งหมดกลับเป็นค่าเริ่มต้นหรือไม่?')) {
                  SHEStorage.resetToDefault();
                }
              }}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700 rounded-lg transition-colors cursor-pointer"
              title="รีเซ็ตข้อมูลตัวอย่าง"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};
