import { useEffect, useState } from 'react';
import {
  Briefcase,
  History,
  Layers,
  Lock,
  Menu,
  Moon,
  Plus,
  Shield,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { ThreatAnalyzerView } from './components/ThreatAnalyzerView';
import { ScanHistoryView } from './components/ScanHistoryView';
import { DefenseLayersView } from './components/DefenseLayersView';
import { PortfolioView } from './components/PortfolioView';
import { UI_COPY } from './data/presets';
import type {
  AnalyzeResponse,
  InputChannel,
  RiskLevel,
  ScanHistoryEntry,
} from './types/security';

type ActiveTab = 'analyzer' | 'history' | 'layers' | 'portfolio';

const STORAGE_KEY_HISTORY = 'smart_shield_scan_history_v1';
const STORAGE_KEY_THEME = 'smart_shield_theme_v2';
const STORAGE_KEY_UILANG = 'smart_shield_ui_lang_v1';

function loadHistory(): ScanHistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('analyzer');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [uiLang, setUiLang] = useState<'en' | 'th'>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_UILANG);
    return saved === 'en' ? 'en' : 'th';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    return saved === 'dark';
  });

  const [inputData, setInputData] = useState('');
  const [inputChannel, setInputChannel] = useState<InputChannel>('auto');
  const [targetLanguage, setTargetLanguage] = useState<string>('th');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);

  const [history, setHistory] = useState<ScanHistoryEntry[]>(loadHistory);
  const [activeEntry, setActiveEntry] = useState<ScanHistoryEntry | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem(STORAGE_KEY_THEME, 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem(STORAGE_KEY_THEME, 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_UILANG, uiLang);
  }, [uiLang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history.slice(0, 40)));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [history]);

  const copy = UI_COPY[uiLang];

  const handleAnalyze = async () => {
    if ((!inputData.trim() && !imagePreview) || isAnalyzing) return;
    setIsAnalyzing(true);
    setErrorMessage(null);

    const resolvedLanguage = targetLanguage.trim() || 'th';

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputData,
          inputChannel,
          targetLanguage: resolvedLanguage,
          imageBase64: imagePreview ?? undefined,
          imageMimeType: imageMimeType ?? undefined,
        }),
      });

      const data = (await res.json().catch(() => null)) as AnalyzeResponse | null;
      if (!data) {
        throw new Error(
          res.ok
            ? 'The analysis service returned an invalid response.'
            : `The analysis service returned an error (${res.status}).`,
        );
      }
      if (!res.ok || !data.success || !data.report) {
        throw new Error(data.error || 'Failed to complete threat analysis.');
      }

      const snippetSource = inputData.trim() || 'Attached Screenshot Inspection';
      const entry: ScanHistoryEntry = {
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
        inputSnippet:
          snippetSource.length > 96
            ? `${snippetSource.slice(0, 96)}...`
            : snippetSource,
        fullInput: inputData,
        inputChannel,
        targetLanguage: resolvedLanguage,
        hasImage: Boolean(imagePreview),
        analyzedAt: data.analyzedAt || new Date().toISOString(),
        report: data.report,
      };

      setActiveEntry(entry);
      setHistory((prev) => [entry, ...prev].slice(0, 40));
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to reach analysis service.',
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setInputData('');
    setInputChannel('auto');
    setImagePreview(null);
    setImageMimeType(null);
    setActiveEntry(null);
    setErrorMessage(null);
  };

  const handleNewScan = () => {
    handleReset();
    setActiveTab('analyzer');
    setMobileNavOpen(false);
  };

  const handleSelectEntry = (entry: ScanHistoryEntry) => {
    setActiveEntry(entry);
    setInputData(entry.fullInput);
    setInputChannel(entry.inputChannel);
    setTargetLanguage(entry.targetLanguage);
    setImagePreview(null);
    setImageMimeType(null);
    setErrorMessage(null);
    setActiveTab('analyzer');
    setMobileNavOpen(false);
  };

  const handleDeleteEntry = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (activeEntry?.id === id) {
      setActiveEntry(null);
    }
  };

  const handleTestPreset = (payload: string, channel: InputChannel) => {
    setInputData(payload);
    setInputChannel(channel);
    setImagePreview(null);
    setImageMimeType(null);
    setActiveEntry(null);
    setErrorMessage(null);
    setActiveTab('analyzer');
  };

  const getRiskDotColor = (level: RiskLevel) => {
    if (level === 'DANGER') return 'text-red-700 dark:text-red-400';
    if (level === 'WARNING') return 'text-amber-700 dark:text-amber-400';
    return 'text-emerald-700 dark:text-emerald-400';
  };

  const currentTabTitle =
    activeTab === 'analyzer'
      ? copy.navAnalyzer
      : activeTab === 'history'
        ? copy.navHistory
        : activeTab === 'layers'
          ? copy.navDefenseLayers
          : copy.navPortfolio;

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: typeof ShieldCheck;
  }> = [
    { id: 'analyzer', label: copy.navAnalyzer, icon: ShieldCheck },
    { id: 'history', label: copy.navHistory, icon: History },
    { id: 'layers', label: copy.navDefenseLayers, icon: Layers },
    { id: 'portfolio', label: copy.navPortfolio, icon: Briefcase },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      {/* Brand */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <Shield className="w-5 h-5 text-slate-900 dark:text-blue-400 shrink-0" />
          <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap truncate">
            Smart Shield AI v2026
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav Links */}
      <nav className="p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileNavOpen(false);
              }}
              className={`w-full min-h-[46px] px-3.5 rounded-xl text-base font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-5 h-5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'history' && history.length > 0 && (
                <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  {history.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Recent Scans */}
      <div className="px-4 pt-4 pb-2 flex-1 overflow-y-auto border-t border-slate-200 dark:border-slate-800/80">
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
          {copy.recentScans}
        </p>
        {history.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-500 leading-relaxed">
            {copy.noRecentScans}
          </p>
        ) : (
          <ul className="space-y-1.5">
            {history.slice(0, 6).map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => handleSelectEntry(entry)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer ${
                    activeEntry?.id === entry.id && activeTab === 'analyzer'
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono font-bold text-xs ${getRiskDotColor(
                        entry.report.riskLevel,
                      )}`}
                    >
                      {entry.report.riskLevel}
                    </span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(entry.analyzedAt).toLocaleTimeString(
                        uiLang === 'th' ? 'th-TH' : 'en-US',
                        { hour: '2-digit', minute: '2-digit' },
                      )}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-slate-800 dark:text-slate-200">
                    {entry.report.threatCategory}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Footer Preferences */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 shrink-0">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
          <Lock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <span>Privacy-First · Local History</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {copy.uiLanguageLabel}
          </span>
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setUiLang('th')}
              className={`min-h-[34px] px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                uiLang === 'th'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              TH
            </button>
            <button
              type="button"
              onClick={() => setUiLang('en')}
              className={`min-h-[34px] px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                uiLang === 'en'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {copy.themeLabel}
          </span>
          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            className="min-h-[36px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {darkMode ? (
              <>
                <Sun className="w-4 h-4" />
                <span>{copy.lightMode}</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4" />
                <span>{copy.darkMode}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-[#0F172A] dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/45"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-80 max-w-[88vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden min-h-[42px] min-w-[42px] -ml-2 flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2 text-sm sm:text-base min-w-0">
              <span className="font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap hidden sm:inline">
                Smart Shield AI v2026
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>
              <span className="font-bold text-slate-900 dark:text-slate-100 truncate">
                {currentTabTitle}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleNewScan}
            className="min-h-[42px] px-4 rounded-xl bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{copy.newScan}</span>
          </button>
        </header>

        {/* Viewport */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeTab === 'analyzer' && (
            <ThreatAnalyzerView
              copy={copy}
              uiLang={uiLang}
              inputData={inputData}
              setInputData={setInputData}
              inputChannel={inputChannel}
              setInputChannel={setInputChannel}
              targetLanguage={targetLanguage}
              setTargetLanguage={setTargetLanguage}
              imagePreview={imagePreview}
              imageMimeType={imageMimeType}
              onImageSelected={(base64, mime) => {
                setImagePreview(base64);
                setImageMimeType(mime);
              }}
              onImageRemoved={() => {
                setImagePreview(null);
                setImageMimeType(null);
              }}
              activeEntry={activeEntry}
              isAnalyzing={isAnalyzing}
              errorMessage={errorMessage}
              onAnalyze={handleAnalyze}
              onReset={handleReset}
            />
          )}

          {activeTab === 'history' && (
            <ScanHistoryView
              copy={copy}
              uiLang={uiLang}
              history={history}
              onSelectEntry={handleSelectEntry}
              onDeleteEntry={handleDeleteEntry}
              onClearAll={() => {
                setHistory([]);
                setActiveEntry(null);
              }}
              onStartNewScan={handleNewScan}
            />
          )}

          {activeTab === 'layers' && (
            <DefenseLayersView
              copy={copy}
              uiLang={uiLang}
              onTestPreset={handleTestPreset}
            />
          )}

          {activeTab === 'portfolio' && (
            <PortfolioView copy={copy} uiLang={uiLang} />
          )}
        </main>

        {/* Quiet Independent Footer */}
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 lg:px-8 py-5">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-slate-600 dark:text-slate-400">
            <p className="leading-relaxed">
              {copy.portfolioAttribution}
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('portfolio')}
              className="text-sm font-semibold text-slate-900 dark:text-slate-100 hover:underline self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.navPortfolio}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
