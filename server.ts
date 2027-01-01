import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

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
    riskLevel: {
      type: Type.STRING,
      enum: ['SAFE', 'WARNING', 'DANGER'],
      description: 'Overall security classification for the analyzed target.',
    },
    threatCategory: {
      type: Type.STRING,
      description: 'Concise category title describing the threat or safe classification in the target language.',
    },
    executiveSummary: {
      type: Type.STRING,
      description: '2-3 sentence plain-language security verdict explaining why this risk level was assigned.',
    },
    recommendedImmediateAction: {
      type: Type.STRING,
      description: 'Single most urgent immediate action the user should take right now.',
    },
    layers: {
      type: Type.ARRAY,
      description: 'Exactly 4 defense layer assessments covering scam_intent, phishing_url, malicious_apk, and accessibility_hijack.',
      items: {
        type: Type.OBJECT,
        properties: {
          layerId: {
            type: Type.STRING,
            enum: ['scam_intent', 'phishing_url', 'malicious_apk', 'accessibility_hijack'],
          },
          layerName: {
            type: Type.STRING,
            description: 'Localized human-readable name for this defense layer.',
          },
          status: {
            type: Type.STRING,
            enum: ['CLEAR', 'SUSPICIOUS', 'CRITICAL'],
          },
          finding: {
            type: Type.STRING,
            description: 'Specific finding for this layer in the target language.',
          },
          evidence: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Concrete phrases, URLs, permissions, or behaviors observed in the input.',
          },
        },
        required: ['layerId', 'layerName', 'status', 'finding', 'evidence'],
      },
    },
    indicators: {
      type: Type.ARRAY,
      description: 'Notable red flags or authenticity verification signals extracted from the target.',
      items: {
        type: Type.OBJECT,
        properties: {
          indicator: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
        required: ['indicator', 'reason'],
      },
    },
    actionableSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Ordered 3 to 6 concrete, practical remediation or verification steps.',
    },
    safeResponseTip: {
      type: Type.STRING,
      description: 'Guidance on how to verify via official channels or safely handle this situation.',
    },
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
  const layerLines = report.layers
    .map((l) => `- [${l.status}] ${l.layerName}: ${l.finding}`)
    .join('\n');
  const stepLines = report.actionableSteps
    .map((s, idx) => `${idx + 1}. ${s}`)
    .join('\n');

  return [
    `RISK LEVEL: ${report.riskLevel} — ${report.threatCategory}`,
    '',
    report.executiveSummary,
    '',
    `Immediate Action: ${report.recommendedImmediateAction}`,
    '',
    'Multi-Layer Breakdown:',
    layerLines,
    '',
    'Actionable Steps:',
    stepLines,
  ].join('\n');
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isTransient =
        msg.includes('429') ||
        msg.includes('503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('RESOURCE_EXHAUSTED');
      if (!isTransient || attempt === maxRetries) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'smart-shield-ai' });
  });

  const handleAnalyzeRequest: express.RequestHandler = async (req, res) => {
    try {
      const {
        inputData = '',
        inputChannel = 'auto',
        targetLanguage = 'th',
        imageBase64,
        imageMimeType,
      } = req.body ?? {};

      const trimmedInput = typeof inputData === 'string' ? inputData.trim() : '';
      const hasImage = typeof imageBase64 === 'string' && imageBase64.length > 0;

      if (!trimmedInput && !hasImage) {
        return res.status(400).json({
          success: false,
          error: 'Please provide text, a URL, an app description, or a screenshot to analyze.',
        });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          success: false,
          error: 'GEMINI_API_KEY is not configured on the server. Please add it in Settings > Secrets.',
        });
      }

      const languageLabel = LANGUAGE_NAMES[targetLanguage] || targetLanguage;

      const systemInstruction = `
You are Smart Shield AI v2026, a privacy-first, multi-layered cybersecurity defense analyzer.
Analyze the provided target (text message, URL, app/installer description, and/or attached screenshot) across ALL FOUR defense layers:
1. scam_intent: Social engineering tactics, artificial urgency or fear pressure, impersonation of unknown authorities or service providers, prize/reward/loan lures, and requests for one-time codes or private credentials.
2. phishing_url: Lookalike or misspelled domains, suspicious top-level domains, URL shorteners concealing true destinations, unencrypted http:// links asking for sensitive details, and fake verification portals.
3. malicious_apk: Unverified installer packages (.apk / .ipa / executable files) distributed outside official system app marketplaces, fake software update prompts, and excessive permissions (message reading, overlay windows, device administration).
4. accessibility_hijack: Prompts attempting to trick users into enabling device Accessibility Service ("การช่วยเหลือการเข้าถึง"), Switch Control / Universal Switch ("สวิตช์ควบคุม"), screen-sharing utilities, or remote-control tools to observe PINs or control the device remotely.

STRICT NEUTRALITY & PRIVACY RULE:
- Do NOT mention, recommend, or cite any specific real-world third-party companies, brands, banks, government agencies, hotlines, phone numbers, or external organizations in your output (e.g. refer generically to "official verification channels", "official app marketplaces", "messaging platforms", "remote-control tools", and "your service provider").
- Keep explanations clear, concise, easy to read on mobile screens, and free of jargon.

Classify overall riskLevel strictly as:
- DANGER: Clear malicious indicators, scam intent, phishing, unverified installer risk, or remote-control/Accessibility trap.
- WARNING: Ambiguous, unverified sender/link, shortened URL, urgency tactics, or suspicious elements requiring independent verification.
- SAFE: Benign, neutral communication with no deceptive links, no unverified downloads, and no social engineering pressure. (Remind users briefly of general verification hygiene in safeResponseTip).

Ensure the "layers" array ALWAYS contains exactly 4 items, one for each layerId: scam_intent, phishing_url, malicious_apk, accessibility_hijack.
Keep enum fields (riskLevel, layerId, status) in exact English uppercase/snake_case as required by the schema.
CRITICAL: Translate and write EVERY human-readable text field (threatCategory, executiveSummary, recommendedImmediateAction, layerName, finding, evidence, indicators, actionableSteps, safeResponseTip) ENTIRELY in the requested target language: ${languageLabel}.
      `.trim();

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (hasImage) {
        const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        parts.push({
          inlineData: {
            mimeType: typeof imageMimeType === 'string' && imageMimeType ? imageMimeType : 'image/png',
            data: cleanBase64,
          },
        });
      }

      parts.push({
        text: [
          `Input Channel Context: ${inputChannel}`,
          `Requested Output Language: ${languageLabel}`,
          trimmedInput
            ? `Target Input:\n${trimmedInput}`
            : 'Target Input: Analyze the attached screenshot thoroughly for any visible messages, URLs, app permissions, or Accessibility/Universal Switch prompts.',
        ].join('\n\n'),
      });

      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: [{ role: 'user', parts }],
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: THREAT_REPORT_SCHEMA,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.MEDIUM,
            },
          },
        }),
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Smart Shield AI returned an empty analysis response.');
      }

      const report = JSON.parse(rawText);
      const analysis = formatAnalysisText(report);

      return res.json({
        success: true,
        report,
        analysis,
        targetLanguage,
        analyzedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Smart Shield AI Error:', error);
      const message =
        error instanceof Error ? error.message : 'Unexpected error during threat analysis.';
      return res.status(500).json({
        success: false,
        error: message,
      });
    }
  };

  app.post('/api/smart-shield', handleAnalyzeRequest);
  app.post('/api/analyze', handleAnalyzeRequest);

  if (isProduction) {
    const distPath = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Shield AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
