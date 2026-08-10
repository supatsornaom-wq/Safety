import React, { useState, useEffect } from 'react';
import {
  X,
  Printer,
  Sparkles,
  Image as ImageIcon,
  Plus,
  Trash2,
  FileText,
  AlertTriangle,
  ShieldCheck,
  Building2,
  RefreshCw,
  Eye,
  CheckCircle2,
  Download,
  Save
} from 'lucide-react';

export interface YokotenFormData {
  headerTitle: string;
  companyName: string;
  headline: string;
  incidentDate: string;
  incidentLocation: string;
  incidentNarrative: string;
  
  // Root Causes
  operatorCauses: string[];
  methodCauses: string[];
  equipmentCauses: string[];
  environmentCauses: string[];

  // Photos
  photo1Url: string;
  photo2Url: string;
  photo3Url: string;

  // Bottom KY / Actions
  kyHeaderTitle: string;
  kyPoints: { id: string; text: string; subPoints?: string[] }[];
  showSafetyAvatar: boolean;
}

const DEFAULT_YOKOTEN_DATA: YokotenFormData = {
  headerTitle: 'SAFETY NEWS OCTOBER 2025',
  companyName: 'SIRINAKORN.CO.,LTD',
  headline: 'รถสิบล้อขนส่งน้ำมันเสียหลักพลิกคว่ำข้างทางทางลงเขาสก',
  incidentDate: '15 ตุลาคม 2568 เวลาประมาณ 14.31 น.',
  incidentLocation: 'ทางลงเขาสก อ.กะปง จ.พังงา',
  incidentNarrative:
    'เมื่อวันที่ 15 ตุลาคม 2568 เวลาประมาณ 14.31 น. ได้รับแจ้ง รถทะเบียน นศ.70-5409 รับน้ำมันจากคลังต้นทางสุราษฎร์ธานี ปลายทาง หจก.กิจโชคชัยตะกั่วป่า บรรทุกน้ำมันจำนวน 19,000 ลิตร เกิดเสียหลักพลิกคว่ำบริเวณทางลงเขาสก อ.กะปง จ.พังงา พนักงานขับรถได้รับบาดเจ็บเล็กน้อย ไม่มีน้ำมันรั่วไหล เบื้องต้น จากการสอบสวนอุบัติเหตุที่เกิดขึ้น พบสาเหตุของการเกิดอุบัติเหตุ ได้แก่',
  
  operatorCauses: [
    'พบร.มีประสบการณ์ในการทำงานน้อย',
    'ไม่คุ้นชินหรือชำนาญเส้นทาง'
  ],
  methodCauses: [
    'ลงเขาด้วยความเร็วสูงเกินกำลัง/ไม่ใช้เกียร์ต่ำ/เกียร์ต่ำไม่พอ',
    'เปลี่ยนเกียร์ระหว่างลงเขา ทำให้รอบตก เข้าเกียร์ไม่ทัน',
    'การตอบสนองเหตุฉุกเฉินผิดวิธี (พยายามดึงเบรกมือขณะเคลื่อนที่ ทำให้รถ เสียการควบคุม)',
    'น้ำหนักบรรทุก ทำให้เบรกทำงานหนัก ตัวรถไม่มั่นคงบนโค้ง/ลาดชัน/เนินเขา'
  ],
  equipmentCauses: [
    'เบรกสูญเสียแรงต้าน จากการใช้เบรกต่อเนื่องขณะลงเขา/ผ้าเบรก มีความร้อน',
    'ลมไม่พอ/ระบบลมเบรกไม่ทำงานชั่วขณะ ขณะลงเขา'
  ],
  environmentCauses: [
    'ทางลาดชัน/ทางโค้งแคบ ถนนเลนสวน เพิ่มโอกาสให้รถสไลด์และพลิก'
  ],

  photo1Url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&auto=format&fit=crop&q=60',
  photo2Url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&auto=format&fit=crop&q=60',
  photo3Url: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=800&auto=format&fit=crop&q=60',

  kyHeaderTitle: 'หัวข้อที่ต้องเน้นย้ำ (KY)/แนวทางแก้ไขป้องกัน',
  kyPoints: [
    {
      id: 'ky-1',
      text: 'ใช้เกียร์ต่ำในการลงเขา อาศัยแรงหน่วงจากเครื่องยนต์ ช่วยชะลอความเร็ว ใช้เกียร์ให้เหมาะสมกับความชัน เช่น ก่อนลงเขา ต้องลดเกียร์ให้ต่ำกว่าปกติ 1–2 ขั้น',
    },
    {
      id: 'ky-2',
      text: 'พนักงานขับรถ ควรเปลี่ยนเกียร์ต่ำก่อนเริ่มลงเขา และไม่เหยียบเบรกต่อเนื่องระยะยาว',
    },
    {
      id: 'ky-3',
      text: 'ตรวจเช็คระบบเบรกก่อนทำการลงเขา เช่น แรงดันลม สภาพลมยาง',
    },
    {
      id: 'ky-4',
      text: 'กำหนดความเร็วที่ปลอดภัย สำหรับเส้นทางการลงเขา',
      subPoints: [
        'ความชัน 6–8 % ➔ ไม่เกิน 40 กม./ชม.',
        'ความชันมากกว่า 10 % ➔ ไม่เกิน 25–30 กม./ชม.'
      ]
    },
    {
      id: 'ky-5',
      text: 'ห้ามใช้เกียร์ว่างขณะลงเขา',
    }
  ],
  showSafetyAvatar: true,
};

