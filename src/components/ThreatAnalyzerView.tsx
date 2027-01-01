import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  Copy,
  Download,
  FileWarning,
  Globe,
  ImagePlus,
  Link2,
  Lock,
  MessageSquareWarning,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Square,
  Trash2,
  UserCheck,
} from 'lucide-react';
import type {
  InputChannel,
  LayerId,
  LayerStatus,
  RiskLevel,
  ScanHistoryEntry,
  ThreatReport,
} from '../types/security';
import { SUPPORTED_LANGUAGES, THREAT_PRESETS, type UiCopy } from '../data/presets';

interface ThreatAnalyzerViewProps {
  copy: UiCopy;
  uiLang: 'en' | 'th';
  inputData: string;
  setInputData: (val: string) => void;
  inputChannel: InputChannel;
  setInputChannel: (val: InputChannel) => void;
  targetLanguage: string;
  setTargetLanguage: (val: string) => void;
  imagePreview: string | null;
  imageMimeType: string | null;
  onImageSelected: (base64: string, mimeType: string) => void;
  onImageRemoved: () => void;
  activeEntry: ScanHistoryEntry | null;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onAnalyze: () => void;
  onReset: () => void;
}

const LAYER_ICONS: Record<LayerId, React.ComponentType<{ className?: string }>> = {
  scam_intent: MessageSquareWarning,
  phishing_url: Link2,
  malicious_apk: FileWarning,
  accessibility_hijack: Smartphone,
};

function getRiskVisuals(level: RiskLevel) {
  switch (level) {
    case 'DANGER':
      return {
        icon: ShieldAlert,
        containerClass:
          'bg-red-50 dark:bg-red-950/35 border-red-300 dark:border-red-900/70 text-red-950 dark:text-red-100',
        badgeTextClass: 'text-red-800 dark:text-red-300',
        iconClass: 'text-red-700 dark:text-red-400',
      };
    case 'WARNING':
      return {
        icon: AlertTriangle,
        containerClass:
          'bg-amber-50 dark:bg-amber-950/35 border-amber-300 dark:border-amber-900/70 text-amber-950 dark:text-amber-100',
        badgeTextClass: 'text-amber-800 dark:text-amber-300',
        iconClass: 'text-amber-700 dark:text-amber-400',
      };
    case 'SAFE':
    default:
      return {
        icon: ShieldCheck,
        containerClass:
          'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-900/70 text-emerald-950 dark:text-emerald-100',
        badgeTextClass: 'text-emerald-800 dark:text-emerald-300',
        iconClass: 'text-emerald-700 dark:text-emerald-400',
      };
  }
}

function getLayerStatusVisuals(status: LayerStatus) {
  switch (status) {
    case 'CRITICAL':
      return {
        icon: ShieldAlert,
        textClass: 'text-red-800 dark:text-red-300',
        borderClass: 'border-red-300 dark:border-red-900/60',
      };
    case 'SUSPICIOUS':
      return {
        icon: AlertTriangle,
        textClass: 'text-amber-800 dark:text-amber-300',
        borderClass: 'border-amber-300 dark:border-amber-900/60',
      };
    case 'CLEAR':
    default:
      return {
        icon: ShieldCheck,
        textClass: 'text-emerald-800 dark:text-emerald-300',
        borderClass: 'border-emerald-300 dark:border-emerald-900/60',
      };
  }
}

