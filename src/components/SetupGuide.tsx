import React, { useState } from 'react';
import { Archive, Check, Copy, Download, Info, RotateCcw, Terminal } from 'lucide-react';
import { LauncherConfig, TvModelDetail } from '../types/tv';
import {
  buildInstallScriptPs1,
  buildInstallScriptSh,
  buildQuickCommands,
  buildRestoreScriptSh,
  downloadAllSetupBundle,
} from '../utils/configGenerators';

interface SetupGuideProps {
  config: LauncherConfig;
  selectedModel: TvModelDetail | null;
  selectedPackages: Set<string>;
  tvIp: string;
  onChangeTvIp: (ip: string) => void;
}

export const SetupGuide: React.FC<SetupGuideProps> = ({
  config,
  selectedModel,
  selectedPackages,
  tvIp,
  onChangeTvIp,
}) => {
  const [copiedStep, setCopiedStep] = useState<string | null>(null);

  const copy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedStep(id);
    setTimeout(() => setCopiedStep(null), 1800);
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const fullScript = buildQuickCommands(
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

  const steps = [
    {
      num: '01',
      title: 'Enable USB & Network Debugging on Your TV',
      body: 'Open Settings → Device Preferences → About → press OK on Build seven times until Developer options unlocks. Go back into Developer options and enable USB debugging (plus Network / ADB debugging if listed). Keep the TV powered on and on the same Wi-Fi network as your computer.',
    },
    {
      num: '02',
      title: 'Install Prerequisites on Your Computer',
      body: 'You need Git, Python 3, JDK 17–22, Android SDK platform 34 (with build-tools 34), and ADB (platform-tools). On the first connection, accept the "Allow USB debugging?" prompt on your TV screen and tick Always allow.',
    },
    {
      num: '03',
      title: 'Back Up Everything Before Disabling',
      body: 'The installer script saves a complete snapshot of your TV packages and settings under backups/ first, then disables telemetry and sponsored rows with pm disable-user (nothing is ever uninstalled).',
    },
    {
      num: '04',
      title: 'Install CleanYourTV & Push Your Theme',
      body: 'The script builds and installs the 609 KB native launcher, sets it as your default Home screen, and applies your custom dock, apps, and theme configuration over Wi-Fi.',
    },
  ];

  return (
    <div className="w-full max-w-[1200px] mx-auto space-y-6">
      {/* Scope Notice */}
      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-5 flex items-start gap-3">
        <Info className="w-4 h-4 text-neutral-300 shrink-0 mt-0.5" />
        <div className="text-xs text-neutral-300 leading-relaxed">
          <span className="font-medium text-white">Why you run the script on your own computer:</span>{' '}
          This studio runs in a remote cloud browser, so it cannot reach private home Wi-Fi IPs (like <span className="font-mono text-white">192.168.x.x</span>) over ADB. Download the one-click installer below on a computer connected to the same Wi-Fi as your TV — it automatically backs up your TV system first, then installs your exact setup.
        </div>
      </div>

      {/* One-Click Script Download Bar */}
      <section className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-medium text-white">
              Install on TV Over Same Wi-Fi (With System Backup)
            </h2>
            <p className="text-xs text-neutral-400">
              Enter your TV&apos;s Wi-Fi IP address and download the script for your computer
            </p>
          </div>
          <input
            type="text"
            value={tvIp}
            onChange={(e) => onChangeTvIp(e.target.value)}
            placeholder="192.168.1.50"
            aria-label="TV IP address"
            className="w-40 px-3 py-1.5 rounded-lg bg-black/50 border border-white/15 font-mono text-xs text-white focus:outline-none focus:border-white/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-medium whitespace-nowrap shrink-0"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Download Everything (.zip)</span>
          </button>
          <button
            type="button"
            onClick={() => downloadFile('install-on-tv.sh', installSh)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-xs font-medium text-white whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Mac / Linux (install-on-tv.sh)</span>
          </button>
          <button
            type="button"
            onClick={() => downloadFile('install-on-tv.ps1', installPs1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-xs font-medium text-white whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Windows (install-on-tv.ps1)</span>
          </button>
          <button
            type="button"
            onClick={() => downloadFile('restore-tv.sh', restoreSh)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.10] border border-white/10 text-xs font-medium text-neutral-300 hover:text-white whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Script (restore-tv.sh)</span>
          </button>
        </div>

        <div className="text-[11px] text-neutral-400 leading-relaxed">
          Unzip <span className="font-mono text-neutral-200">cleanyourtv-setup-bundle.zip</span> — includes all scripts, configs{config.custom_wallpaper_url ? ', your custom PC wallpaper' : ''}, and auto-installs missing <span className="font-mono text-neutral-200">git</span>, <span className="font-mono text-neutral-200">python3</span>, <span className="font-mono text-neutral-200">adb</span>, and <span className="font-mono text-neutral-200">JDK 17</span>. Run: <span className="font-mono text-neutral-200">chmod +x install-on-tv.sh &amp;&amp; ./install-on-tv.sh {tvIp || '192.168.1.50'}</span>
        </div>
      </section>

      {/* 4 Editorial Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((step) => (
          <div
            key={step.num}
            className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-2"
          >
            <div className="font-mono text-xs text-neutral-500 tabular-nums">
              {step.num}
            </div>
            <h3 className="font-display text-base font-medium text-white">
              {step.title}
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {step.body}
            </p>
          </div>
        ))}
      </div>

      {/* Complete Command Runner */}
      <section className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-neutral-400" />
            <div>
              <h3 className="text-sm font-medium text-white">
                Manual Terminal Commands
              </h3>
              <p className="text-xs text-neutral-400">
                Tailored to {selectedModel ? selectedModel.tv : 'your TV'} · Theme:{' '}
                <span className="font-mono text-neutral-200">{config.themeId}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => copy('full', fullScript)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-medium"
          >
            {copiedStep === 'full' ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedStep === 'full' ? 'Copied' : 'Copy Commands'}</span>
          </button>
        </div>

        <pre className="overflow-x-auto rounded-lg bg-black/60 border border-white/[0.07] p-4 font-mono text-xs leading-relaxed text-neutral-300">
          {fullScript}
        </pre>

        <div className="flex items-center gap-2 pt-1 text-xs text-neutral-400">
          <RotateCcw className="w-3.5 h-3.5 text-neutral-500" />
          <span>
            Everything is 100% reversible — keep your system backup folder and run{' '}
            <span className="font-mono text-neutral-200">
              TV_HOST={tvIp || '192.168.1.50'} tools/restore.sh
            </span>{' '}
            to restore the stock launcher and packages anytime.
          </span>
        </div>
      </section>
    </div>
  );
};
