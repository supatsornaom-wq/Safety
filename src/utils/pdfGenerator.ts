import { AccidentRecord } from '../types';

export function openAccidentPdfWindow(item: AccidentRecord) {
  // If there is an attached base64 PDF file, open it in a new window/tab
  if (item.reportFileData && item.reportFileData.startsWith('data:application/pdf')) {
    const pdfWindow = window.open();
    if (pdfWindow) {
      pdfWindow.document.write(
        `<iframe src="${item.reportFileData}" style="width:100%; height:100vh; border:none;"></iframe>`
      );
      pdfWindow.document.title = `รายงานอุบัติเหตุ_${item.id}_${item.date}`;
      return;
    }
  }

  // Otherwise, create an official styled printable PDF document window
  const printWindow = window.open('', '_blank', 'width=900,height=1000');
  if (!printWindow) return;

  const fleetName = item.fleet || item.department.replace('ฟลีท', '');
  const severityBadge = item.severity === 'LTI' 
    ? `<span style="background:#fee2e2; color:#991b1b; padding:4px 8px; border-radius:4px; font-weight:bold;">LTI (หยุดงาน ${item.lostDays} วัน)</span>`
    : `<span style="background:#fef3c7; color:#92400e; padding:4px 8px; border-radius:4px; font-weight:bold;">NLTI (ไม่หยุดงาน)</span>`;

  const faultBadge = item.faultStatus === 'ฝ่ายถูก'
    ? `<span style="background:#d1fae5; color:#065f46; padding:4px 8px; border-radius:4px; font-weight:bold;">ฝ่ายถูก (คู่กรณีผิด)</span>`
    : item.faultStatus === 'ฝ่ายผิด'
    ? `<span style="background:#fee2e2; color:#991b1b; padding:4px 8px; border-radius:4px; font-weight:bold;">ฝ่ายผิด</span>`
    : `<span style="background:#fef3c7; color:#92400e; padding:4px 8px; border-radius:4px; font-weight:bold;">ประมาทร่วม</span>`;

  const hLevel = item.hazardLevel || 'ไม่มีผลกระทบ';
  const hazardBadge = hLevel === 'รุนแรง'
    ? `<span style="background:#fee2e2; color:#991b1b; padding:4px 8px; border-radius:4px; font-weight:bold;">🚨 รุนแรง</span>`
    : hLevel === 'ปานกลาง'
    ? `<span style="background:#fef3c7; color:#92400e; padding:4px 8px; border-radius:4px; font-weight:bold;">⚠️ ปานกลาง</span>`
    : hLevel === 'เล็กน้อย'
    ? `<span style="background:#e0f2fe; color:#0369a1; padding:4px 8px; border-radius:4px; font-weight:bold;">ℹ️ เล็กน้อย</span>`
    : `<span style="background:#f1f5f9; color:#475569; padding:4px 8px; border-radius:4px; font-weight:bold;">✅ ไม่มีผลกระทบ</span>`;

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="th">
    <head>
      <meta charset="UTF-8">
      <title>รายงานอุบัติเหตุ_${item.id}_${item.date}.pdf</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700;800&display=swap');
        
        @page {
          size: A4;
          margin: 15mm;
        }

        body {
          font-family: 'Sarabun', sans-serif;
          color: #1e293b;
          background: #ffffff;
          margin: 0;
          padding: 20px;
          line-height: 1.5;
          font-size: 13px;
        }

        .header {
          border-bottom: 3px solid #0284c7;
          padding-bottom: 12px;
          margin-bottom: 18px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .title {
          font-size: 18px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
        }

        .subtitle {
          font-size: 13px;
          color: #0284c7;
          font-weight: 600;
          margin-top: 3px;
        }

        .ref-box {
          text-align: right;
          font-family: monospace;
          font-size: 11px;
          color: #475569;
        }

        .ref-box strong {
          font-size: 13px;
          color: #0f172a;
        }

        .section-title {
          background: #f1f5f9;
          color: #0f172a;
          font-weight: 700;
          padding: 6px 10px;
          border-left: 4px solid #0284c7;
          margin-top: 16px;
          margin-bottom: 10px;
          font-size: 13px;
        }

        .grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .grid-3 {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 12px;
        }

        .info-cell {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          padding: 8px 10px;
          border-radius: 6px;
        }

        .label {
          font-size: 11px;
          color: #64748b;
          font-weight: 600;
          display: block;
          margin-bottom: 2px;
        }

        .value {
          font-size: 13px;
          font-weight: 600;
          color: #0f172a;
        }

        .content-box {
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          padding: 10px 12px;
          border-radius: 6px;
          margin-top: 4px;
          white-space: pre-wrap;
          font-size: 12px;
          color: #334155;
        }

        .alert-box {
          background: #fffbebf5;
          border: 1px solid #fde68a;
          color: #92400e;
        }

        .success-box {
          background: #ecfdf5;
          border: 1px solid #a7f3d0;
          color: #065f46;
        }

        .signatures {
          margin-top: 35px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
          text-align: center;
        }

        .sig-line {
          border-bottom: 1px dashed #94a3b8;
          height: 45px;
          margin-bottom: 6px;
        }

        .action-bar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          background: #0f172a;
          color: white;
          padding: 10px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.2);
          z-index: 1000;
        }

        .btn {
          background: #0284c7;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          font-weight: bold;
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
        }

        .btn:hover {
          background: #0369a1;
        }

        .btn-secondary {
          background: #475569;
        }

        @media print {
          .action-bar {
            display: none !important;
          }
          body {
            padding: 0;
            margin: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="action-bar">
        <div style="font-weight:bold; font-size:13px;">
          📄 เอกสารรายงานอุบัติเหตุและอุบัติการณ์ (PDF View)
        </div>
        <div>
          <button class="btn" onclick="window.print()">🖨️ บันทึกเป็น PDF / พิมพ์เอกสาร</button>
          <button class="btn btn-secondary" onclick="window.close()" style="margin-left:8px;">ปิดหน้าต่าง</button>
        </div>
      </div>

      <div style="margin-top: 50px;">
        <!-- Header -->
        <div class="header">
          <div>
            <h1 class="title">รายงานการสอบสวนอุบัติเหตุและการขนส่ง (TRANSPORT ACCIDENT REPORT)</h1>
            <div class="subtitle">ระบบบันทึกความปลอดภัยและอุบัติการณ์ฟลีทขนส่งวัตถุอันตราย</div>
          </div>
          <div class="ref-box">
            <div>รหัสอ้างอิง: <strong>${item.id}</strong></div>
            <div>วันที่เกิดเหตุ: <strong>${item.date}</strong></div>
            ${item.timeOfDay ? `<div>เวลาเกิดเหตุ: <strong>${item.timeOfDay} น.</strong></div>` : ''}
          </div>
        </div>

        <!-- Section 1 -->
        <div class="section-title">1. ข้อมูลการขนส่งและสถานที่เกิดเหตุ (TRANSPORTATION & LOCATION DETAILS)</div>
        <div class="grid-3">
          <div class="info-cell">
            <span class="label">ฟลีทขนส่ง (Transport Fleet)</span>
            <span class="value" style="color:#0284c7;">ฟลีท${fleetName}</span>
          </div>
          <div class="info-cell">
            <span class="label">พนักงานขับรถ (พขร.)</span>
            <span class="value">${item.driverName || 'ไม่ระบุ'}</span>
          </div>
          <div class="info-cell">
            <span class="label">ทะเบียนรถ (หัว / หาง)</span>
            <span class="value" style="font-family:monospace;">${item.vehiclePlate || 'ไม่ระบุ'}</span>
          </div>
        </div>

        <div class="grid-3" style="margin-top:8px;">
          <div class="info-cell">
            <span class="label">กลุ่มงาน / สัญญา (Contact Group)</span>
            <span class="value">${item.contactGroup || item.department || '-'}</span>
          </div>
          <div class="info-cell">
            <span class="label">สถานที่เกิดเหตุ</span>
            <span class="value">${item.location}</span>
          </div>
          <div class="info-cell">
            <span class="label">จังหวัด</span>
            <span class="value">จ.${item.province || '-'}</span>
          </div>
        </div>

        ${item.hotSpot ? `
          <div class="info-cell" style="margin-top:8px;">
            <span class="label">จุดเสี่ยง / พิกัด GPS (Hotspot)</span>
            <span class="value" style="font-family:monospace;">${item.hotSpot}</span>
          </div>
        ` : ''}

        <!-- Section 2 -->
        <div class="section-title">2. การประเมินความเสียหายและผลกระทบ (DAMAGE & ENVIRONMENTAL IMPACT)</div>
        <div class="grid-3">
          <div class="info-cell">
            <span class="label">ประเภทอันตราย (Hazard Level)</span>
            <div style="margin-top:4px;">${hazardBadge}</div>
          </div>
          <div class="info-cell">
            <span class="label">ผลตัดสินความรับผิด</span>
            <div style="margin-top:4px;">${faultBadge}</div>
          </div>
          <div class="info-cell">
            <span class="label">ระดับความรุนแรง (Severity)</span>
            <div style="margin-top:4px;">${severityBadge}</div>
          </div>
        </div>

        <div class="grid-3" style="margin-top:8px;">
          <div class="info-cell">
            <span class="label">มูลค่าความเสียหาย (ประมาณการ)</span>
            <span class="value" style="color:#b45309;">${item.damageCost ? `${item.damageCost.toLocaleString()} บาท` : '0 บาท'}</span>
          </div>
          <div class="info-cell">
            <span class="label">การรั่วไหลของน้ำมันสู่สิ่งแวดล้อม</span>
            <span class="value" style="color:${item.fuelLeakLiters && item.fuelLeakLiters > 0 ? '#b91c1c' : '#15803d'};">
              ${item.fuelLeakLiters && item.fuelLeakLiters > 0 ? `⚠️ รั่วไหล ${item.fuelLeakLiters.toLocaleString()} ลิตร` : '✅ ไม่มีน้ำมันรั่วไหล'}
            </span>
          </div>
          <div class="info-cell">
            <span class="label">ประเภทอุบัติเหตุ</span>
            <span class="value">${item.incidentType}</span>
          </div>
        </div>

        <!-- Section 3 -->
        <div class="section-title">3. รายละเอียดเหตุการณ์และสาเหตุการเกิดอุบัติเหตุ (INCIDENT DESCRIPTION & ROOT CAUSE)</div>
        <div>
          <span class="label">ลักษณะและลำดับเหตุการณ์โดยสังเขป:</span>
          <div class="content-box">${item.description}</div>
        </div>
        <div style="margin-top:8px;">
          <span class="label">สาเหตุการเกิดอุบัติเหตุ:</span>
          <div class="content-box alert-box">${item.cause}</div>
        </div>
        ${item.mainCause ? `
          <div style="margin-top:8px;">
            <span class="label">สาเหตุหลัก (Main / Root Cause):</span>
            <div class="content-box" style="background:#f0f9ff; border-color:#bae6fd; font-weight:bold; color:#0369a1;">
              ${item.mainCause}
            </div>
          </div>
        ` : ''}

        <!-- Section 4 -->
        <div class="section-title">4. มาตรการแก้ไขป้องกัน (CAPA) & ผู้รับผิดชอบ</div>
        <div>
          <span class="label">มาตรการแก้ไขและป้องกันการเกิดซ้ำ (Corrective & Preventive Action):</span>
          <div class="content-box success-box">${item.correctiveAction}</div>
        </div>
        <div class="grid-2" style="margin-top:8px;">
          <div class="info-cell">
            <span class="label">ผู้รับผิดชอบดำเนินการ (Responsible Person)</span>
            <span class="value">${item.responsiblePerson}</span>
          </div>
          <div class="info-cell">
            <span class="label">สถานะการดำเนินงาน</span>
            <span class="value" style="color:${item.status === 'ดำเนินการเสร็จสิ้น' ? '#15803d' : '#b45309'};">
              ${item.status}
            </span>
          </div>
        </div>

        <!-- Signatures -->
        <div class="signatures">
          <div>
            <div class="sig-line"></div>
            <div style="font-weight:bold; font-size:12px;">( ${item.responsiblePerson || '...................................................'} )</div>
            <div style="font-size:11px; color:#64748b;">ผู้รายงาน / เจ้าหน้าที่ความปลอดภัย (Safety Officer)</div>
            <div style="font-size:10px; color:#94a3b8; margin-top:2px;">วันที่ ........ / ........ / ................</div>
          </div>
          <div>
            <div class="sig-line"></div>
            <div style="font-weight:bold; font-size:12px;">( ................................................... )</div>
            <div style="font-size:11px; color:#64748b;">ผู้จัดการฟลีทขนส่ง / ผู้จัดการส่วนความปลอดภัย</div>
            <div style="font-size:10px; color:#94a3b8; margin-top:2px;">วันที่ ........ / ........ / ................</div>
          </div>
        </div>
      </div>

      <script>
        // Auto offer print dialog on open if user wants
        setTimeout(() => {
          // window.print();
        }, 500);
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
