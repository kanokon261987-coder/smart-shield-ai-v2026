import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { IncomingMessage, ServerResponse } from 'node:http';

type AnalyzeRequest = IncomingMessage & { body?: unknown };

const LANGUAGE_NAMES: Record<string, string> = {
  th: 'Thai (ภาษาไทย)',
  en: 'English',
  ja: 'Japanese (日本語)',
  zh: 'Simplified Chinese (简体中文)',
  'zh-TW': 'Traditional Chinese (繁體中文)',
  ko: 'Korean (한국어)',
  vi: 'Vietnamese (Tiếng Việt)',
  id: 'Indonesian (Bahasa Indonesia)',
  ms: 'Malay (Bahasa Melayu)',
  my: 'Burmese (မြန်မာဘာသာ)',
  km: 'Khmer (ភាសាខ្មែរ)',
  lo: 'Lao (ພາສາລາວ)',
  tl: 'Tagalog / Filipino',
  hi: 'Hindi (हिन्दी)',
  ar: 'Arabic (العربية)',
  fr: 'French (Français)',
  de: 'German (Deutsch)',
  es: 'Spanish (Español)',
  pt: 'Portuguese (Português)',
  ru: 'Russian (Русский)',
};

const THREAT_REPORT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    riskLevel: { type: Type.STRING, enum: ['SAFE', 'WARNING', 'DANGER'] },
    threatCategory: { type: Type.STRING },
    executiveSummary: { type: Type.STRING },
    recommendedImmediateAction: { type: Type.STRING },
    layers: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          layerId: {
            type: Type.STRING,
            enum: ['scam_intent', 'phishing_url', 'malicious_apk', 'accessibility_hijack'],
          },
          layerName: { type: Type.STRING },
          status: { type: Type.STRING, enum: ['CLEAR', 'SUSPICIOUS', 'CRITICAL'] },
          finding: { type: Type.STRING },
          evidence: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['layerId', 'layerName', 'status', 'finding', 'evidence'],
      },
    },
    indicators: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          indicator: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
        required: ['indicator', 'reason'],
      },
    },
    actionableSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
    safeResponseTip: { type: Type.STRING },
  },
  required: [
    'riskLevel',
    'threatCategory',
    'executiveSummary',
    'recommendedImmediateAction',
    'layers',
    'indicators',
    'actionableSteps',
    'safeResponseTip',
  ],
};

function formatAnalysisText(report: {
  riskLevel: string;
  threatCategory: string;
  executiveSummary: string;
  recommendedImmediateAction: string;
  layers: Array<{ layerName: string; status: string; finding: string }>;
  actionableSteps: string[];
}): string {
  return [
    `RISK LEVEL: ${report.riskLevel} — ${report.threatCategory}`,
    '',
    report.executiveSummary,
    '',
    `Immediate Action: ${report.recommendedImmediateAction}`,
    '',
    'Multi-Layer Breakdown:',
    ...report.layers.map((layer) => `- [${layer.status}] ${layer.layerName}: ${layer.finding}`),
    '',
    'Actionable Steps:',
    ...report.actionableSteps.map((step, index) => `${index + 1}. ${step}`),
  ].join('\n');
}

function sendJson(res: ServerResponse, status: number, body: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

export default async function analyze(req: AnalyzeRequest, res: ServerResponse): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { success: false, error: 'Method not allowed.' });
    return;
  }

  try {
    const body =
      typeof req.body === 'string'
        ? (JSON.parse(req.body) as Record<string, unknown>)
        : (req.body as Record<string, unknown> | undefined) ?? {};
    const inputData = typeof body.inputData === 'string' ? body.inputData.trim() : '';
    const inputChannel = typeof body.inputChannel === 'string' ? body.inputChannel : 'auto';
    const targetLanguage =
      typeof body.targetLanguage === 'string' && body.targetLanguage.trim()
        ? body.targetLanguage.trim()
        : 'th';
    const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
    const imageMimeType =
      typeof body.imageMimeType === 'string' && body.imageMimeType
        ? body.imageMimeType
        : 'image/png';

    if (!inputData && !imageBase64) {
      sendJson(res, 400, {
        success: false,
        error: 'Please provide text, a URL, an app description, or a screenshot to analyze.',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      sendJson(res, 500, {
        success: false,
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    const languageLabel = LANGUAGE_NAMES[targetLanguage] ?? targetLanguage;
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64,
        },
      });
    }
    parts.push({
      text: [
        `Input Channel Context: ${inputChannel}`,
        `Requested Output Language: ${languageLabel}`,
        inputData
          ? `Target Input:\n${inputData}`
          : 'Analyze the attached screenshot for visible messages, URLs, app permissions, and device-control prompts.',
      ].join('\n\n'),
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction: `
You are Smart Shield AI v2026, a privacy-first cybersecurity defense analyzer. Analyze the target across scam intent, phishing URLs, malicious installers, and accessibility or remote-control hijacking. Classify riskLevel as SAFE, WARNING, or DANGER. Always return exactly four layer assessments with layerId values scam_intent, phishing_url, malicious_apk, and accessibility_hijack. Keep enum values in English exactly as defined by the schema. Write all human-readable fields entirely in ${languageLabel}. Do not name real-world companies, banks, agencies, hotlines, or other organizations. Provide 3 to 6 practical actionable steps.
        `.trim(),
        responseMimeType: 'application/json',
        responseSchema: THREAT_REPORT_SCHEMA,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new Error('The analysis service returned an empty response.');
    }
    const report = JSON.parse(rawText);
    sendJson(res, 200, {
      success: true,
      report,
      analysis: formatAnalysisText(report),
      targetLanguage,
      analyzedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Smart Shield AI Error:', error);
    const message = error instanceof Error ? error.message : 'Unexpected error during threat analysis.';
    sendJson(res, 500, { success: false, error: message });
  }
}
