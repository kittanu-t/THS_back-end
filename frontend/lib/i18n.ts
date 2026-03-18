export type Lang = "en" | "th";

const strings = {
  en: {
    // Header
    title_line1: "Thai Hate Speech",
    title_line2: "Classifier",
    subtitle: "RAG-based detection · F1-Macro 0.958",
    // Input
    placeholder: "Paste or type Thai text here…",
    hint: "⌘↵ to classify",
    classify: "Classify",
    classifying: "Classifying…",
    // Quota
    quotaLabel: "quota today",
    quotaExceeded: "Daily limit reached (10/day). Try again tomorrow.",
    // Result
    resultLabel: "Result",
    hate: "HATE SPEECH",
    nonHate: "NON-HATE SPEECH",
    confidence: "Confidence",
    latency: "Latency",
    reqId: "ID",
    // Feedback
    feedbackPrompt: "Was this correct?",
    correct: "👍 Correct",
    wrong: "👎 Incorrect",
    feedbackSent: "Thanks for the feedback",
    // Examples
    examplesTitle: "Retrieved examples",
    exampleLabel: "Example",
    textA: "Text A",
    textB: "Text B",
    hateLabel: "HATE",
    nonHateLabel: "NON-HATE",
    // History
    historyTitle: "Recent",
    noHistory: "No classifications yet",
    // Health
    online: "Backend online",
    offline: "Backend offline",
    checking: "Checking…",
    // Errors
    errorEmpty: "Please enter some text.",
    errorServer: "Classification failed — check that the backend is running.",
    errorQuota429: "Server quota exceeded. Try again later.",
  },
  th: {
    // Header
    title_line1: "ระบบตรวจจับ",
    title_line2: "คำพูดเกลียดชัง",
    subtitle: "ใช้ RAG · F1-Macro 0.958",
    // Input
    placeholder: "วางหรือพิมพ์ข้อความภาษาไทยที่นี่…",
    hint: "⌘↵ เพื่อวิเคราะห์",
    classify: "วิเคราะห์",
    classifying: "กำลังวิเคราะห์…",
    // Quota
    quotaLabel: "โควต้าวันนี้",
    quotaExceeded: "ถึงขีดจำกัดรายวัน (10/วัน) กรุณาลองใหม่พรุ่งนี้",
    // Result
    resultLabel: "ผลลัพธ์",
    hate: "คำพูดแสดงความเกลียดชัง",
    nonHate: "ไม่มีคำพูดเกลียดชัง",
    confidence: "ความเชื่อมั่น",
    latency: "เวลาตอบสนอง",
    reqId: "ID",
    // Feedback
    feedbackPrompt: "ผลลัพธ์ถูกต้องไหม?",
    correct: "👍 ถูกต้อง",
    wrong: "👎 ไม่ถูกต้อง",
    feedbackSent: "ขอบคุณสำหรับฟีดแบ็ก",
    // Examples
    examplesTitle: "ตัวอย่างที่ดึงมา",
    exampleLabel: "ตัวอย่าง",
    textA: "ข้อความ A",
    textB: "ข้อความ B",
    hateLabel: "เกลียดชัง",
    nonHateLabel: "ปกติ",
    // History
    historyTitle: "ประวัติล่าสุด",
    noHistory: "ยังไม่มีประวัติ",
    // Health
    online: "Backend ออนไลน์",
    offline: "Backend ออฟไลน์",
    checking: "กำลังตรวจสอบ…",
    // Errors
    errorEmpty: "กรุณากรอกข้อความ",
    errorServer: "การวิเคราะห์ล้มเหลว — ตรวจสอบว่า backend กำลังทำงาน",
    errorQuota429: "เกินโควต้าของเซิร์ฟเวอร์ กรุณาลองอีกครั้งภายหลัง",
  },
} as const;

export type StringKey = keyof typeof strings.en;

export function t(lang: Lang, key: StringKey): string {
  return strings[lang][key];
}
