import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist';
// Import pdfjs worker URL via Vite's ?url loader for reliable local bundling
// @ts-ignore
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { LegalCompliance, LegalCategory, ComplianceStatus } from '../types';

// Configure pdfjs worker with fallback to unpkg if bundled worker URL fails
try {
  if (pdfWorkerUrl) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
  } else {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version || '4.0.379'}/build/pdf.worker.min.mjs`;
  }
} catch (e) {
  console.warn('PDF Worker initialization fallback:', e);
}

export interface ParsedLegalItem extends Partial<LegalCompliance> {
  id: string;
  category: LegalCategory;
  lawTitle: string;
  requirement: string;
  summary: string;
  observations: string;
  status: ComplianceStatus;
  actionPlan: string;
  responsible: string;
  dueDate: string;
  announceDate: string;
  docNo: string;
  selected?: boolean;
}

// Valid legal categories
const VALID_CATEGORIES: LegalCategory[] = [
  'กระทรวงแรงงาน',
  'กระทรวงอุตสาหกรรม',
  'กระทรวงสาธารณสุข',
  'กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม',
  'กระทรวงมหาดไทย',
  'กระทรวงคมนาคม',
  'กระทรวงพลังงาน'
];

/**
 * Auto-correct Thai typos, PDF extraction spacing errors, and formatting issues
 */
export function cleanLegalText(input?: string): string {
  if (!input) return '';
  let text = String(input);

  // 1. Remove zero-width spaces, NULL characters, and weird non-printable characters
  text = text.replace(/[\u200B-\u200D\uFEFF\u0000]/g, '');

  // 2. Fix split Sara Am ( ำ) and tone marks separated from consonants
  text = text.replace(/([ก-ฮ])\s+ำ/g, '$1ำ');
  text = text.replace(/([ก-ฮ])\s*ํ\s*า/g, '$1ำ');

  // 3. Fix Thai words incorrectly split by PDF character spacing and common typos
  const thaiWordFixes: [RegExp, string][] = [
    // Common Thai legal typos
    [/กฏหมาย/g, 'กฎหมาย'],
    [/กฏกระทรวง/g, 'กฎกระทรวง'],
    [/กฏข้อบังคับ/g, 'กฎข้อบังคับ'],
    [/ปฎิบัติ/g, 'ปฏิบัติ'],
    [/เว็ปไซต์/g, 'เว็บไซต์'],
    [/เวบไซต์/g, 'เว็บไซต์'],
    
    // PDF spaced-out Thai words
    [/กระ\s+ทรวง/g, 'กระทรวง'],
    [/พระ\s+ราช\s+บัญญัติ/g, 'พระราชบัญญัติ'],
    [/พ\s*\.\s*ร\s*\.\s*บ\s*\./g, 'พ.ร.บ.'],
    [/พ\s*\.\s*ศ\s*\./g, 'พ.ศ.'],
    [/ประ\s+กาศ/g, 'ประกาศ'],
    [/ระ\s+เบียบ/g, 'ระเบียบ'],
    [/ข้อ\s+บังคับ/g, 'ข้อบังคับ'],
    [/คำ\s+สั่ง/g, 'คำสั่ง'],
    [/ความ\s+ปลอด\s+ภัย/g, 'ความปลอดภัย'],
    [/อาชีว\s+อนามัย/g, 'อาชีวอนามัย'],
    [/สวัส\s+ดิ\s+การ/g, 'สวัสดิการ'],
    [/สภาพ\s+แวด\s+ล้อม/g, 'สภาพแวดล้อม'],
    [/สิ่ง\s+แวด\s+ล้อม/g, 'สิ่งแวดล้อม'],
    [/อุต\s+สา\s+ห\s+กรรม/g, 'อุตสาหกรรม'],
    [/สา\s+ธาร\s+ณ\s+สุข/g, 'สาธารณสุข'],
    [/ทรัพ\s+ยา\s+กร/g, 'ทรัพยากร'],
    [/สถาน\s+ประกอบ\s+กิจ\s+การ/g, 'สถานประกอบกิจการ'],
    [/นาย\s+จ้าง/g, 'นายจ้าง'],
    [/ลูก\s+จ้าง/g, 'ลูกจ้าง'],
    [/ผู้\s+รับ\s+ผิด\s+ชอบ/g, 'ผู้รับผิดชอบ'],
    [/สอด\s+คล้อง/g, 'สอดคล้อง'],
    [/ไม่\s+สอด\s+คล้อง/g, 'ไม่สอดคล้อง'],
    [/ปรับ\s+ปรุง/g, 'ปรับปรุง'],
    [/ฉบับ\s+ที่/g, 'ฉบับที่'],
    [/เล่ม\s+ที่/g, 'เล่มที่'],
    [/ตอน\s+ที่/g, 'ตอนที่'],
    [/ราช\s+กิจ\s+จา\s+นุ\s+เบก\s+ษา/g, 'ราชกิจจานุเบกษา'],
    
    // Numbering & Abbreviation fixes
    [/พ\.ศ\.(\d)/g, 'พ.ศ. $1'],
    [/ฉบับที่(\d)/g, 'ฉบับที่ $1'],
    [/ลำดับที่(\d)/g, 'ลำดับที่ $1'],
  ];

  for (const [pattern, replacement] of thaiWordFixes) {
    text = text.replace(pattern, replacement);
  }

  // 4. Fix spacing around punctuation and brackets
  text = text.replace(/\s*\(\s*/g, ' (');
  text = text.replace(/\s*\)\s*/g, ') ');
  text = text.replace(/\s*:\s*/g, ': ');
  text = text.replace(/\s*;\s*/g, '; ');

  // 5. Clean up multiple whitespaces & blank lines
  text = text.replace(/[ \t]+/g, ' ');
  text = text.replace(/\n\s*\n+/g, '\n');

  return text.trim();
}

/**
 * Specialized title cleaner for law names
 */
export function cleanLawTitle(rawTitle?: string): string {
  let title = cleanLegalText(rawTitle);
  if (!title) return '';

  // Remove leading numbers or bullet markers like "1. ", "1) ", "- ", "• "
  title = title.replace(/^[\d\.\-\*•\)\s]+/, '');

  // Re-verify typo fix for law prefix
  if (title.startsWith('กฏ')) {
    title = 'กฎ' + title.substring(2);
  }

  return title.trim();
}

/**
 * Advanced High-Precision Legal Category Detector
 * Evaluates raw category field, law title, issuer department, and requirement content
 * using a multi-layer weighted scoring system to ensure high classification accuracy.
 */
export function normalizeCategory(
  rawCategory?: string,
  lawTitle?: string,
  textContent?: string
): LegalCategory {
  const cleanRawCat = (rawCategory || '').trim();
  const cleanTitle = (lawTitle || '').trim();
  const cleanContent = (textContent || '').trim();

  // LAYER 1: Direct Raw Category Match (Highest Confidence)
  if (cleanRawCat) {
    const rawLower = cleanRawCat.toLowerCase();
    
    // Exact match in valid categories
    for (const cat of VALID_CATEGORIES) {
      if (cleanRawCat === cat) return cat;
    }

    // Ministry keyword mapping in raw category column
    if (/แรงงาน|dlpw|mol|sso|สวัสดิการและคุ้มครองแรงงาน|ประกันสังคม/i.test(rawLower)) {
      return 'กระทรวงแรงงาน';
    }
    if (/อุตสาหกรรม|diw|tisi|ieat|กรมโรงงาน|สมอ|มอก|กนอ/i.test(rawLower)) {
      return 'กระทรวงอุตสาหกรรม';
    }
    if (/สาธารณสุข|moph|ddc|fda|อย\.|กรมควบคุมโรค|กรมอนามัย/i.test(rawLower)) {
      return 'กระทรวงสาธารณสุข';
    }
    if (/ทรัพยากร|สิ่งแวดล้อม|mnre|pcd|onep|กรมควบคุมมลพิษ|eia|มลพิษ/i.test(rawLower)) {
      return 'กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม';
    }
    if (/มหาดไทย|moi|ddpm|dpt|ปภ\.|โยธาธิการ|ควบคุมอาคาร|บรรเทาสาธารณภัย/i.test(rawLower)) {
      return 'กระทรวงมหาดไทย';
    }
    if (/คมนาคม|mot|dlt|ขนส่งทางบก|จราจร/i.test(rawLower)) {
      return 'กระทรวงคมนาคม';
    }
    if (/พลังงาน|moe|doeb|dede|ธุรกิจพลังงาน|อนุรักษ์พลังงาน|lpg|ngv/i.test(rawLower)) {
      return 'กระทรวงพลังงาน';
    }
  }

  // LAYER 2: Explicit Department / Act / Authority in Title or Raw Category
  const titleAndCat = `${cleanRawCat} ${cleanTitle}`;
  if (/กระทรวงแรงงาน|กรมสวัสดิการและคุ้มครองแรงงาน|กองความปลอดภัยแรงงาน|กรมการจัดหางาน|สำนักงานประกันสังคม|พ\.ร\.บ\. ความปลอดภัย|พ\.ร\.บ\.ความปลอดภัย|พ\.ร\.บ\. คุ้มครองแรงงาน|พ\.ร\.บ\.คุ้มครองแรงงาน|พ\.ร\.บ\. ประกันสังคม/i.test(titleAndCat)) {
    return 'กระทรวงแรงงาน';
  }
  if (/กระทรวงอุตสาหกรรม|กรมโรงงานอุตสาหกรรม|สำนักงานมาตรฐานผลิตภัณฑ์อุตสาหกรรม|มอก\.|สมอ\.|การอุตสาหกรรมแห่งประเทศไทย|พ\.ร\.บ\. โรงงาน|พ\.ร\.บ\.โรงงาน|พระราชบัญญัติโรงงาน/i.test(titleAndCat)) {
    return 'กระทรวงอุตสาหกรรม';
  }
  if (/กระทรวงสาธารณสุข|กรมควบคุมโรค|กรมอนามัย|สำนักงานคณะกรรมการอาหารและยา|\bอย\.|พ\.ร\.บ\. โรคติดต่อ|พ\.ร\.บ\. การสาธารณสุข/i.test(titleAndCat)) {
    return 'กระทรวงสาธารณสุข';
  }
  if (/กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม|กรมควบคุมมลพิษ|กรมทรัพยากรน้ำ|กรมทรัพยากรน้ำบาดาล|กรมเปลี่ยนแปลงสภาพภูมิอากาศ|สำนักงานนโยบายและแผนทรัพยากรธรรมชาติ|พ\.ร\.บ\. ส่งเสริมและรักษาคุณภาพสิ่งแวดล้อม/i.test(titleAndCat)) {
    return 'กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม';
  }
  if (/กระทรวงมหาดไทย|กรมป้องกันและบรรเทาสาธารณภัย|กรมโยธาธิการและผังเมือง|พ\.ร\.บ\. ควบคุมอาคาร|พ\.ร\.บ\.ควบคุมอาคาร|พ\.ร\.บ\. ป้องกันและบรรเทาสาธารณภัย|พ\.ร\.บ\. การผังเมือง/i.test(titleAndCat)) {
    return 'กระทรวงมหาดไทย';
  }
  if (/กระทรวงคมนาคม|กรมการขนส่งทางบก|กรมทางหลวง|พ\.ร\.บ\. การขนส่งทางบก|พ\.ร\.บ\.การขนส่งทางบก|พ\.ร\.บ\. จราจรทางบก|พ\.ร\.บ\.จราจรทางบก/i.test(titleAndCat)) {
    return 'กระทรวงคมนาคม';
  }
  if (/กระทรวงพลังงาน|กรมธุรกิจพลังงาน|กรมพัฒนาพลังงานทดแทน|พ\.ร\.บ\. ควบคุมน้ำมันเชื้อเพลิง|พ\.ร\.บ\. การส่งเสริมการอนุรักษ์พลังงาน/i.test(titleAndCat)) {
    return 'กระทรวงพลังงาน';
  }

  // LAYER 3: Multi-Keyword Multi-Weighted Scoring Matrix
  const scores: Record<LegalCategory, number> = {
    'กระทรวงแรงงาน': 0,
    'กระทรวงอุตสาหกรรม': 0,
    'กระทรวงสาธารณสุข': 0,
    'กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม': 0,
    'กระทรวงมหาดไทย': 0,
    'กระทรวงคมนาคม': 0,
    'กระทรวงพลังงาน': 0,
  };

  const catLower = cleanRawCat.toLowerCase();
  const titleLower = cleanTitle.toLowerCase();
  const contentLower = cleanContent.toLowerCase();

  const categoryRules: { category: LegalCategory; keywords: { term: string; pts: number }[] }[] = [
    {
      category: 'กระทรวงแรงงาน',
      keywords: [
        { term: 'ความปลอดภัย อาชีวอนามัย', pts: 10 },
        { term: 'สภาพแวดล้อมในการทำงาน', pts: 10 },
        { term: 'เจ้าหน้าที่ความปลอดภัย', pts: 9 },
        { term: 'จป.วิชาชีพ', pts: 9 },
        { term: 'จป.', pts: 8 },
        { term: 'คปอ', pts: 8 },
        { term: 'คุ้มครองแรงงาน', pts: 8 },
        { term: 'อัตราค่าจ้าง', pts: 7 },
        { term: 'ค่าจ้างขั้นต่ำ', pts: 7 },
        { term: 'ประกันสังคม', pts: 7 },
        { term: 'การทำงานเกี่ยวกับความร้อน', pts: 7 },
        { term: 'การทำงานในที่สูง', pts: 7 },
        { term: 'นั่งร้าน', pts: 7 },
        { term: 'ปั้นจั่น', pts: 7 },
        { term: 'ที่อับอากาศ', pts: 7 },
        { term: 'อัคคีภัยในสถานประกอบกิจการ', pts: 7 },
        { term: 'สารเคมีอันตรายในการทำงาน', pts: 7 },
        { term: 'ยกของหนัก', pts: 6 },
        { term: 'ลูกจ้าง', pts: 4 },
        { term: 'นายจ้าง', pts: 4 },
        { term: 'สถานประกอบกิจการ', pts: 3 },
      ]
    },
    {
      category: 'กระทรวงอุตสาหกรรม',
      keywords: [
        { term: 'กรมโรงงาน', pts: 10 },
        { term: 'พ.ร.บ. โรงงาน', pts: 10 },
        { term: 'พ.ร.บ.โรงงาน', pts: 10 },
        { term: 'พระราชบัญญัติโรงงาน', pts: 10 },
        { term: 'วัตถุอันตราย', pts: 9 },
        { term: 'สิ่งปฏิกูลหรือวัสดุที่ไม่ใช้แล้ว', pts: 9 },
        { term: 'กากอุตสาหกรรม', pts: 9 },
        { term: 'ของเสียอุตสาหกรรม', pts: 9 },
        { term: 'หม้อน้ำ', pts: 8 },
        { term: 'หม้อต้ม', pts: 8 },
        { term: 'ระบบทำความเย็นที่ใช้แอมโมเนีย', pts: 9 },
        { term: 'มอก.', pts: 8 },
        { term: 'สมอ.', pts: 8 },
        { term: 'โรงงานประเภทที่', pts: 8 },
        { term: 'ประกอบกิจการโรงงาน', pts: 8 },
        { term: 'นิคมอุตสาหกรรม', pts: 7 },
        { term: 'เครื่องจักรโรงงาน', pts: 6 },
        { term: 'โรงงาน', pts: 4 },
      ]
    },
    {
      category: 'กระทรวงสาธารณสุข',
      keywords: [
        { term: 'กรมควบคุมโรค', pts: 10 },
        { term: 'กรมอนามัย', pts: 10 },
        { term: 'อาหารและยา', pts: 10 },
        { term: 'โรคจากการทำงาน', pts: 9 },
        { term: 'โรคเนื่องจากการทำงาน', pts: 9 },
        { term: 'โรคติดต่อ', pts: 8 },
        { term: 'สุขาภิบาล', pts: 7 },
        { term: 'สถานพยาบาล', pts: 7 },
        { term: 'ห้องพยาบาล', pts: 7 },
        { term: 'การปฐมพยาบาล', pts: 7 },
        { term: 'ฝุ่น pm2.5 ในอาคาร', pts: 7 },
        { term: 'สาธารณสุข', pts: 6 },
        { term: 'อนามัย', pts: 5 },
        { term: 'โรงอาหาร', pts: 5 },
      ]
    },
    {
      category: 'กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม',
      keywords: [
        { term: 'กรมควบคุมมลพิษ', pts: 10 },
        { term: 'กรมทรัพยากรน้ำ', pts: 10 },
        { term: 'ส่งเสริมและรักษาคุณภาพสิ่งแวดล้อม', pts: 10 },
        { term: 'รายงานผลกระทบสิ่งแวดล้อม', pts: 9 },
        { term: 'eia', pts: 9 },
        { term: 'ehia', pts: 9 },
        { term: 'มาตรฐานมลพิษ', pts: 8 },
        { term: 'น้ำเสีย', pts: 7 },
        { term: 'มาตรฐานน้ำทิ้ง', pts: 8 },
        { term: 'ปล่องควัน', pts: 7 },
        { term: 'ฝุ่นละอองบรรยากาศ', pts: 7 },
        { term: 'มลพิษทางเสียง', pts: 7 },
        { term: 'มลพิษทางอากาศ', pts: 7 },
        { term: 'ขยะติดเชื้อ', pts: 8 },
        { term: 'ขยะมูลฝอย', pts: 6 },
        { term: 'สิ่งแวดล้อม', pts: 5 },
        { term: 'มลพิษ', pts: 5 },
      ]
    },
    {
      category: 'กระทรวงมหาดไทย',
      keywords: [
        { term: 'กรมป้องกันและบรรเทาสาธารณภัย', pts: 10 },
        { term: 'กรมโยธาธิการและผังเมือง', pts: 10 },
        { term: 'พ.ร.บ. ควบคุมอาคาร', pts: 10 },
        { term: 'พ.ร.บ.ควบคุมอาคาร', pts: 10 },
        { term: 'การผังเมือง', pts: 8 },
        { term: 'การบรรเทาสาธารณภัย', pts: 8 },
        { term: 'อัคคีภัยในอาคาร', pts: 8 },
        { term: 'บันไดหนีไฟ', pts: 7 },
        { term: 'ทางหนีไฟ', pts: 7 },
        { term: 'ระบบสัญญาณแจ้งเหตุเพลิงไหม้', pts: 7 },
        { term: 'โครงสร้างอาคาร', pts: 6 },
        { term: 'ควบคุมอาคาร', pts: 7 },
        { term: 'มหาดไทย', pts: 5 },
        { term: 'เทศบาล', pts: 4 },
        { term: 'อบต.', pts: 4 },
      ]
    },
    {
      category: 'กระทรวงคมนาคม',
      keywords: [
        { term: 'กรมการขนส่งทางบก', pts: 10 },
        { term: 'พ.ร.บ. การขนส่งทางบก', pts: 10 },
        { term: 'พ.ร.บ.การขนส่งทางบก', pts: 10 },
        { term: 'พ.ร.บ. จราจรทางบก', pts: 9 },
        { term: 'การขนส่งวัตถุอันตรายทางถนน', pts: 9 },
        { term: 'พนักงานขับรถ', pts: 8 },
        { term: 'ชั่วโมงการทำงานขับรถ', pts: 8 },
        { term: 'สมุดประจำรถ', pts: 7 },
        { term: 'gps ติดตั้งรถ', pts: 7 },
        { term: 'ขนส่งทางบก', pts: 7 },
        { term: 'คมนาคม', pts: 5 },
        { term: 'รถบรรทุก', pts: 5 },
        { term: 'ใบขับขี่', pts: 5 },
        { term: 'รถขนส่ง', pts: 5 },
      ]
    },
    {
      category: 'กระทรวงพลังงาน',
      keywords: [
        { term: 'กรมธุรกิจพลังงาน', pts: 10 },
        { term: 'กรมพัฒนาพลังงานทดแทน', pts: 10 },
        { term: 'ก๊าซปิโตรเลียมเหลว', pts: 9 },
        { term: 'lpg', pts: 8 },
        { term: 'ngv', pts: 8 },
        { term: 'ถังบรรจุก๊าซ', pts: 8 },
        { term: 'คลังน้ำมัน', pts: 8 },
        { term: 'สถานีบริการน้ำมัน', pts: 8 },
        { term: 'ส่งเสริมการอนุรักษ์พลังงาน', pts: 9 },
        { term: 'อาคารควบคุมพลังงาน', pts: 8 },
        { term: 'โรงงานควบคุมพลังงาน', pts: 8 },
        { term: 'หม้อแปลงไฟฟ้า', pts: 7 },
        { term: 'พลังงาน', pts: 5 },
        { term: 'ไฟฟ้าแรงสูง', pts: 6 },
        { term: 'น้ำมันเชื้อเพลิง', pts: 6 },
      ]
    }
  ];

  // Evaluate scores with weighted multi-field checking
  for (const rule of categoryRules) {
    for (const kw of rule.keywords) {
      const kwLower = kw.term.toLowerCase();

      // Highest multiplier for rawCategory field
      if (catLower.includes(kwLower)) {
        scores[rule.category] += kw.pts * 3;
      }
      // High multiplier for law title
      if (titleLower.includes(kwLower)) {
        scores[rule.category] += kw.pts * 2;
      }
      // Standard multiplier for document content body
      if (contentLower.includes(kwLower)) {
        scores[rule.category] += kw.pts * 1;
      }
    }
  }

  let maxCat: LegalCategory = 'กระทรวงแรงงาน';
  let maxScore = 0;

  (Object.keys(scores) as LegalCategory[]).forEach(cat => {
    if (scores[cat] > maxScore) {
      maxScore = scores[cat];
      maxCat = cat;
    }
  });

  if (maxScore > 0) {
    return maxCat;
  }

  // Fallback to raw category fuzzy string matching
  if (cleanRawCat) {
    for (const cat of VALID_CATEGORIES) {
      if (cleanRawCat.includes(cat) || cat.includes(cleanRawCat)) {
        return cat;
      }
    }
  }

  return 'กระทรวงแรงงาน';
}

/**
 * Match raw status string to ComplianceStatus
 */
export function normalizeStatus(rawStatus?: string): ComplianceStatus {
  if (!rawStatus) return 'สอดคล้อง';
  const str = String(rawStatus).trim();
  if (str.includes('ไม่สอดคล้อง') || str.toLowerCase().includes('non-conform') || str.includes('ไม่ผ่าน') || str.includes('ไม่เรียบร้อย')) {
    return 'ไม่สอดคล้อง';
  }
  if (str.includes('ปรับปรุง') || str.includes('กำลัง') || str.includes('อยู่ระหว่าง') || str.toLowerCase().includes('pending') || str.includes('รอการแก้ไข')) {
    return 'อยู่ระหว่างปรับปรุง';
  }
  return 'สอดคล้อง';
}

/**
 * Helper to convert Excel date (serial or string) to standard YYYY-MM-DD
 */
function parseExcelDate(val: any): string {
  if (!val) return '';
  if (typeof val === 'number') {
    // Excel serial number date conversion
    const dateObj = XLSX.SSF.parse_date_code(val);
    if (dateObj) {
      const y = dateObj.y;
      const m = String(dateObj.m).padStart(2, '0');
      const d = String(dateObj.d).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
  }
  const strVal = String(val).trim();
  // Check for Buddhist era year (e.g., 2567 or 2568)
  const BEYearMatch = strVal.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (BEYearMatch) {
    let day = BEYearMatch[1].padStart(2, '0');
    let month = BEYearMatch[2].padStart(2, '0');
    let year = parseInt(BEYearMatch[3], 10);
    if (year > 2400) year -= 543; // Convert BE to AD
    return `${year}-${month}-${day}`;
  }
  return strVal;
}

/**
 * Get available sheet names from Excel File
 */
export async function getExcelSheetNames(file: File): Promise<string[]> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  return workbook.SheetNames || [];
}

/**
 * Parse Excel File (.xlsx, .xls, .csv) with smart header detection
 */
export async function parseExcelFile(
  file: File, 
  existingCount: number = 0,
  targetSheetName?: string
): Promise<ParsedLegalItem[]> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });
  
  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('ไม่พบบอร์ดข้อมูล หรือ Sheet ในไฟล์ Excel นี้');
  }

  const sheetName = targetSheetName && workbook.SheetNames.includes(targetSheetName) 
    ? targetSheetName 
    : workbook.SheetNames[0];

  const worksheet = workbook.Sheets[sheetName];

  // Convert sheet to array of arrays first to find the header row dynamically
  const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

  if (rawRows.length === 0) {
    throw new Error(`ไม่พบข้อมูลใน Sheet "${sheetName}"`);
  }

  // Find header row (the row containing keywords like "กฎหมาย", "ชื่อ", "สาระสำคัญ", "ลำดับ", "หมวดหมู่")
  let headerIndex = -1;
  const headerKeywords = ['ชื่อกฎหมาย', 'กฎหมาย', 'ประกาศ', 'สาระสำคัญ', 'ข้อกำหนด', 'หมวดหมู่', 'ลำดับ', 'รหัส', 'สถานะ'];

  for (let i = 0; i < Math.min(15, rawRows.length); i++) {
    const rowStr = rawRows[i].map(c => String(c).trim().toLowerCase()).join(' ');
    if (headerKeywords.some(kw => rowStr.includes(kw))) {
      headerIndex = i;
      break;
    }
  }

  // Fallback to row 0 if no clear header row found
  if (headerIndex === -1) {
    headerIndex = 0;
  }

  // Convert sheet starting from detected header row
  const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet, { 
    range: headerIndex, 
    defval: '' 
  });

  if (jsonData.length === 0) {
    throw new Error('ไม่พบข้อมูลรายการหลังจากบรรทัดหัวข้อ');
  }

  const parsedItems: ParsedLegalItem[] = [];

  jsonData.forEach((row, index) => {
    // Helper to find cell by multiple header keywords
    const getVal = (keys: string[]): string => {
      for (const k of Object.keys(row)) {
        const cleanK = k.trim().toLowerCase();
        for (const targetKey of keys) {
          if (cleanK.includes(targetKey.toLowerCase())) {
            const val = row[k];
            if (val !== undefined && val !== null) {
              if (val instanceof Date) {
                return val.toISOString().split('T')[0];
              }
              return parseExcelDate(val);
            }
          }
        }
      }
      return '';
    };

    const docNo = cleanLegalText(getVal(['รหัสเอกสาร', 'รหัส', 'ลำดับเอกสาร', 'docno', 'doc_no', 'เลขที่', 'ลำดับ', 'no', 'id'])) || 
                  `SDL-LA-${String(existingCount + parsedItems.length + 1).padStart(2, '0')}`;
    
    const rawCategory = getVal(['หมวดหมู่', 'กระทรวง', 'category', 'หน่วยงาน', 'สังกัด']);
    const rawLawTitle = getVal(['ชื่อกฎหมาย', 'ชื่อประกาศ', 'กฎหมาย', 'lawtitle', 'title', 'ชื่อพระราชบัญญัติ', 'เรื่อง', 'รายการ']) ||
                        getVal(['ชื่อ', 'รายการกฎหมาย']);
    const lawTitle = cleanLawTitle(rawLawTitle);

    const requirement = cleanLegalText(getVal(['สาระสำคัญ', 'ข้อกำหนด', 'requirement', 'รายละเอียด', 'เนื้อหา']));
    const summary = cleanLegalText(getVal(['สรุปใจความสำคัญ', 'สรุปสาระสำคัญ', 'สรุป', 'summary', 'สรุปเนื้อหา'])) || requirement;
    const observations = cleanLegalText(getVal(['ข้อสังเกต', 'สิ่งที่จะต้องมี', 'สิ่งที่จะต้องทำ', 'สิ่งที่ต้องทำ', 'gap', 'ช่องว่าง', 'observations', 'remarks', 'การประเมิน']));

    const category = normalizeCategory(rawCategory, lawTitle, `${requirement} ${summary} ${observations}`);
    
    const rawStatus = getVal(['สถานะ', 'status', 'ผลการประเมิน', 'การปฏิบัติตาม', 'ผลการประเมินตนเอง']);
    const status = normalizeStatus(rawStatus);

    const actionPlan = cleanLegalText(getVal(['แผนงาน', 'actionplan', 'แผนปรับปรุง', 'มาตรการ', 'แนวทางแก้ไข'])) || 'ปฏิบัติตามมาตรฐานต่อเนื่อง';
    const responsible = cleanLegalText(getVal(['ผู้รับผิดชอบ', 'responsible', 'ผู้ดูแล', 'เจ้าภาพ'])) || 'จป.วิชาชีพ';
    const dueDate = getVal(['กำหนดเสร็จ', 'duedate', 'กำหนดเวลา', 'กำหนดแล้วเสร็จ']) || new Date().toISOString().split('T')[0];
    const announceDate = cleanLegalText(getVal(['วันที่ประกาศ', 'announcedate', 'ประกาศเมื่อ', 'วันที่บังคับใช้', 'วันประกาศ']));

    // Ignore completely empty rows or rows that look like page totals / note rows
    if (!lawTitle && !requirement && !summary) {
      return;
    }

    parsedItems.push({
      id: `LEG-IMP-${Date.now()}-${index + 1}`,
      docNo,
      category,
      lawTitle: lawTitle || `รายการกฎหมายที่ ${parsedItems.length + 1}`,
      requirement: requirement || summary || lawTitle,
      summary: summary || requirement || lawTitle,
      observations,
      status,
      gapDetails: observations,
      actionPlan,
      responsible,
      dueDate,
      announceDate,
      selected: true,
    });
  });

  return parsedItems;
}

/**
 * Parse PDF File (.pdf) using pdfjs-dist with smart Thai law text extractor
 */
export async function parsePdfFile(file: File, existingCount: number = 0): Promise<ParsedLegalItem[]> {
  const arrayBuffer = await file.arrayBuffer();
  
  let pdfDoc;
  try {
    const loadingTask = pdfjsLib.getDocument({ 
      data: arrayBuffer,
      cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.379/cmaps/',
      cMapPacked: true,
    });
    pdfDoc = await loadingTask.promise;
  } catch (err: any) {
    throw new Error(`ไม่สามารถเปิดไฟล์ PDF ได้: ${err.message || 'รูปแบบไฟล์อาจไม่ถูกต้อง'}`);
  }

  let fullText = '';
  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const textContent = await page.getTextContent();
    
    // Sort text items by vertical position (y desc) then horizontal (x asc) for accurate line order
    const items = textContent.items as any[];
    items.sort((a, b) => {
      const yDiff = (b.transform?.[5] || 0) - (a.transform?.[5] || 0);
      if (Math.abs(yDiff) > 5) return yDiff;
      return (a.transform?.[4] || 0) - (b.transform?.[4] || 0);
    });

    const pageLines: string[] = [];
    let currentLine = '';
    let lastY: number | null = null;

    items.forEach((item) => {
      const y = item.transform?.[5] || 0;
      if (lastY !== null && Math.abs(lastY - y) > 5) {
        if (currentLine.trim()) pageLines.push(currentLine.trim());
        currentLine = '';
      }
      currentLine += (currentLine ? ' ' : '') + (item.str || '');
      lastY = y;
    });

    if (currentLine.trim()) {
      pageLines.push(currentLine.trim());
    }

    const pageStr = pageLines.join('\n');
    pageTexts.push(pageStr);
    fullText += pageStr + '\n';
  }

  if (!fullText.trim()) {
    throw new Error('ไม่สามารถอ่านข้อความจากไฟล์ PDF ได้ (ไฟล์อาจเป็นสแกนรูปภาพ หรือถูกใส่รหัสผ่าน)');
  }

  const lines = fullText
    .split(/\n+/)
    .map(l => l.trim())
    .filter(l => l.length > 0);

  const parsedItems: ParsedLegalItem[] = [];
  let currentTitle = '';
  let currentSummary = '';
  let currentObservations = '';
  let currentCategory: LegalCategory = normalizeCategory(fullText);
  let currentAnnounceDate = '';

  // Helper to push extracted item
  const flushCurrentItem = () => {
    if (currentTitle) {
      const cleanedTitle = cleanLawTitle(currentTitle);
      const cleanedSummary = cleanLegalText(currentSummary);
      const cleanedObs = cleanLegalText(currentObservations);

      if (cleanedTitle) {
        const itemCategory = normalizeCategory(currentCategory, cleanedTitle, `${cleanedSummary} ${cleanedObs}`);
        parsedItems.push({
          id: `LEG-PDF-${Date.now()}-${parsedItems.length + 1}`,
          docNo: `SDL-LA-${String(existingCount + parsedItems.length + 1).padStart(2, '0')}`,
          category: itemCategory,
          lawTitle: cleanedTitle,
          requirement: cleanedSummary,
          summary: cleanedSummary || cleanedTitle,
          observations: cleanedObs,
          status: 'สอดคล้อง',
          gapDetails: cleanedObs,
          actionPlan: 'ปฏิบัติตามมาตรฐานต่อเนื่อง',
          responsible: 'จป.วิชาชีพ',
          dueDate: new Date().toISOString().split('T')[0],
          announceDate: currentAnnounceDate,
          selected: true,
        });
      }
      currentTitle = '';
      currentSummary = '';
      currentObservations = '';
      currentAnnounceDate = '';
    }
  };

  const lawTitlePattern = /^(กฎกระทรวง|ประกาศ|พระราชบัญญัติ|ระเบียบ|ข้อบังคับ|คำสั่ง|พระราชกำหนด|ข้อกำหนด|พ\.ร\.บ\.)\b/i;
  const lawTitleInlinePattern = /(กฎกระทรวง|ประกาศกระทรวง|พระราชบัญญัติ|ระเบียบ|ข้อบังคับ)\s+[^\n]{10,}/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Detect category keywords in line with high precision
    const lineCat = normalizeCategory('', line);
    if (lineCat) {
      currentCategory = lineCat;
    }

    // Detect Year / Announce Date (e.g. พ.ศ. 2567, พ.ศ. 2568)
    const yearMatch = line.match(/พ\.ศ\.\s*(\d{4})/);
    if (yearMatch && !currentAnnounceDate) {
      currentAnnounceDate = yearMatch[1];
    }

    // Check if line looks like a new Law Title
    if (lawTitlePattern.test(line) || (lawTitleInlinePattern.test(line) && line.length > 15)) {
      if (currentTitle) {
        flushCurrentItem();
      }
      currentTitle = line;
    } else if (currentTitle) {
      // Classify line into Observations or Summary
      if (line.includes('ข้อสังเกต') || line.includes('สิ่งที่ต้องมี') || line.includes('ต้องจัดทำ') || line.includes('บังคับ') || line.includes('ข้อปฏิบัติ')) {
        currentObservations += (currentObservations ? '\n' : '') + line;
      } else {
        if (currentSummary.length < 800) {
          currentSummary += (currentSummary ? ' ' : '') + line;
        }
      }
    }
  }

  // Flush last remaining item
  if (currentTitle) {
    flushCurrentItem();
  }

  // Fallback: If no structured legal headers were found, create clean items by paragraph/section
  if (parsedItems.length === 0) {
    const titleMatch = fullText.match(/(กฎกระทรวง|ประกาศ|พระราชบัญญัติ|ระเบียบ|ข้อบังคับ)[^\n]+/i);
    const pdfTitle = titleMatch ? titleMatch[0].trim() : file.name.replace(/\.[^/.]+$/, '');
    const cleanSnippet = fullText.replace(/\s+/g, ' ').substring(0, 500);

    parsedItems.push({
      id: `LEG-PDF-${Date.now()}-1`,
      docNo: `SDL-LA-${String(existingCount + 1).padStart(2, '0')}`,
      category: normalizeCategory('', pdfTitle, cleanSnippet),
      lawTitle: pdfTitle,
      requirement: cleanSnippet,
      summary: cleanSnippet,
      observations: 'ตรวจสอบรายละเอียดและกำหนดมาตรการสอดคล้องตามกฎหมายเพิ่มเติมจากเอกสาร PDF',
      status: 'สอดคล้อง',
      gapDetails: '',
      actionPlan: 'ปฏิบัติตามมาตรฐานต่อเนื่อง',
      responsible: 'จป.วิชาชีพ',
      dueDate: new Date().toISOString().split('T')[0],
      announceDate: currentAnnounceDate,
      selected: true,
    });
  }

  return parsedItems;
}

/**
 * Generate and download a sample Excel import template
 */
export function downloadSampleExcelTemplate() {
  const sampleData = [
    {
      'รหัสเอกสาร': 'SDL-LA-01',
      'หมวดหมู่กฎหมาย': 'กระทรวงแรงงาน',
      'ชื่อกฎหมาย / ประกาศ': 'กฎกระทรวง การอนุญาตเป็นผู้ชำนาญการด้านความปลอดภัย อาชีวอนามัย และสภาพแวดล้อมในการทำงาน พ.ศ. 2567',
      'สรุปใจความสำคัญ': 'กำหนดหลักเกณฑ์ วิธีการ และเงื่อนไขการขอขึ้นทะเบียนและการอนุญาตเป็นผู้ชำนาญการด้านความปลอดภัยฯ',
      'ข้อสังเกต (สิ่งที่จะต้องมี/ต้องทำ)': '1. ตรวจสอบคุณสมบัติบุคคลที่จะขึ้นทะเบียน 2. จัดเก็บหลักฐานวุฒิการศึกษาและหนังสือรับรองประสบการณ์',
      'สถานะการประเมิน': 'สอดคล้อง',
      'แผนงานปรับปรุง (Action Plan)': 'ปฏิบัติตามข้อกำหนดกฎหมายต่อเนื่อง',
      'ผู้รับผิดชอบ': 'จป.วิชาชีพ',
      'วันที่ประกาศใช้': '2567-08-15',
      'กำหนดเสร็จ': '2026-12-31'
    },
    {
      'รหัสเอกสาร': 'SDL-LA-02',
      'หมวดหมู่กฎหมาย': 'กระทรวงอุตสาหกรรม',
      'ชื่อกฎหมาย / ประกาศ': 'ประกาศกระทรวงอุตสาหกรรม เรื่อง มาตรการความปลอดภัยเกี่ยวกับระบบทำความเย็นที่ใช้แอมโมเนีย พ.ศ. 2568',
      'สรุปใจความสำคัญ': 'กำหนดการติดตั้งป้ายเตือน อุปกรณ์ตรวจจับการรั่วไหล (Ammonia Sensor) และการซ้อมแผนฉุกเฉินประจำปี',
      'ข้อสังเกต (สิ่งที่จะต้องมี/ต้องทำ)': 'ติดตั้งเซ็นเซอร์ตรวจจับก๊าซรั่วไหลเพิ่มเติมบริเวณห้องเครื่องทำความเย็น',
      'สถานะการประเมิน': 'อยู่ระหว่างปรับปรุง',
      'แผนงานปรับปรุง (Action Plan)': 'จัดซื้อและติดตั้ง Ammonia Leak Detector จำนวน 4 จุด',
      'ผู้รับผิดชอบ': 'วิศวกรโรงงาน / จป.',
      'วันที่ประกาศใช้': '2568-01-10',
      'กำหนดเสร็จ': '2026-09-30'
    }
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'ทะเบียนกฎหมาย_ตัวอย่าง');

  worksheet['!cols'] = [
    { wch: 15 }, // รหัสเอกสาร
    { wch: 22 }, // หมวดหมู่กฎหมาย
    { wch: 45 }, // ชื่อกฎหมาย
    { wch: 45 }, // สรุปใจความสำคัญ
    { wch: 40 }, // ข้อสังเกต
    { wch: 18 }, // สถานะ
    { wch: 35 }, // แผนงาน
    { wch: 18 }, // ผู้รับผิดชอบ
    { wch: 15 }, // วันประกาศ
    { wch: 15 }, // กำหนดเสร็จ
  ];

  XLSX.writeFile(workbook, 'เเบบฟอร์มนำเข้ากฎหมาย_SHE_Sample.xlsx');
}