export function ThreatAnalyzerView({
  copy,
  uiLang,
  inputData,
  setInputData,
  inputChannel,
  setInputChannel,
  targetLanguage,
  setTargetLanguage,
  imagePreview,
  onImageSelected,
  onImageRemoved,
  activeEntry,
  isAnalyzing,
  errorMessage,
  onAnalyze,
  onReset,
}: ThreatAnalyzerViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCheckedSteps({});
  }, [activeEntry?.id]);

  const report: ThreatReport | null = activeEntry?.report ?? null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImageSelected(reader.result, file.type || 'image/png');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCopySummary = async () => {
    if (!report) return;
    const summaryText = [
      `Smart Shield AI v2026 — ${report.riskLevel}: ${report.threatCategory}`,
      report.executiveSummary,
      '',
      `${copy.immediateActionLabel}: ${report.recommendedImmediateAction}`,
      '',
      ...report.layers.map((l) => `- [${l.status}] ${l.layerName}: ${l.finding}`),
      '',
      ...report.actionableSteps.map((step, i) => `${i + 1}. ${step}`),
    ].join('\n');

    await navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleExportJson = () => {
    if (!activeEntry) return;
    const blob = new Blob([JSON.stringify(activeEntry, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `smart-shield-report-${activeEntry.id.slice(0, 8)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const channels: Array<{ id: InputChannel; label: string }> = [
    { id: 'auto', label: copy.channelAuto },
    { id: 'message', label: copy.channelMessage },
    { id: 'url', label: copy.channelUrl },
    { id: 'app', label: copy.channelApp },
  ];

  const canSubmit = (inputData.trim().length > 0 || Boolean(imagePreview)) && !isAnalyzing;

  return (
    <div className="space-y-7">
      {/* Heading + Privacy-First Notice */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
            {copy.heroTitle}
          </h1>
          <p className="mt-2.5 text-base sm:text-[17px] text-slate-700 dark:text-slate-300 leading-relaxed">
            {copy.heroSubtitle}
          </p>
        </div>

        <div className="lg:max-w-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 flex items-start gap-3 shrink-0">
          <Lock className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {copy.privacyBadgeTitle}
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {copy.privacyBadgeDesc}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Input Workbench */}
        <section className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-6">
          {/* Channel Segmented Selector */}
          <div className="space-y-2.5">
            <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
              {copy.inputLabel}
            </span>
            <div
              role="tablist"
              aria-label="Input channel"
              className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-xl"
            >
              {channels.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  role="tab"
                  aria-selected={inputChannel === ch.id}
                  onClick={() => setInputChannel(ch.id)}
                  className={`min-h-[42px] px-2.5 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 truncate cursor-pointer ${
                    inputChannel === ch.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>

          {/* Payload Textarea */}
          <div>
            <textarea
              value={inputData}
              onChange={(e) => setInputData(e.target.value)}
              rows={6}
              placeholder={copy.inputPlaceholder}
              aria-label={copy.inputLabel}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 px-4 py-3.5 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 dark:focus:border-blue-500 transition-colors resize-y min-h-[160px] leading-relaxed"
            />
          </div>

          {/* Language & Screenshot Row */}
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <label className="block space-y-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-200">
                  <Globe className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                  {copy.outputLanguageLabel}
                </span>
                <select
                  value={
                    SUPPORTED_LANGUAGES.some((l) => l.code === targetLanguage)
                      ? targetLanguage
                      : '__custom__'
                  }
                  onChange={(e) => {
                    if (e.target.value === '__custom__') {
                      if (SUPPORTED_LANGUAGES.some((l) => l.code === targetLanguage)) {
                        setTargetLanguage('');
                      }
                    } else {
                      setTargetLanguage(e.target.value);
                    }
                  }}
                  className="w-full min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.nativeLabel} ({lang.label})
                    </option>
                  ))}
                  <option value="__custom__">
                    {uiLang === 'th'
                      ? 'ระบุภาษาอื่นเอง (180+ ภาษา)...'
                      : 'Other Language (180+ Supported)...'}
                  </option>
                </select>
              </label>

              {!SUPPORTED_LANGUAGES.some((l) => l.code === targetLanguage) && (
                <input
                  type="text"
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  placeholder={
                    uiLang === 'th'
                      ? 'พิมพ์ชื่อหรือรหัสภาษา เช่น Italian, sw, nl'
                      : 'Enter language name or code (e.g. Italian, sw, nl)'
                  }
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                />
              )}
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-semibold text-slate-900 dark:text-slate-200">
                {copy.attachScreenshot}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              {imagePreview ? (
                <div className="flex items-center justify-between min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={imagePreview}
                      alt="Attached threat screenshot"
                      className="w-8 h-8 rounded object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                    />
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-200 truncate">
                      {uiLang === 'th' ? 'แนบภาพหน้าจอแล้ว' : 'Screenshot attached'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onImageRemoved}
                    className="min-h-[38px] px-2.5 text-sm font-semibold text-red-700 dark:text-red-400 hover:underline whitespace-nowrap shrink-0 ml-2 cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 className="w-4 h-4" />
                    {copy.removeScreenshot}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full min-h-[48px] px-4 rounded-xl border border-dashed border-slate-400 dark:border-slate-600 bg-slate-50 dark:bg-slate-950/40 hover:bg-slate-100 dark:hover:bg-slate-800/60 text-sm sm:text-base font-medium text-slate-900 dark:text-slate-200 flex items-center justify-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ImagePlus className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                  <span>{copy.attachScreenshot}</span>
                </button>
              )}
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {copy.screenshotHint}
              </p>
            </div>
          </div>

          {imagePreview && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-950">
              <img
                src={imagePreview}
                alt="Screenshot preview for inspection"
                className="w-full max-h-52 object-contain"
              />
            </div>
          )}

          {/* Primary Touch-Friendly Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <button
              type="button"
              disabled={!canSubmit}
              onClick={onAnalyze}
              className="flex-1 min-h-[52px] px-6 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-600 text-white text-base font-semibold transition-colors flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              <Shield className="w-5 h-5" />
              <span>{isAnalyzing ? copy.analyzingButton : copy.analyzeButton}</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              className="min-h-[52px] px-5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-200 text-base font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{copy.clearButton}</span>
            </button>
          </div>

          {/* Generic Preset Test Vectors */}
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-200">
              {copy.testScenariosLabel}
            </p>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              {THREAT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setInputData(preset.payload);
                    setInputChannel(preset.channel);
                  }}
                  className="w-full text-left px-4 py-3.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      {uiLang === 'th' ? preset.titleTh : preset.titleEn}
                    </span>
                    <span className="text-xs font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap shrink-0">
                      {preset.channel}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {uiLang === 'th' ? preset.summaryTh : preset.summaryEn}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right Column: Assessment Report */}
        <section className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 min-h-[540px]">
          {errorMessage && (
            <div
              role="alert"
              className="mb-6 p-4 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-200 text-base flex items-start gap-3"
            >
              <ShieldAlert className="w-5 h-5 text-red-700 dark:text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Analysis Error</p>
                <p className="mt-0.5 text-red-900 dark:text-red-300 leading-relaxed">
                  {errorMessage}
                </p>
              </div>
            </div>
          )}

          {isAnalyzing ? (
            <div className="space-y-6 animate-pulse" aria-busy="true">
              <div className="h-32 rounded-xl bg-slate-100 dark:bg-slate-800" />
              <div className="space-y-2.5">
                <div className="h-5 w-52 rounded bg-slate-100 dark:bg-slate-800" />
                <div className="h-4 w-full rounded bg-slate-100 dark:bg-slate-800" />
                <div className="h-4 w-5/6 rounded bg-slate-100 dark:bg-slate-800" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-32 rounded-xl bg-slate-100 dark:bg-slate-800" />
                <div className="h-32 rounded-xl bg-slate-100 dark:bg-slate-800" />
                <div className="h-32 rounded-xl bg-slate-100 dark:bg-slate-800" />
                <div className="h-32 rounded-xl bg-slate-100 dark:bg-slate-800" />
              </div>
            </div>
          ) : !report || !activeEntry ? (
            <div className="h-full min-h-[460px] flex flex-col items-center justify-center text-center px-6 py-12">
              <div className="w-14 h-14 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-center mb-5">
                <Shield className="w-7 h-7 text-slate-700 dark:text-slate-300" />
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                {copy.emptyReportTitle}
              </h2>
              <p className="mt-2.5 text-base text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
                {copy.emptyReportDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-7">
              {/* Verdict Header */}
              {(() => {
                const visuals = getRiskVisuals(report.riskLevel);
                const VerdictIcon = visuals.icon;
                const formattedTime = new Date(activeEntry.analyzedAt).toLocaleString(
                  uiLang === 'th' ? 'th-TH' : 'en-US',
                  {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  },
                );

                return (
                  <div className={`rounded-2xl border p-5 sm:p-6 ${visuals.containerClass}`}>
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <VerdictIcon className={`w-8 h-8 shrink-0 mt-0.5 ${visuals.iconClass}`} />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-mono">
                            <span className={`font-bold tracking-wide ${visuals.badgeTextClass}`}>
                              {report.riskLevel}
                            </span>
                            <span aria-hidden="true" className="opacity-50">
                              ·
                            </span>
                            <span className="opacity-85 tabular-nums">{formattedTime}</span>
                            <span aria-hidden="true" className="opacity-50">
                              ·
                            </span>
                            <span className="opacity-85">
                              {activeEntry.targetLanguage.toUpperCase()}
                            </span>
                          </div>
                          <h2 className="mt-1.5 font-display text-xl sm:text-2xl font-bold leading-snug">
                            {report.threatCategory}
                          </h2>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={handleCopySummary}
                          className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                        >
                          {copied ? (
                            <Check className="w-4 h-4 text-emerald-700" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                          <span>{copied ? copy.copiedReport : copy.copyReport}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleExportJson}
                          className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                        >
                          <Download className="w-4 h-4" />
                          <span>{copy.exportJson}</span>
                        </button>
                      </div>
                    </div>

                    <p className="mt-4 text-base leading-relaxed">
                      {report.executiveSummary}
                    </p>

                    <div className="mt-5 pt-4 border-t border-black/10 dark:border-white/15">
                      <span className="block text-sm font-semibold opacity-80">
                        {copy.immediateActionLabel}
                      </span>
                      <p className="mt-1 text-base font-bold leading-relaxed">
                        {report.recommendedImmediateAction}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* 4-Layer Defense Matrix */}
              <div className="space-y-3.5">
                <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                  {copy.layerMatrixTitle}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {report.layers.map((layer) => {
                    const LayerIcon = LAYER_ICONS[layer.layerId] ?? Shield;
                    const statusStyle = getLayerStatusVisuals(layer.status);
                    const StatusIcon = statusStyle.icon;

                    return (
                      <div
                        key={layer.layerId}
                        className={`rounded-xl border p-5 bg-slate-50 dark:bg-slate-950/60 ${statusStyle.borderClass}`}
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <LayerIcon className="w-5 h-5 text-slate-700 dark:text-slate-300 shrink-0" />
                            <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                              {layer.layerName}
                            </h4>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-mono font-bold whitespace-nowrap shrink-0 mt-0.5 ${statusStyle.textClass}`}
                          >
                            <StatusIcon className="w-4 h-4" />
                            {layer.status}
                          </span>
                        </div>
                        <p className="mt-2.5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                          {layer.finding}
                        </p>
                        {layer.evidence && layer.evidence.length > 0 && (
                          <ul className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                            {layer.evidence.map((ev, idx) => (
                              <li
                                key={idx}
                                className="text-sm font-mono text-slate-700 dark:text-slate-300 break-words leading-relaxed"
                              >
                                • {ev}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Observed Indicators Table */}
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3.5">
                <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                  {copy.indicatorsTitle}
                </h3>
                {report.indicators.length === 0 ? (
                  <p className="text-base text-slate-600 dark:text-slate-400">
                    {copy.noIndicators}
                  </p>
                ) : (
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
                    {report.indicators.map((item, idx) => (
                      <div
                        key={idx}
                        className="px-4 py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 bg-white dark:bg-slate-900"
                      >
                        <div className="sm:col-span-5 font-mono text-sm font-medium text-slate-900 dark:text-slate-100 break-words">
                          {item.indicator}
                        </div>
                        <div className="sm:col-span-7 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                          {item.reason}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actionable Containment Checklist */}
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3.5">
                <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                  {copy.remediationTitle}
                </h3>
                <ul className="space-y-2.5">
                  {report.actionableSteps.map((step, idx) => {
                    const isChecked = Boolean(checkedSteps[idx]);
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => toggleStep(idx)}
                          className="w-full min-h-[48px] text-left flex items-start gap-3 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                          )}
                          <span
                            className={`text-base leading-relaxed ${
                              isChecked
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            <span className="font-mono text-sm text-slate-500 mr-2 tabular-nums">
                              0{idx + 1}.
                            </span>
                            {step}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Safe Verification Guidance */}
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex items-start gap-3.5 text-base text-slate-700 dark:text-slate-300">
                <UserCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-slate-100">
                    {copy.safeTipTitle}
                  </h4>
                  <p className="mt-1 leading-relaxed">{report.safeResponseTip}</p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
