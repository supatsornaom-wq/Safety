import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Navigation, TabType } from './components/Navigation';
import { DashboardView } from './components/DashboardView';
import { RiskAssessmentView } from './components/RiskAssessmentView';
import { LegalComplianceView } from './components/LegalComplianceView';
import { SafetyInspectionView } from './components/SafetyInspectionView';
import { NearMissView } from './components/NearMissView';
import { AccidentIncidentView } from './components/AccidentIncidentView';
import { WorkPermitView } from './components/WorkPermitView';
import { SafetyKPIView } from './components/SafetyKPIView';
import { SafetyTrainingView } from './components/SafetyTrainingView';
import { SafetyNewsView } from './components/SafetyNewsView';
import { SafetyPlanView } from './components/SafetyPlanView';
import { ExportDataModal } from './components/ExportDataModal';
import { LoginView } from './components/LoginView';
import { SHEStorage } from './utils/storage';
import {
  AccidentRecord,
  NearMissRecord,
  RiskAssessment,
  LegalCompliance,
  SafetyInspection,
  WorkPermit,
  SafetyKPI,
  SafetyTrainingRecord,
  SafetyNewsArticle,
  SafetyPlanItem,
} from './types';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('she_auth_logged_in') === 'true';
  });

  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);

  // State
  const [accidents, setAccidents] = useState<AccidentRecord[]>([]);
  const [nearMisses, setNearMisses] = useState<NearMissRecord[]>([]);
  const [risks, setRisks] = useState<RiskAssessment[]>([]);
  const [legals, setLegals] = useState<LegalCompliance[]>([]);
  const [inspections, setInspections] = useState<SafetyInspection[]>([]);
  const [workPermits, setWorkPermits] = useState<WorkPermit[]>([]);
  const [kpis, setKPIs] = useState<SafetyKPI[]>([]);
  const [trainings, setTrainings] = useState<SafetyTrainingRecord[]>([]);
  const [newsList, setNewsList] = useState<SafetyNewsArticle[]>([]);
  const [safetyPlans, setSafetyPlans] = useState<SafetyPlanItem[]>([]);

  // Load from Storage
  useEffect(() => {
    setAccidents(SHEStorage.getAccidents());
    setNearMisses(SHEStorage.getNearMisses());
    setRisks(SHEStorage.getRisks());
    setLegals(SHEStorage.getLegals());
    setInspections(SHEStorage.getInspections());
    setWorkPermits(SHEStorage.getWorkPermits());
    setKPIs(SHEStorage.getKPIs());
    setTrainings(SHEStorage.getTrainings());
    setNewsList(SHEStorage.getNews());
    setSafetyPlans(SHEStorage.getSafetyPlans());
  }, []);

  // Handlers
  const handleAddAccident = (newAccident: AccidentRecord) => {
    const updated = [newAccident, ...accidents];
    setAccidents(updated);
    SHEStorage.setAccidents(updated);
  };

  const handleUpdateAccident = (updatedAccident: AccidentRecord) => {
    const updated = accidents.map(a => a.id === updatedAccident.id ? updatedAccident : a);
    setAccidents(updated);
    SHEStorage.setAccidents(updated);
  };

  const handleDeleteAccident = (id: string) => {
    const updated = accidents.filter(a => a.id !== id);
    setAccidents(updated);
    SHEStorage.setAccidents(updated);
  };

  const handleAddNearMiss = (newNM: NearMissRecord) => {
    const updated = [newNM, ...nearMisses];
    setNearMisses(updated);
    SHEStorage.setNearMisses(updated);
  };

  const handleUpdateNearMiss = (updatedNM: NearMissRecord) => {
    const updated = nearMisses.map(n => n.id === updatedNM.id ? updatedNM : n);
    setNearMisses(updated);
    SHEStorage.setNearMisses(updated);
  };

  const handleDeleteNearMiss = (id: string) => {
    const updated = nearMisses.filter(n => n.id !== id);
    setNearMisses(updated);
    SHEStorage.setNearMisses(updated);
  };

  const handleAddRisk = (newRisk: RiskAssessment) => {
    const updated = [newRisk, ...risks];
    setRisks(updated);
    SHEStorage.setRisks(updated);
  };

  const handleUpdateRisk = (updatedRisk: RiskAssessment) => {
    const updated = risks.map(r => r.id === updatedRisk.id ? updatedRisk : r);
    setRisks(updated);
    SHEStorage.setRisks(updated);
  };

  const handleDeleteRisk = (id: string) => {
    const updated = risks.filter(r => r.id !== id);
    setRisks(updated);
    SHEStorage.setRisks(updated);
  };

  const handleAddLegal = (newLegal: LegalCompliance) => {
    const updated = [newLegal, ...legals];
    setLegals(updated);
    SHEStorage.setLegals(updated);
  };

  const handleBatchAddLegals = (newLegals: LegalCompliance[]) => {
    const updated = [...newLegals, ...legals];
    setLegals(updated);
    SHEStorage.setLegals(updated);
  };

  const handleUpdateLegal = (updatedLegal: LegalCompliance) => {
    const updated = legals.map(l => l.id === updatedLegal.id ? updatedLegal : l);
    setLegals(updated);
    SHEStorage.setLegals(updated);
  };

  const handleDeleteLegal = (id: string) => {
    const updated = legals.filter(l => l.id !== id);
    setLegals(updated);
    SHEStorage.setLegals(updated);
  };

  const handleAddInspection = (newInsp: SafetyInspection) => {
    const updated = [newInsp, ...inspections];
    setInspections(updated);
    SHEStorage.setInspections(updated);
  };

  const handleUpdateInspection = (updatedInsp: SafetyInspection) => {
    const updated = inspections.map(i => i.id === updatedInsp.id ? updatedInsp : i);
    setInspections(updated);
    SHEStorage.setInspections(updated);
  };

  const handleDeleteInspection = (id: string) => {
    const updated = inspections.filter(i => i.id !== id);
    setInspections(updated);
    SHEStorage.setInspections(updated);
  };

  const handleAddWorkPermit = (newPermit: WorkPermit) => {
    const updated = [newPermit, ...workPermits];
    setWorkPermits(updated);
    SHEStorage.setWorkPermits(updated);
  };

  const handleUpdateWorkPermit = (updatedPermit: WorkPermit) => {
    const updated = workPermits.map(w => w.id === updatedPermit.id ? updatedPermit : w);
    setWorkPermits(updated);
    SHEStorage.setWorkPermits(updated);
  };

  const handleDeleteWorkPermit = (id: string) => {
    const updated = workPermits.filter(w => w.id !== id);
    setWorkPermits(updated);
    SHEStorage.setWorkPermits(updated);
  };

  const handleUpdateWorkPermitStatus = (id: string, status: any) => {
    const updated = workPermits.map(p => p.id === id ? { ...p, status } : p);
    setWorkPermits(updated);
    SHEStorage.setWorkPermits(updated);
  };

  const handleAddKPI = (newKPI: SafetyKPI) => {
    const updated = [...kpis, newKPI];
    setKPIs(updated);
    SHEStorage.setKPIs(updated);
  };

  const handleUpdateKPI = (updatedKPI: SafetyKPI) => {
    const updated = kpis.map(k => k.month === updatedKPI.month ? updatedKPI : k);
    setKPIs(updated);
    SHEStorage.setKPIs(updated);
  };

  const handleDeleteKPI = (month: string) => {
    const updated = kpis.filter(k => k.month !== month);
    setKPIs(updated);
    SHEStorage.setKPIs(updated);
  };

  const handleAddTraining = (newTraining: SafetyTrainingRecord) => {
    const updated = [newTraining, ...trainings];
    setTrainings(updated);
    SHEStorage.setTrainings(updated);
  };

  const handleUpdateTraining = (updatedTraining: SafetyTrainingRecord) => {
    const updated = trainings.map(t => t.id === updatedTraining.id ? updatedTraining : t);
    setTrainings(updated);
    SHEStorage.setTrainings(updated);
  };

  const handleDeleteTraining = (id: string) => {
    const updated = trainings.filter(t => t.id !== id);
    setTrainings(updated);
    SHEStorage.setTrainings(updated);
  };

  const handleAddNews = (newArticle: SafetyNewsArticle) => {
    const updated = [newArticle, ...newsList];
    setNewsList(updated);
    SHEStorage.setNews(updated);
  };

  const handleUpdateNews = (updatedArticle: SafetyNewsArticle) => {
    const updated = newsList.map(n => n.id === updatedArticle.id ? updatedArticle : n);
    setNewsList(updated);
    SHEStorage.setNews(updated);
  };

  const handleDeleteNews = (id: string) => {
    const updated = newsList.filter(n => n.id !== id);
    setNewsList(updated);
    SHEStorage.setNews(updated);
  };

  // KPI Calculations
  const totalLTI = accidents.filter(a => a.severity === 'LTI').length;
  const totalNLTI = accidents.filter(a => a.severity === 'NLTI').length;
  const totalSafeHours = kpis.reduce((sum, k) => sum + k.safeManHours, 0);

  const badgeCounts = {
    nearMissCount: nearMisses.filter(n => n.status === 'กำลังดำเนินการ').length,
    accidentCount: accidents.filter(a => a.status === 'กำลังดำเนินการ').length,
    openLegalCount: legals.filter(l => l.status === 'อยู่ระหว่างปรับปรุง').length,
    activePermits: workPermits.filter(w => w.status === 'อนุมัติ/กำลังทำงาน').length,
  };

  const handleLogout = () => {
    localStorage.removeItem('she_auth_logged_in');
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return <LoginView onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans antialiased selection:bg-emerald-500 selection:text-white flex flex-col">
      
      {/* Header Bar */}
      <Header
        selectedMonth={selectedMonth}
        setSelectedMonth={setSelectedMonth}
        selectedGroup={selectedGroup}
        setSelectedGroup={setSelectedGroup}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        totalLTI={totalLTI}
        totalNLTI={totalNLTI}
        accidents={accidents}
        onLogout={handleLogout}
      />

      {/* Content Area with Left Sidebar Navigation & Right Main Content */}
      <div className="flex-1 w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row items-start gap-6">
        
        {/* Navigation Left Sidebar */}
        <Navigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          badgeCounts={badgeCounts}
        />

        {/* Main View Area */}
        <main className="flex-1 w-full min-w-0">
          {activeTab === 'dashboard' && (
            <DashboardView
              selectedMonth={selectedMonth}
              selectedGroup={selectedGroup}
              accidents={accidents}
              nearMisses={nearMisses}
              inspections={inspections}
              kpis={kpis}
              workPermits={workPermits}
              legals={legals}
              trainings={trainings}
            />
          )}

          {activeTab === 'risk_assessment' && (
            <RiskAssessmentView
              selectedMonth={selectedMonth}
              risks={risks}
              onAddRisk={handleAddRisk}
              onUpdateRisk={handleUpdateRisk}
              onDeleteRisk={handleDeleteRisk}
            />
          )}

          {activeTab === 'legal_compliance' && (
            <LegalComplianceView
              selectedMonth={selectedMonth}
              legals={legals}
              onAddLegal={handleAddLegal}
              onBatchAddLegals={handleBatchAddLegals}
              onUpdateLegal={handleUpdateLegal}
              onDeleteLegal={handleDeleteLegal}
            />
          )}

          {activeTab === 'safety_plan' && (
            <SafetyPlanView
              selectedMonth={selectedMonth}
              plans={safetyPlans}
              onUpdatePlans={(updated) => {
                setSafetyPlans(updated);
                SHEStorage.setSafetyPlans(updated);
              }}
            />
          )}

          {activeTab === 'safety_inspection' && (
            <SafetyInspectionView
              selectedMonth={selectedMonth}
              inspections={inspections}
              onAddInspection={handleAddInspection}
              onUpdateInspection={handleUpdateInspection}
              onDeleteInspection={handleDeleteInspection}
            />
          )}

          {activeTab === 'nearmiss' && (
            <NearMissView
              selectedMonth={selectedMonth}
              nearMisses={nearMisses}
              onAddNearMiss={handleAddNearMiss}
              onUpdateNearMiss={handleUpdateNearMiss}
              onDeleteNearMiss={handleDeleteNearMiss}
            />
          )}

          {activeTab === 'accident_incident' && (
            <AccidentIncidentView
              selectedMonth={selectedMonth}
              selectedGroup={selectedGroup}
              accidents={accidents}
              onAddAccident={handleAddAccident}
              onUpdateAccident={handleUpdateAccident}
              onDeleteAccident={handleDeleteAccident}
            />
          )}

          {activeTab === 'work_permit' && (
            <WorkPermitView
              selectedMonth={selectedMonth}
              workPermits={workPermits}
              onAddPermit={handleAddWorkPermit}
              onUpdatePermit={handleUpdateWorkPermit}
              onDeletePermit={handleDeleteWorkPermit}
              onUpdateStatus={handleUpdateWorkPermitStatus}
            />
          )}

          {activeTab === 'safety_kpi' && (
            <SafetyKPIView
              selectedMonth={selectedMonth}
              kpis={kpis}
              onAddKPI={handleAddKPI}
              onUpdateKPI={handleUpdateKPI}
              onDeleteKPI={handleDeleteKPI}
            />
          )}

          {activeTab === 'safety_training' && (
            <SafetyTrainingView
              selectedMonth={selectedMonth}
              trainings={trainings}
              onAddTraining={handleAddTraining}
              onUpdateTraining={handleUpdateTraining}
              onDeleteTraining={handleDeleteTraining}
            />
          )}

          {activeTab === 'safety_news' && (
            <SafetyNewsView
              selectedMonth={selectedMonth}
              newsList={newsList}
              onAddNews={handleAddNews}
              onUpdateNews={handleUpdateNews}
              onDeleteNews={handleDeleteNews}
            />
          )}
        </main>
      </div>

      {/* Export & Sheets Modal */}
      <ExportDataModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 text-slate-500 text-xs py-4 text-center mt-auto shadow-xs">
        <p>
          SHE Compliance & Safety Management System © 2026 • ออกแบบตามมาตรฐาน กฎหมายความปลอดภัย และ ISO 45001
        </p>
      </footer>

    </div>
  );
}
