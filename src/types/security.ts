export type RiskLevel = 'SAFE' | 'WARNING' | 'DANGER';

export type LayerStatus = 'CLEAR' | 'SUSPICIOUS' | 'CRITICAL';

export type LayerId =
  | 'scam_intent'
  | 'phishing_url'
  | 'malicious_apk'
  | 'accessibility_hijack';

export type InputChannel = 'auto' | 'message' | 'url' | 'app';

export interface LayerAssessment {
  layerId: LayerId;
  layerName: string;
  status: LayerStatus;
  finding: string;
  evidence: string[];
}

export interface ThreatIndicator {
  indicator: string;
  reason: string;
}

export interface ThreatReport {
  riskLevel: RiskLevel;
  threatCategory: string;
  executiveSummary: string;
  recommendedImmediateAction: string;
  layers: LayerAssessment[];
  indicators: ThreatIndicator[];
  actionableSteps: string[];
  safeResponseTip: string;
}

export interface AnalyzeRequest {
  inputData: string;
  inputChannel?: InputChannel;
  targetLanguage?: string;
  imageBase64?: string;
  imageMimeType?: string;
}

export interface AnalyzeResponse {
  success: boolean;
  report?: ThreatReport;
  analysis?: string;
  targetLanguage?: string;
  analyzedAt?: string;
  error?: string;
}

export interface ScanHistoryEntry {
  id: string;
  inputSnippet: string;
  fullInput: string;
  inputChannel: InputChannel;
  targetLanguage: string;
  hasImage: boolean;
  analyzedAt: string;
  report: ThreatReport;
}

export interface LanguageOption {
  code: string;
  label: string;
  nativeLabel: string;
}
