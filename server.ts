import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Helper to initialize Gemini Client
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set in environment variables");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Endpoint for summarizing legal documents and extracting company action items
app.post("/api/legal/summarize", async (req, res) => {
  try {
    const { lawTitle, documentText } = req.body;

    if (!documentText && !lawTitle) {
      return res.status(400).json({ 
        success: false, 
        error: "กรุณาใส่ชื่อกฎหมายหรือเนื้อหาในเอกสารที่ต้องการให้ระบบช่วยสรุป" 
      });
    }

    const ai = getGenAI();

    const prompt = `คุณคือผู้เชี่ยวชาญด้านกฎหมายความปลอดภัย สุขอนามัย และสิ่งแวดล้อม (SHE), กฎหมายโรงงาน และกฎหมายแรงงานไทย
กรุณาอ่านรายละเอียดและเนื้อหากฎหมายต่อไปนี้ แล้วทำหน้าที่ช่วยสรุปใจความสำคัญของกฎหมาย และวิเคราะห์ออกมาเป็นรายการ "สิ่งที่บริษัทฯ จะต้องดำเนินการ (Company Compliance Action Items)" เพื่อให้องค์กรปฏิบัติตามได้อย่างครบถ้วนและถูกต้องตามกฎหมาย

ข้อมูลอินพุต:
- ชื่อกฎหมาย/เอกสาร: ${lawTitle || "ไม่ระบุชื่อเอกสาร"}
- รายละเอียดเนื้อหาในเอกสารกฎหมาย:
${documentText || lawTitle}

กรุณาวิเคราะห์แล้วตอบเป็น JSON ตามโครงสร้างนี้เท่านั้น:
{
  "title": "ชื่อกฎหมายอย่างเป็นทางการและสมบูรณ์",
  "category": "หมวดหมู่กฎหมาย เลือกเฉพาะจาก: 'กระทรวงแรงงาน', 'กระทรวงอุตสาหกรรม', 'กระทรวงสาธารณสุข', 'กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม', 'กระทรวงมหาดไทย', 'กระทรวงคมนาคม', 'กระทรวงพลังงาน'",
  "lawSummary": "สรุปใจความสำคัญย่อของกฎหมาย 3-5 ประเด็นหลักอย่างกระชับและเข้าใจง่าย",
  "keyRequirements": "สาระสำคัญและขอบเขตข้อบังคับตามกฎหมาย",
  "companyActionItems": [
    {
      "action": "หัวข้อสิ่งถึ่บริษัทฯ ต้องทำ (ข้อปฏิบัติบังคับ)",
      "details": "รายละเอียดขั้นตอน เกณฑ์มาตรฐาน หรือมาตรการที่ต้องจัดให้มี",
      "priority": "สูง"
    }
  ],
  "suggestedActionPlan": "แนวทางการดำเนินงานและแผนปฏิบัติการของบริษัทฯ (Action Plan)",
  "suggestedResponsible": "ผู้รับผิดชอบหลักที่แนะนำ (เช่น จป.วิชาชีพ, ฝ่ายวิศวกรรม, ฝ่ายบริหารทรัพยากรบุคคล, ผู้จัดการโรงงาน)",
  "suggestedDocNo": "รหัสเอกสารแนะนำ เช่น SDL-LA-01",
  "observations": "ข้อสังเกต บทกำหนดโทษหากฝ่าฝืน หรือสิ่งที่ต้องระวังเป็นพิเศษ"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            category: { type: Type.STRING },
            lawSummary: { type: Type.STRING },
            keyRequirements: { type: Type.STRING },
            companyActionItems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  action: { type: Type.STRING },
                  details: { type: Type.STRING },
                  priority: { type: Type.STRING },
                },
                required: ["action", "details"],
              },
            },
            suggestedActionPlan: { type: Type.STRING },
            suggestedResponsible: { type: Type.STRING },
            suggestedDocNo: { type: Type.STRING },
            observations: { type: Type.STRING },
          },
          required: [
            "title",
            "category",
            "lawSummary",
            "keyRequirements",
            "companyActionItems",
            "suggestedActionPlan",
            "suggestedResponsible",
          ],
        },
      },
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText);
    return res.json({ success: true, data });
  } catch (err: any) {
    console.error("Legal Summary AI Error:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "เกิดข้อผิดพลาดในการวิเคราะห์สรุปกฎหมายด้วย AI",
    });
  }
});

async function startServer() {
  // Setup Vite middleware for dev or static server for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
