import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Lock,
  User,
} from 'lucide-react';
import { PORTFOLIO_LINKS, type UiCopy } from '../data/presets';

interface PortfolioViewProps {
  copy: UiCopy;
  uiLang: 'en' | 'th';
}

export function PortfolioView({ copy, uiLang }: PortfolioViewProps) {
  const [qrImages, setQrImages] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function buildQrCodes() {
      const generated: Record<string, string> = {};
      for (const item of PORTFOLIO_LINKS) {
        try {
          const dataUrl = await QRCode.toDataURL(item.url, {
            width: 512,
            margin: 2,
            errorCorrectionLevel: 'M',
            color: {
              dark: '#0F172A',
              light: '#FFFFFF',
            },
          });
          generated[item.id] = dataUrl;
        } catch (err) {
          console.error('QR generation failed for', item.id, err);
        }
      }
      if (active) {
        setQrImages(generated);
      }
    }
    buildQrCodes();
    return () => {
      active = false;
    };
  }, []);

  const handleCopy = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard fallback ignored if blocked by browser policy
    }
  };

  const handleDownloadQr = (id: string, fileSlug: string) => {
    const dataUrl = qrImages[id];
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${fileSlug}-qr.png`;
    link.click();
  };

  return (
    <div className="space-y-8">
      {/* Header & Independent Developer Profile */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start gap-5">
          <div className="w-14 h-14 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 flex items-center justify-center shrink-0">
            <User className="w-7 h-7 text-slate-900 dark:text-slate-100" />
          </div>
          <div className="space-y-2.5 min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
              {copy.portfolioTitle}
            </h1>
            <p className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
              {copy.portfolioAttribution}
            </p>
            <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
              {copy.portfolioBio}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-start gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300">
          <Lock className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{copy.portfolioPrivacyNote}</p>
        </div>
      </section>

      {/* Verifiable Developer Links & Downloadable PNG QR Codes */}
      <section className="space-y-5">
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {copy.portfolioLinksHeading}
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {PORTFOLIO_LINKS.map((item, idx) => {
            const isCopied = copiedId === item.id;
            const qrSrc = qrImages[item.id];
            const indexLabel = `0${idx + 1}.`;

            return (
              <article
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-6"
              >
                <div className="flex flex-col sm:flex-row gap-5 sm:items-start">
                  {/* QR Preview */}
                  <div className="w-36 h-36 sm:w-32 sm:h-32 shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-2 flex items-center justify-center self-start">
                    {qrSrc ? (
                      <img
                        src={qrSrc}
                        alt={`${item.titleEn} QR Code`}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-xs font-mono text-slate-400">QR</span>
                    )}
                  </div>

                  {/* Link Details */}
                  <div className="space-y-2 min-w-0 flex-1">
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      <span className="font-mono text-sm text-slate-500 dark:text-slate-400 mr-2 tabular-nums">
                        {indexLabel}
                      </span>
                      {uiLang === 'th' ? item.titleTh : item.titleEn}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                      {uiLang === 'th' ? item.descriptionTh : item.descriptionEn}
                    </p>
                    <p className="pt-1 font-mono text-xs sm:text-sm text-slate-600 dark:text-slate-400 break-all leading-relaxed">
                      {item.url}
                    </p>
                  </div>
                </div>

                {/* Touch-Friendly Actions */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.url)}
                    className="min-h-[46px] px-4 rounded-xl bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isCopied ? (
                      <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-700" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>{isCopied ? copy.copiedLink : copy.copyLink}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadQr(item.id, item.fileSlug)}
                    disabled={!qrSrc}
                    className="min-h-[46px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 text-slate-900 dark:text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Download className="w-4 h-4" />
                    <span>{copy.downloadQr}</span>
                  </button>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[46px] px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{copy.openLink}</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
