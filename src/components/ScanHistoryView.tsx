import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { RiskLevel, ScanHistoryEntry } from '../types/security';
import type { UiCopy } from '../data/presets';

interface ScanHistoryViewProps {
  copy: UiCopy;
  uiLang: 'en' | 'th';
  history: ScanHistoryEntry[];
  onSelectEntry: (entry: ScanHistoryEntry) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
  onStartNewScan: () => void;
}

export function ScanHistoryView({
  copy,
  uiLang,
  history,
  onSelectEntry,
  onDeleteEntry,
  onClearAll,
  onStartNewScan,
}: ScanHistoryViewProps) {
  const [query, setQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<'ALL' | RiskLevel>('ALL');

  const filtered = useMemo(() => {
    return history.filter((entry) => {
      if (riskFilter !== 'ALL' && entry.report.riskLevel !== riskFilter) {
        return false;
      }
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        entry.fullInput.toLowerCase().includes(q) ||
        entry.report.threatCategory.toLowerCase().includes(q) ||
        entry.report.executiveSummary.toLowerCase().includes(q)
      );
    });
  }, [history, query, riskFilter]);

  const filterButtons: Array<{ id: 'ALL' | RiskLevel; label: string }> = [
    { id: 'ALL', label: copy.filterAll },
    { id: 'DANGER', label: 'DANGER' },
    { id: 'WARNING', label: 'WARNING' },
    { id: 'SAFE', label: 'SAFE' },
  ];

  const getRiskCell = (level: RiskLevel) => {
    if (level === 'DANGER') {
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-mono font-bold text-red-800 dark:text-red-300 whitespace-nowrap">
          <ShieldAlert className="w-4 h-4" />
          DANGER
        </span>
      );
    }
    if (level === 'WARNING') {
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-mono font-bold text-amber-800 dark:text-amber-300 whitespace-nowrap">
          <AlertTriangle className="w-4 h-4" />
          WARNING
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-mono font-bold text-emerald-800 dark:text-emerald-300 whitespace-nowrap">
        <ShieldCheck className="w-4 h-4" />
        SAFE
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {copy.historyTitle}
          </h1>
          <p className="mt-1.5 text-base text-slate-700 dark:text-slate-300">
            {copy.historySubtitle}
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-700 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-900 text-sm font-semibold text-slate-900 dark:text-slate-200 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{copy.clearHistory}</span>
          </button>
        )}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchHistoryPlaceholder}
            className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl self-start md:self-auto">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setRiskFilter(btn.id)}
              className={`min-h-[40px] px-3.5 py-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                riskFilter === btn.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Data Grid / Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 sm:p-12 text-center">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            {copy.emptyHistoryTitle}
          </h2>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            {copy.emptyHistoryDesc}
          </p>
          <button
            type="button"
            onClick={onStartNewScan}
            className="mt-6 min-h-[48px] px-6 rounded-xl bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.newScan}
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-sm font-semibold text-slate-700 dark:text-slate-300">
                  <th className="py-3.5 px-4 whitespace-nowrap">Verdict</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Category &amp; Payload</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Channel</th>
                  <th className="py-3.5 px-4 whitespace-nowrap text-right">Timestamp</th>
                  <th className="py-3.5 px-4 whitespace-nowrap text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-base">
                {filtered.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-4 px-4 align-top">{getRiskCell(entry.report.riskLevel)}</td>
                    <td className="py-4 px-4 align-top max-w-md">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {entry.report.threatCategory}
                      </p>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 truncate">
                        {entry.inputSnippet}
                      </p>
                    </td>
                    <td className="py-4 px-4 align-top font-mono text-sm text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {entry.inputChannel} / {entry.targetLanguage.toUpperCase()}
                    </td>
                    <td className="py-4 px-4 align-top text-right font-mono text-sm text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {new Date(entry.analyzedAt).toLocaleString(
                        uiLang === 'th' ? 'th-TH' : 'en-US',
                        { dateStyle: 'short', timeStyle: 'short' },
                      )}
                    </td>
                    <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectEntry(entry)}
                          className="min-h-[40px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>{copy.openReport}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(entry.id)}
                          aria-label={copy.deleteEntry}
                          className="min-h-[40px] w-10 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-700 dark:hover:text-red-400 text-slate-600 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
