import React from 'react';
import { 
  ShieldCheck, 
  FileSpreadsheet, 
  Download, 
  Calendar,
  CalendarDays,
  CalendarRange,
  AlertTriangle,
  Award,
  LogOut,
  Briefcase
} from 'lucide-react';
import { calculateSafeWorkingDaysStats } from '../utils/dateUtils';
import { AccidentRecord } from '../types';

interface HeaderProps {
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  selectedGroup?: string;
  setSelectedGroup?: (group: string) => void;
  onOpenExportModal: () => void;
  totalLTI: number;
  totalNLTI: number;
  accidents?: AccidentRecord[];
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  selectedMonth,
  setSelectedMonth,
  selectedGroup = 'ALL',
  setSelectedGroup,
  onOpenExportModal,
  totalLTI,
  totalNLTI,
  accidents = [],
  onLogout,
}) => {
  const safeDaysStats = calculateSafeWorkingDaysStats(accidents);

  // Parse current year and month from selectedMonth string
  let currentYear = 'ALL';
  let currentMonth = 'ALL';

  if (selectedMonth === 'ALL') {
    currentYear = 'ALL';
    currentMonth = 'ALL';
  } else if (selectedMonth.length === 4) {
    currentYear = selectedMonth;
    currentMonth = 'ALL';
  } else if (selectedMonth.startsWith('ALL-')) {
    currentYear = 'ALL';
    currentMonth = selectedMonth.split('-')[1];
  } else if (selectedMonth.includes('-')) {
    const parts = selectedMonth.split('-');
    currentYear = parts[0];
    currentMonth = parts[1];
  }

  const groupOptions = [
    { value: 'ALL', label: '📦 ทุกกลุ่มงาน' },
    { value: 'กลุ่มงาน OR-ปขธ.ร.1.4.2566 น้ำมันใสภาคเหนือ', label: 'กลุ่มงาน OR-ปขธ.ร.1.4.2566 น้ำมันใสภาคเหนือ' },
    { value: 'กลุ่มงาน OR-ปขธ.ร.1.19.2566 น้ำมันใสภาคใต้', label: 'กลุ่มงาน OR-ปขธ.ร.1.19.2566 น้ำมันใสภาคใต้' },
    { value: 'กลุ่มงาน OR-ปขธ.ร.1.22.2566 น้ำมันอากาศยานภาคภาคใต้', label: 'กลุ่มงาน OR-ปขธ.ร.1.22.2566 น้ำมันอากาศยานภาคภาคใต้' },
  ];

  const yearOptions = [
    { value: 'ALL', label: '📊 ทุกปี (2024 - 2026)' },
    { value: '2026', label: '📅 ปี 2569 (2026)' },
    { value: '2025', label: '📅 ปี 2568 (2025)' },
    { value: '2024', label: '📅 ปี 2567 (2024)' },
  ];

  const monthOptions = [
    { value: 'ALL', label: '🗓️ ทุกเดือน' },
    { value: '01', label: 'มกราคม (Jan)' },
    { value: '02', label: 'กุมภาพันธ์ (Feb)' },
    { value: '03', label: 'มีนาคม (Mar)' },
    { value: '04', label: 'เมษายน (Apr)' },
    { value: '05', label: 'พฤษภาคม (May)' },
    { value: '06', label: 'มิถุนายน (Jun)' },
    { value: '07', label: 'กรกฎาคม (Jul)' },
    { value: '08', label: 'สิงหาคม (Aug)' },
    { value: '09', label: 'กันยายน (Sep)' },
    { value: '10', label: 'ตุลาคม (Oct)' },
    { value: '11', label: 'พฤศจิกายน (Nov)' },
    { value: '12', label: 'ธันวาคม (Dec)' },
  ];

  const handleYearChange = (newYear: string) => {
    if (newYear === 'ALL') {
      if (currentMonth === 'ALL') {
        setSelectedMonth('ALL');
      } else {
        setSelectedMonth(`ALL-${currentMonth}`);
      }
    } else if (currentMonth === 'ALL') {
      setSelectedMonth(newYear);
    } else {
      setSelectedMonth(`${newYear}-${currentMonth}`);
    }
  };

  const handleMonthChange = (newMonth: string) => {
    if (newMonth === 'ALL') {
      if (currentYear === 'ALL') {
        setSelectedMonth('ALL');
      } else {
        setSelectedMonth(currentYear);
      }
    } else {
      if (currentYear === 'ALL') {
        setSelectedMonth(`ALL-${newMonth}`);
      } else {
        setSelectedMonth(`${currentYear}-${newMonth}`);
      }
    }
  };

  return (
    <header className="bg-white/95 backdrop-blur-md text-slate-900 border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                  ระบบ SHE Compliance & Safety Dashboard
                </h1>
                <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-0.5 rounded-full border border-emerald-200 font-semibold">
                  v2.5 Thai Standard
                </span>
              </div>
              <p className="text-xs text-slate-500">
                บริหารจัดการความปลอดภัย สุขอนามัย สิ่งแวดล้อม และสถิติตามกฎหมาย
              </p>
            </div>
          </div>

          {/* Quick Metrics Bar & Filter */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            
            {/* Safe Days Badge */}
            <div className="hidden lg:flex items-center space-x-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700">
              <Award className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <div className="flex items-center space-x-1">
                  <span className="text-slate-600 font-medium block text-[10px]">เราทำงานมาแล้ว</span>
                  <span className="text-[9px] text-emerald-700 font-semibold">(นับตั้งแต่ 1 ม.ค. 69 - จนถึงปัจจุบัน)</span>
                </div>
                <div className="flex items-baseline space-x-1">
                  <span className="font-bold text-emerald-700 text-sm">
                    {safeDaysStats.currentSafeDays.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-emerald-800 font-semibold">วัน</span>
                </div>
              </div>
            </div>

            {/* LTI & NLTI Badge */}
            <div className="hidden sm:flex items-center space-x-3 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs">
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                <span className="text-slate-600">หยุดงาน (LTI):</span>
                <span className="font-bold text-rose-600">{totalLTI}</span>
              </div>
              <div className="h-3 w-[1px] bg-slate-300"></div>
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span className="text-slate-600">ไม่หยุดงาน (NLTI):</span>
                <span className="font-bold text-amber-600">{totalNLTI}</span>
              </div>
            </div>

            {/* Separated Filters: Group, Year & Month */}
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/90 p-1 rounded-xl border border-slate-200">
              {/* Work Group Selector Button / Dropdown */}
              {setSelectedGroup && (
                <div className="relative flex items-center bg-white border border-slate-200/80 rounded-lg px-2.5 py-1 shadow-2xs hover:border-purple-400 transition-all max-w-[200px] sm:max-w-[280px]">
                  <Briefcase className="w-4 h-4 text-purple-600 mr-1.5 shrink-0" />
                  <span className="text-[11px] text-slate-500 font-semibold mr-1 hidden sm:inline shrink-0">กลุ่มงาน:</span>
                  <select
                    value={selectedGroup}
                    onChange={(e) => setSelectedGroup(e.target.value)}
                    className="bg-transparent text-xs text-slate-900 font-bold focus:outline-none cursor-pointer pr-1 truncate w-full"
                    title="เลือกกลุ่มงาน"
                  >
                    {groupOptions.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-white text-slate-800 font-medium">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Year Selector Button / Dropdown */}
              <div className="relative flex items-center bg-white border border-slate-200/80 rounded-lg px-2.5 py-1 shadow-2xs hover:border-emerald-400 transition-all">
                <CalendarDays className="w-4 h-4 text-emerald-600 mr-1.5 shrink-0" />
                <span className="text-[11px] text-slate-500 font-semibold mr-1 hidden xs:inline">ปี:</span>
                <select
                  value={currentYear}
                  onChange={(e) => handleYearChange(e.target.value)}
                  className="bg-transparent text-xs text-slate-900 font-bold focus:outline-none cursor-pointer pr-1"
                >
                  {yearOptions.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-white text-slate-800 font-medium">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Month Selector Button / Dropdown */}
              <div className="relative flex items-center bg-white border border-slate-200/80 rounded-lg px-2.5 py-1 shadow-2xs hover:border-emerald-400 transition-all">
                <CalendarRange className="w-4 h-4 text-teal-600 mr-1.5 shrink-0" />
                <span className="text-[11px] text-slate-500 font-semibold mr-1 hidden xs:inline">เดือน:</span>
                <select
                  value={currentMonth}
                  onChange={(e) => handleMonthChange(e.target.value)}
                  className="bg-transparent text-xs text-slate-900 font-bold focus:outline-none cursor-pointer pr-1"
                >
                  {monthOptions.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-white text-slate-800 font-medium">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Export & Sheets button */}
            <button
              onClick={onOpenExportModal}
              className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors shadow-xs cursor-pointer"
              title="ส่งออกข้อมูลไปยัง Google Sheets / CSV"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span className="hidden xs:inline">ส่งออก Google Sheets</span>
            </button>

            {/* Logout Button */}
            {onLogout && (
              <button
                onClick={onLogout}
                className="inline-flex items-center space-x-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                title="ออกจากระบบ"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ออกจากระบบ</span>
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};
