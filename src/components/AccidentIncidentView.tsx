import React, { useState, useRef } from 'react';
import { 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { 
  Activity, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  Pencil, 
  Trash2, 
  FileSpreadsheet,
  Truck,
  MapPin,
  User,
  AlertOctagon,
  Droplets,
  Paperclip,
  FileText,
  Upload,
  Download,
  X,
  ChevronRight,
  ArrowLeft,
  ShieldAlert,
  Scale,
  Layers,
  FolderOpen,
  Eye,
  Info,
  Coins,
  BarChart3,
  Zap,
  Map,
} from 'lucide-react';
import { AccidentRecord, InjurySeverity, StatusType } from '../types';
import { exportToStyledExcel } from '../utils/excelExporter';
import { isDateMatchingSelection, TIME_PERIOD_CONFIGS, getTimePeriodKey } from '../utils/dateUtils';
import { openAccidentPdfWindow } from '../utils/pdfGenerator';

interface AccidentIncidentViewProps {
  selectedMonth?: string;
  selectedGroup?: string;
  accidents: AccidentRecord[];
  onAddAccident: (newAccident: AccidentRecord) => void;
  onUpdateAccident: (updatedAccident: AccidentRecord) => void;
  onDeleteAccident: (id: string) => void;
}

export const AccidentIncidentView: React.FC<AccidentIncidentViewProps> = ({
  selectedMonth = 'ALL',
  selectedGroup = 'ALL',
  accidents,
  onAddAccident,
  onUpdateAccident,
  onDeleteAccident,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFleet, setSelectedFleet] = useState<string>('ทั้งหมด');
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [timePeriodGroupFilter, setTimePeriodGroupFilter] = useState<string>('ALL');
  const [timePeriodChartMode, setTimePeriodChartMode] = useState<'SEVERITY' | 'FLEET'>('SEVERITY');

  const getAccidentWorkGroupKey = (a: AccidentRecord): string => {
    const f = (a.fleet || a.department || '').toLowerCase();
    const cg = (a.contactGroup || '').toLowerCase();

    if (f.includes('สระบุรี') || cg.includes('ภาคเหนือ')) return 'SARABURI';
    if (f.includes('สุราษฎร์') || cg.includes('1.19.2566')) return 'SURAT';
    if (f.includes('สงขลา')) return 'SONGKHLA';
    if (f.includes('อากาศยาน') || cg.includes('อากาศยาน') || cg.includes('1.22.2566')) return 'AVIA';
    return 'OTHER';
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AccidentRecord | null>(null);
  const [detailModalItem, setDetailModalItem] = useState<AccidentRecord | null>(null);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<AccidentRecord | null>(null);

  // Form State
  const [fleet, setFleet] = useState('สุราษฎร์ธานี');
  const [department, setDepartment] = useState('ฟลีทสุราษฎร์ธานี');
  const [contactGroup, setContactGroup] = useState('กลุ่มงาน OR-ปขธ.ร.1.19.2566 น้ำมันใสภาคใต้');
  const [driverName, setDriverName] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [location, setLocation] = useState('');
  const [province, setProvince] = useState('สุราษฎร์ธานี');
  const [timeOfDay, setTimeOfDay] = useState('10:00');
  const [hotSpot, setHotSpot] = useState('');
  const [incidentType, setIncidentType] = useState('ความผิดคู่กรณี');
  const [hazardLevel, setHazardLevel] = useState<string>('ไม่มีผลกระทบ');
  const [severity, setSeverity] = useState<InjurySeverity>('NLTI');
  const [lostDays, setLostDays] = useState(0);
  const [damageCost, setDamageCost] = useState<number>(0);
  const [fuelLeakLiters, setFuelLeakLiters] = useState<number>(0);
  const [faultStatus, setFaultStatus] = useState('ฝ่ายถูก');
  const [transportStatus, setTransportStatus] = useState('ระหว่างการขนส่งขาไป (รถหนัก)');
  const [description, setDescription] = useState('');
  const [cause, setCause] = useState('');
  const [mainCause, setMainCause] = useState('');
  const [correctiveAction, setCorrectiveAction] = useState('');
  const [responsiblePerson, setResponsiblePerson] = useState('');
  const [status, setStatus] = useState<StatusType>('ดำเนินการเสร็จสิ้น');
  const [reportFileName, setReportFileName] = useState<string>('');
  const [reportFileData, setReportFileData] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const quickFileInputRef = useRef<HTMLInputElement>(null);
  const [quickAttachTargetId, setQuickAttachTargetId] = useState<string | null>(null);

  const fleetList = ['ทั้งหมด', 'สระบุรี', 'สุราษฎร์ธานี', 'สงขลา'];

  const filteredAccidents = accidents.filter(a => {
    const matchMonth = isDateMatchingSelection(a.date, a.month, selectedMonth);
    const matchFleet = selectedFleet === 'ทั้งหมด' || (a.fleet || a.department).includes(selectedFleet);
    
    // Group matching
    let matchGroup = true;
    if (selectedGroup && selectedGroup !== 'ALL') {
      const g = (a.contactGroup || '').toLowerCase();
      const f = (a.fleet || a.department || '').toLowerCase();
      const sg = selectedGroup.toLowerCase();
      
      if (g.includes(sg) || sg.includes(g)) {
        matchGroup = true;
      } else if (sg.includes('1.4.2566') || sg.includes('น้ำมันใสภาคเหนือ')) {
        matchGroup = g.includes('1.4.2566') || g.includes('north') || g.includes('น้ำมันใสภาคเหนือ') || f.includes('สระบุรี');
      } else if (sg.includes('1.19.2566') || sg.includes('น้ำมันใสภาคใต้')) {
        matchGroup = g.includes('1.19.2566') || g.includes('clean') || g.includes('น้ำมันใสภาคใต้') || f.includes('สุราษฎร์') || f.includes('สงขลา');
      } else if (sg.includes('1.22.2566') || sg.includes('น้ำมันอากาศยาน')) {
        matchGroup = g.includes('1.22.2566') || g.includes('avia') || g.includes('อากาศยาน');
      } else {
        matchGroup = false;
      }
    }

    const searchLower = searchTerm.toLowerCase();
    const matchSearch = 
      a.description.toLowerCase().includes(searchLower) ||
      a.cause.toLowerCase().includes(searchLower) ||
      (a.department && a.department.toLowerCase().includes(searchLower)) ||
      (a.fleet && a.fleet.toLowerCase().includes(searchLower)) ||
      (a.driverName && a.driverName.toLowerCase().includes(searchLower)) ||
      (a.vehiclePlate && a.vehiclePlate.toLowerCase().includes(searchLower)) ||
      (a.contactGroup && a.contactGroup.toLowerCase().includes(searchLower)) ||
      (a.province && a.province.toLowerCase().includes(searchLower)) ||
      (a.reportFileName && a.reportFileName.toLowerCase().includes(searchLower)) ||
      a.incidentType.toLowerCase().includes(searchLower);

    return matchMonth && matchFleet && matchGroup && matchSearch;
  });

  const totalDamageCost = filteredAccidents.reduce((sum, a) => sum + (a.damageCost || 0), 0);
  const totalFuelLeak = filteredAccidents.reduce((sum, a) => sum + (a.fuelLeakLiters || 0), 0);

  // Topic Details and Statistics
  const topicTitles: Record<string, { title: string; badge: string; desc: string }> = {
    ALL: { title: 'รายงานอุบัติเหตุและอุบัติการณ์ทั้งหมด', badge: 'ทั้งหมด', desc: 'แสดงรายการอุบัติเหตุทั้งหมดตามฟิลเตอร์การค้นหา' },
    FLEET_สระบุรี: { title: 'รายงานอุบัติเหตุ - ฟลีทสระบุรี', badge: 'ฟลีทสระบุรี', desc: 'ทะเบียนบันทึกอุบัติเหตุและอุบัติการณ์เฉพาะฟลีทสระบุรี' },
    FLEET_สุราษฎร์ธานี: { title: 'รายงานอุบัติเหตุ - ฟลีทสุราษฎร์ธานี', badge: 'ฟลีทสุราษฎร์ธานี', desc: 'ทะเบียนบันทึกอุบัติเหตุและอุบัติการณ์เฉพาะฟลีทสุราษฎร์ธานี' },
    FLEET_สงขลา: { title: 'รายงานอุบัติเหตุ - ฟลีทสงขลา', badge: 'ฟลีทสงขลา', desc: 'ทะเบียนบันทึกอุบัติเหตุและอุบัติการณ์เฉพาะฟลีทสงขลา' },
    SEVERITY_LTI: { title: 'รายงานอุบัติเหตุขั้นหยุดงาน (LTI - Lost Time Injury)', badge: 'LTI (หยุดงาน)', desc: 'รายการอุบัติเหตุที่มีการสูญเสียวันทำงาน' },
    SEVERITY_NLTI: { title: 'รายงานอุบัติเหตุไม่หยุดงาน (NLTI - Non-Lost Time Injury)', badge: 'NLTI (ไม่หยุดงาน)', desc: 'รายการอุบัติเหตุที่ไม่สูญเสียวันทำงาน' },
    FAULT_ฝ่ายถูก: { title: 'รายงานกรณีฝ่ายถูก (คู่กรณีเป็นฝ่ายผิด)', badge: 'ฝ่ายถูก', desc: 'รายการอุบัติเหตุที่พนักงานขนส่งเป็นฝ่ายถูก' },
    FAULT_ฝ่ายผิด: { title: 'รายงานกรณีฝ่ายผิด (ผู้ขนส่งเป็นฝ่ายผิด)', badge: 'ฝ่ายผิด', desc: 'รายการอุบัติเหตุที่พนักงานขนส่งเป็นฝ่ายผิด' },
    FAULT_ประมาทร่วม: { title: 'รายงานกรณีประมาทร่วม', badge: 'ประมาทร่วม', desc: 'รายการอุบัติเหตุที่ผลตัดสินสรุปเป็นประมาทร่วม' },
    FUEL_LEAK: { title: 'รายงานอุบัติเหตุที่มีน้ำมันรั่วไหล', badge: 'น้ำมันรั่วไหล', desc: 'รายการอุบัติเหตุที่มีน้ำมันรั่วไหลสู่สิ่งแวดล้อม' },
    'TIME_00:00-05:59': { title: 'รายงานอุบัติเหตุช่วงเวลา 00:00 - 05:59 น.', badge: '00:00-05:59', desc: 'รายการอุบัติเหตุที่เกิดขึ้นในช่วงรอบดึก / เช้าตรู่' },
    'TIME_06:00-11:59': { title: 'รายงานอุบัติเหตุช่วงเวลา 06:00 - 11:59 น.', badge: '06:00-11:59', desc: 'รายการอุบัติเหตุที่เกิดขึ้นในช่วงเช้า / สาย' },
    'TIME_12:00-17:59': { title: 'รายงานอุบัติเหตุช่วงเวลา 12:00 - 17:59 น.', badge: '12:00-17:59', desc: 'รายการอุบัติเหตุที่เกิดขึ้นในช่วงบ่าย / เย็น' },
    'TIME_18:00-23:59': { title: 'รายงานอุบัติเหตุช่วงเวลา 18:00 - 23:59 น.', badge: '18:00-23:59', desc: 'รายการอุบัติเหตุที่เกิดขึ้นในช่วงค่ำ / กลางคืน' },
  };

  // Time Period chart data
  const timePeriodAccidents = timePeriodGroupFilter === 'ALL'
    ? filteredAccidents
    : filteredAccidents.filter(a => getAccidentWorkGroupKey(a) === timePeriodGroupFilter);

  const timePeriodChartData = TIME_PERIOD_CONFIGS.map(cfg => {
    const periodAccs = timePeriodAccidents.filter(a => getTimePeriodKey(a.timePeriod, a.timeOfDay) === cfg.key);
    const lti = periodAccs.filter(a => a.severity === 'LTI').length;
    const nlti = periodAccs.filter(a => a.severity === 'NLTI').length;
    const saraburi = periodAccs.filter(a => getAccidentWorkGroupKey(a) === 'SARABURI').length;
    const surat = periodAccs.filter(a => getAccidentWorkGroupKey(a) === 'SURAT').length;
    const songkhla = periodAccs.filter(a => getAccidentWorkGroupKey(a) === 'SONGKHLA').length;
    const avia = periodAccs.filter(a => getAccidentWorkGroupKey(a) === 'AVIA').length;
    const total = periodAccs.length;
    const percent = timePeriodAccidents.length > 0 ? Math.round((total / timePeriodAccidents.length) * 100) : 0;

    return {
      periodKey: cfg.key,
      timeLabel: cfg.label,
      subLabel: cfg.subLabel,
      'อุบัติเหตุรวม': total,
      'อุบัติเหตุถึงขั้นหยุดงาน (LTI)': lti,
      'อุบัติเหตุไม่หยุดงาน (NLTI)': nlti,
      'กลุ่มงานสระบุรี (ภาคเหนือ)': saraburi,
      'กลุ่มงานสุราษฎร์ธานี (ภาคใต้)': surat,
      'กลุ่มงานสงขลา (ภาคใต้)': songkhla,
      'กลุ่มงานน้ำมันอากาศยาน': avia,
      'เปอร์เซ็นต์ (%)': percent,
      color: cfg.color,
      badgeBg: cfg.badgeBg,
    };
  });

  const peakPeriodItem = [...timePeriodChartData].sort((a, b) => b['อุบัติเหตุรวม'] - a['อุบัติเหตุรวม'])[0];

  // Data for Accident by Province/Area Chart
  const provinceMap: { [key: string]: { total: number; lti: number; nlti: number; cost: number; lostDays: number } } = {};

  filteredAccidents.forEach(a => {
    let prov = a.province?.trim();
    if (!prov || prov === '-' || prov === 'ไม่ระบุ') {
      if (a.location?.includes('จ.')) {
        prov = a.location.split('จ.')[1]?.trim().split(' ')[0] || '';
      }
    }
    if (!prov || prov === '-' || prov === 'ไม่ระบุ') {
      if (a.fleet?.includes('สระบุรี')) prov = 'สระบุรี';
      else if (a.fleet?.includes('สุราษฎร์')) prov = 'สุราษฎร์ธานี';
      else if (a.fleet?.includes('สงขลา')) prov = 'สงขลา';
      else prov = 'อื่นๆ / ไม่ระบุ';
    }

    prov = prov.replace(/^จ\./, '').trim();

    if (!provinceMap[prov]) {
      provinceMap[prov] = { total: 0, lti: 0, nlti: 0, cost: 0, lostDays: 0 };
    }
    provinceMap[prov].total += 1;
    if (a.severity === 'LTI') provinceMap[prov].lti += 1;
    else provinceMap[prov].nlti += 1;
    provinceMap[prov].cost += (a.damageCost || 0);
    provinceMap[prov].lostDays += (a.lostDays || 0);
  });

  const provinceColorsList = ['#8b2671', '#9a3280', '#a83e8f', '#b64a9e', '#c456ad', '#cb68b7', '#d27ac0', '#d88cc9', '#de9ed2', '#e4b0db'];

  const rawProvinceData = Object.keys(provinceMap).map((prov) => {
    const item = provinceMap[prov];
    const percent = filteredAccidents.length > 0 ? Math.round((item.total / filteredAccidents.length) * 100) : 0;
    return {
      province: prov,
      'จำนวนครั้ง': item.total,
      'LTI': item.lti,
      'NLTI': item.nlti,
      'เปอร์เซ็นต์ (%)': percent,
      'มูลค่าเสียหาย': item.cost,
      'วันสูญเสีย': item.lostDays,
    };
  }).sort((a, b) => b['จำนวนครั้ง'] - a['จำนวนครั้ง']);

  const provinceChartData = rawProvinceData.length > 0 ? rawProvinceData : [
    { province: 'สงขลา', 'จำนวนครั้ง': 0, 'LTI': 0, 'NLTI': 0, 'เปอร์เซ็นต์ (%)': 0, 'มูลค่าเสียหาย': 0, 'วันสูญเสีย': 0 },
    { province: 'นครราชสีมา', 'จำนวนครั้ง': 0, 'LTI': 0, 'NLTI': 0, 'เปอร์เซ็นต์ (%)': 0, 'มูลค่าเสียหาย': 0, 'วันสูญเสีย': 0 },
    { province: 'สระบุรี', 'จำนวนครั้ง': 0, 'LTI': 0, 'NLTI': 0, 'เปอร์เซ็นต์ (%)': 0, 'มูลค่าเสียหาย': 0, 'วันสูญเสีย': 0 },
  ];

  const topProvinceItem = provinceChartData[0];

  const saraburi = filteredAccidents.filter(a => (a.fleet || a.department).includes('สระบุรี'));
  const surat = filteredAccidents.filter(a => (a.fleet || a.department).includes('สุราษฎร์'));
  const songkhla = filteredAccidents.filter(a => (a.fleet || a.department).includes('สงขลา'));

  const ltiList = filteredAccidents.filter(a => a.severity === 'LTI');
  const nltiList = filteredAccidents.filter(a => a.severity === 'NLTI');

  const faultRight = filteredAccidents.filter(a => a.faultStatus === 'ฝ่ายถูก');
  const faultWrong = filteredAccidents.filter(a => a.faultStatus === 'ฝ่ายผิด');
  const faultJoint = filteredAccidents.filter(a => a.faultStatus === 'ประมาทร่วม');

  const fuelLeakList = filteredAccidents.filter(a => (a.fuelLeakLiters || 0) > 0);

  const topicStats = {
    saraburiCount: saraburi.length,
    saraburiDamage: saraburi.reduce((sum, a) => sum + (a.damageCost || 0), 0),
    saraburiLti: saraburi.filter(a => a.severity === 'LTI').length,

    suratCount: surat.length,
    suratDamage: surat.reduce((sum, a) => sum + (a.damageCost || 0), 0),
    suratLti: surat.filter(a => a.severity === 'LTI').length,

    songkhlaCount: songkhla.length,
    songkhlaDamage: songkhla.reduce((sum, a) => sum + (a.damageCost || 0), 0),
    songkhlaLti: songkhla.filter(a => a.severity === 'LTI').length,

    ltiCount: ltiList.length,
    ltiDays: ltiList.reduce((sum, a) => sum + (a.lostDays || 0), 0),

    nltiCount: nltiList.length,

    faultRightCount: faultRight.length,
    faultWrongCount: faultWrong.length,
    faultJointCount: faultJoint.length,

    fuelLeakCount: fuelLeakList.length,
    fuelLeakTotalLiters: fuelLeakList.reduce((sum, a) => sum + (a.fuelLeakLiters || 0), 0),

    totalRecords: filteredAccidents.length,
  };

  const displayedAccidents = filteredAccidents.filter(a => {
    if (!activeTopic || activeTopic === 'ALL') return true;
    if (activeTopic.startsWith('FLEET_')) {
      const fName = activeTopic.replace('FLEET_', '');
      return (a.fleet || a.department).includes(fName);
    }
    if (activeTopic === 'SEVERITY_LTI') return a.severity === 'LTI';
    if (activeTopic === 'SEVERITY_NLTI') return a.severity === 'NLTI';
    if (activeTopic === 'FAULT_ฝ่ายถูก') return a.faultStatus === 'ฝ่ายถูก';
    if (activeTopic === 'FAULT_ฝ่ายผิด') return a.faultStatus === 'ฝ่ายผิด';
    if (activeTopic === 'FAULT_ประมาทร่วม') return a.faultStatus === 'ประมาทร่วม';
    if (activeTopic === 'FUEL_LEAK') return (a.fuelLeakLiters || 0) > 0;
    if (activeTopic.startsWith('TIME_')) {
      const pKey = activeTopic.replace('TIME_', '');
      return getTimePeriodKey(a.timePeriod, a.timeOfDay) === pKey;
    }
    if (activeTopic.startsWith('PROV_')) {
      const targetProv = activeTopic.replace('PROV_', '');
      let prov = a.province?.trim();
      if (!prov || prov === '-' || prov === 'ไม่ระบุ') {
        if (a.location?.includes('จ.')) {
          prov = a.location.split('จ.')[1]?.trim().split(' ')[0] || '';
        }
      }
      if (!prov || prov === '-' || prov === 'ไม่ระบุ') {
        if (a.fleet?.includes('สระบุรี')) prov = 'สระบุรี';
        else if (a.fleet?.includes('สุราษฎร์')) prov = 'สุราษฎร์ธานี';
        else if (a.fleet?.includes('สงขลา')) prov = 'สงขลา';
        else prov = 'อื่นๆ / ไม่ระบุ';
      }
      prov = prov.replace(/^จ\./, '').trim();
      return prov === targetProv;
    }
    return true;
  });

  // Sort chronologically: newest date first to oldest case last
  const sortedDisplayedAccidents = [...displayedAccidents].sort((a, b) => {
    const dateA = a.date || '';
    const dateB = b.date || '';
    if (dateA !== dateB) {
      return dateB.localeCompare(dateA); // newest date first
    }
    const timeA = a.timeOfDay || '';
    const timeB = b.timeOfDay || '';
    return timeB.localeCompare(timeA);
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFleet('สุราษฎร์ธานี');
    setDepartment('ฟลีทสุราษฎร์ธานี');
    setContactGroup('STO/COD-AVIA-SOUTH');
    setDriverName('');
    setVehiclePlate('');
    setLocation('');
    setProvince('สุราษฎร์ธานี');
    setTimeOfDay('10:00');
    setHotSpot('');
    setIncidentType('ความผิดคู่กรณี');
    setHazardLevel('ไม่มีผลกระทบ');
    setSeverity('NLTI');
    setLostDays(0);
    setDamageCost(0);
    setFuelLeakLiters(0);
    setFaultStatus('ฝ่ายถูก');
    setTransportStatus('ระหว่างการขนส่งขาไป (รถหนัก)');
    setDescription('');
    setCause('');
    setMainCause('');
    setCorrectiveAction('');
    setResponsiblePerson('เจ้าหน้าที่ความปลอดภัย');
    setStatus('ดำเนินการเสร็จสิ้น');
    setReportFileName('');
    setReportFileData('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: AccidentRecord) => {
    setEditingItem(item);
    setFleet(item.fleet || 'สุราษฎร์ธานี');
    setDepartment(item.department || `ฟลีท${item.fleet || 'สุราษฎร์ธานี'}`);
    setContactGroup(item.contactGroup || '');
    setDriverName(item.driverName || '');
    setVehiclePlate(item.vehiclePlate || '');
    setLocation(item.location);
    setProvince(item.province || '');
    setTimeOfDay(item.timeOfDay || '10:00');
    setHotSpot(item.hotSpot || '');
    setIncidentType(item.incidentType);
    setHazardLevel(item.hazardLevel || 'ไม่มีผลกระทบ');
    setSeverity(item.severity);
    setLostDays(item.lostDays);
    setDamageCost(item.damageCost || 0);
    setFuelLeakLiters(item.fuelLeakLiters || 0);
    setFaultStatus(item.faultStatus || 'ฝ่ายถูก');
    setTransportStatus(item.transportStatus || 'ระหว่างการขนส่งขาไป (รถหนัก)');
    setDescription(item.description);
    setCause(item.cause);
    setMainCause(item.mainCause || item.cause);
    setCorrectiveAction(item.correctiveAction);
    setResponsiblePerson(item.responsiblePerson);
    setStatus(item.status);
    setReportFileName(item.reportFileName || '');
    setReportFileData(item.reportFileData || '');
    setIsModalOpen(true);
  };

  const handleDelete = (item: AccidentRecord) => {
    setDeleteConfirmItem(item);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setReportFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setReportFileData(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerQuickAttach = (item: AccidentRecord) => {
    setQuickAttachTargetId(item.id);
    if (quickFileInputRef.current) {
      quickFileInputRef.current.value = '';
      quickFileInputRef.current.click();
    }
  };

  const handleQuickFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !quickAttachTargetId) return;

    const targetRecord = accidents.find(a => a.id === quickAttachTargetId);
    if (!targetRecord) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const fileDataStr = (event.target?.result as string) || '';
      const updatedRecord: AccidentRecord = {
        ...targetRecord,
        reportFileName: file.name,
        reportFileData: fileDataStr,
      };
      onUpdateAccident(updatedRecord);
      if (detailModalItem && detailModalItem.id === targetRecord.id) {
        setDetailModalItem(updatedRecord);
      }
      setQuickAttachTargetId(null);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveQuickFile = (item: AccidentRecord) => {
    if (confirm(`ยืนยันการลบไฟล์แนบ "${item.reportFileName}" หรือไม่?`)) {
      const updatedRecord: AccidentRecord = {
        ...item,
        reportFileName: undefined,
        reportFileData: undefined,
      };
      onUpdateAccident(updatedRecord);
      if (detailModalItem && detailModalItem.id === item.id) {
        setDetailModalItem(updatedRecord);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location || !description) {
      alert('กรุณากรอกสถานที่และรายละเอียดอุบัติเหตุ');
      return;
    }

    if (editingItem) {
      const updatedRecord: AccidentRecord = {
        ...editingItem,
        fleet,
        department: `ฟลีท${fleet}`,
        contactGroup,
        driverName,
        vehiclePlate,
        location,
        province,
        timeOfDay,
        timePeriod: getTimePeriodKey(undefined, timeOfDay),
        hotSpot,
        incidentType,
        hazardLevel: hazardLevel || 'ไม่มีผลกระทบ',
        severity,
        lostDays: severity === 'LTI' ? (lostDays || 1) : 0,
        damageCost: Number(damageCost) || 0,
        fuelLeakLiters: Number(fuelLeakLiters) || 0,
        faultStatus,
        transportStatus,
        description,
        cause: cause || mainCause,
        mainCause,
        correctiveAction: correctiveAction || 'ดำเนินการตามมาตรการป้องกัน CAPA',
        responsiblePerson: responsiblePerson || `เจ้าหน้าที่ความปลอดภัย ฟลีท${fleet}`,
        status,
        reportFileName: reportFileName || undefined,
        reportFileData: reportFileData || undefined,
      };
      onUpdateAccident(updatedRecord);
    } else {
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];
      const monthStr = dateStr.slice(0, 7);

      const newRecord: AccidentRecord = {
        id: `ACC-${today.getFullYear()}-${String(accidents.length + 1).padStart(3, '0')}`,
        date: dateStr,
        month: monthStr,
        fleet,
        department: `ฟลีท${fleet}`,
        contactGroup,
        driverName,
        vehiclePlate,
        location,
        province,
        timeOfDay,
        timePeriod: getTimePeriodKey(undefined, timeOfDay),
        hotSpot,
        incidentType,
        hazardLevel: hazardLevel || 'ไม่มีผลกระทบ',
        severity,
        lostDays: severity === 'LTI' ? (lostDays || 1) : 0,
        damageCost: Number(damageCost) || 0,
        fuelLeakLiters: Number(fuelLeakLiters) || 0,
        faultStatus,
        transportStatus,
        description,
        cause: cause || mainCause,
        mainCause,
        correctiveAction: correctiveAction || 'ดำเนินการตามมาตรการป้องกัน CAPA',
        responsiblePerson: responsiblePerson || `เจ้าหน้าที่ความปลอดภัย ฟลีท${fleet}`,
        status,
        reportFileName: reportFileName || undefined,
        reportFileData: reportFileData || undefined,
      };

      onAddAccident(newRecord);
    }

    setIsModalOpen(false);
  };

  const handleExportExcel = () => {
    const headers = [
      'รหัส',
      'วันที่เกิดเหตุ',
      'ฟลีท (Fleet)',
      'กลุ่มงาน',
      'พนักงานขับรถ',
      'ทะเบียนรถ',
      'สถานที่เกิดเหตุ',
      'จังหวัด',
      'เวลาที่เกิดเหตุ',
      'ประเภทอันตราย',
      'ประเภทอุบัติเหตุ',
      'ผลตัดสินความรับผิด',
      'ระดับความรุนแรง',
      'มูลค่าเสียหาย (บาท)',
      'น้ำมันรั่ว (ลิตร)',
      'รายละเอียดเหตุการณ์',
      'สาเหตุหลัก',
      'มาตรการแก้ไขและป้องกัน',
      'ผู้รับผิดชอบ',
      'สถานะ',
    ];

    const rows = filteredAccidents.map((a) => {
      let badgeStyle: 'danger' | 'warning' | 'success' = 'warning';
      if (a.severity === 'LTI') badgeStyle = 'danger';
      else if (a.severity === 'NLTI') badgeStyle = 'warning';

      return [
        { text: a.id, align: 'center' as const, isBold: true },
        { text: a.date, align: 'center' as const },
        a.fleet || a.department,
        a.contactGroup || '-',
        a.driverName || '-',
        a.vehiclePlate || '-',
        a.location,
        a.province || '-',
        a.timeOfDay || '-',
        a.hazardLevel || 'ไม่มีผลกระทบ',
        a.incidentType,
        a.faultStatus || '-',
        { text: a.severity, badgeStyle, align: 'center' as const },
        { text: (a.damageCost || 0).toLocaleString(), align: 'right' as const },
        { text: (a.fuelLeakLiters || 0).toLocaleString(), align: 'right' as const },
        a.description,
        a.cause || a.mainCause || '-',
        a.correctiveAction,
        a.responsiblePerson,
        { text: a.status, align: 'center' as const },
      ];
    });

    const totalLTI = accidents.filter(a => a.severity === 'LTI').length;
    const totalNLTI = accidents.filter(a => a.severity === 'NLTI').length;

    exportToStyledExcel(
      `Fleet_Accident_Report_${new Date().toISOString().split('T')[0]}`,
      'รายงานการเกิดอุบัติเหตุฟลีทขนส่ง (Fleet Transport Accident & Incident Report)',
      [
        {
          title: 'รายการบันทึกอุบัติเหตุการขนส่งแยกรวมตามฟลีทและกลุ่มงาน',
          headers,
          rows,
        },
      ],
      [
        { label: 'อุบัติเหตุรวมทั้งหมด', value: accidents.length },
        { label: 'ถึงขั้นหยุดงาน (LTI)', value: totalLTI },
        { label: 'ไม่หยุดงาน (NLTI)', value: totalNLTI },
        { label: 'น้ำมันรั่วไหลรวม', value: `${totalFuelLeak.toLocaleString()} ลิตร` },
        { label: 'มูลค่าเสียหายรวม', value: `${totalDamageCost.toLocaleString()} บาท` },
      ]
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-5 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        <div className="relative z-10">
          <h2 className="text-lg font-bold text-white flex items-center">
            <Activity className="w-5 h-5 text-rose-400 mr-2 animate-pulse" />
            1. Accident & Incident (ทะเบียนบันทึกอุบัติเหตุและอุบัติการณ์)
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            บันทึกอุบัติเหตุขนส่งสินค้าวัตถุอันตราย แยกรายฟลีทและกลุ่มงาน (สระบุรี, สุราษฎร์ธานี, สงขลา) พนักงานขับรถ ทะเบียนรถ ผลการตัดสินความรับผิด และปริมาณน้ำมันรั่วไหล
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10">
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400 text-xs font-bold px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-sm hover:scale-105"
            title="ส่งออกรายงานอุบัติเหตุเป็นไฟล์ Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-100" />
            <span>ส่งออก Excel</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md cursor-pointer hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            <span>บันทึกอุบัติเหตุใหม่</span>
          </button>
        </div>
      </div>

      {/* Vibrant Colorful Summary KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Card 1: Total Accidents */}
        <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-sky-500 rounded-2xl p-4 text-white shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-xl -mr-4 -mt-4 pointer-events-none group-hover:scale-125 transition-transform"></div>
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-bold text-sky-100 uppercase tracking-wider">อุบัติเหตุรวม</span>
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30">
              <Activity className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="mt-2 relative z-10">
            <h3 className="text-2xl font-black text-white tracking-tight">{filteredAccidents.length} <span className="text-xs font-semibold text-sky-200">เคส</span></h3>
            <div className="mt-1 flex items-center text-[10px] text-sky-100 font-medium">
              <span className="bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-full border border-white/20">
                สระบุรี {topicStats.saraburiCount} | สุราษฎร์ {topicStats.suratCount} | สงขลา {topicStats.songkhlaCount}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: LTI */}
        <div className="bg-gradient-to-br from-rose-600 via-red-600 to-pink-600 rounded-2xl p-4 text-white shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-xl -mr-4 -mt-4 pointer-events-none group-hover:scale-125 transition-transform"></div>
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-bold text-rose-100 uppercase tracking-wider">ถึงขั้นหยุดงาน (LTI)</span>
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="mt-2 relative z-10">
            <h3 className="text-2xl font-black text-white tracking-tight">{topicStats.ltiCount} <span className="text-xs font-semibold text-rose-200">เคส</span></h3>
            <div className="mt-1 flex items-center text-[10px] text-rose-100 font-bold">
              <span className="bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-full border border-white/20">
                วันหยุดงานรวม {topicStats.ltiDays} วัน
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: NLTI */}
        <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-yellow-500 rounded-2xl p-4 text-white shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-xl -mr-4 -mt-4 pointer-events-none group-hover:scale-125 transition-transform"></div>
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-bold text-amber-100 uppercase tracking-wider">ไม่หยุดงาน (NLTI)</span>
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30">
              <AlertOctagon className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="mt-2 relative z-10">
            <h3 className="text-2xl font-black text-white tracking-tight">{topicStats.nltiCount} <span className="text-xs font-semibold text-amber-100">เคส</span></h3>
            <div className="mt-1 flex items-center text-[10px] text-amber-100 font-medium">
              <span className="bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-full border border-white/20">
                ปฐมพยาบาล / ทำงานต่อได้
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: Property Damage Cost */}
        <div className="bg-gradient-to-br from-purple-700 via-violet-600 to-fuchsia-600 rounded-2xl p-4 text-white shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-xl -mr-4 -mt-4 pointer-events-none group-hover:scale-125 transition-transform"></div>
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-bold text-purple-100 uppercase tracking-wider">มูลค่าเสียหายรวม</span>
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30">
              <Coins className="w-5 h-5 text-amber-300" />
            </div>
          </div>
          <div className="mt-2 relative z-10">
            <h3 className="text-2xl font-black text-amber-200 tracking-tight">{totalDamageCost.toLocaleString()} <span className="text-xs font-bold text-purple-100">บาท</span></h3>
            <div className="mt-1 flex items-center text-[10px] text-purple-100 font-medium">
              <span className="bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-full border border-white/20">
                เฉลี่ย {filteredAccidents.length > 0 ? Math.round(totalDamageCost / filteredAccidents.length).toLocaleString() : 0} ฿/เคส
              </span>
            </div>
          </div>
        </div>

        {/* Card 5: Fuel Leak */}
        <div className="bg-gradient-to-br from-teal-600 via-emerald-600 to-cyan-600 rounded-2xl p-4 text-white shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 relative overflow-hidden group col-span-2 sm:col-span-1">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-xl -mr-4 -mt-4 pointer-events-none group-hover:scale-125 transition-transform"></div>
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-bold text-teal-100 uppercase tracking-wider">น้ำมันรั่วไหลรวม</span>
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30">
              <Droplets className="w-5 h-5 text-cyan-200" />
            </div>
          </div>
          <div className="mt-2 relative z-10">
            <h3 className="text-2xl font-black text-cyan-100 tracking-tight">{totalFuelLeak.toLocaleString()} <span className="text-xs font-semibold text-teal-100">ลิตร</span></h3>
            <div className="mt-1 flex items-center text-[10px] text-teal-100 font-medium">
              <span className="bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-full border border-white/20">
                พบรั่วไหล {fuelLeakList.length} รายการ
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Accident by Time Period Analytics & Filter Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center">
              <Clock className="w-5 h-5 text-indigo-600 mr-2 shrink-0" />
              <span>สถิติอุบัติเหตุจำแนกตามช่วงเวลา (Accident by Time Period)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              คลิกเลือกช่วงเวลาเพื่อกรองตารางรายการอุบัติเหตุเฉพาะช่วงเวลานั้นๆ
            </p>
          </div>
          {peakPeriodItem && peakPeriodItem['อุบัติเหตุรวม'] > 0 && (
            <div className="flex items-center space-x-1.5 bg-rose-50 border border-rose-200 text-rose-800 px-3 py-1.5 rounded-xl text-xs font-bold shrink-0">
              <Zap className="w-4 h-4 text-rose-600 fill-rose-500 shrink-0" />
              <span>ช่วงเวลาเสี่ยงสูงสุด: <strong className="text-rose-700">{peakPeriodItem.timeLabel}</strong> ({peakPeriodItem['อุบัติเหตุรวม']} ครั้ง / {peakPeriodItem['เปอร์เซ็นต์ (%)']}%)</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Bar Chart (2 columns) */}
          <div className="lg:col-span-2 bg-slate-50/60 p-3.5 rounded-xl border border-slate-100">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-700 flex items-center">
                <BarChart3 className="w-4 h-4 text-sky-600 mr-1.5" />
                กราฟแสดงจำนวนอุบัติเหตุ LTI / NLTI ตามช่วงเวลา
              </span>
              <span className="text-[11px] text-slate-400">หน่วย: ครั้ง</span>
            </div>
            <div className="h-48 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timePeriodChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="timeLabel" stroke="#475569" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '4px' }} />
                  <Bar dataKey="อุบัติเหตุถึงขั้นหยุดงาน (LTI)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="อุบัติเหตุไม่หยุดงาน (NLTI)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Filter Buttons per Time Period (1 column) */}
          <div className="space-y-2 flex flex-col justify-center">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-0.5 flex items-center">
              <ShieldAlert className="w-3.5 h-3.5 text-indigo-600 mr-1.5" />
              กรองตารางตามช่วงเวลา
            </span>
            {timePeriodChartData.map((item) => {
              const topicKey = `TIME_${item.periodKey}`;
              const isSelected = activeTopic === topicKey;

              return (
                <button
                  key={item.periodKey}
                  onClick={() => setActiveTopic(isSelected ? 'ALL' : topicKey)}
                  className={`w-full p-2.5 rounded-xl border transition-all text-left flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-700 shadow-md ring-2 ring-indigo-300'
                      : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <div
                      className={`w-3 h-3 rounded-full shrink-0 ${isSelected ? 'bg-white' : ''}`}
                      style={{ backgroundColor: isSelected ? undefined : item.color }}
                    ></div>
                    <div>
                      <p className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-900'}`}>{item.timeLabel}</p>
                      <p className={`text-[10px] ${isSelected ? 'text-indigo-100' : 'text-slate-500'}`}>{item.subLabel}</p>
                    </div>
                  </div>
                  <div className="text-right flex items-center space-x-2">
                    <span className={`text-xs font-black ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                      {item['อุบัติเหตุรวม']} <span className={`text-[10px] font-normal ${isSelected ? 'text-indigo-200' : 'text-slate-500'}`}>ครั้ง</span>
                    </span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                      isSelected ? 'bg-white/20 text-white border-white/30' : item.badgeBg
                    }`}>
                      {item['เปอร์เซ็นต์ (%)']}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      {/* Accident Statistics by Province/Area Analytics & Interactive Filter Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center">
              <MapPin className="w-5 h-5 text-fuchsia-700 mr-2 shrink-0" />
              <span>สถิติการเกิดอุบัติเหตุรายจังหวัด/พื้นที่</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              คลิกเลือกจังหวัดด้านขวาหรือแท่งกราฟเพื่อกรองรายการอุบัติเหตุในพื้นที่นั้นๆ
            </p>
          </div>
          {topProvinceItem && topProvinceItem['จำนวนครั้ง'] > 0 && (
            <div className="flex items-center space-x-1.5 bg-fuchsia-50 border border-fuchsia-200 text-fuchsia-900 px-3 py-1.5 rounded-xl text-xs font-bold shrink-0">
              <Map className="w-4 h-4 text-fuchsia-700 shrink-0" />
              <span>พื้นที่เกิดอุบัติเหตุสูงสุด: <strong className="text-fuchsia-800">{topProvinceItem.province}</strong> ({topProvinceItem['จำนวนครั้ง']} ครั้ง / {topProvinceItem['เปอร์เซ็นต์ (%)']}%)</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Horizontal Bar Chart (2 columns) */}
          <div className="lg:col-span-2 bg-slate-50/60 p-3.5 rounded-xl border border-slate-100">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-700 flex items-center">
                <BarChart3 className="w-4 h-4 text-fuchsia-700 mr-1.5" />
                กราฟแสดงจำนวนอุบัติเหตุสะสมแยกรายจังหวัด
              </span>
              <span className="text-[11px] text-slate-400">หน่วย: ครั้ง</span>
            </div>
            <div className="h-64 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={provinceChartData}
                  margin={{ top: 5, right: 20, left: 20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis type="number" stroke="#64748b" fontSize={10} allowDecimals={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="province"
                    stroke="#334155"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#cbd5e1' }}
                    width={100}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', fontSize: '11px' }}
                    formatter={(val: any) => [`${val} ครั้ง`, 'จำนวนอุบัติเหตุ']}
                  />
                  <Bar dataKey="จำนวนครั้ง" fill="#8b2671" radius={[0, 4, 4, 0]} barSize={16}>
                    {provinceChartData.map((entry, index) => {
                      const colorIndex = Math.min(index, provinceColorsList.length - 1);
                      return (
                        <Cell
                          key={`cell-p-${index}`}
                          fill={provinceColorsList[colorIndex]}
                          className="cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => {
                            const topicKey = `PROV_${entry.province}`;
                            setActiveTopic(activeTopic === topicKey ? 'ALL' : topicKey);
                          }}
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Filter Buttons per Province (1 column) */}
          <div className="space-y-1.5 flex flex-col justify-center max-h-72 overflow-y-auto pr-1">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-0.5 flex items-center">
              <MapPin className="w-3.5 h-3.5 text-fuchsia-700 mr-1.5" />
              กรองตารางตามจังหวัด
            </span>
            {provinceChartData.map((item, idx) => {
              const topicKey = `PROV_${item.province}`;
              const isSelected = activeTopic === topicKey;
              const colorIndex = Math.min(idx, provinceColorsList.length - 1);

              return (
                <button
                  key={item.province}
                  onClick={() => setActiveTopic(isSelected ? 'ALL' : topicKey)}
                  className={`w-full p-2 rounded-xl border transition-all text-left flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-fuchsia-800 text-white border-fuchsia-900 shadow-md ring-2 ring-fuchsia-300'
                      : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <div
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${isSelected ? 'bg-white' : ''}`}
                      style={{ backgroundColor: isSelected ? undefined : provinceColorsList[colorIndex] }}
                    ></div>
                    <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-900'}`}>{item.province}</span>
                  </div>
                  <div className="text-right flex items-center space-x-1.5">
                    <span className={`text-xs font-black ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                      {item['จำนวนครั้ง']} <span className={`text-[10px] font-normal ${isSelected ? 'text-fuchsia-200' : 'text-slate-500'}`}>ครั้ง</span>
                    </span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                      isSelected ? 'bg-white/20 text-white border-white/30' : 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200'
                    }`}>
                      {item['เปอร์เซ็นต์ (%)']}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
        {/* Fleet Filter Tabs & Search Bar */}
        <div className="flex items-center justify-between gap-3 overflow-x-auto pb-1 border-b border-slate-200">
          <div className="flex items-center space-x-2">
            <Truck className="w-4 h-4 text-sky-600 shrink-0 ml-1" />
            <span className="text-xs font-bold text-slate-800 mr-1 shrink-0">เลือกฟลีท:</span>
            <div className="flex space-x-1.5">
              {fleetList.map((f) => {
                const count = f === 'ทั้งหมด' 
                  ? accidents.length 
                  : accidents.filter(a => (a.fleet || a.department).includes(f)).length;

                // Vibrant styles per fleet
                let activeStyle = 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-bold shadow-md shadow-sky-600/20';
                if (f === 'สระบุรี') activeStyle = 'bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold shadow-md shadow-blue-500/20';
                if (f === 'สุราษฎร์ธานี') activeStyle = 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold shadow-md shadow-emerald-500/20';
                if (f === 'สงขลา') activeStyle = 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold shadow-md shadow-purple-500/20';

                return (
                  <button
                    key={f}
                    onClick={() => setSelectedFleet(f)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs transition-all cursor-pointer flex items-center space-x-2 ${
                      selectedFleet === f
                        ? activeStyle
                        : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 font-medium'
                    }`}
                  >
                    <span>{f === 'ทั้งหมด' ? 'ทุกฟลีท' : `ฟลีท${f}`}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                      selectedFleet === f ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative w-64 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="ค้นหา พขร., ทะเบียน, จังหวัด..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-sky-500 shadow-2xs"
            />
          </div>
        </div>

        {/* Detailed Accident Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="p-3 border-b border-slate-200 flex justify-between items-center text-xs text-slate-500">
            <span>แสดงรายการอุบัติเหตุเรียงจากล่าสุดไปหาเคสแรก (รวม {sortedDisplayedAccidents.length} รายการ)</span>
            <span className="text-[11px] text-slate-400">คลิกที่แถวตัวหนังสือเพื่อเปิดกล่องแก้ไข หรือกดปุ่มดูรายละเอียด (PDF) เพื่อเปิดไฟล์ PDF</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-700">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200 sticky top-0 z-10">
                <tr>
                  <th className="py-3 px-3">1. วันที่ / เวลา / รหัส</th>
                  <th className="py-3 px-3">2. ฟลีท / พขร. / ทะเบียน</th>
                  <th className="py-3 px-3">3. กลุ่มงาน / ประเภทอันตราย</th>
                  <th className="py-3 px-3">4. สถานที่ / จังหวัด</th>
                  <th className="py-3 px-3 text-center">5. รายละเอียดข้อมูล</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {sortedDisplayedAccidents.map((item) => (
                  <tr 
                    key={item.id} 
                    onClick={() => handleOpenEdit(item)}
                    className="hover:bg-amber-50/60 transition-colors cursor-pointer group"
                    title="คลิกที่ตัวหนังสือในแถวเพื่อเปิดกล่องแก้ไขข้อมูล"
                  >
                    {/* 1. Date / Time / ID */}
                    <td className="py-3.5 px-3 font-mono text-slate-900 whitespace-nowrap">
                      <div className="font-bold text-slate-900 text-xs">{item.date}</div>
                      {item.timeOfDay && (
                        <div className="text-[11px] text-sky-700 font-semibold mt-0.5">
                          ⏰ {item.timeOfDay} น.
                        </div>
                      )}
                      <div className="text-[10px] text-slate-400 mt-0.5">{item.id}</div>
                    </td>

                    {/* 2. Fleet / Driver / Plate */}
                    <td className="py-3.5 px-3 text-slate-800">
                      <div className="font-bold text-sky-800 flex items-center gap-1 text-xs">
                        <Truck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                        <span>ฟลีท{item.fleet || item.department.replace('ฟลีท', '')}</span>
                      </div>
                      {item.driverName && (
                        <div className="text-[11px] text-slate-700 font-medium mt-1 flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{item.driverName}</span>
                        </div>
                      )}
                      {item.vehiclePlate && (
                        <div className="text-[10px] font-mono text-amber-900 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 inline-block mt-1 font-semibold">
                          🚗 {item.vehiclePlate}
                        </div>
                      )}
                    </td>

                    {/* 3. Work Group & Hazard Level */}
                    <td className="py-3.5 px-3 text-slate-800 max-w-[240px]">
                      <span className="inline-block text-[11px] font-semibold text-purple-900 bg-purple-50/90 border border-purple-200 px-2.5 py-1 rounded-lg leading-snug">
                        {item.contactGroup || item.department || '-'}
                      </span>
                      <div className="mt-1 flex items-center gap-1">
                        <span className="text-[10px] text-slate-500 font-medium">ประเภทอันตราย:</span>
                        <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                          item.hazardLevel === 'รุนแรง' ? 'bg-rose-100 text-rose-800 border-rose-300 font-black shadow-xs' :
                          item.hazardLevel === 'ปานกลาง' ? 'bg-amber-100 text-amber-900 border-amber-300' :
                          item.hazardLevel === 'เล็กน้อย' ? 'bg-sky-100 text-sky-800 border-sky-300' :
                          'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                          {item.hazardLevel || 'ไม่มีผลกระทบ'}
                        </span>
                      </div>
                    </td>

                    {/* 4. Location / Province */}
                    <td className="py-3.5 px-3 text-slate-800 max-w-[200px]">
                      <div className="font-bold text-slate-900 flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                        <span>{item.location}</span>
                      </div>
                      {item.province && (
                        <div className="text-[11px] text-slate-600 font-medium ml-4 mt-0.5">
                          จ.{item.province}
                        </div>
                      )}
                    </td>

                    {/* 5. View Detail Action Button & File Attachment */}
                    <td className="py-3.5 px-3 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => openAccidentPdfWindow(item)}
                          className="inline-flex items-center space-x-1.5 bg-rose-600 hover:bg-rose-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs group-hover:scale-105 cursor-pointer"
                          title="เปิดไฟล์รายงานอุบัติเหตุ PDF อย่างเดียว"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>ดูรายละเอียด (PDF)</span>
                        </button>

                        <button
                          onClick={() => handleOpenEdit(item)}
                          title="แก้ไขรายการ"
                          className="p-1.5 bg-slate-100 hover:bg-amber-100 text-amber-700 rounded-lg transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDelete(item)}
                          title="ลบรายการ"
                          className="p-1.5 bg-slate-100 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Display attached file badge (External File Upload) */}
                      <div className="mt-1.5 flex items-center justify-center text-[11px]">
                        {item.reportFileName && item.reportFileData ? (
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-300 max-w-[210px] shadow-2xs">
                            <a
                              href={item.reportFileData}
                              download={item.reportFileName}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-800 font-semibold hover:underline truncate"
                              title={`ดาวน์โหลดไฟล์แนบจากภายนอก: ${item.reportFileName}`}
                            >
                              <Paperclip className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span className="truncate">{item.reportFileName}</span>
                            </a>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveQuickFile(item);
                              }}
                              className="text-slate-400 hover:text-rose-600 p-0.5 rounded cursor-pointer shrink-0"
                              title="ลบไฟล์แนบ"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerQuickAttach(item);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white hover:bg-emerald-50 text-emerald-700 hover:text-emerald-800 border border-dashed border-emerald-300 hover:border-emerald-500 transition-all cursor-pointer text-[10px] font-medium"
                            title="อัพโหลดไฟล์รายงานสอบสวนจากภายนอก (PDF, Word, รูปภาพ)"
                          >
                            <Paperclip className="w-3 h-3 text-emerald-600" />
                            <span>+ แนบไฟล์รายงาน (อัพโหลดภายนอก)</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Hidden input for quick table attachment */}
      <input
        type="file"
        ref={quickFileInputRef}
        onChange={handleQuickFileChange}
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
        className="hidden"
      />

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl text-slate-800 my-8">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
              <Activity className="w-5 h-5 text-rose-600 mr-2" />
              {editingItem ? 'แก้ไขบันทึกอุบัติเหตุขนส่ง' : 'บันทึกอุบัติเหตุขนส่งใหม่'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              
              {/* Work Group Selection */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">กลุ่มงาน (Work Group) *</label>
                <select
                  value={contactGroup}
                  onChange={(e) => setContactGroup(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-purple-500 font-semibold"
                >
                  <option value="กลุ่มงาน OR-ปขธ.ร.1.4.2566 น้ำมันใสภาคเหนือ">กลุ่มงาน OR-ปขธ.ร.1.4.2566 น้ำมันใสภาคเหนือ</option>
                  <option value="กลุ่มงาน OR-ปขธ.ร.1.19.2566 น้ำมันใสภาคใต้">กลุ่มงาน OR-ปขธ.ร.1.19.2566 น้ำมันใสภาคใต้</option>
                  <option value="กลุ่มงาน OR-ปขธ.ร.1.22.2566 น้ำมันอากาศยานภาคภาคใต้">กลุ่มงาน OR-ปขธ.ร.1.22.2566 น้ำมันอากาศยานภาคภาคใต้</option>
                </select>
              </div>

              {/* Fleet & Driver info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ฟลีท (Fleet) *</label>
                  <select
                    value={fleet}
                    onChange={(e) => setFleet(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 font-semibold"
                  >
                    <option value="สุราษฎร์ธานี">ฟลีทสุราษฎร์ธานี</option>
                    <option value="สระบุรี">ฟลีทสระบุรี</option>
                    <option value="สงขลา">ฟลีทสงขลา</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ชื่อพนักงานขับรถ (พขร.)</label>
                  <input
                    type="text"
                    placeholder="เช่น นายอถัพล โพธิ์สุวรรณ"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ทะเบียนรถ (หัว/หาง)</label>
                  <input
                    type="text"
                    placeholder="เช่น นศ.70-5406/นศ.70-3762"
                    value={vehiclePlate}
                    onChange={(e) => setVehiclePlate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 font-mono"
                  />
                </div>
              </div>

              {/* Location & Province & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">สถานที่เกิดเหตุ *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น เคียนซา / เคียนซา"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">จังหวัด *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น สุราษฎร์ธานี"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">เวลาที่เกิดเหตุ</label>
                  <input
                    type="text"
                    placeholder="เช่น 07:39"
                    value={timeOfDay}
                    onChange={(e) => setTimeOfDay(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 font-mono"
                  />
                </div>
              </div>

              {/* Hazard Level, Incident type, Fault status & Severity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-slate-800 font-bold mb-1">ประเภทอันตราย *</label>
                  <select
                    value={hazardLevel}
                    onChange={(e) => setHazardLevel(e.target.value)}
                    className="w-full bg-amber-50/70 border border-amber-300 rounded-xl p-2.5 text-slate-900 font-semibold focus:outline-none focus:border-amber-500"
                  >
                    <option value="ไม่มีผลกระทบ">ไม่มีผลกระทบ</option>
                    <option value="เล็กน้อย">เล็กน้อย</option>
                    <option value="ปานกลาง">ปานกลาง</option>
                    <option value="รุนแรง">รุนแรง</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ประเภทอุบัติเหตุ</label>
                  <input
                    type="text"
                    placeholder="เช่น ความผิดคู่กรณี / เฉี่ยวชน / พลิกคว่ำ"
                    value={incidentType}
                    onChange={(e) => setIncidentType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ผลตัดสินความรับผิด</label>
                  <select
                    value={faultStatus}
                    onChange={(e) => setFaultStatus(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  >
                    <option value="ฝ่ายถูก">ฝ่ายถูก (คู่กรณีเป็นฝ่ายผิด)</option>
                    <option value="ฝ่ายผิด">ฝ่ายผิด (พขร. ศิรินคร เป็นฝ่ายผิด)</option>
                    <option value="ประมาทร่วม">ประมาทร่วม</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ระดับความรุนแรง</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as InjurySeverity)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  >
                    <option value="NLTI">ไม่หยุดงาน (NLTI)</option>
                    <option value="LTI">ถึงขั้นหยุดงาน (LTI)</option>
                  </select>
                </div>
              </div>

              {/* Losses */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {severity === 'LTI' && (
                  <div>
                    <label className="block text-rose-700 font-medium mb-1">วันหยุดงาน (Days)</label>
                    <input
                      type="number"
                      min={1}
                      value={lostDays}
                      onChange={(e) => setLostDays(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-rose-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-rose-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-amber-800 font-medium mb-1">มูลค่าเสียหาย (บาท)</label>
                  <input
                    type="number"
                    min={0}
                    value={damageCost}
                    onChange={(e) => setDamageCost(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-amber-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-amber-800 font-medium mb-1">น้ำมันรั่วไหล (ลิตร)</label>
                  <input
                    type="number"
                    min={0}
                    value={fuelLeakLiters}
                    onChange={(e) => setFuelLeakLiters(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-amber-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">รายละเอียดอุบัติเหตุ *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="รายละเอียดเหตุการณ์ที่เกิดขึ้น..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">สาเหตุหลัก (Root Cause)</label>
                <input
                  type="text"
                  placeholder="เช่น ขับรถไม่มีสมาธิ / ประเมินระยะเบรกผิดพลาด / คู่กรณีเลี้ยวตัดหน้า"
                  value={cause}
                  onChange={(e) => setCause(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">มาตรการแก้ไขและป้องกัน (CAPA)</label>
                <textarea
                  rows={2}
                  placeholder="มาตรการแก้ไขเฉพาะหน้าและการป้องกันไม่ให้เกิดซ้ำ..."
                  value={correctiveAction}
                  onChange={(e) => setCorrectiveAction(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ผู้รับผิดชอบ</label>
                  <input
                    type="text"
                    placeholder="เจ้าหน้าที่ความปลอดภัย ฟลีท..."
                    value={responsiblePerson}
                    onChange={(e) => setResponsiblePerson(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">สถานะ</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as StatusType)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  >
                    <option value="ดำเนินการเสร็จสิ้น">ดำเนินการเสร็จสิ้น</option>
                    <option value="กำลังดำเนินการ">กำลังดำเนินการ</option>
                  </select>
                </div>
              </div>

              {/* Investigation Report Upload Section */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 mt-2">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-800 font-bold flex items-center gap-1.5 text-xs">
                    <Paperclip className="w-4 h-4 text-sky-600" />
                    <span>แนบไฟล์รายงานการสอบสวนอุบัติเหตุ (Investigation Report)</span>
                  </label>
                  {reportFileName && (
                    <span className="text-[10px] text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded font-mono font-semibold">
                      ✓ แนบไฟล์เรียบร้อย
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  แนบไฟล์เอกสารรายงานผลสอบสวนหาสาเหตุอุบัติเหตุ (รองรับ PDF, Word, รูปภาพ)
                </p>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  className="hidden"
                />

                {reportFileName ? (
                  <div className="flex items-center justify-between bg-white border border-sky-200 rounded-xl p-2.5 text-xs shadow-2xs">
                    <div className="flex items-center space-x-2 truncate mr-2">
                      <FileText className="w-4 h-4 text-sky-600 shrink-0" />
                      <span className="text-slate-900 font-medium truncate">{reportFileName}</span>
                    </div>
                    <div className="flex items-center space-x-2 shrink-0">
                      {reportFileData && (
                        <a
                          href={reportFileData}
                          download={reportFileName}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1 px-2.5 py-1 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-300 rounded-lg text-xs font-semibold transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 text-sky-600" />
                          <span>เปิดดู/ดาวน์โหลด</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setReportFileName('');
                          setReportFileData('');
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="p-1.5 bg-slate-100 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                        title="ลบไฟล์แนบ"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-slate-300 hover:border-sky-500 bg-white hover:bg-slate-50 rounded-xl p-3 text-slate-700 hover:text-slate-900 text-xs font-medium transition-all flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-sky-600" />
                    <span>คลิกเลือกไฟล์รายงานสอบสวนอุบัติเหตุ (PDF / Word / Image)</span>
                  </button>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl transition-colors cursor-pointer font-semibold shadow-2xs"
                >
                  {editingItem ? 'บันทึกการแก้ไข' : 'บันทึกอุบัติเหตุ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Confirmation Modal for Deletion */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-rose-200 rounded-xl max-w-md w-full p-6 shadow-2xl text-slate-800 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center space-x-3 text-rose-600 mb-4">
              <div className="p-2.5 bg-rose-50 rounded-xl border border-rose-200 shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">ยืนยันการลบบันทึกอุบัติเหตุ</h3>
                <p className="text-xs text-slate-500">การดำเนินการนี้จะลบรายการออกจากระบบทันที</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 my-4 text-xs space-y-1.5">
              <p className="text-slate-500">
                รหัสอุบัติเหตุ: <span className="text-rose-600 font-mono font-bold">{deleteConfirmItem.id}</span>
              </p>
              <p className="text-slate-800 font-medium line-clamp-2">
                {deleteConfirmItem.driverName} ({deleteConfirmItem.vehiclePlate}) - {deleteConfirmItem.location}
              </p>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setDeleteConfirmItem(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg transition-colors cursor-pointer font-medium"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  onDeleteAccident(deleteConfirmItem.id);
                  setDeleteConfirmItem(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs rounded-lg transition-colors font-bold cursor-pointer shadow-2xs"
              >
                ยืนยันลบรายการ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detailed View Modal */}
      {detailModalItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 shadow-2xl text-slate-800 my-8 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-200">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="p-2 bg-sky-50 text-sky-700 rounded-xl border border-sky-200">
                    <Activity className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      รายละเอียดรายงานอุบัติเหตุและอุบัติการณ์
                    </h3>
                    <div className="flex items-center space-x-2 text-xs text-slate-500 font-mono mt-0.5">
                      <span>รหัสอ้างอิง: <strong className="text-slate-800">{detailModalItem.id}</strong></span>
                      <span>•</span>
                      <span>วันที่: <strong className="text-slate-800">{detailModalItem.date}</strong></span>
                      {detailModalItem.timeOfDay && (
                        <>
                          <span>•</span>
                          <span>เวลา: <strong className="text-sky-700">{detailModalItem.timeOfDay} น.</strong></span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => openAccidentPdfWindow(detailModalItem)}
                  className="inline-flex items-center space-x-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-2xs transition-colors cursor-pointer"
                  title="เปิดไฟล์ PDF และพิมพ์รายงาน"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>เปิดไฟล์ PDF</span>
                </button>

                {detailModalItem.status === 'ดำเนินการเสร็จสิ้น' ? (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                    เสร็จสิ้น
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                    <Clock className="w-3.5 h-3.5 mr-1 text-amber-600" />
                    กำลังดำเนินการ
                  </span>
                )}

                <button
                  onClick={() => setDetailModalItem(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="py-4 space-y-4 text-xs">
              {/* Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-medium block">ฟลีทขนส่ง</span>
                  <span className="font-bold text-sky-700 text-xs">
                    ฟลีท{detailModalItem.fleet || detailModalItem.department.replace('ฟลีท', '')}
                  </span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-medium block">ประเภทอันตราย</span>
                  <span className={`font-bold text-xs ${
                    detailModalItem.hazardLevel === 'รุนแรง' ? 'text-rose-700 font-black' :
                    detailModalItem.hazardLevel === 'ปานกลาง' ? 'text-amber-700' :
                    detailModalItem.hazardLevel === 'เล็กน้อย' ? 'text-sky-700' : 'text-slate-600'
                  }`}>
                    {detailModalItem.hazardLevel || 'ไม่มีผลกระทบ'}
                  </span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-medium block">ประเด็นความผิด</span>
                  <span className={`font-bold text-xs ${
                    detailModalItem.faultStatus === 'ฝ่ายถูก' ? 'text-emerald-700' :
                    detailModalItem.faultStatus === 'ฝ่ายผิด' ? 'text-rose-700' : 'text-amber-700'
                  }`}>
                    {detailModalItem.faultStatus || 'ฝ่ายถูก'}
                  </span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-medium block">ระดับความรุนแรง</span>
                  <span className={`font-bold text-xs ${
                    detailModalItem.severity === 'LTI' ? 'text-rose-700' : 'text-amber-700'
                  }`}>
                    {detailModalItem.severity === 'LTI' ? `LTI (หยุดงาน ${detailModalItem.lostDays} วัน)` : 'NLTI (ไม่หยุดงาน)'}
                  </span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-medium block">มูลค่าความเสียหาย</span>
                  <span className="font-bold text-amber-800 text-xs">
                    {detailModalItem.damageCost ? `${detailModalItem.damageCost.toLocaleString()} บาท` : '0 บาท'}
                  </span>
                </div>
              </div>

              {/* Grid 1: Basic Info */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center space-x-2">
                  <Truck className="w-4 h-4 text-sky-600" />
                  <span>1. ข้อมูลการขนส่งและสถานที่เกิดเหตุ</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px]">พนักงานขับรถ (พขร.):</span>
                    <span className="font-bold text-slate-900">{detailModalItem.driverName || 'ไม่ระบุ'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px]">ทะเบียนรถ (หัว/หาง):</span>
                    <span className="font-mono font-bold text-slate-900">{detailModalItem.vehiclePlate || 'ไม่ระบุ'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px]">กลุ่มงาน / สัญญา:</span>
                    <span className="font-medium text-purple-800">{detailModalItem.contactGroup || detailModalItem.department || '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px]">ลักษณะการขนส่ง:</span>
                    <span className="font-medium text-slate-800">{detailModalItem.transportStatus || '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px]">สถานที่เกิดเหตุ:</span>
                    <span className="font-semibold text-slate-900">{detailModalItem.location}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px]">จังหวัด:</span>
                    <span className="font-semibold text-slate-900">{detailModalItem.province || '-'}</span>
                  </div>
                  {detailModalItem.hotSpot && (
                    <div className="col-span-1 sm:col-span-2">
                      <span className="text-slate-400 font-medium block text-[11px]">จุดเสี่ยง / พิกัด (Hotspot):</span>
                      <span className="font-mono text-slate-800">{detailModalItem.hotSpot}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Grid 2: Environmental Impact & Losses */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center space-x-2">
                  <Droplets className="w-4 h-4 text-amber-600" />
                  <span>2. ผลกระทบน้ำมันรั่วไหล & ความเสียหาย</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px]">ปริมาณน้ำมันรั่วไหล:</span>
                    <span className={`font-bold ${
                      detailModalItem.fuelLeakLiters && detailModalItem.fuelLeakLiters > 0 ? 'text-rose-600' : 'text-slate-700'
                    }`}>
                      {detailModalItem.fuelLeakLiters && detailModalItem.fuelLeakLiters > 0 
                        ? `${detailModalItem.fuelLeakLiters.toLocaleString()} ลิตร` 
                        : 'ไม่มีน้ำมันรั่วไหล'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px]">ประเภทอุบัติเหตุ:</span>
                    <span className="font-semibold text-slate-800">{detailModalItem.incidentType}</span>
                  </div>
                </div>
              </div>

              {/* Grid 3: Description & Root Cause */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-sky-600" />
                  <span>3. รายละเอียดเหตุการณ์ & สาเหตุการเกิดเหตุ (Root Cause)</span>
                </h4>
                <div className="space-y-2">
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px] mb-0.5">ลักษณะและรายละเอียดเหตุการณ์:</span>
                    <p className="p-3 bg-slate-50 rounded-xl text-slate-800 leading-relaxed font-medium border border-slate-200">
                      {detailModalItem.description}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px] mb-0.5">สาเหตุการเกิดอุบัติเหตุ:</span>
                    <p className="p-3 bg-amber-50/60 text-amber-900 rounded-xl leading-relaxed border border-amber-200">
                      {detailModalItem.cause}
                    </p>
                  </div>
                  {detailModalItem.mainCause && (
                    <div>
                      <span className="text-slate-400 font-medium block text-[11px] mb-0.5">สาเหตุหลัก (Main / Root Cause):</span>
                      <p className="p-2.5 bg-sky-50 text-sky-900 font-semibold rounded-xl border border-sky-200">
                        {detailModalItem.mainCause}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Grid 4: CAPA & Responsible Person */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 text-emerald-600" />
                  <span>4. มาตรการแก้ไขป้องกัน (CAPA) & ผู้รับผิดชอบ</span>
                </h4>
                <div className="space-y-2">
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px] mb-0.5">มาตรการแก้ไขและป้องกัน:</span>
                    <p className="p-3 bg-emerald-50/60 text-emerald-900 rounded-xl leading-relaxed border border-emerald-200">
                      {detailModalItem.correctiveAction}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px]">ผู้รับผิดชอบดำเนินการ:</span>
                    <span className="font-bold text-slate-800">{detailModalItem.responsiblePerson}</span>
                  </div>
                </div>
              </div>

              {/* Grid 5: Investigation File */}
              <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center space-x-2">
                    <Paperclip className="w-4 h-4 text-sky-600" />
                    <span>รายงานผลการสอบสวนอุบัติเหตุ (Investigation Report)</span>
                  </span>
                  {detailModalItem.reportFileName && (
                    <span className="text-[10px] text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded font-semibold">
                      มีเอกสารแนบ
                    </span>
                  )}
                </div>

                {detailModalItem.reportFileName && detailModalItem.reportFileData ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-emerald-300 p-3 rounded-xl shadow-2xs">
                    <div className="flex items-center space-x-2 truncate mr-2">
                      <Paperclip className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <span className="text-slate-900 font-bold truncate block text-xs">{detailModalItem.reportFileName}</span>
                        <span className="text-[10px] text-emerald-700 font-medium">เอกสารแนบอัพโหลดจากภายนอก</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 shrink-0">
                      <a
                        href={detailModalItem.reportFileData}
                        download={detailModalItem.reportFileName}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-colors cursor-pointer text-xs shadow-2xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>เปิดดู / ดาวน์โหลด</span>
                      </a>
                      <button
                        onClick={() => triggerQuickAttach(detailModalItem)}
                        className="inline-flex items-center space-x-1 px-2.5 py-1.5 bg-slate-100 hover:bg-sky-50 text-sky-700 border border-slate-300 rounded-xl font-medium transition-colors cursor-pointer text-xs"
                        title="เปลี่ยนไฟล์แนบ"
                      >
                        <Upload className="w-3.5 h-3.5 text-sky-600" />
                        <span>เปลี่ยน</span>
                      </button>
                      <button
                        onClick={() => handleRemoveQuickFile(detailModalItem)}
                        className="p-1.5 bg-slate-100 hover:bg-rose-100 text-rose-600 rounded-xl transition-colors cursor-pointer"
                        title="ลบไฟล์แนบ"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 p-3 rounded-xl text-slate-500 text-xs">
                    <span>ยังไม่มีการแนบไฟล์รายงานการสอบสวนจากภายนอก</span>
                    <button
                      onClick={() => {
                        triggerQuickAttach(detailModalItem);
                      }}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl font-bold transition-colors cursor-pointer text-xs"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-emerald-600" />
                      <span>+ แนบไฟล์รายงาน (อัพโหลดภายนอก)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => openAccidentPdfWindow(detailModalItem)}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold transition-colors cursor-pointer text-xs shadow-2xs"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>เปิดไฟล์ PDF / พิมพ์รายงาน</span>
                </button>
                <button
                  onClick={() => {
                    const itemToEdit = detailModalItem;
                    setDetailModalItem(null);
                    handleOpenEdit(itemToEdit);
                  }}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-white rounded-xl font-bold transition-colors cursor-pointer text-xs shadow-2xs"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>แก้ไขข้อมูล</span>
                </button>
                <button
                  onClick={() => {
                    const itemToDelete = detailModalItem;
                    setDetailModalItem(null);
                    handleDelete(itemToDelete);
                  }}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold transition-colors cursor-pointer text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>ลบ</span>
                </button>
              </div>

              <button
                onClick={() => setDetailModalItem(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors cursor-pointer text-xs shadow-2xs"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
