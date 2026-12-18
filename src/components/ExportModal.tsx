import React, { useState } from 'react';
import { Archive, Check, Copy, Download, RotateCcw, X } from 'lucide-react';
import { LauncherConfig, TvModelDetail } from '../types/tv';
import {
  buildConfigXml,
  buildDebloatTxt,
  buildInstallScriptPs1,
  buildInstallScriptSh,
  buildQuickCommands,
  buildRestoreScriptSh,
  buildThemeConfigJson,
  downloadAllSetupBundle,
} from '../utils/configGenerators';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  config: LauncherConfig;
  selectedModel: TvModelDetail | null;
  selectedPackages: Set<string>;
  tvIp: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  onClose,
  config,
  selectedModel,
  selectedPackages,
  tvIp,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const configJson = buildThemeConfigJson(config);
  const configXml = buildConfigXml(config);
  const debloatTxt = selectedModel
    ? buildDebloatTxt(selectedModel, selectedPackages)
    : null;
  const commands = buildQuickCommands(
    tvIp,
    selectedModel?.slug || null,
    config.themeId
  );
  const installSh = buildInstallScriptSh(
    tvIp,
    config,
    selectedModel,
    selectedPackages
  );
  const installPs1 = buildInstallScriptPs1(
    tvIp,
    config,
    selectedModel,
    selectedPackages
  );
  const restoreSh = buildRestoreScriptSh(tvIp, selectedModel);

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyContent = async (id: string, content: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-white/15 bg-[#111318] p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-medium text-white">
              Export & Install on Your TV
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Run the installer script from a computer on the same Wi-Fi as your TV — it backs up your system first, then installs CleanYourTV.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10"
            aria-label="Close export modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* One-click Wi-Fi Installer + System Backup */}
        <div className="rounded-lg border border-white/15 bg-white/[0.03] p-4 space-y-3">
          <div>
            <div className="text-xs font-medium text-white">
              All-in-One Wi-Fi Installer (Includes System Backup)
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Target TV IP: <span className="font-mono text-neutral-200">{tvIp || '192.168.1.50'}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadAllSetupBundle({
                  tvIp,
                  config,
                  model: selectedModel,
                  selectedPackages,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white text-neutral-950 text-xs font-medium hover:bg-neutral-200 whitespace-nowrap shrink-0"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Download Everything (.zip)</span>
            </button>
            <button
              type="button"
              onClick={() => downloadFile('install-on-tv.sh', installSh)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 text-xs text-white hover:bg-white/15 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Mac / Linux (.sh)</span>
            </button>
            <button
              type="button"
              onClick={() => downloadFile('install-on-tv.ps1', installPs1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 text-xs text-white hover:bg-white/15 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Windows (.ps1)</span>
            </button>
            <button
              type="button"
              onClick={() => downloadFile('restore-tv.sh', restoreSh)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/[0.06] text-xs text-neutral-300 hover:bg-white/15 hover:text-white whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore (.sh)</span>
            </button>
          </div>
          <p className="text-[11px] text-neutral-400">
            The ZIP bundle includes <span className="font-mono text-neutral-200">README.txt</span>, both installers (which auto-install missing <span className="font-mono text-neutral-200">git</span>, <span className="font-mono text-neutral-200">python3</span>, <span className="font-mono text-neutral-200">adb</span>, <span className="font-mono text-neutral-200">JDK 17</span>), restore scripts, <span className="font-mono text-neutral-200">config.json</span>, <span className="font-mono text-neutral-200">config.xml</span>{config.custom_wallpaper_url ? ', and your custom wallpaper' : ''}.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-lg border border-white/[0.08] bg-black/40 p-4 space-y-2.5">
            <div className="text-xs font-medium text-white">
              Theme Config (<span className="font-mono">config.json</span>)
            </div>
            <p className="text-[11px] text-neutral-400">
              Push instantly with <span className="font-mono">tools/theme.sh</span> without rebuilding APK.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => downloadFile('config.json', configJson)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white text-neutral-950 text-xs font-medium hover:bg-neutral-200"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
              <button
                type="button"
                onClick={() => copyContent('json', configJson)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 text-xs text-white hover:bg-white/15"
              >
                {copiedId === 'json' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === 'json' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-white/[0.08] bg-black/40 p-4 space-y-2.5">
            <div className="text-xs font-medium text-white">
              Build Config (<span className="font-mono">config.xml</span>)
            </div>
            <p className="text-[11px] text-neutral-400">
              Place in <span className="font-mono">launcher/app/src/main/res/values/</span> before building.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => downloadFile('config.xml', configXml)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white text-neutral-950 text-xs font-medium hover:bg-neutral-200"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
              <button
                type="button"
                onClick={() => copyContent('xml', configXml)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 text-xs text-white hover:bg-white/15"
              >
                {copiedId === 'xml' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === 'xml' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>

        {debloatTxt && selectedModel && (
          <div className="rounded-lg border border-white/[0.08] bg-black/40 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-white">
                Custom Debloat List ({selectedModel.tv})
              </div>
              <div className="text-[11px] text-neutral-400 tabular-nums">
                {selectedPackages.size} packages active in debloat list
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadFile(`${selectedModel.slug}-debloat.txt`, debloatTxt)
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white text-neutral-950 text-xs font-medium hover:bg-neutral-200"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download debloat.txt</span>
              </button>
              <button
                type="button"
                onClick={() => copyContent('debloat', debloatTxt)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 text-xs text-white hover:bg-white/15"
              >
                {copiedId === 'debloat' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === 'debloat' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-white">
              Terminal Commands
            </span>
            <button
              type="button"
              onClick={() => copyContent('cmd', commands)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 text-xs text-white hover:bg-white/15"
            >
              {copiedId === 'cmd' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'cmd' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="overflow-x-auto rounded-lg bg-black/70 border border-white/[0.07] p-3 font-mono text-[11px] leading-relaxed text-neutral-300">
            {commands}
          </pre>
        </div>
      </div>
    </div>
  );
};
