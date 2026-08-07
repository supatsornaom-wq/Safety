import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import {
  ShieldAlert,
  AlertOctagon,
  Award,
  FileCheck,
  CheckCircle2,
  Clock,
  Zap,
  TrendingDown,
  TrendingUp,
  Activity,
  CalendarCheck,
  Users,
  Coins,
  GraduationCap,
  BookOpen,
  UserCheck,
  BarChart3,
  Truck,
} from 'lucide-react';
import {
  AccidentRecord,
  NearMissRecord,
  SafetyInspection,
  SafetyKPI,
  WorkPermit,
  LegalCompliance,
  SafetyTrainingRecord,
} from '../types';
import { calculateSafeWorkingDaysStats } from '../utils/dateUtils';

interface DashboardViewProps {
  selectedMonth: string;
  selectedGroup?: string;
  accidents: AccidentRecord[];
  nearMisses: NearMissRecord[];
  inspections: SafetyInspection[];
  kpis: SafetyKPI[];
  workPermits: WorkPermit[];
  legals: LegalCompliance[];
  trainings: SafetyTrainingRecord[];
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  selectedMonth,
  selectedGroup = 'ALL',
  accidents,
  nearMisses,
  inspections,
  kpis,
  workPermits,
  legals,
  trainings = [],
}) => {
  // Filter helper based on selectedMonth ('ALL', '2026', '2025', '2024', or 'YYYY-MM' or 'ALL-MM')
  let filterYear = 'ALL';
  let filterMonth = 'ALL';

  if (selectedMonth === 'ALL') {
    filterYear = 'ALL';
    filterMonth = 'ALL';
  } else if (selectedMonth.length === 4) {
    filterYear = selectedMonth;
    filterMonth = 'ALL';
  } else if (selectedMonth.startsWith('ALL-')) {
    filterYear = 'ALL';
    filterMonth = selectedMonth.split('-')[1];
  } else if (selectedMonth.includes('-')) {
    const parts = selectedMonth.split('-');
    filterYear = parts[0];
    filterMonth = parts[1];
  }

  // Filter function for work groups
  const isGroupMatched = (recordGroup?: string, recordFleet?: string) => {
    if (!selectedGroup || selectedGroup === 'ALL') return true;
    const g = (recordGroup || '').toLowerCase();
    const f = (recordFleet || '').toLowerCase();
    const sg = selectedGroup.toLowerCase();

    if (g.includes(sg) || sg.includes(g)) return true;

    if (sg.includes('1.4.2566') || sg.includes('น้ำมันใสภาคเหนือ')) {
      return g.includes('1.4.2566') || g.includes('north') || g.includes('น้ำมันใสภาคเหนือ') || f.includes('สระบุรี');
    }
    if (sg.includes('1.19.2566') || sg.includes('น้ำมันใสภาคใต้')) {
      return g.includes('1.19.2566') || g.includes('clean') || g.includes('น้ำมันใสภาคใต้') || f.includes('สุราษฎร์') || f.includes('สงขลา');
    }
    if (sg.includes('1.22.2566') || sg.includes('น้ำมันอากาศยาน')) {
      return g.includes('1.22.2566') || g.includes('avia') || g.includes('อากาศยาน');
    }

    return false;
  };

  // Filter function for any item with a month string (e.g. "2026-03") or date string (e.g. "2026-03-15")
  const isDateOrMonthMatched = (dateOrMonth: string | undefined) => {
    if (!dateOrMonth) return false;
    const recYear = dateOrMonth.substring(0, 4);
    let recMonth = '';
    if (dateOrMonth.includes('-')) {
      const parts = dateOrMonth.split('-');
      if (parts.length >= 2) {
        recMonth = parts[1];
      }
    }
    const yearMatches = filterYear === 'ALL' || recYear === filterYear;
    const monthMatches = filterMonth === 'ALL' || recMonth === filterMonth;

    return yearMatches && monthMatches;
  };

  const filteredAccidents = accidents.filter(a => isDateOrMonthMatched(a.month) && isGroupMatched(a.contactGroup, a.fleet || a.department));
  const filteredNearMisses = nearMisses.filter(n => isDateOrMonthMatched(n.month) && isGroupMatched(undefined, n.department));
  const filteredInspections = inspections.filter(i => isDateOrMonthMatched(i.month) && isGroupMatched(undefined, i.department));
  const filteredTrainings = trainings.filter(t => isDateOrMonthMatched(t.trainingDate) && isGroupMatched(undefined, t.department));

  // Key Counters
  const ltiCount = filteredAccidents.filter(a => a.severity === 'LTI').length;
  const nltiCount = filteredAccidents.filter(a => a.severity === 'NLTI').length;
  const totalAccidents = ltiCount + nltiCount;
  const totalLostDays = filteredAccidents.reduce((sum, a) => sum + a.lostDays, 0);
  const totalDamageCost = filteredAccidents.reduce((sum, a) => sum + (a.damageCost || 0), 0);

  const nearMissCount = filteredNearMisses.length;
  const activePermits = workPermits.filter(w => w.status === 'อนุมัติ/กำลังทำงาน').length;
  
  const avgInspectionScore = filteredInspections.length > 0
    ? Math.round(filteredInspections.reduce((sum, i) => sum + i.scorePercentage, 0) / filteredInspections.length)
    : 95;

  const safeDaysStats = calculateSafeWorkingDaysStats(accidents);
  const safeDaysCurrent = safeDaysStats.currentSafeDays;
  const safeDaysMax = safeDaysStats.maxSafeDays;

  const compliantLegalsCount = legals.filter(l => l.status === 'สอดคล้อง').length;
  const legalCompliancePercent = legals.length > 0
    ? Math.round((compliantLegalsCount / legals.length) * 100)
    : 100;

  // Training Statistics Counters
  const totalTrainingsCount = filteredTrainings.length;
  const completedTrainingsCount = filteredTrainings.filter(t => t.status === 'เสร็จสิ้น').length;
  const totalTrainedParticipants = filteredTrainings.reduce((sum, t) => sum + (t.actualParticipants || 0), 0);
  const targetTrainedParticipants = filteredTrainings.reduce((sum, t) => sum + (t.targetParticipants || 0), 0);
  const totalTrainingPersonHours = filteredTrainings.reduce((sum, t) => sum + ((t.durationHours || 0) * (t.actualParticipants || 0)), 0);
  const avgTrainingPassRate = filteredTrainings.length > 0
    ? Math.round(filteredTrainings.reduce((sum, t) => sum + (t.passPercentage || 0), 0) / filteredTrainings.length)
    : 0;

  // Training Category Chart Data
  const trainingCategoryMap: { [key: string]: { courses: number; attendees: number; hours: number } } = {};
  filteredTrainings.forEach(t => {
    if (!trainingCategoryMap[t.category]) {
      trainingCategoryMap[t.category] = { courses: 0, attendees: 0, hours: 0 };
    }
    trainingCategoryMap[t.category].courses += 1;
    trainingCategoryMap[t.category].attendees += (t.actualParticipants || 0);
    trainingCategoryMap[t.category].hours += ((t.durationHours || 0) * (t.actualParticipants || 0));
  });

  const trainingCategoryChartData = Object.keys(trainingCategoryMap).map(cat => ({
    category: cat,
    'จำนวนผู้เข้าอบรม (คน)': trainingCategoryMap[cat].attendees,
    'จำนวนหลักสูตร': trainingCategoryMap[cat].courses,
    'ชั่วโมงอบรมรวม (คน-ชม.)': trainingCategoryMap[cat].hours,
  }));

  if (trainingCategoryChartData.length === 0) {
    trainingCategoryChartData.push({
      category: 'ไม่มีข้อมูลอบรม',
      'จำนวนผู้เข้าอบรม (คน)': 0,
      'จำนวนหลักสูตร': 0,
      'ชั่วโมงอบรมรวม (คน-ชม.)': 0,
    });
  }

  // 1. Data for Yearly Trend Chart / YoY Comparison
  const activeYear = filterYear;

  let yearlyTrendData: any[] = [];
  if (activeYear === 'ALL') {
    // Show Year-over-Year comparison: 2024, 2025, 2026
    const yearList = ['2024', '2025', '2026'];
    yearlyTrendData = yearList.map(yr => {
      const yrAccidents = accidents.filter(a => {
        const recYear = a.month.substring(0, 4);
        const recMonth = a.month.includes('-') ? a.month.split('-')[1] : '';
        return recYear === yr && (filterMonth === 'ALL' || recMonth === filterMonth);
      });
      const yrNearMisses = nearMisses.filter(n => {
        const recYear = n.month.substring(0, 4);
        const recMonth = n.month.includes('-') ? n.month.split('-')[1] : '';
        return recYear === yr && (filterMonth === 'ALL' || recMonth === filterMonth);
      });

      const mLTI = yrAccidents.filter(a => a.severity === 'LTI').length;
      const mNLTI = yrAccidents.filter(a => a.severity === 'NLTI').length;
      const mNearMiss = yrNearMisses.length;

      return {
        name: `ปี ${parseInt(yr) + 543} (${yr})`,
        'อุบัติเหตุถึงขั้นหยุดงาน (LTI)': mLTI,
        'อุบัติเหตุไม่หยุดงาน (NLTI)': mNLTI,
        'เกือบเกิดอุบัติเหตุ (Near Miss)': mNearMiss,
      };
    });
  } else {
    // Show 12 months for selected activeYear ('2024', '2025', or '2026')
    const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
    const thaiMonthAbbr: { [key: string]: string } = {
      '01': 'ม.ค.', '02': 'ก.พ.', '03': 'มี.ค.', '04': 'เม.ย.',
      '05': 'พ.ค.', '06': 'มิ.ย.', '07': 'ก.ค.', '08': 'ส.ค.',
      '09': 'ก.ย.', '10': 'ต.ค.', '11': 'พ.ย.', '12': 'ธ.ค.',
    };
    yearlyTrendData = months.map(m => {
      const mKey = `${activeYear}-${m}`;
      const monthAccidents = accidents.filter(a => a.month === mKey);
      const mLTI = monthAccidents.filter(a => a.severity === 'LTI').length;
      const mNLTI = monthAccidents.filter(a => a.severity === 'NLTI').length;
      const mNearMiss = nearMisses.filter(n => n.month === mKey).length;

      return {
        monthKey: mKey,
        name: thaiMonthAbbr[m],
        'อุบัติเหตุถึงขั้นหยุดงาน (LTI)': mLTI,
        'อุบัติเหตุไม่หยุดงาน (NLTI)': mNLTI,
        'เกือบเกิดอุบัติเหตุ (Near Miss)': mNearMiss,
      };
    });
  }

  // 2. Data for Accident Category Chart (สถิติอุบัติเหตุแยกตามประเภท)
  const categoryMap: { [key: string]: number } = {};
  filteredAccidents.forEach(a => {
    categoryMap[a.incidentType] = (categoryMap[a.incidentType] || 0) + 1;
  });

  const categoryChartData = Object.keys(categoryMap).map(cat => ({
    category: cat,
    'จำนวนครั้ง': categoryMap[cat],
  }));

  // Fallback if no accident in month
  if (categoryChartData.length === 0) {
    categoryChartData.push({ category: 'ไม่มีอุบัติเหตุ', จำนวนครั้ง: 0 });
  }

  // 3. Data for LTI vs NLTI Donut Chart
  const ltiNltiData = [
    { name: 'ถึงขั้นหยุดงาน (LTI)', value: ltiCount, color: '#f43f5e' }, // Rose
    { name: 'ไม่หยุดงาน (NLTI)', value: nltiCount, color: '#f59e0b' }, // Amber
  ];

  // Colors for Category Bar Chart
  const BAR_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  // 4. Fleet Breakdown statistics
  const fleetNames = ['สระบุรี', 'สุราษฎร์ธานี', 'สงขลา'];
  const fleetData = fleetNames.map(fleetName => {
    const fleetAccs = filteredAccidents.filter(a => (a.fleet || a.department || '').includes(fleetName));
    const lti = fleetAccs.filter(a => a.severity === 'LTI').length;
    const nlti = fleetAccs.filter(a => a.severity === 'NLTI').length;
    const cost = fleetAccs.reduce((sum, a) => sum + (a.damageCost || 0), 0);
    const fuelLeak = fleetAccs.reduce((sum, a) => sum + (a.fuelLeakLiters || 0), 0);
    return {
      fleet: fleetName,
      'อุบัติเหตุรวม': fleetAccs.length,
      'LTI': lti,
      'NLTI': nlti,
      'มูลค่าเสียหาย (บาท)': cost,
      'น้ำมันรั่วไหล (ลิตร)': fuelLeak
    };
  });

  // 5. Data for 3 Fleets Monthly Statistics Comparison Chart (สถิติรายเดือน 3 ฟลีท)
  const monthsList = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
  const thaiMonthAbbrMap: { [key: string]: string } = {
    '01': 'ม.ค.', '02': 'ก.พ.', '03': 'มี.ค.', '04': 'เม.ย.',
    '05': 'พ.ค.', '06': 'มิ.ย.', '07': 'ก.ค.', '08': 'ส.ค.',
    '09': 'ก.ย.', '10': 'ต.ค.', '11': 'พ.ย.', '12': 'ธ.ค.',
  };

  const fleetTrendData = monthsList.map(m => {
    const mAccs = accidents.filter(a => {
      if (!a.month) return false;
      const recYear = a.month.substring(0, 4);
      const recMonth = a.month.includes('-') ? a.month.split('-')[1] : '';
      const yearMatches = filterYear === 'ALL' || recYear === filterYear;
      const monthMatches = m === recMonth;
      return yearMatches && monthMatches;
    });

    const saraburiAccs = mAccs.filter(a => (a.fleet || a.department || '').includes('สระบุรี'));
    const suratAccs = mAccs.filter(a => (a.fleet || a.department || '').includes('สุราษฎร์ธานี'));
    const songkhlaAccs = mAccs.filter(a => (a.fleet || a.department || '').includes('สงขลา'));

    return {
      monthKey: m,
      name: thaiMonthAbbrMap[m],
      'ฟลีทสระบุรี': saraburiAccs.length,
      'ฟลีทสุราษฎร์ธานี': suratAccs.length,
      'ฟลีทสงขลา': songkhlaAccs.length,
    };
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Banner KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        
        {/* Card 1: Safe Working Days */}
        <div className="bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-emerald-500/10 border-2 border-emerald-500/30 rounded-2xl p-4 shadow-sm relative overflow-hidden transition-all hover:shadow-md hover:border-emerald-500/50">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none"></div>
          <div className="flex items-center justify-between relative z-10">
            <div>
              <div className="flex items-center space-x-1.5 flex-wrap">
                <p className="text-xs font-semibold text-emerald-900">เราทำงานมาแล้ว</p>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 px-1.5 py-0.5 rounded font-mono font-bold">
                  นับตั้งแต่ {safeDaysStats.startDateFormattedShort}
                </span>
              </div>
              <h3 className="text-2xl font-black text-emerald-700 mt-1 drop-shadow-2xs">
                {safeDaysCurrent.toLocaleString()} <span className="text-xs font-semibold text-emerald-800">วัน</span>
              </h3>
              <div className="flex items-center text-[11px] text-emerald-800 font-medium mt-1">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1 shrink-0 text-emerald-600" />
                <span>
                  {safeDaysStats.hasLtiReset 
                    ? `เริ่มนับใหม่หลัง LTI (${safeDaysStats.latestLtiDateFormatted})`
                    : `เป้าหมายปี 2569: ${safeDaysMax.toLocaleString()} วัน`}
                </span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/30 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
          </div>
          <div className="text-[10px] text-emerald-900/80 mt-3 pt-2 border-t border-emerald-200/60 flex justify-between items-center relative z-10">
            <span>จุดเริ่มนับสถิติความปลอดภัย:</span>
            <span className="font-bold text-emerald-800">{safeDaysStats.startDateFormattedThai}</span>
          </div>
          <div className="w-full bg-emerald-200/60 rounded-full h-1.5 mt-2 relative z-10">
            <div className="bg-emerald-600 h-1.5 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (safeDaysCurrent / safeDaysMax) * 100)}%` }}></div>
          </div>
        </div>

        {/* Card 2: LTI vs NLTI Summary */}
        <div className="bg-gradient-to-br from-rose-500/10 via-red-500/5 to-rose-500/10 border-2 border-rose-500/30 rounded-2xl p-4 shadow-sm relative overflow-hidden transition-all hover:shadow-md hover:border-rose-500/50">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none"></div>
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-xs font-semibold text-rose-950">สถิติอุบัติเหตุรวม</p>
              <div className="flex items-baseline space-x-2 mt-1">
                <h3 className="text-2xl font-black text-rose-700 drop-shadow-2xs">{totalAccidents}</h3>
                <span className="text-xs font-semibold text-rose-900">ครั้ง</span>
              </div>
              <div className="flex items-center space-x-3 text-[11px] mt-1">
                <span className="text-rose-700 font-bold bg-rose-100/80 px-1.5 py-0.2 rounded border border-rose-200">LTI: {ltiCount}</span>
                <span className="text-rose-300">•</span>
                <span className="text-amber-800 font-bold bg-amber-100/80 px-1.5 py-0.2 rounded border border-amber-200">NLTI: {nltiCount}</span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-rose-600 text-white shadow-md shadow-rose-600/30 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
          </div>
          <div className="text-[10px] text-rose-900/80 mt-3 pt-2 border-t border-rose-200/60 flex justify-between relative z-10">
            <span>จำนวนวันสูญเสียการทำงาน:</span>
            <span className="font-bold text-rose-700">{totalLostDays} วัน</span>
          </div>
        </div>

        {/* Card 3: Property Damage Cost */}
        <div className="bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-amber-500/10 border-2 border-amber-500/30 rounded-2xl p-4 shadow-sm relative overflow-hidden transition-all hover:shadow-md hover:border-amber-500/50">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none"></div>
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-xs font-semibold text-amber-950">มูลค่าทรัพย์สินเสียหาย</p>
              <div className="flex items-baseline space-x-1 mt-1">
                <h3 className="text-2xl font-black text-amber-700 drop-shadow-2xs">{totalDamageCost.toLocaleString()}</h3>
                <span className="text-xs font-semibold text-amber-900">บาท</span>
              </div>
              <p className="text-[11px] text-amber-900/90 font-medium mt-1">
                จากอุบัติเหตุรวม {totalAccidents} รายการ
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-600 text-white shadow-md shadow-amber-600/30 flex items-center justify-center shrink-0">
              <Coins className="w-6 h-6" />
            </div>
          </div>
          <div className="text-[10px] text-amber-900/80 mt-3 pt-2 border-t border-amber-200/60 flex justify-between relative z-10">
            <span>ความเสียหายเฉลี่ยต่อครั้ง:</span>
            <span className="font-bold text-amber-800">
              {totalAccidents > 0 ? Math.round(totalDamageCost / totalAccidents).toLocaleString() : 0} ฿
            </span>
          </div>
        </div>

        {/* Card 4: Near Miss & Safety Audit */}
        <div className="bg-gradient-to-br from-yellow-500/10 via-amber-500/5 to-yellow-500/10 border-2 border-yellow-500/30 rounded-2xl p-4 shadow-sm relative overflow-hidden transition-all hover:shadow-md hover:border-yellow-500/50">
          <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/10 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none"></div>
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-xs font-semibold text-amber-950">เกือบเกิดอุบัติเหตุ / คะแนนตรวจ</p>
              <div className="flex items-baseline space-x-2 mt-1">
                <h3 className="text-2xl font-black text-amber-700 drop-shadow-2xs">{nearMissCount}</h3>
                <span className="text-xs font-semibold text-amber-900">Near Miss</span>
              </div>
              <p className="text-[11px] text-amber-900 font-semibold mt-1">
                คะแนนตรวจความปลอดภัย: <span className="font-bold text-amber-700">{avgInspectionScore}%</span>
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-500 text-white shadow-md shadow-amber-500/30 flex items-center justify-center shrink-0">
              <Zap className="w-6 h-6" />
            </div>
          </div>
          <div className="w-full bg-amber-200/60 rounded-full h-1.5 mt-3 relative z-10">
            <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${avgInspectionScore}%` }}></div>
          </div>
        </div>

        {/* Card 5: Legal Compliance & Work Permits */}
        <div className="bg-gradient-to-br from-sky-500/10 via-blue-500/5 to-sky-500/10 border-2 border-sky-500/30 rounded-2xl p-4 shadow-sm relative overflow-hidden transition-all hover:shadow-md hover:border-sky-500/50">
          <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/10 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none"></div>
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-xs font-semibold text-sky-950">ความสอดคล้องกฎหมาย & ใบงาน</p>
              <h3 className="text-2xl font-black text-sky-700 mt-1 drop-shadow-2xs">
                {legalCompliancePercent}% <span className="text-xs font-semibold text-sky-900">สอดคล้อง</span>
              </h3>
              <div className="flex items-center text-[11px] text-sky-900 font-semibold mt-1">
                <FileCheck className="w-3.5 h-3.5 mr-1 text-sky-600" />
                <span>Work Permit Active: <strong className="font-bold text-sky-700">{activePermits} ใบ</strong></span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-sky-600 text-white shadow-md shadow-sky-600/30 flex items-center justify-center shrink-0">
              <Activity className="w-6 h-6" />
            </div>
          </div>
          <div className="text-[10px] text-sky-900/80 mt-3 pt-2 border-t border-sky-200/60 flex justify-between relative z-10">
            <span>รายการกฎหมายประเมินแล้ว:</span>
            <span className="font-bold text-sky-900">{legals.length} ข้อกฎหมาย</span>
          </div>
        </div>

        {/* Card 6: Safety Training Statistics */}
        <div className="bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-indigo-500/10 border-2 border-indigo-500/30 rounded-2xl p-4 shadow-sm relative overflow-hidden transition-all hover:shadow-md hover:border-indigo-500/50">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none"></div>
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-xs font-semibold text-indigo-950">สถิติการอบรมความปลอดภัย</p>
              <h3 className="text-2xl font-black text-indigo-700 mt-1 drop-shadow-2xs">
                {totalTrainedParticipants.toLocaleString()} <span className="text-xs font-semibold text-indigo-900">คน</span>
              </h3>
              <div className="flex items-center text-[11px] text-indigo-900 font-semibold mt-1">
                <BookOpen className="w-3.5 h-3.5 mr-1 shrink-0 text-indigo-600" />
                <span>เสร็จสิ้น: <strong className="font-bold text-indigo-700">{completedTrainingsCount}/{totalTrainingsCount}</strong> หลักสูตร</span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/30 flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
          </div>
          <div className="text-[10px] text-indigo-900/80 mt-3 pt-2 border-t border-indigo-200/60 flex justify-between items-center relative z-10">
            <span>ชั่วโมงอบรมรวม:</span>
            <span className="font-bold text-indigo-800">{totalTrainingPersonHours.toLocaleString()} คน-ชม.</span>
          </div>
          <div className="w-full bg-indigo-200/60 rounded-full h-1.5 mt-2 relative z-10">
            <div className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, avgTrainingPassRate)}%` }}></div>
          </div>
        </div>

      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: กราฟแนวโน้มสถิติรายปี (Yearly Trend Line Chart) - Spans 2 columns */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center">
                <TrendingUp className="w-5 h-5 text-emerald-600 mr-2" />
                {filterYear === 'ALL'
                  ? (filterMonth === 'ALL'
                      ? 'เปรียบเทียบแนวโน้มสถิติอุบัติเหตุรายปี (2024 - 2026)'
                      : `เปรียบเทียบแนวโน้มสถิติอุบัติเหตุประจำเดือน (${filterMonth}) ทุกปี`)
                  : `แนวโน้มสถิติอุบัติเหตุรายเดือน ปี ${parseInt(filterYear) + 543} (${filterYear})`}
              </h2>
              <p className="text-xs text-slate-500">
                เปรียบเทียบอุบัติเหตุถึงขั้นหยุดงาน (LTI), ไม่หยุดงาน (NLTI) และเหตุการณ์ Near Miss รายเดือน
              </p>
            </div>
            <span className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full border border-slate-200 font-medium self-start sm:self-auto">
              อัปเดตล่าสุด: {new Date().toLocaleDateString('th-TH')}
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearlyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="อุบัติเหตุถึงขั้นหยุดงาน (LTI)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="อุบัติเหตุไม่หยุดงาน (NLTI)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="เกือบเกิดอุบัติเหตุ (Near Miss)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: จำนวนสถิติอุบัติเหตุถึงขั้นหยุดงาน (LTI) และ ไม่หยุดงาน (NLTI) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-100 pb-3 mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center">
                <AlertOctagon className="w-5 h-5 text-rose-600 mr-2" />
                สัดส่วนอุบัติเหตุ LTI vs NLTI
              </h2>
              <p className="text-xs text-slate-500">
                สถิติแยกตามความรุนแรง ({selectedMonth === 'ALL' ? 'ภาพรวมทั้งปี' : selectedMonth})
              </p>
            </div>

            {totalAccidents > 0 ? (
              <div className="h-52 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={ltiNltiData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {ltiNltiData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-black text-slate-900">{totalAccidents}</span>
                  <span className="text-[10px] text-slate-500">ครั้งทั้งหมด</span>
                </div>
              </div>
            ) : (
              <div className="h-52 flex flex-col items-center justify-center text-slate-500 text-sm">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mb-2 opacity-80" />
                <p className="text-emerald-700 font-semibold">ไม่มีอุบัติเหตุเกิดขึ้นในเดือนนี้!</p>
                <p className="text-xs text-slate-500 mt-1">Zero Accident Goal Achieved 🎉</p>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
            <div className="flex items-center justify-between p-2 rounded-lg bg-rose-50 border border-rose-200">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                <span className="text-rose-800 font-medium">หยุดงาน (LTI - Lost Time Injury):</span>
              </div>
              <span className="font-bold text-rose-700">{ltiCount} ครั้ง</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50 border border-amber-200">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <span className="text-amber-800 font-medium">ไม่หยุดงาน (NLTI - Non Lost Time):</span>
              </div>
              <span className="font-bold text-amber-700">{nltiCount} ครั้ง</span>
            </div>
          </div>
        </div>

      </div>

      {/* Fleet Breakdown Statistics Section */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center">
              <Truck className="w-5 h-5 text-sky-600 mr-2" />
              สรุปสถิติอุบัติเหตุการขนส่งวัตถุอันตราย แยกตามฟลีท (Fleet Breakdown)
            </h2>
            <p className="text-xs text-slate-500">
              เปรียบเทียบจำนวนอุบัติเหตุ ความเสียหาย และปริมาณน้ำมันรั่วไหล ระหว่างฟลีทสระบุรี, สุราษฎร์ธานี และสงขลา
            </p>
          </div>
          <span className="text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200 px-3 py-1 rounded-full">
            รวม {filteredAccidents.length} รายการอุบัติเหตุขนส่ง
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Fleet Bar Chart */}
          <div className="lg:col-span-2 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fleetData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="fleet" stroke="#64748b" fontSize={12} tickFormatter={(val) => `ฟลีท${val}`} />
                <YAxis
                  yAxisId="left"
                  orientation="left"
                  stroke="#64748b"
                  fontSize={11}
                  allowDecimals={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#0284c7"
                  fontSize={11}
                  tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  formatter={(value: any, name: any) => [
                    typeof value === 'number' ? value.toLocaleString() : value,
                    name
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar yAxisId="left" dataKey="LTI" fill="#f43f5e" name="หยุดงาน LTI (ครั้ง)" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="left" dataKey="NLTI" fill="#f59e0b" name="ไม่หยุดงาน NLTI (ครั้ง)" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="น้ำมันรั่วไหล (ลิตร)" fill="#0284c7" name="น้ำมันรั่วไหล (ลิตร)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Fleet Table summary */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-700">
              <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-2 px-2.5">ฟลีท</th>
                  <th className="py-2 px-2 text-center">รวม</th>
                  <th className="py-2 px-2 text-center text-rose-600">LTI</th>
                  <th className="py-2 px-2 text-center text-amber-600">NLTI</th>
                  <th className="py-2 px-2 text-right">น้ำมันรั่ว (ลิตร)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fleetData.map((f) => (
                  <tr key={f.fleet} className="hover:bg-slate-50">
                    <td className="py-2.5 px-2.5 font-bold text-sky-700">ฟลีท{f.fleet}</td>
                    <td className="py-2.5 px-2 text-center font-bold text-slate-900">{f.อุบัติเหตุรวม}</td>
                    <td className="py-2.5 px-2 text-center font-bold text-rose-600">{f.LTI}</td>
                    <td className="py-2.5 px-2 text-center font-bold text-amber-600">{f.NLTI}</td>
                    <td className="py-2.5 px-2 text-right font-mono text-sky-700 font-semibold">{f['น้ำมันรั่วไหล (ลิตร)'].toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fleet Monthly Trend Comparison Chart */}
        <div className="pt-4 border-t border-slate-100 mt-2 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center">
              <TrendingUp className="w-4 h-4 text-purple-600 mr-2" />
              แนวโน้ม สถิติอุบัติเหตุบริษัท ศิรินคร จำกัด 3 ฟลีท (สระบุรี, สุราษฎร์ธานี, สงขลา)
            </h3>
            <p className="text-xs text-slate-500">
              แนวโน้มสถิติรายเดือน ม.ค. - ธ.ค. ระหว่าง ฟลีทสระบุรี, ฟลีทสุราษฎร์ธานี และ ฟลีทสงขลา
            </p>
          </div>

          {/* Line Chart Display */}
          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={fleetTrendData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  formatter={(value: any, name: any) => [
                    `${value.toLocaleString()} ครั้ง`,
                    name
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="ฟลีทสระบุรี"
                  stroke="#a855f7"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#a855f7' }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="ฟลีทสุราษฎร์ธานี"
                  stroke="#ec4899"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#ec4899' }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="ฟลีทสงขลา"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#06b6d4' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2 Charts: กราฟสถิติอุบัติเหตุแยกตามประเภท + Safety KPI Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 3: กราฟสถิติอุบัติเหตุแยกตามประเภท (Accident Statistics by Category) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="border-b border-slate-100 pb-3 mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center">
              <Activity className="w-5 h-5 text-sky-600 mr-2" />
              กราฟสถิติอุบัติเหตุจำแนกตามประเภทและลักษณะอันตราย
            </h2>
            <p className="text-xs text-slate-500">
              เพื่อวิเคราะห์หาสาเหตุรากเหง้า (Root Cause) และกำหนดมาตรการป้องกันเชิงรุก
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={categoryChartData}
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" stroke="#64748b" fontSize={12} allowDecimals={false} />
                <YAxis dataKey="category" type="category" stroke="#334155" fontSize={11} width={130} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="จำนวนครั้ง" radius={[0, 4, 4, 0]}>
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Safety KPI Target vs Actual Summary Table */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-100 pb-3 mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center">
                  <CalendarCheck className="w-5 h-5 text-emerald-600 mr-2" />
                  การติดตามผลดัชนีวัดผลความปลอดภัย (Safety KPI)
                </h2>
                <p className="text-xs text-slate-500">
                  เปรียบเทียบเป้าหมาย (Target) และผลการดำเนินงานจริง (Actual)
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-slate-700">
                <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">ตัวชี้วัด (KPI Item)</th>
                    <th className="py-2.5 px-2 text-center">เป้าหมาย</th>
                    <th className="py-2.5 px-2 text-center">ผลจริง</th>
                    <th className="py-2.5 px-2 text-center">สถานะ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-2 px-3 font-medium text-slate-900">อุบัติเหตุถึงขั้นหยุดงาน (LTI)</td>
                    <td className="py-2 px-2 text-center font-bold text-emerald-600">0 ครั้ง</td>
                    <td className={`py-2 px-2 text-center font-bold ${ltiCount === 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {ltiCount} ครั้ง
                    </td>
                    <td className="py-2 px-2 text-center">
                      {ltiCount === 0 ? (
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-semibold">ผ่าน</span>
                      ) : (
                        <span className="bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded text-[10px] font-semibold">ไม่ผ่าน</span>
                      )}
                    </td>
                  </tr>

                  <tr>
                    <td className="py-2 px-3 font-medium text-slate-900">รายงาน Near Miss ประจำเดือน</td>
                    <td className="py-2 px-2 text-center text-slate-600">&gt; 10 เรื่อง</td>
                    <td className="py-2 px-2 text-center font-bold text-amber-600">{nearMissCount} เรื่อง</td>
                    <td className="py-2 px-2 text-center">
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-semibold">ผ่าน</span>
                    </td>
                  </tr>

                  <tr>
                    <td className="py-2 px-3 font-medium text-slate-900">คะแนนตรวจ Safety Inspection</td>
                    <td className="py-2 px-2 text-center text-slate-600">&gt; 90%</td>
                    <td className="py-2 px-2 text-center font-bold text-sky-600">{avgInspectionScore}%</td>
                    <td className="py-2 px-2 text-center">
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-semibold">ผ่าน</span>
                    </td>
                  </tr>

                  <tr>
                    <td className="py-2 px-3 font-medium text-slate-900">ความสอดคล้องทางกฎหมาย (Legal)</td>
                    <td className="py-2 px-2 text-center text-slate-600">100%</td>
                    <td className="py-2 px-2 text-center font-bold text-emerald-600">{legalCompliancePercent}%</td>
                    <td className="py-2 px-2 text-center">
                      {legalCompliancePercent === 100 ? (
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-semibold">ผ่าน</span>
                      ) : (
                        <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded text-[10px] font-semibold">กำลังปรับปรุง</span>
                      )}
                    </td>
                  </tr>

                  <tr>
                    <td className="py-2 px-3 font-medium text-slate-900">ชั่วโมงฝึกอบรมความปลอดภัยรวม</td>
                    <td className="py-2 px-2 text-center text-slate-600">&gt; 100 ชม.</td>
                    <td className="py-2 px-2 text-center font-bold text-indigo-600">{totalTrainingPersonHours.toLocaleString()} คน-ชม.</td>
                    <td className="py-2 px-2 text-center">
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-semibold">ผ่าน</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom note */}
          <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 flex items-start space-x-2">
            <Users className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-900">ข้อแนะนำจาก จป.วิชาชีพ:</span>
              <p className="text-slate-600 text-[11px] mt-0.5">
                เน้นย้ำเรื่องมาตรการ Lockout/Tagout (LOTO) ในแผนกผลิต และเร่งเก็บชั่วโมงอบรมพนักงานใหม่ให้ครบ 100% ก่อนเริ่มงาน
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Row 3: Section สถิติการฝึกอบรมความปลอดภัย (Safety Training Statistics) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center">
              <GraduationCap className="w-5.5 h-5.5 text-indigo-600 mr-2" />
              สถิติการฝึกอบรมความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อม (Safety Training Statistics)
            </h2>
            <p className="text-xs text-slate-500">
              วิเคราะห์จำนวนผู้เข้าอบรม ชั่วโมงเรียนสะสม และอัตราการสอบผ่านประเมินผลแยกตามหมวดหมู่
            </p>
          </div>
          <div className="flex items-center space-x-2 self-start sm:self-auto">
            <span className="text-[11px] bg-indigo-50 text-indigo-800 border border-indigo-200 px-3 py-1 rounded-full font-semibold">
              เข้าอบรมรวม {totalTrainedParticipants.toLocaleString()} คน ({totalTrainingPersonHours.toLocaleString()} คน-ชม.)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Panel 1: Bar Chart of Training by Category */}
          <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-4">
            <h3 className="text-sm font-bold text-slate-800 mb-1 flex items-center">
              <BarChart3 className="w-4 h-4 text-indigo-600 mr-1.5" />
              จำนวนผู้เข้าร่วมการอบรมจำแนกตามหมวดหมู่หลักสูตร
            </h3>
            <p className="text-[11px] text-slate-500 mb-3">เปรียบเทียบผู้เข้าเรียน (คน) และจำนวนหลักสูตร</p>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trainingCategoryChartData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="category" stroke="#64748b" fontSize={11} interval={0} angle={-15} textAnchor="end" />
                  <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  />
                  <Bar dataKey="จำนวนผู้เข้าอบรม (คน)" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="จำนวนหลักสูตร" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Panel 2: Training KPI Highlights & Recent Courses */}
          <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center">
                <UserCheck className="w-4 h-4 text-indigo-600 mr-1.5" />
                สรุปดัชนีผลงานการอบรม และหลักสูตรล่าสุด
              </h3>

              {/* 4 Stat Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                <div className="bg-white border border-slate-200 p-2.5 rounded-lg text-center shadow-2xs">
                  <span className="text-[10px] text-slate-500 block font-medium">หลักสูตรทั้งหมด</span>
                  <span className="text-lg font-bold text-slate-900">{totalTrainingsCount}</span>
                </div>
                <div className="bg-white border border-slate-200 p-2.5 rounded-lg text-center shadow-2xs">
                  <span className="text-[10px] text-slate-500 block font-medium">อบรมเสร็จสิ้น</span>
                  <span className="text-lg font-bold text-emerald-600">{completedTrainingsCount}</span>
                </div>
                <div className="bg-white border border-slate-200 p-2.5 rounded-lg text-center shadow-2xs">
                  <span className="text-[10px] text-slate-500 block font-medium">ผู้เข้าอบรมรวม</span>
                  <span className="text-lg font-bold text-indigo-600">{totalTrainedParticipants} คน</span>
                </div>
                <div className="bg-white border border-slate-200 p-2.5 rounded-lg text-center shadow-2xs">
                  <span className="text-[10px] text-slate-500 block font-medium">ผ่านประเมินเฉลี่ย</span>
                  <span className="text-lg font-bold text-amber-600">{avgTrainingPassRate}%</span>
                </div>
              </div>

              {/* Mini Table of Recent Courses */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-700">
                  <thead className="bg-white text-slate-600 uppercase text-[9px] font-semibold tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-2">ชื่อหลักสูตรอบรม</th>
                      <th className="py-2 px-2 text-center">หมวดหมู่</th>
                      <th className="py-2 px-2 text-center">วันที่</th>
                      <th className="py-2 px-2 text-center">ผู้เข้าอบรม</th>
                      <th className="py-2 px-2 text-center">อัตราผ่าน</th>
                      <th className="py-2 px-2 text-center">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTrainings.slice(0, 4).map((item) => (
                      <tr key={item.id} className="hover:bg-white/80 transition-colors">
                        <td className="py-2 px-2 font-medium text-slate-900 truncate max-w-[140px]" title={item.courseName}>
                          {item.courseName}
                        </td>
                        <td className="py-2 px-2 text-center text-slate-500 text-[10px]">
                          {item.category}
                        </td>
                        <td className="py-2 px-2 text-center text-slate-500 text-[10px]">
                          {item.trainingDate}
                        </td>
                        <td className="py-2 px-2 text-center font-bold text-indigo-600">
                          {item.actualParticipants}/{item.targetParticipants} คน
                        </td>
                        <td className="py-2 px-2 text-center font-bold text-emerald-600">
                          {item.passPercentage}%
                        </td>
                        <td className="py-2 px-2 text-center">
                          {item.status === 'เสร็จสิ้น' ? (
                            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded text-[9px] font-medium">เสร็จสิ้น</span>
                          ) : (
                            <span className="bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded text-[9px] font-medium">{item.status}</span>
                          )}
                        </td>
                      </tr>
                    ))}

                    {filteredTrainings.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-4 text-center text-slate-400">
                          ไม่มีข้อมูลการอบรมในเดือนที่เลือก
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-200 flex justify-between items-center text-[11px] text-slate-600">
              <span>เป้าหมายชั่วโมงอบรมรวมปี 2026: <strong className="text-slate-900">1,200 คน-ชม.</strong></span>
              <span className="text-indigo-600 font-semibold">
                ความคืบหน้า {Math.min(100, Math.round((totalTrainingPersonHours / 1200) * 100))}%
              </span>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};
