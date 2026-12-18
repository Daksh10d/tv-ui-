import { useEffect, useState } from 'react';
import { DebloatExplorer } from './components/DebloatExplorer';
import { ExportModal } from './components/ExportModal';
import { SetupGuide } from './components/SetupGuide';
import { ThemeCustomizer } from './components/ThemeCustomizer';
import { TvLauncherPreview } from './components/TvLauncherPreview';
import { DEFAULT_LAUNCHER_CONFIG } from './data/tvApps';
import { LauncherConfig, TvModelDetail } from './types/tv';

type StudioTab = 'preview' | 'customize' | 'debloat' | 'setup';

const STORAGE_KEY = 'cleanyourtv_studio_config_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<StudioTab>('preview');
  const [config, setConfig] = useState<LauncherConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_LAUNCHER_CONFIG, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_LAUNCHER_CONFIG;
  });

  const [selectedModel, setSelectedModel] = useState<TvModelDetail | null>(null);
  const [selectedPackages, setSelectedPackages] = useState<Set<string>>(
    () => new Set()
  );
  const [tvIp, setTvIp] = useState<string>('192.168.1.50');
  const [exportOpen, setExportOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore storage errors
    }
  }, [config]);

  const updateConfig = (patch: Partial<LauncherConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const resetConfig = () => {
    setConfig(DEFAULT_LAUNCHER_CONFIG);
  };

  const navItems: { id: StudioTab; label: string }[] = [
    { id: 'preview', label: 'Launcher' },
    { id: 'customize', label: 'Themes & Dock' },
    { id: 'debloat', label: 'TV Debloat' },
    { id: 'setup', label: 'Setup Guide' },
  ];

  return (
    <div className="min-h-screen bg-[#090A0D] text-neutral-100 flex flex-col">
      {/* Three-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#090A0D]/90 backdrop-blur-md border-b border-white/[0.07]">
        <div className="max-w-[1280px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('preview');
            }}
            className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            CleanYourTV
          </a>

          {/* Zone 2: Clean Text Navigation Links */}
          <nav
            aria-label="Primary"
            className="flex items-center gap-6 overflow-x-auto no-scrollbar"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-white'
                      : 'text-neutral-400 hover:text-neutral-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-white" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="px-4 py-2 text-xs font-medium text-neutral-950 bg-white rounded-lg hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0"
            >
              Export Setup
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {activeTab === 'preview' && (
          <div className="space-y-6">
            <div className="max-w-[1200px] mx-auto flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-white text-balance">
                  Apple TV-style home screen for Android TV & Google TV
                </h1>
                <p className="text-sm text-neutral-400 max-w-2xl">
                  Interactive preview of the CleanYourTV launcher. Customize themes and dock apps, or select from 552 TV models to build your local ADB debloat script.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-neutral-400 tabular-nums">
                <span>Theme: <strong className="text-white font-medium">{config.themeId}</strong></span>
                <span aria-hidden="true">·</span>
                <span>{config.columns} dock slots</span>
                {selectedModel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[200px] text-neutral-200">{selectedModel.tv}</span>
                  </>
                )}
              </div>
            </div>

            <TvLauncherPreview config={config} onChangeConfig={updateConfig} />
          </div>
        )}

        {activeTab === 'customize' && (
          <div className="space-y-6">
            <TvLauncherPreview config={config} onChangeConfig={updateConfig} />
            <ThemeCustomizer
              config={config}
              onChangeConfig={updateConfig}
              onReset={resetConfig}
            />
          </div>
        )}

        {activeTab === 'debloat' && (
          <DebloatExplorer
            selectedThemeId={config.themeId}
            selectedModel={selectedModel}
            onSelectModel={setSelectedModel}
            selectedPackages={selectedPackages}
            onChangePackages={setSelectedPackages}
            tvIp={tvIp}
            onChangeTvIp={setTvIp}
          />
        )}

        {activeTab === 'setup' && (
          <SetupGuide
            config={config}
            selectedModel={selectedModel}
            selectedPackages={selectedPackages}
            tvIp={tvIp}
            onChangeTvIp={setTvIp}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/[0.06] py-5 px-6">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-500">
          <span>
            Built from{' '}
            <a
              href="https://github.com/Gathin23/cleanyourtv"
              target="_blank"
              rel="noreferrer"
              className="text-neutral-300 hover:text-white underline underline-offset-4"
            >
              Gathin23/cleanyourtv
            </a>{' '}
            (MIT)
          </span>
          <span>552 TV models · 35 themes · Reversible pm disable-user workflow</span>
        </div>
      </footer>

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        config={config}
        selectedModel={selectedModel}
        selectedPackages={selectedPackages}
        tvIp={tvIp}
      />
    </div>
  );
}
