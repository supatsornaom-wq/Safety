import React from 'react';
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
  const mainNavs = [
    {
      id: 'dashboard' as TabType,
      label: 'Dashboard สรุปผล',
      icon: LayoutDashboard,
      highlight: true,
    },
    {
      id: 'accident_incident' as TabType,
      label: '1. Accident & Incident',
      icon: Activity,
      badge: badgeCounts.accidentCount > 0 ? badgeCounts.accidentCount : null,
      badgeColor: 'bg-rose-500',
    },
    {
      id: 'risk_assessment' as TabType,
      label: '2. Risk Assessment',
      icon: AlertTriangle,
    },
    {
      id: 'legal_compliance' as TabType,
      label: '3. Legal Compliance',
      icon: Scale,
      badge: badgeCounts.openLegalCount > 0 ? badgeCounts.openLegalCount : null,
      badgeColor: 'bg-amber-500',
    },
    {
      id: 'safety_plan' as TabType,
      label: '4. แผนงานความปลอดภัย',
      icon: CalendarRange,
    },
  ];

  const operationalNavs = [
    {
      id: 'safety_inspection' as TabType,
      label: '1. Safety Inspection',
      icon: SearchCheck,
    },
    {
      id: 'nearmiss' as TabType,
      label: '2. Nearmiss',
      icon: Zap,
      badge: badgeCounts.nearMissCount > 0 ? badgeCounts.nearMissCount : null,
      badgeColor: 'bg-amber-500',
    },
    {
      id: 'work_permit' as TabType,
      label: '3. Work Permit',
      icon: FileCheck2,
      badge: badgeCounts.activePermits > 0 ? badgeCounts.activePermits : null,
      badgeColor: 'bg-emerald-500',
    },
    {
      id: 'safety_kpi' as TabType,
      label: '4. Safety KPI',
      icon: TrendingUp,
    },
    {
      id: 'safety_training' as TabType,
      label: '5. Safety Training',
      icon: GraduationCap,
    },
    {
      id: 'safety_news' as TabType,
      label: '6. Safety News',
      icon: Newspaper,
    },
  ];

  return (
    <nav className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Categories Group */}
        <div className="flex flex-col space-y-2 py-2.5">
          
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-emerald-400 uppercase mr-1 px-2 py-0.5 bg-emerald-950/60 border border-emerald-800/40 rounded">
              หัวข้อหลัก:
            </span>
            {mainNavs.map((nav) => {
              const Icon = nav.icon;
              const isActive = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  onClick={() => setActiveTab(nav.id)}
                  className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950 font-semibold ring-1 ring-emerald-400/50'
                      : 'hover:bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{nav.label}</span>
                  {nav.badge && (
                    <span className={`ml-1.5 text-[10px] text-white px-1.5 py-0.2 rounded-full font-bold ${nav.badgeColor}`}>
                      {nav.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-1 border-t border-slate-800/60">
            <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase mr-1 px-2 py-0.5 bg-slate-800/60 border border-slate-700/40 rounded">
              รายการเพิ่มเติม:
            </span>
            {operationalNavs.map((nav) => {
              const Icon = nav.icon;
              const isActive = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  onClick={() => setActiveTab(nav.id)}
                  className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950 font-semibold ring-1 ring-emerald-400/50'
                      : 'hover:bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{nav.label}</span>
                  {nav.badge && (
                    <span className={`ml-1.5 text-[10px] text-white px-1.5 py-0.2 rounded-full font-bold ${nav.badgeColor}`}>
                      {nav.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

        </div>

      </div>
    </nav>
  );
};