interface YokotenFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Partial<YokotenFormData>;
  onSave?: (formData: YokotenFormData) => void;
}

export const YokotenFormModal: React.FC<YokotenFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSave,
}) => {
  const [formData, setFormData] = useState<YokotenFormData>({
    ...DEFAULT_YOKOTEN_DATA,
    ...initialData,
  });

  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('preview');

  useEffect(() => {
    if (isOpen) {
      setFormData({
        ...DEFAULT_YOKOTEN_DATA,
        ...initialData,
      });
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!formData.headline?.trim()) {
      alert('กรุณาระบุหัวข้ออุบัติเหตุ / บทเรียนการเรียนรู้');
      return;
    }
    if (onSave) {
      onSave(formData);
    }
  };

  const handleResetDefault = () => {
    if (confirm('ต้องการคืนค่าเริ่มต้นของแบบฟอร์ม Yokoten Case หรือไม่?')) {
      setFormData(DEFAULT_YOKOTEN_DATA);
    }
  };

  // Helper for item changes
  const updateCauseItem = (type: 'operator' | 'method' | 'equipment' | 'environment', index: number, val: string) => {
    const key = `${type}Causes` as keyof YokotenFormData;
    const arr = [...(formData[key] as string[])];
    arr[index] = val;
    setFormData({ ...formData, [key]: arr });
  };

  const addCauseItem = (type: 'operator' | 'method' | 'equipment' | 'environment') => {
    const key = `${type}Causes` as keyof YokotenFormData;
    const arr = [...(formData[key] as string[])];
    arr.push('ข้อใหม่...');
    setFormData({ ...formData, [key]: arr });
  };

  const removeCauseItem = (type: 'operator' | 'method' | 'equipment' | 'environment', index: number) => {
    const key = `${type}Causes` as keyof YokotenFormData;
    const arr = [...(formData[key] as string[])].filter((_, i) => i !== index);
    setFormData({ ...formData, [key]: arr });
  };

  // Print Poster Logic
  const handlePrintPoster = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณายกเลิกการบล็อกป๊อปอัป');
      return;
    }

    // Build causes numbered list html
    let itemCounter = 1;

    let operatorHtml = '';
    if (formData.operatorCauses.length > 0) {
      operatorHtml = `
        <div style="color:#dc2626; font-weight:bold; margin-top:8px; font-size:14px;">
          สาเหตุที่เกี่ยวข้องกับผู้ปฏิบัติงาน ได้แก่
        </div>
        <ol style="margin:2px 0 6px 20px; padding:0; list-style-type:none;">
          ${formData.operatorCauses.map(c => `<li style="margin-bottom:3px; font-size:13.5px; line-height:1.4;">${itemCounter++}. ${c}</li>`).join('')}
        </ol>
      `;
    }

    let methodHtml = '';
    if (formData.methodCauses.length > 0) {
      methodHtml = `
        <div style="color:#dc2626; font-weight:bold; margin-top:8px; font-size:14px;">
          สาเหตุที่เกี่ยวข้องกับวิธีการทำงานของพนักงาน ได้แก่
        </div>
        <ol style="margin:2px 0 6px 20px; padding:0; list-style-type:none;">
          ${formData.methodCauses.map(c => `<li style="margin-bottom:3px; font-size:13.5px; line-height:1.4;">${itemCounter++}. ${c}</li>`).join('')}
        </ol>
      `;
    }

    let equipHtml = '';
    if (formData.equipmentCauses.length > 0) {
      equipHtml = `
        <div style="color:#dc2626; font-weight:bold; margin-top:8px; font-size:14px;">
          สาเหตุจากเครื่องมือหรืออุปกรณ์ ได้แก่
        </div>
        <ol style="margin:2px 0 6px 20px; padding:0; list-style-type:none;">
          ${formData.equipmentCauses.map(c => `<li style="margin-bottom:3px; font-size:13.5px; line-height:1.4;">${itemCounter++}. ${c}</li>`).join('')}
        </ol>
      `;
    }

    let envHtml = '';
    if (formData.environmentCauses.length > 0) {
      envHtml = `
        <div style="color:#dc2626; font-weight:bold; margin-top:8px; font-size:14px;">
          สาเหตุจากสิ่งแวดล้อม ได้แก่
        </div>
        <ol style="margin:2px 0 6px 20px; padding:0; list-style-type:none;">
          ${formData.environmentCauses.map(c => `<li style="margin-bottom:3px; font-size:13.5px; line-height:1.4;">${itemCounter++}. ${c}</li>`).join('')}
        </ol>
      `;
    }

    // KY Points HTML
    const kyPointsHtml = formData.kyPoints.map((kp, idx) => {
      let subHtml = '';
      if (kp.subPoints && kp.subPoints.length > 0) {
        subHtml = `
          <ul style="margin:3px 0 3px 20px; padding:0; list-style-type:disc; color:#facc15;">
            ${kp.subPoints.map(sp => `<li style="font-size:13.5px; margin-bottom:2px;">${sp}</li>`).join('')}
          </ul>
        `;
      }
      return `
        <div style="margin-bottom:8px; line-height:1.4;">
          <span style="color:#facc15; font-weight:bold; font-size:15px;">${idx + 1}.${kp.text}</span>
          ${subHtml}
        </div>
      `;
    }).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8">
        <title>Yokoten Case Bulletin - ${formData.headline}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700;800&display=swap');
          
          * { box-sizing: border-box; }
          
          body {
            font-family: 'Sarabun', sans-serif;
            background-color: #f8fafc;
            color: #0f172a;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .poster-container {
            width: 210mm;
            min-height: 297mm;
            margin: 0 auto;
            background: #ffffff;
            box-shadow: 0 10px 25px rgba(0,0,0,0.15);
            position: relative;
            display: flex;
            flex-direction: column;
            overflow: hidden;
          }

          /* Top Lime Banner */
          .header-banner {
            background-color: #84cc16;
            padding: 12px 20px;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 88px;
            color: #ffffff;
          }
          .header-logo-group {
            position: absolute;
            left: 20px;
            top: 50%;
            transform: translateY(-50%);
            display: flex;
            align-items: center;
          }
          .header-titles {
            text-align: center;
          }
          .header-main-title {
            font-size: 28px;
            font-weight: 800;
            color: #ffffff;
            margin: 0;
            letter-spacing: 0.5px;
            text-shadow: 0 1px 2px rgba(0,0,0,0.15);
          }
          .header-sub-title {
            font-size: 20px;
            font-weight: 700;
            color: #ffffff;
            margin: 0;
            letter-spacing: 0.5px;
          }

          /* Red Headline Banner */
          .headline-banner {
            background-color: #dc2626;
            color: #ffffff;
            padding: 10px 16px;
            text-align: center;
            font-size: 22px;
            font-weight: 800;
            line-height: 1.3;
            letter-spacing: 0.3px;
          }

          /* Middle Content Grid */
          .middle-body {
            padding: 16px 20px;
            display: flex;
            gap: 16px;
            flex-grow: 1;
          }
          .left-column {
            flex: 1 1 62%;
            font-size: 14px;
            color: #1e293b;
          }
          .right-column {
            flex: 0 0 38%;
            display: flex;
            flex-direction: column;
            gap: 10px;
          }
          .incident-photo {
            width: 100%;
            height: 130px;
            object-fit: cover;
            border-radius: 6px;
            border: 1px solid #cbd5e1;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }

          /* Bottom Section */
          .bottom-section {
            margin-top: auto;
          }
          .bottom-red-header {
            background-color: #dc2626;
            color: #ffffff;
            padding: 8px 16px;
            font-size: 20px;
            font-weight: 800;
            text-align: left;
          }
          .bottom-dark-box {
            background-color: #000000;
            color: #ffffff;
            padding: 16px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            position: relative;
            min-height: 180px;
          }
          .ky-content {
            flex: 1;
            padding-right: 120px;
          }
          .avatar-container {
            position: absolute;
            right: 15px;
            bottom: 0px;
            width: 120px;
            text-align: center;
          }

          @media print {
            .no-print { display: none !important; }
            body { margin: 0; background: none; }
            .poster-container {
              width: 100%;
              min-height: 100vh;
              box-shadow: none;
              page-break-after: avoid;
            }
            @page {
              size: A4 portrait;
              margin: 0;
            }
          }
        </style>
      </head>
      <body>

        <div class="no-print" style="position: fixed; top: 15px; right: 20px; z-index: 9999;">
          <button onclick="window.print()" style="background: #15803d; color: #ffffff; border: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; font-size: 14px; cursor: pointer; shadow: 0 4px 10px rgba(0,0,0,0.3);">
            🖨️ พิมพ์โปสเตอร์ Yokoten / บันทึก PDF
          </button>
        </div>

        <div class="poster-container">
          <!-- TOP GREEN BANNER -->
          <div class="header-banner">
            <div class="header-logo-group">
              <svg width="68" height="68" viewBox="0 0 100 100" style="flex-shrink:0;">
                <circle cx="50" cy="50" r="47" fill="#ffffff" stroke="#15803d" stroke-width="6" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="#15803d" stroke-width="1.5" />
                <defs>
                  <path id="topArcPrint" d="M 15,50 A 35,35 0 0,1 85,50" fill="none" />
                  <path id="bottomArcPrint" d="M 15,50 A 35,35 0 0,0 85,50" fill="none" />
                </defs>
                <path d="M 43,31 H 57 V 43 H 69 V 57 H 57 V 69 H 43 V 57 H 31 V 43 H 43 Z" fill="#15803d" />
                <text font-size="9.5" font-weight="bold" fill="#15803d" font-family="'Sarabun', sans-serif">
                  <textPath href="#topArcPrint" startOffset="50%" text-anchor="middle">ปลอดภัยไว้ก่อน</textPath>
                </text>
                <text font-size="8.5" font-weight="bold" fill="#15803d" font-family="'Sarabun', sans-serif">
                  <textPath href="#bottomArcPrint" startOffset="50%" text-anchor="middle">SAFETY FIRST</textPath>
                </text>
              </svg>
            </div>
            <div class="header-titles">
              <div class="header-main-title">${formData.headerTitle}</div>
              <div class="header-sub-title">${formData.companyName}</div>
            </div>
          </div>

          <!-- RED HEADLINE BANNER -->
          <div class="headline-banner">
            "${formData.headline}"
          </div>

          <!-- MIDDLE BODY -->
          <div class="middle-body">
            <!-- Left Text Column -->
            <div class="left-column">
              <div style="margin-bottom: 10px; line-height: 1.5; text-align: justify;">
                ${formData.incidentNarrative}
              </div>

              ${operatorHtml}
              ${methodHtml}
              ${equipHtml}
              ${envHtml}
            </div>

            <!-- Right Photo Column -->
            <div class="right-column">
              ${formData.photo1Url ? `<img src="${formData.photo1Url}" class="incident-photo" alt="Photo 1" />` : ''}
              ${formData.photo2Url ? `<img src="${formData.photo2Url}" class="incident-photo" alt="Photo 2" />` : ''}
              ${formData.photo3Url ? `<img src="${formData.photo3Url}" class="incident-photo" alt="Photo 3" />` : ''}
            </div>
          </div>

          <!-- BOTTOM SECTION -->
          <div class="bottom-section">
            <div class="bottom-red-header">
              ${formData.kyHeaderTitle}
            </div>
            <div class="bottom-dark-box">
              <div class="ky-content">
                ${kyPointsHtml}
              </div>

              ${formData.showSafetyAvatar ? `
                <div class="avatar-container">
                  <!-- Cartoon Safety Character SVG -->
                  <svg width="110" height="150" viewBox="0 0 100 130">
                    <!-- Head & White Helmet -->
                    <circle cx="50" cy="40" r="18" fill="#fde047" />
                    <path d="M 30 38 Q 50 18 70 38 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />
                    <rect x="26" y="36" width="48" height="5" rx="2" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5" />
                    <!-- Eyes & Smile -->
                    <circle cx="43" cy="42" r="2.5" fill="#0f172a" />
                    <circle cx="57" cy="42" r="2.5" fill="#0f172a" />
                    <path d="M 44 48 Q 50 53 56 48" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" />
                    <!-- Body Vest (High Vis Yellow) -->
                    <path d="M 32 55 L 68 55 L 75 110 L 25 110 Z" fill="#eab308" />
                    <!-- Vest Reflective Stripes -->
                    <rect x="30" y="70" width="40" height="6" fill="#f8fafc" />
                    <rect x="28" y="88" width="44" height="6" fill="#f8fafc" />
                    <path d="M 40 55 L 43 110" stroke="#ca8a04" stroke-width="2" />
                    <path d="M 60 55 L 57 110" stroke="#ca8a04" stroke-width="2" />
                    <!-- Megaphone Loudspeaker in hand -->
                    <path d="M 70 65 L 90 55 L 90 85 L 70 75 Z" fill="#94a3b8" />
                    <circle cx="90" cy="70" r="12" fill="#dc2626" />
                    <path d="M 65 72 L 72 70" stroke="#f1f5f9" stroke-width="4" stroke-linecap="round" />
                  </svg>
                </div>
              ` : ''}
            </div>
          </div>
        </div>

      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden text-slate-100">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800/80 border-b border-slate-700/80">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-lime-500/20 text-lime-400 rounded-xl border border-lime-500/30">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
                <span>สร้างแบบฟอร์ม Yokoten Case (Safety One-Pager Poster)</span>
              </h2>
              <p className="text-xs text-slate-400">
                ออกแบบสื่อสื่อสารขยายผลบทเรียนอุบัติเหตุ ถอดแบบสี สัญลักษณ์ และเลย์เอาต์ตามมาตรฐานภาพตัวอย่าง
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Tab Switchers */}
            <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center space-x-1">
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'preview'
                    ? 'bg-lime-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>ตัวอย่างโปสเตอร์ (Preview)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('editor')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'editor'
                    ? 'bg-lime-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>แก้ไขข้อมูล (Form Editor)</span>
              </button>
            </div>

            <button
              onClick={handlePrintPoster}
              className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-2 rounded-xl text-xs transition-colors shadow-md cursor-pointer ml-1"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์ / บันทึก PDF</span>
            </button>

            <button
              onClick={handleSave}
              className="flex items-center space-x-1.5 bg-lime-500 hover:bg-lime-400 text-slate-950 font-extrabold px-4 py-2 rounded-xl text-xs transition-colors shadow-md cursor-pointer ml-1"
            >
              <Save className="w-4 h-4" />
              <span>บันทึกเข้าหน้ารายงาน</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950/60">
          {activeTab === 'preview' ? (
            /* REAL HIGH-FIDELITY PREVIEW MATCHING THE IMAGE */
            <div className="flex flex-col items-center justify-center">
              <div className="w-full max-w-[800px] bg-white text-slate-900 rounded-lg shadow-2xl overflow-hidden border border-slate-300 font-['Sarabun']">
                
                {/* 1. LIME TOP BANNER */}
                <div className="bg-[#84cc16] px-6 py-3 relative flex items-center justify-center text-white min-h-[88px]">
                  <div className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 flex items-center">
                    <svg width="68" height="68" viewBox="0 0 100 100" className="shrink-0 drop-shadow-md">
                      <circle cx="50" cy="50" r="47" fill="#ffffff" stroke="#15803d" strokeWidth="6" />
                      <circle cx="50" cy="50" r="42" fill="none" stroke="#15803d" strokeWidth="1.5" />
                      <defs>
                        <path id="topArcPreview" d="M 15,50 A 35,35 0 0,1 85,50" fill="none" />
                        <path id="bottomArcPreview" d="M 15,50 A 35,35 0 0,0 85,50" fill="none" />
                      </defs>
                      <path d="M 43,31 H 57 V 43 H 69 V 57 H 57 V 69 H 43 V 57 H 31 V 43 H 43 Z" fill="#15803d" />
                      <text fontSize="9.5" fontWeight="800" fill="#15803d" fontFamily="'Sarabun', sans-serif">
                        <textPath href="#topArcPreview" startOffset="50%" textAnchor="middle">ปลอดภัยไว้ก่อน</textPath>
                      </text>
                      <text fontSize="8.5" fontWeight="800" fill="#15803d" fontFamily="'Sarabun', sans-serif">
                        <textPath href="#bottomArcPreview" startOffset="50%" textAnchor="middle">SAFETY FIRST</textPath>
                      </text>
                    </svg>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl sm:text-3xl font-black text-white tracking-wider uppercase drop-shadow-sm">
                      {formData.headerTitle}
                    </div>
                    <div className="text-lg sm:text-xl font-extrabold text-white tracking-wider uppercase">
                      {formData.companyName}
                    </div>
                  </div>
                </div>

                {/* 2. RED HEADLINE BANNER */}
                <div className="bg-[#dc2626] text-white px-4 py-2.5 text-center font-black text-xl sm:text-2xl leading-snug">
                  "{formData.headline}"
                </div>

                {/* 3. MIDDLE BODY GRID */}
                <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 bg-slate-50 min-h-[380px]">
                  
                  {/* Left Causes Column (7/12) */}
                  <div className="md:col-span-7 text-xs sm:text-sm text-slate-800 space-y-2">
                    <p className="leading-relaxed text-slate-800 font-medium text-justify">
                      {formData.incidentNarrative}
                    </p>

                    {/* Operator Causes */}
                    {formData.operatorCauses.length > 0 && (
                      <div>
                        <div className="font-bold text-[#dc2626] text-sm">
                          สาเหตุที่เกี่ยวข้องกับผู้ปฏิบัติงาน ได้แก่
                        </div>
                        <ol className="list-none pl-4 space-y-1 mt-0.5">
                          {formData.operatorCauses.map((c, i) => (
                            <li key={i} className="leading-tight text-slate-700">
                              {i + 1}. {c}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* Method Causes */}
                    {formData.methodCauses.length > 0 && (
                      <div>
                        <div className="font-bold text-[#dc2626] text-sm">
                          สาเหตุที่เกี่ยวข้องกับวิธีการทำงานของพนักงาน ได้แก่
                        </div>
                        <ol className="list-none pl-4 space-y-1 mt-0.5">
                          {formData.methodCauses.map((c, i) => (
                            <li key={i} className="leading-tight text-slate-700">
                              {formData.operatorCauses.length + i + 1}. {c}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* Equipment Causes */}
                    {formData.equipmentCauses.length > 0 && (
                      <div>
                        <div className="font-bold text-[#dc2626] text-sm">
                          สาเหตุจากเครื่องมือหรืออุปกรณ์ ได้แก่
                        </div>
                        <ol className="list-none pl-4 space-y-1 mt-0.5">
                          {formData.equipmentCauses.map((c, i) => (
                            <li key={i} className="leading-tight text-slate-700">
                              {formData.operatorCauses.length + formData.methodCauses.length + i + 1}. {c}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* Environment Causes */}
                    {formData.environmentCauses.length > 0 && (
                      <div>
                        <div className="font-bold text-[#dc2626] text-sm">
                          สาเหตุจากสิ่งแวดล้อม ได้แก่
                        </div>
                        <ol className="list-none pl-4 space-y-1 mt-0.5">
                          {formData.environmentCauses.map((c, i) => (
                            <li key={i} className="leading-tight text-slate-700">
                              {formData.operatorCauses.length + formData.methodCauses.length + formData.equipmentCauses.length + i + 1}. {c}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>

                  {/* Right Photo Column (5/12) */}
                  <div className="md:col-span-5 flex flex-col space-y-2.5">
                    {formData.photo1Url && (
                      <img
                        src={formData.photo1Url}
                        alt="Photo 1"
                        className="w-full h-28 sm:h-32 object-cover rounded-md border border-slate-300 shadow-sm"
                      />
                    )}
                    {formData.photo2Url && (
                      <img
                        src={formData.photo2Url}
                        alt="Photo 2"
                        className="w-full h-28 sm:h-32 object-cover rounded-md border border-slate-300 shadow-sm"
                      />
                    )}
                    {formData.photo3Url && (
                      <img
                        src={formData.photo3Url}
                        alt="Photo 3"
                        className="w-full h-28 sm:h-32 object-cover rounded-md border border-slate-300 shadow-sm"
                      />
                    )}
                  </div>

                </div>

                {/* 4. BOTTOM SECTION */}
                <div>
                  <div className="bg-[#dc2626] text-white px-4 py-2 font-black text-lg sm:text-xl">
                    {formData.kyHeaderTitle}
                  </div>

                  <div className="bg-black text-white p-4 sm:p-5 flex items-end justify-between relative min-h-[160px]">
                    
                    {/* KY Points */}
                    <div className="pr-28 space-y-2 text-xs sm:text-sm">
                      {formData.kyPoints.map((kp, idx) => (
                        <div key={kp.id} className="leading-tight">
                          <span className="text-[#facc15] font-bold text-sm sm:text-base">
                            {idx + 1}. {kp.text}
                          </span>
                          {kp.subPoints && kp.subPoints.length > 0 && (
                            <ul className="list-disc pl-5 mt-1 text-[#facc15] space-y-0.5">
                              {kp.subPoints.map((sp, sIdx) => (
                                <li key={sIdx}>{sp}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Cartoon Safety Avatar */}
                    {formData.showSafetyAvatar && (
                      <div className="absolute right-3 bottom-0 w-24 sm:w-28 text-center pointer-events-none">
                        <svg className="w-full h-auto max-h-36" viewBox="0 0 100 130">
                          {/* Head & White Helmet */}
                          <circle cx="50" cy="40" r="18" fill="#fde047" />
                          <path d="M 30 38 Q 50 18 70 38 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
                          <rect x="26" y="36" width="48" height="5" rx="2" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
                          {/* Eyes & Smile */}
                          <circle cx="43" cy="42" r="2.5" fill="#0f172a" />
                          <circle cx="57" cy="42" r="2.5" fill="#0f172a" />
                          <path d="M 44 48 Q 50 53 56 48" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
                          {/* Body Vest (High Vis Yellow) */}
                          <path d="M 32 55 L 68 55 L 75 110 L 25 110 Z" fill="#eab308" />
                          {/* Vest Reflective Stripes */}
                          <rect x="30" y="70" width="40" height="6" fill="#f8fafc" />
                          <rect x="28" y="88" width="44" height="6" fill="#f8fafc" />
                          <path d="M 40 55 L 43 110" stroke="#ca8a04" strokeWidth="2" />
                          <path d="M 60 55 L 57 110" stroke="#ca8a04" strokeWidth="2" />
                          {/* Megaphone Loudspeaker in hand */}
                          <path d="M 70 65 L 90 55 L 90 85 L 70 75 Z" fill="#94a3b8" />
                          <circle cx="90" cy="70" r="12" fill="#dc2626" />
                          <path d="M 65 72 L 72 70" stroke="#f1f5f9" strokeWidth="4" strokeLinecap="round" />
                        </svg>
                      </div>
                    )}

                  </div>
                </div>

              </div>
            </div>
          ) : (
            /* FORM EDITOR TAB */
            <div className="space-y-6 max-w-4xl mx-auto">
              
              {/* Reset to Default */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-amber-300 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>โหลดตัวอย่างตั้งต้น (ตามภาพ)</span>
                </button>
              </div>

              {/* 1. Header & Headline */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
                <h3 className="font-bold text-lime-400 text-sm flex items-center space-x-2 border-b border-slate-800 pb-2">
                  <span>1. ข้อความส่วนหัว และ หัวข้อข่าวสีแดง (Header & Banner)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1 font-medium">ชื่อหัวเรื่องโปสเตอร์ (Lime Banner Top Line)</label>
                    <input
                      type="text"
                      value={formData.headerTitle}
                      onChange={(e) => setFormData({ ...formData, headerTitle: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:border-lime-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1 font-medium">ชื่อบริษัท/หน่วยงาน (Lime Banner Sub Line)</label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-lime-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-slate-400 mb-1 font-medium text-red-400">หัวข้อพาดหัวข่าวในแถบสีแดง (Main Red Headline)</label>
                    <input
                      type="text"
                      value={formData.headline}
                      onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                      className="w-full bg-slate-950 border border-red-500/50 rounded-lg px-3 py-2 text-white font-bold text-sm focus:border-red-500"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Narrative */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                <h3 className="font-bold text-lime-400 text-sm border-b border-slate-800 pb-2">
                  2. รายละเอียดเหตุการณ์ที่เกิดขึ้น (Incident Story)
                </h3>
                <textarea
                  rows={4}
                  value={formData.incidentNarrative}
                  onChange={(e) => setFormData({ ...formData, incidentNarrative: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs text-white leading-relaxed focus:border-lime-500"
                  placeholder="กรอกรายละเอียดวัน เวลา เหตุการณ์ รถ ทะเบียน สิ่งที่เกิดขึ้น..."
                />
              </div>

              {/* 3. Root Causes Categorized */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
                <h3 className="font-bold text-red-400 text-sm border-b border-slate-800 pb-2">
                  3. สาเหตุที่พบจากการสอบสวน (Categorized Root Causes)
                </h3>

                {/* Operator Causes */}
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-300">
                    <span>1. สาเหตุที่เกี่ยวข้องกับผู้ปฏิบัติงาน</span>
                    <button
                      onClick={() => addCauseItem('operator')}
                      className="text-lime-400 hover:underline text-[11px] flex items-center space-x-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>เพิ่มข้อ</span>
                    </button>
                  </div>
                  {formData.operatorCauses.map((c, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <span className="text-slate-500 shrink-0">{idx + 1}.</span>
                      <input
                        type="text"
                        value={c}
                        onChange={(e) => updateCauseItem('operator', idx, e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs"
                      />
                      <button
                        onClick={() => removeCauseItem('operator', idx)}
                        className="text-slate-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Method Causes */}
                <div className="space-y-2 text-xs pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between font-bold text-slate-300">
                    <span>2. สาเหตุที่เกี่ยวข้องกับวิธีการทำงาน</span>
                    <button
                      onClick={() => addCauseItem('method')}
                      className="text-lime-400 hover:underline text-[11px] flex items-center space-x-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>เพิ่มข้อ</span>
                    </button>
                  </div>
                  {formData.methodCauses.map((c, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <span className="text-slate-500 shrink-0">{formData.operatorCauses.length + idx + 1}.</span>
                      <input
                        type="text"
                        value={c}
                        onChange={(e) => updateCauseItem('method', idx, e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs"
                      />
                      <button
                        onClick={() => removeCauseItem('method', idx)}
                        className="text-slate-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Equipment Causes */}
                <div className="space-y-2 text-xs pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between font-bold text-slate-300">
                    <span>3. สาเหตุจากเครื่องมือหรืออุปกรณ์</span>
                    <button
                      onClick={() => addCauseItem('equipment')}
                      className="text-lime-400 hover:underline text-[11px] flex items-center space-x-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>เพิ่มข้อ</span>
                    </button>
                  </div>
                  {formData.equipmentCauses.map((c, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <span className="text-slate-500 shrink-0">{formData.operatorCauses.length + formData.methodCauses.length + idx + 1}.</span>
                      <input
                        type="text"
                        value={c}
                        onChange={(e) => updateCauseItem('equipment', idx, e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs"
                      />
                      <button
                        onClick={() => removeCauseItem('equipment', idx)}
                        className="text-slate-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Environment Causes */}
                <div className="space-y-2 text-xs pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between font-bold text-slate-300">
                    <span>4. สาเหตุจากสิ่งแวดล้อม</span>
                    <button
                      onClick={() => addCauseItem('environment')}
                      className="text-lime-400 hover:underline text-[11px] flex items-center space-x-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>เพิ่มข้อ</span>
                    </button>
                  </div>
                  {formData.environmentCauses.map((c, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <span className="text-slate-500 shrink-0">{formData.operatorCauses.length + formData.methodCauses.length + formData.equipmentCauses.length + idx + 1}.</span>
                      <input
                        type="text"
                        value={c}
                        onChange={(e) => updateCauseItem('environment', idx, e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs"
                      />
                      <button
                        onClick={() => removeCauseItem('environment', idx)}
                        className="text-slate-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

              </div>

              {/* 4. Photos */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                <h3 className="font-bold text-sky-400 text-sm border-b border-slate-800 pb-2">
                  4. รูปภาพประกอบเหตุการณ์ 3 รูป (Right Column Photos)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">รูปที่ 1 URL</label>
                    <input
                      type="text"
                      value={formData.photo1Url}
                      onChange={(e) => setFormData({ ...formData, photo1Url: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">รูปที่ 2 URL</label>
                    <input
                      type="text"
                      value={formData.photo2Url}
                      onChange={(e) => setFormData({ ...formData, photo2Url: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">รูปที่ 3 URL</label>
                    <input
                      type="text"
                      value={formData.photo3Url}
                      onChange={(e) => setFormData({ ...formData, photo3Url: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              {/* 5. KY Section */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="font-bold text-amber-400 text-sm">
                    5. หัวข้อที่ต้องเน้นย้ำ (KY) และแนวทางแก้ไขป้องกัน (Bottom Dark Section)
                  </h3>
                  <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.showSafetyAvatar}
                      onChange={(e) => setFormData({ ...formData, showSafetyAvatar: e.target.checked })}
                      className="rounded bg-slate-950 border-slate-700 text-lime-500 focus:ring-0"
                    />
                    <span>แสดงการ์ตูน จป. ถือลำโพง</span>
                  </label>
                </div>

                <div className="text-xs">
                  <label className="block text-slate-400 mb-1">หัวข้อแถบแดงด้านล่าง</label>
                  <input
                    type="text"
                    value={formData.kyHeaderTitle}
                    onChange={(e) => setFormData({ ...formData, kyHeaderTitle: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-bold text-xs"
                  />
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between font-bold text-amber-300">
                    <span>รายการข้อเน้นย้ำ (KY / Action Points)</span>
                    <button
                      onClick={() => setFormData({
                        ...formData,
                        kyPoints: [...formData.kyPoints, { id: `ky-${Date.now()}`, text: 'ข้อเน้นย้ำเพิ่มเติม...' }]
                      })}
                      className="text-lime-400 hover:underline text-[11px] flex items-center space-x-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>เพิ่มข้อเน้นย้ำ</span>
                    </button>
                  </div>

                  {formData.kyPoints.map((kp, idx) => (
                    <div key={kp.id} className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-amber-400 font-bold shrink-0">{idx + 1}.</span>
                        <input
                          type="text"
                          value={kp.text}
                          onChange={(e) => {
                            const newKy = [...formData.kyPoints];
                            newKy[idx].text = e.target.value;
                            setFormData({ ...formData, kyPoints: newKy });
                          }}
                          className="flex-1 bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-amber-300 font-medium text-xs"
                        />
                        <button
                          onClick={() => setFormData({
                            ...formData,
                            kyPoints: formData.kyPoints.filter((_, i) => i !== idx)
                          })}
                          className="text-slate-500 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Subpoints */}
                      <div className="pl-6 space-y-1">
                        <div className="text-[11px] text-slate-500 font-medium flex items-center justify-between">
                          <span>ข้อขย่อย (Bullet Points เช่น ความเร็ว/ความชัน):</span>
                          <button
                            onClick={() => {
                              const newKy = [...formData.kyPoints];
                              const sub = newKy[idx].subPoints || [];
                              newKy[idx].subPoints = [...sub, 'รายละเอียดเพิ่มเติม...'];
                              setFormData({ ...formData, kyPoints: newKy });
                            }}
                            className="text-lime-400 hover:underline text-[10px]"
                          >
                            + เพิ่มข่อย่อย
                          </button>
                        </div>
                        {kp.subPoints?.map((sub, sIdx) => (
                          <div key={sIdx} className="flex items-center space-x-2">
                            <span className="text-amber-400">•</span>
                            <input
                              type="text"
                              value={sub}
                              onChange={(e) => {
                                const newKy = [...formData.kyPoints];
                                if (newKy[idx].subPoints) {
                                  newKy[idx].subPoints![sIdx] = e.target.value;
                                  setFormData({ ...formData, kyPoints: newKy });
                                }
                              }}
                              className="flex-1 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-300 text-xs"
                            />
                            <button
                              onClick={() => {
                                const newKy = [...formData.kyPoints];
                                newKy[idx].subPoints = newKy[idx].subPoints?.filter((_, i) => i !== sIdx);
                                setFormData({ ...formData, kyPoints: newKy });
                              }}
                              className="text-slate-600 hover:text-red-400 text-xs"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

              </div>

            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-3 bg-slate-900 border-t border-slate-800 text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
            <span>แบบฟอร์มโปสเตอร์ขนาด A4 Portrait พร้อมพิมพ์/เซฟ PDF</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab(activeTab === 'preview' ? 'editor' : 'preview')}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-medium transition-colors cursor-pointer"
            >
              {activeTab === 'preview' ? 'แก้ไขข้อมูลในฟอร์ม' : 'สลับไปดูตัวอย่างโปสเตอร์'}
            </button>
            <button
              onClick={handlePrintPoster}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors shadow-md flex items-center space-x-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์โปสเตอร์</span>
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 bg-lime-500 hover:bg-lime-400 text-slate-950 font-extrabold rounded-xl transition-colors shadow-lg flex items-center space-x-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>บันทึกแบบฟอร์มลงหน้ารายงาน</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
