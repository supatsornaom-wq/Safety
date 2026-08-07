import React, { useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  AlertTriangle,
  Scale,
  SearchCheck,
  Zap,
  Activity,
  FileCheck2,
  TrendingUp,
  GraduationCap,
  Newspaper,
  CalendarRange,
  Menu,
  X,
  ChevronRight,
  Layers,
} from 'lucide-react';

export type TabType = 
  | 'dashboard'
  | 'accident_incident'
  | 'risk_assessment'
  | 'legal_compliance'
  | 'safety_plan'
  | 'safety_inspection'
  | 'nearmiss'
  | 'work_permit'
  | 'safety_kpi'
  | 'safety_training'
  | 'safety_news';

interface NavigationProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  badgeCounts: {
    nearMissCount: number;
    accidentCount: number;
    openLegalCount: number;
    activePermits: number;
  };
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  badgeCounts,
}) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const mainNavs = [
    {
      id: 'dashboard' as TabType,
      label: 'Dashboard สรุปผล',
      icon: LayoutDashboard,
      desc: 'สรุปภาพรวมความปลอดภัย',
    },
    {
      id: 'accident_incident' as TabType,
      label: '1. Accident & Incident',
      icon: Activity,
      desc: 'รายงานอุบัติเหตุ/การเจ็บป่วย',
      badge: badgeCounts.accidentCount > 0 ? badgeCounts.accidentCount : null,
      badgeColor: 'bg-rose-500 text-white',
    },
    {
      id: 'risk_assessment' as TabType,
      label: '2. Risk Assessment',
      icon: AlertTriangle,
      desc: 'ประเมินความเสี่ยง JSA/HIRA',
    },
    {
      id: 'legal_compliance' as TabType,
      label: '3. Legal Compliance',
      icon: Scale,
      desc: 'ประเมินสอดคล้องกฎหมาย SHE',
      badge: badgeCounts.openLegalCount > 0 ? badgeCounts.openLegalCount : null,
      badgeColor: 'bg-amber-500 text-white',
    },
    {
      id: 'safety_plan' as TabType,
      label: '4. แผนงานความปลอดภัย',
      icon: CalendarRange,
      desc: 'แผนดำเนินงานประจำปี (Safety Plan)',
    },
  ];

  const operationalNavs = [
    {
      id: 'safety_inspection' as TabType,
      label: '1. Safety Inspection',
      icon: SearchCheck,
      desc: 'ตรวจความปลอดภัยประจำวัน/เดือน',
    },
    {
      id: 'nearmiss' as TabType,
      label: '2. Nearmiss',
      icon: Zap,
      desc: 'รายงานเหตุการณ์เกือบเกิดอุบัติเหตุ',
      badge: badgeCounts.nearMissCount > 0 ? badgeCounts.nearMissCount : null,
      badgeColor: 'bg-amber-500 text-white',
    },
    {
      id: 'work_permit' as TabType,
      label: '3. Work Permit',
      icon: FileCheck2,
      desc: 'ใบอนุญาตทำงานเสี่ยงอันตราย',
      badge: badgeCounts.activePermits > 0 ? badgeCounts.activePermits : null,
      badgeColor: 'bg-emerald-500 text-white',
    },
    {
      id: 'safety_kpi' as TabType,
      label: '4. Safety KPI',
      icon: TrendingUp,
      desc: 'ดัชนีวัดผลงานความปลอดภัยประจำเดือน',
    },
    {
      id: 'safety_training' as TabType,
      label: '5. Safety Training',
      icon: GraduationCap,
      desc: 'บันทึกประวัติการอบรมความปลอดภัย',
    },
    {
      id: 'safety_news' as TabType,
      label: '6. Safety News',
      icon: Newspaper,
      desc: 'ข่าวสาร ประกาศ & Safety Alert',
    },
  ];

  const handleSelectTab = (tab: TabType) => {
    setActiveTab(tab);
    setIsMobileOpen(false);
  };

  // Find active label for mobile header bar display
  const allNavs = [...mainNavs, ...operationalNavs];
  const activeNavObj = allNavs.find((n) => n.id === activeTab);

  return (
    <aside className="w-full lg:w-72 shrink-0">
      {/* Mobile Toggle Button (Visible only on mobile screens < lg) */}
      <div className="lg:hidden bg-white border border-slate-200 rounded-xl p-3 mb-4 shadow-xs flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {activeNavObj && (
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100">
              <activeNavObj.icon className="w-5 h-5" />
            </div>
          )}
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              เมนูเครื่องมือปัจจุบัน
            </span>
            <span className="text-sm font-bold text-slate-800">
              {activeNavObj ? activeNavObj.label : 'เลือกเมนู'}
            </span>
          </div>
        </div>

        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="inline-flex items-center space-x-1.5 px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {isMobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          <span>{isMobileOpen ? 'ปิดเมนู' : 'เครื่องมือทั้งหมด'}</span>
        </button>
      </div>

      {/* Main Left Sidebar Navigation Container */}
      <nav
        className={`${
          isMobileOpen ? 'block' : 'hidden'
        } lg:block bg-white border border-slate-200 rounded-2xl p-4 shadow-sm lg:sticky lg:top-20 space-y-6 max-h-[calc(100vh-6rem)] overflow-y-auto`}
      >
        {/* Sidebar Header Title */}
        <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                เมนูเครื่องมือ (Tools)
              </h2>
              <p className="text-[11px] text-slate-500">11 ระบบบริหารความปลอดภัย</p>
            </div>
          </div>
        </div>

        {/* Section 1: Core Dashboards & Main Modules */}
        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-[11px] font-bold text-emerald-800 tracking-wider uppercase bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded">
              หัวข้อหลัก (Core)
            </span>
            <span className="text-[10px] font-semibold text-slate-400">5 รายการ</span>
          </div>

          <div className="space-y-1">
            {mainNavs.map((nav) => {
              const Icon = nav.icon;
              const isActive = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  onClick={() => handleSelectTab(nav.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs font-medium transition-all cursor-pointer group ${
                    isActive
                      ? 'bg-emerald-600 text-white font-semibold shadow-xs ring-1 ring-emerald-700/50'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-white' : 'text-slate-500 group-hover:text-emerald-600'
                      }`}
                    />
                    <span className="truncate">{nav.label}</span>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0 ml-2">
                    {nav.badge && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${nav.badgeColor}`}>
                        {nav.badge}
                      </span>
                    )}
                    <ChevronRight
                      className={`w-3.5 h-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 ${
                        isActive ? 'text-white opacity-100' : 'text-slate-400'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Operational Modules & Reports */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-[11px] font-bold text-slate-700 tracking-wider uppercase bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
              รายการเพิ่มเติม (Operations)
            </span>
            <span className="text-[10px] font-semibold text-slate-400">6 รายการ</span>
          </div>

          <div className="space-y-1">
            {operationalNavs.map((nav) => {
              const Icon = nav.icon;
              const isActive = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  onClick={() => handleSelectTab(nav.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs font-medium transition-all cursor-pointer group ${
                    isActive
                      ? 'bg-emerald-600 text-white font-semibold shadow-xs ring-1 ring-emerald-700/50'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-white' : 'text-slate-500 group-hover:text-emerald-600'
                      }`}
                    />
                    <span className="truncate">{nav.label}</span>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0 ml-2">
                    {nav.badge && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${nav.badgeColor}`}>
                        {nav.badge}
                      </span>
                    )}
                    <ChevronRight
                      className={`w-3.5 h-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 ${
                        isActive ? 'text-white opacity-100' : 'text-slate-400'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick System Badge Footer */}
        <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
          <p className="font-semibold text-slate-700 mb-0.5">💡 ระบบรายงาน SHE รวม</p>
          <p className="text-[10px] text-slate-500 leading-tight">
            เลือกเมนูทางซ้ายมือเพื่อเข้าถึงเครื่องมือบันทึก ตรวจสอบ และสรุปสถิติตามกฎหมาย
          </p>
        </div>
      </nav>
    </aside>
  );
};

