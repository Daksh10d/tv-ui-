import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  EyeOff,
  Grid,
  Monitor,
  Move,
  Play,
  Settings,
  Tv,
  Wifi,
  Clock,
  Maximize2,
  Minimize2,
  Sparkles,
  ImagePlus,
  Type,
} from 'lucide-react';
import {
  CLOCK_FONT_OPTIONS,
  DEFAULT_INPUT_SOURCES,
  TV_APPS,
  WALLPAPER_ASSETS,
  resolveClockFontFamily,
} from '../data/tvApps';
import { LauncherConfig, TvApp, TvInputSource } from '../types/tv';
import { readWallpaperFileFromPc } from '../utils/imageUpload';
import { TvAppBanner } from './TvAppBanner';

interface TvLauncherPreviewProps {
  config: LauncherConfig;
  onChangeConfig: (patch: Partial<LauncherConfig>) => void;
}

type FocusZone = 'topbar' | 'dock' | 'inputs' | 'grid';
type ActiveOverlay = 'none' | 'inputs' | 'wifi' | 'library' | 'settings' | 'screensaver';

export const TvLauncherPreview: React.FC<TvLauncherPreviewProps> = ({
  config,
  onChangeConfig,
}) => {
  const [comparisonMode, setComparisonMode] = useState<'clean' | 'stock'>('clean');
  const [focusZone, setFocusZone] = useState<FocusZone>('dock');
  const [topBarIdx, setTopBarIdx] = useState<number>(0);
  const [dockIdx, setDockIdx] = useState<number>(0);
  const [inputRowIdx, setInputRowIdx] = useState<number>(0);
  const [gridIdx, setGridIdx] = useState<number>(0);
  const [gridExpanded, setGridExpanded] = useState<boolean>(false);
  const [overlay, setOverlay] = useState<ActiveOverlay>('none');
  const [activeInputId, setActiveInputId] = useState<string>('hdmi1');
  const [inputs] = useState<TvInputSource[]>(DEFAULT_INPUT_SOURCES);
  const [movingPkg, setMovingPkg] = useState<string | null>(null);
  const [contextPkg, setContextPkg] = useState<string | null>(null);
  const [launchedApp, setLaunchedApp] = useState<TvApp | null>(null);
  const [launchedInput, setLaunchedInput] = useState<TvInputSource | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [screensaverOffset, setScreensaverOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const handlePcWallpaperSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await readWallpaperFileFromPc(file);
      onChangeConfig({
        wallpaper: true,
        custom_wallpaper_url: dataUrl,
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to load wallpaper.');
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  // Drift screensaver position gently to mimic OLED burn-in protection
  useEffect(() => {
    if (overlay !== 'screensaver') return;
    const drift = setInterval(() => {
      setScreensaverOffset({
        x: Math.round((Math.random() - 0.5) * 180),
        y: Math.round((Math.random() - 0.5) * 90),
      });
    }, 6000);
    return () => clearInterval(drift);
  }, [overlay]);

  const appMap = useMemo(() => {
    const map = new Map<string, TvApp>();
    for (const app of TV_APPS) map.set(app.pkg, app);
    return map;
  }, []);

  const dockApps = useMemo(() => {
    return config.dock_apps
      .slice(0, config.columns)
      .map((pkg) => appMap.get(pkg))
      .filter((a): a is TvApp => Boolean(a));
  }, [config.dock_apps, config.columns, appMap]);

  const gridApps = useMemo(() => {
    const dockSet = new Set(config.dock_apps.slice(0, config.columns));
    const hiddenSet = new Set(config.hidden_apps);
    return TV_APPS.filter((a) => !dockSet.has(a.pkg) && !hiddenSet.has(a.pkg));
  }, [config.dock_apps, config.columns, config.hidden_apps]);

  const hiddenAppsList = useMemo(() => {
    const hiddenSet = new Set(config.hidden_apps);
    return TV_APPS.filter((a) => hiddenSet.has(a.pkg));
  }, [config.hidden_apps]);

  const safeDockIdx = Math.min(dockIdx, Math.max(0, dockApps.length - 1));
  const safeGridIdx = Math.min(gridIdx, Math.max(0, gridApps.length - 1));

  const focusedApp: TvApp | null = useMemo(() => {
    if (focusZone === 'dock') return dockApps[safeDockIdx] || null;
    if (focusZone === 'grid') return gridApps[safeGridIdx] || null;
    return dockApps[safeDockIdx] || null;
  }, [focusZone, dockApps, gridApps, safeDockIdx, safeGridIdx]);

  const activeWallpaper = useMemo(() => {
    return (
      WALLPAPER_ASSETS.find((w) => w.id === config.wallpaper_id) || WALLPAPER_ASSETS[0]
    );
  }, [config.wallpaper_id]);

  const resolvedWallpaperSrc = config.custom_wallpaper_url || activeWallpaper.src;
  const clockFontFamily = resolveClockFontFamily(config.clock_font);
  const clockWeightValue =
    config.clock_weight === 'thin' ? 200 : config.clock_weight === 'bold' ? 600 : 400;

  const activeInput = inputs.find((i) => i.id === activeInputId) || inputs[0];

  const moveDockApp = (pkg: string, direction: -1 | 1) => {
    const list = [...config.dock_apps];
    const idx = list.indexOf(pkg);
    if (idx === -1) return;
    const target = idx + direction;
    if (target < 0 || target >= Math.min(list.length, config.columns)) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    onChangeConfig({ dock_apps: list });
    setDockIdx(target);
  };

  const hideApp = (pkg: string) => {
    const inDock = config.dock_apps.includes(pkg);
    if (inDock) {
      const replacement = gridApps[0]?.pkg;
      const nextDock = config.dock_apps.filter((p) => p !== pkg);
      if (replacement) nextDock.push(replacement);
      onChangeConfig({
        dock_apps: nextDock,
        hidden_apps: Array.from(new Set([...config.hidden_apps, pkg])),
      });
    } else {
      onChangeConfig({
        hidden_apps: Array.from(new Set([...config.hidden_apps, pkg])),
      });
    }
    setContextPkg(null);
  };

  const restoreApp = (pkg: string) => {
    onChangeConfig({
      hidden_apps: config.hidden_apps.filter((p) => p !== pkg),
    });
  };

  // Deterministic D-pad navigation
  const handleDpad = (dir: 'up' | 'down' | 'left' | 'right' | 'ok' | 'back') => {
    if (comparisonMode === 'stock') return;

    if (launchedApp) {
      if (dir === 'back' || dir === 'ok') setLaunchedApp(null);
      return;
    }

    if (launchedInput) {
      if (dir === 'back' || dir === 'ok') setLaunchedInput(null);
      return;
    }

    if (overlay === 'screensaver') {
      setOverlay('none');
      return;
    }

    if (overlay !== 'none') {
      if (dir === 'back') setOverlay('none');
      return;
    }

    if (contextPkg) {
      if (dir === 'back') setContextPkg(null);
      return;
    }

    if (movingPkg) {
      if (dir === 'left') moveDockApp(movingPkg, -1);
      else if (dir === 'right') moveDockApp(movingPkg, 1);
      else if (dir === 'ok' || dir === 'back') setMovingPkg(null);
      return;
    }

    if (dir === 'back') {
      if (gridExpanded) {
        setGridExpanded(false);
        setFocusZone('dock');
      } else {
        setOverlay('screensaver');
      }
      return;
    }

    if (focusZone === 'topbar') {
      if (dir === 'left') setTopBarIdx((i) => Math.max(0, i - 1));
      else if (dir === 'right') setTopBarIdx((i) => Math.min(3, i + 1));
      else if (dir === 'down') setFocusZone('dock');
      else if (dir === 'ok') {
        const actions: ActiveOverlay[] = ['inputs', 'wifi', 'library', 'settings'];
        setOverlay(actions[topBarIdx] || 'none');
      }
      return;
    }

    if (focusZone === 'dock') {
      if (dir === 'left') setDockIdx((i) => Math.max(0, i - 1));
      else if (dir === 'right') setDockIdx((i) => Math.min(dockApps.length - 1, i + 1));
      else if (dir === 'up') {
        setGridExpanded(false);
        setFocusZone('topbar');
      } else if (dir === 'down') {
        setFocusZone('inputs');
      } else if (dir === 'ok' && dockApps[safeDockIdx]) {
        setLaunchedApp(dockApps[safeDockIdx]);
      }
      return;
    }

    if (focusZone === 'inputs') {
      if (dir === 'left') setInputRowIdx((i) => Math.max(0, i - 1));
      else if (dir === 'right') setInputRowIdx((i) => Math.min(inputs.length - 1, i + 1));
      else if (dir === 'up') {
        setFocusZone('dock');
      } else if (dir === 'down' && gridApps.length > 0) {
        setGridExpanded(true);
        setFocusZone('grid');
        setGridIdx((prev) => Math.min(prev, gridApps.length - 1));
      } else if (dir === 'ok' && inputs[inputRowIdx]) {
        setActiveInputId(inputs[inputRowIdx].id);
        setLaunchedInput(inputs[inputRowIdx]);
      }
      return;
    }

    if (focusZone === 'grid') {
      const cols = config.columns;
      if (dir === 'left') setGridIdx((i) => Math.max(0, i - 1));
      else if (dir === 'right') setGridIdx((i) => Math.min(gridApps.length - 1, i + 1));
      else if (dir === 'up') {
        if (safeGridIdx < cols) {
          setFocusZone('inputs');
          setGridExpanded(false);
        } else {
          setGridIdx((i) => Math.max(0, i - cols));
        }
      } else if (dir === 'down') {
        const next = safeGridIdx + cols;
        if (next < gridApps.length) setGridIdx(next);
      } else if (dir === 'ok' && gridApps[safeGridIdx]) {
        setLaunchedApp(gridApps[safeGridIdx]);
      }
    }
  };

  // Keyboard listener when TV preview container is focused
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape'].includes(e.key)) {
      e.preventDefault();
    }
    if (e.key === 'ArrowUp') handleDpad('up');
    else if (e.key === 'ArrowDown') handleDpad('down');
    else if (e.key === 'ArrowLeft') handleDpad('left');
    else if (e.key === 'ArrowRight') handleDpad('right');
    else if (e.key === 'Enter') handleDpad('ok');
    else if (e.key === 'Escape' || e.key === 'Backspace') handleDpad('back');
    else if (e.key.toLowerCase() === 'm' && focusZone === 'dock' && dockApps[safeDockIdx]) {
      setContextPkg(dockApps[safeDockIdx].pkg);
    }
  };

  const hours = now.getHours();
  const greeting =
    hours < 12 ? 'Good morning' : hours < 17 ? 'Good afternoon' : 'Good evening';
  const timeStr = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
    hour12: false,
  });
  const dateStr = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const focusTileStyle = (isFocused: boolean, accentHex: string): React.CSSProperties => {
    if (!isFocused) return {};
    const glowTint = config.app_glow ? `${accentHex}55` : 'rgba(255,255,255,0.22)';
    if (config.glass_style === 'rim') {
      return {
        boxShadow: `0 0 0 2.5px rgba(255,255,255,0.92)`,
      };
    }
    if (config.glass_style === 'halo') {
      return {
        boxShadow: `0 0 0 2px rgba(255,255,255,0.9), 0 0 28px 4px ${glowTint}`,
      };
    }
    // Default 'glass': translucent slab + bright top sheen + crisp rim + soft outer glow
    return {
      boxShadow: `0 0 0 2px rgba(255,255,255,0.88), inset 0 1px 0 rgba(255,255,255,0.65), 0 16px 34px -8px ${glowTint}`,
    };
  };

  const motionClass = config.reduced_motion
    ? ''
    : 'transition-all duration-200 tv-spring';

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4 sm:p-8'
          : 'flex flex-col gap-3'
      }
    >
      {/* Studio Viewport Toolbar */}
      <div className="w-full max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-white/[0.04] border border-white/[0.08] rounded-lg">
          <button
            type="button"
            onClick={() => setComparisonMode('clean')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              comparisonMode === 'clean'
                ? 'bg-white text-neutral-950'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            CleanYourTV Launcher
          </button>
          <button
            type="button"
            onClick={() => setComparisonMode('stock')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              comparisonMode === 'stock'
                ? 'bg-white text-neutral-950'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Stock Google TV (Before)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {comparisonMode === 'clean' && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePcWallpaperSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-lg transition-colors whitespace-nowrap shrink-0"
                title="Choose any wallpaper image from your computer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>{config.custom_wallpaper_url ? 'Change PC Wallpaper' : 'Wallpaper from PC'}</span>
              </button>

              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-neutral-300 bg-white/[0.04] border border-white/[0.08] rounded-lg whitespace-nowrap shrink-0">
                <Type className="w-3.5 h-3.5 text-neutral-400" />
                <select
                  aria-label="Time Font"
                  value={config.clock_font}
                  onChange={(e) =>
                    onChangeConfig({
                      clock_font: e.target.value as LauncherConfig['clock_font'],
                    })
                  }
                  className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
                >
                  {CLOCK_FONT_OPTIONS.map((font) => (
                    <option key={font.id} value={font.id} className="bg-neutral-900 text-white">
                      {font.label}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={() => {
                  if (overlay === 'screensaver') setOverlay('none');
                  else setOverlay('screensaver');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{overlay === 'screensaver' ? 'Wake Home' : 'Clock Screensaver'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !gridExpanded;
                  setGridExpanded(next);
                  setFocusZone(next ? 'grid' : 'dock');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {gridExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
                <span>{gridExpanded ? 'Collapse Grid' : 'Show All Apps'}</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-lg transition-colors whitespace-nowrap shrink-0"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen TV Preview'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
            <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="w-full max-w-[1200px] mx-auto px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300">
          {uploadError}
        </div>
      )}

      {/* 16:9 TV Display Bezel */}
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-label="Interactive CleanYourTV screen. Use arrow keys to navigate."
        className="relative w-full max-w-[1200px] mx-auto aspect-video rounded-xl overflow-hidden border border-white/15 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 select-none"
        style={{
          backgroundColor:
            comparisonMode === 'stock' ? '#0F1117' : config.background_color,
        }}
      >
        {comparisonMode === 'stock' ? (
          /* STOCK CLUTTERED GOOGLE TV COMPARISON VIEW */
          <div className="relative w-full h-full flex flex-col justify-between p-5 sm:p-7 bg-gradient-to-br from-[#141824] via-[#0E1118] to-[#090B10] text-white overflow-hidden">
            <div className="flex items-center justify-between text-[11px] sm:text-xs text-neutral-300">
              <div className="flex items-center gap-4">
                <span className="font-medium text-white">For you</span>
                <span className="text-neutral-400">Live</span>
                <span className="text-neutral-400">Apps</span>
                <span className="text-neutral-400">Library</span>
                <span className="text-neutral-400">Shop Movies</span>
              </div>
              <span className="font-mono text-[11px] text-neutral-400 tabular-nums">
                {timeStr} · 24 Sponsored Items Active
              </span>
            </div>

            {/* Giant Sponsored Ad Hero */}
            <div className="relative rounded-lg border border-amber-500/30 bg-gradient-to-r from-[#2D1A12] via-[#3A2016] to-[#1A1625] p-4 sm:p-5 flex items-center justify-between">
              <div className="max-w-md space-y-1.5">
                <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                  Sponsored Ad · Auto-playing Promo
                </span>
                <h3 className="font-display text-lg sm:text-2xl font-semibold text-white">
                  Mega Blockbuster Bundle — Subscribe Now
                </h3>
                <p className="text-xs text-neutral-300">
                  Preloaded ad carousel · Tracking active · Telemetry enabled
                </p>
                <div className="pt-1 flex items-center gap-2">
                  <span className="px-2.5 py-1 bg-white/15 rounded text-[11px] font-medium">
                    Watch Trailer
                  </span>
                  <span className="px-2.5 py-1 bg-white/5 rounded text-[11px] text-neutral-300">
                    Sign up $14.99/mo
                  </span>
                </div>
              </div>
              <div className="hidden sm:flex flex-col items-end gap-1 text-right text-[11px] text-neutral-400">
                <span>+420 MB RAM used by stock launcher</span>
                <span>18 telemetry & ad daemons running</span>
              </div>
            </div>

            {/* Cramped App Strip + Nag Rows */}
            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-medium text-neutral-400 mb-1.5">
                  Your apps (buried under recommendations)
                </p>
                <div className="grid grid-cols-6 gap-2">
                  {['Netflix', 'YouTube', 'Prime', 'ShopTV', 'FreeAds+', 'BloatPlay'].map(
                    (label, idx) => (
                      <div
                        key={label}
                        className={`h-10 sm:h-12 rounded-md flex items-center justify-center text-xs font-medium border ${
                          idx > 2
                            ? 'bg-amber-500/10 border-amber-500/20 text-amber-200'
                            : 'bg-white/10 border-white/10 text-white'
                        }`}
                      >
                        {label}
                      </div>
                    )
                  )}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-medium text-neutral-400 mb-1.5">
                  Trending on Google TV · Discover · Partner Promos
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {[
                    'Promoted Show',
                    'Rental $5.99',
                    'Live News Ad',
                    'Partner App',
                    'Buy Hardware',
                  ].map((promo) => (
                    <div
                      key={promo}
                      className="h-14 sm:h-16 rounded-md bg-white/[0.04] border border-white/[0.07] p-2 flex flex-col justify-end"
                    >
                      <span className="text-[10px] text-neutral-400 truncate">
                        {promo}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* CLEANYOURTV LAUNCHER VIEW */
          <>
            {/* Wallpaper Layer */}
            {config.wallpaper && (
              <div className="absolute inset-0">
                <img
                  src={resolvedWallpaperSrc}
                  alt={config.custom_wallpaper_url ? 'Custom PC Wallpaper' : activeWallpaper.label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundColor: `rgba(0, 0, 0, ${config.wallpaper_dim / 100})`,
                  }}
                />
                {/* Subtle bottom gradient for dock readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/35" />
              </div>
            )}

            {/* Ambient Glow Layer (sampled from focused app color) */}
            {config.ambient_glow && focusedApp && (
              <div
                className={`absolute inset-0 pointer-events-none ${motionClass}`}
                style={
                  config.glow_style === 'horizon'
                    ? {
                        background: `linear-gradient(180deg, ${focusedApp.accentHex}38 0%, ${focusedApp.accentHex}10 38%, transparent 72%)`,
                      }
                    : {
                        background: `radial-gradient(circle at 50% 62%, ${focusedApp.accentHex}33 0%, ${focusedApp.accentHex}12 36%, transparent 70%)`,
                      }
                }
              />
            )}

            {/* Main Launcher Content */}
            <div className="relative z-10 w-full h-full flex flex-col justify-between p-5 sm:p-8 lg:p-10">
              {/* Top Row: Greeting/Clock/Date (left) + Frosted Pill Controls (right) */}
              <div className="flex items-start justify-between gap-4">
                {/* Top-Left: Outfit Clock + Greeting + Date + Optional Stats */}
                <button
                  type="button"
                  onClick={() => setOverlay('screensaver')}
                  className="text-left group focus:outline-none"
                  title="Click to preview Clock Screensaver"
                >
                  {config.show_greeting && (
                    <p className="font-display text-xs sm:text-sm font-light text-white/65 tracking-wide">
                      {greeting}
                    </p>
                  )}
                  <div className="flex items-baseline gap-3">
                    <span
                      className="text-3xl sm:text-5xl text-white tracking-tight tabular-nums leading-none"
                      style={{
                        fontFamily: clockFontFamily,
                        fontWeight: clockWeightValue,
                      }}
                    >
                      {timeStr}
                    </span>
                    <span className="font-display text-xs sm:text-sm font-light text-white/60">
                      {dateStr}
                    </span>
                  </div>
                  {config.show_stats && (
                    <p className="mt-1.5 font-mono text-[10px] sm:text-[11px] text-white/50 tabular-nums">
                      CPU 12% · 618 MB free RAM · 4.6 GB free storage
                    </p>
                  )}
                </button>

                {/* Top-Right: Frosted Pill Buttons */}
                <div className="flex items-center gap-2">
                  {[
                    {
                      id: 'inputs' as const,
                      icon: Tv,
                      label: activeInput.label,
                      title: 'Inputs (HDMI, AV, Live TV)',
                    },
                    {
                      id: 'wifi' as const,
                      icon: Wifi,
                      label: 'HomeFiber_5G',
                      title: 'Network status',
                    },
                    {
                      id: 'library' as const,
                      icon: Grid,
                      label: 'Library',
                      title: 'App Library',
                    },
                    {
                      id: 'settings' as const,
                      icon: Settings,
                      label: 'Settings',
                      title: 'Launcher Settings',
                    },
                  ].map((btn, idx) => {
                    const Icon = btn.icon;
                    const isFocused = focusZone === 'topbar' && topBarIdx === idx;
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        title={btn.title}
                        onClick={() => {
                          setFocusZone('topbar');
                          setTopBarIdx(idx);
                          setOverlay((curr) => (curr === btn.id ? 'none' : btn.id));
                        }}
                        className={`inline-flex items-center gap-1.5 h-8 sm:h-9 rounded-full backdrop-blur-md border text-xs font-medium whitespace-nowrap shrink-0 ${motionClass} ${
                          config.icon_only_buttons ? 'px-2.5' : 'px-3.5'
                        } ${
                          isFocused || overlay === btn.id
                            ? 'bg-white/25 border-white/80 text-white scale-105'
                            : 'bg-white/[0.10] border-white/15 text-white/80 hover:bg-white/20 hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        {!config.icon_only_buttons && (
                          <span className="hidden sm:inline">{btn.label}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Center / Bottom Area: Top Shelf + Dock Band + Expandable App Grid */}
              <div
                className={`flex flex-col ${
                  gridExpanded ? 'justify-start mt-4' : 'justify-end'
                } gap-4 ${motionClass}`}
              >
                {/* Top Shelf (Focused Dock App Name + Ambient Spotlight) */}
                {!gridExpanded && (config.dock_title || config.cinematic_home) && focusedApp && (
                  <div className="px-1 space-y-0.5">
                    <h2 className="font-display text-2xl sm:text-4xl font-light text-white tracking-tight text-balance">
                      {focusedApp.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-white/60 font-light">
                      {focusedApp.subtitle}
                    </p>
                  </div>
                )}

                {/* Dock Band */}
                <div
                  className={`rounded-2xl ${
                    config.dock_band
                      ? config.dock_glass
                        ? 'backdrop-blur-xl border border-white/15 p-2.5 sm:p-3.5'
                        : 'border border-white/[0.07] p-2.5 sm:p-3.5'
                      : 'p-0'
                  }`}
                  style={
                    config.dock_band
                      ? {
                          backgroundColor: `rgba(255, 255, 255, ${
                            (config.dock_opacity / 100) * 0.1
                          })`,
                        }
                      : undefined
                  }
                >
                  <div
                    className="grid gap-2.5 sm:gap-3.5"
                    style={{
                      gridTemplateColumns: `repeat(${config.columns}, minmax(0, 1fr))`,
                    }}
                  >
                    {dockApps.map((app, idx) => {
                      const isFocused = focusZone === 'dock' && safeDockIdx === idx;
                      const isMoving = movingPkg === app.pkg;
                      return (
                        <div key={app.pkg} className="flex flex-col items-center">
                          <button
                            type="button"
                            onClick={() => {
                              setFocusZone('dock');
                              setDockIdx(idx);
                              setGridExpanded(false);
                              if (isFocused) {
                                setContextPkg(app.pkg);
                              }
                            }}
                            onDoubleClick={() => setLaunchedApp(app)}
                            style={{
                              background: app.bgGradient,
                              ...focusTileStyle(isFocused || isMoving, app.accentHex),
                            }}
                            className={`relative w-full aspect-video rounded-xl overflow-hidden flex items-center justify-center ${motionClass} ${
                              isMoving
                                ? 'scale-105 ring-2 ring-amber-300'
                                : isFocused
                                  ? 'scale-[1.05] z-10'
                                  : movingPkg
                                    ? 'opacity-40'
                                    : 'opacity-90 hover:opacity-100'
                            }`}
                          >
                            <TvAppBanner pkg={app.pkg} />
                            {/* Glass Sheen */}
                            {isFocused && config.glass_style === 'glass' && (
                              <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-transparent pointer-events-none" />
                            )}
                          </button>

                          {/* Focused tile name underneath when dock_title is off or moving */}
                          <span
                            className={`mt-1.5 text-[11px] font-medium truncate max-w-full ${motionClass} ${
                              isMoving
                                ? 'text-amber-300 opacity-100'
                                : isFocused && !config.dock_title
                                  ? 'text-white opacity-100'
                                  : 'text-white/0 opacity-0 h-0 mt-0 overflow-hidden'
                            }`}
                          >
                            {isMoving ? '← Move with Arrows →' : app.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Input Buttons Row inside Apps Dock */}
                  <div className="mt-2.5 pt-2.5 border-t border-white/[0.08] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      {inputs.map((src, idx) => {
                        const isActive = src.id === activeInputId;
                        const isFocused = focusZone === 'inputs' && inputRowIdx === idx;
                        return (
                          <button
                            key={src.id}
                            type="button"
                            onClick={() => {
                              setFocusZone('inputs');
                              setInputRowIdx(idx);
                              setActiveInputId(src.id);
                            }}
                            onDoubleClick={() => {
                              setActiveInputId(src.id);
                              setLaunchedInput(src);
                            }}
                            title={`${src.label} · ${src.detail} (double-click to switch screen)`}
                            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium border whitespace-nowrap shrink-0 ${motionClass} ${
                              isActive
                                ? 'bg-white text-neutral-950 border-white shadow-sm'
                                : 'bg-white/[0.07] text-white/85 border-white/10 hover:bg-white/[0.15] hover:text-white'
                            } ${
                              isFocused
                                ? 'ring-2 ring-white/90 scale-[1.04]'
                                : ''
                            }`}
                          >
                            <Tv className="w-3 h-3 shrink-0 opacity-80" />
                            <span>{src.label}</span>
                            {isActive && (
                              <span className="text-[10px] opacity-65 hidden sm:inline">
                                · {src.detail}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setLaunchedInput(activeInput)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-[11px] text-white/75 hover:text-white whitespace-nowrap shrink-0"
                    >
                      Open {activeInput.label}
                    </button>
                  </div>
                </div>

                {/* App Grid Below Dock (Visible when expanded or rows_below_dock > 0) */}
                {(gridExpanded || config.rows_below_dock > 0) && gridApps.length > 0 && (
                  <div
                    className={`space-y-2 ${
                      config.fade_rows
                        ? '[mask-image:linear-gradient(to_bottom,black_70%,transparent_100%)]'
                        : ''
                    }`}
                  >
                    <div
                      className="grid gap-2.5 sm:gap-3.5"
                      style={{
                        gridTemplateColumns: `repeat(${config.columns}, minmax(0, 1fr))`,
                      }}
                    >
                      {(gridExpanded
                        ? gridApps.slice(0, config.columns * 2)
                        : gridApps.slice(0, config.columns * config.rows_below_dock)
                      ).map((app, idx) => {
                        const isFocused = focusZone === 'grid' && safeGridIdx === idx;
                        return (
                          <div key={app.pkg} className="flex flex-col items-center">
                            <button
                              type="button"
                              onClick={() => {
                                setFocusZone('grid');
                                setGridIdx(idx);
                                if (isFocused) setContextPkg(app.pkg);
                              }}
                              onDoubleClick={() => setLaunchedApp(app)}
                              style={{
                                background: app.bgGradient,
                                ...focusTileStyle(isFocused, app.accentHex),
                              }}
                              className={`relative w-full aspect-video rounded-xl overflow-hidden flex items-center justify-center ${motionClass} ${
                                isFocused
                                  ? 'scale-[1.05] z-10'
                                  : 'opacity-85 hover:opacity-100'
                              }`}
                            >
                              <TvAppBanner pkg={app.pkg} />
                              {isFocused && config.glass_style === 'glass' && (
                                <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-transparent pointer-events-none" />
                              )}
                            </button>
                            {isFocused && (
                              <span className="mt-1 text-[11px] font-medium text-white truncate">
                                {app.name}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* OVERLAY: Inputs Dropdown */}
            {overlay === 'inputs' && (
              <div className="absolute top-16 sm:top-20 right-5 sm:right-10 z-30 w-64 rounded-xl bg-neutral-950/90 backdrop-blur-xl border border-white/15 p-2 shadow-2xl">
                <div className="px-2.5 py-1.5 text-[11px] font-medium text-white/50">
                  TV Inputs
                </div>
                <div className="space-y-1">
                  {inputs.map((src) => {
                    const isActive = src.id === activeInputId;
                    return (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => {
                          setActiveInputId(src.id);
                          setOverlay('none');
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs transition-colors ${
                          isActive
                            ? 'bg-white text-neutral-950 font-medium'
                            : 'text-white/85 hover:bg-white/10'
                        }`}
                      >
                        <div>
                          <div>{src.label}</div>
                          <div
                            className={`text-[10px] ${
                              isActive ? 'text-neutral-600' : 'text-white/45'
                            }`}
                          >
                            {src.detail}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] ${
                            isActive
                              ? 'text-neutral-800'
                              : src.connected
                                ? 'text-emerald-400'
                                : 'text-white/30'
                          }`}
                        >
                          {isActive ? 'Active' : src.connected ? 'Ready' : 'Idle'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* OVERLAY: Wi-Fi Popover */}
            {overlay === 'wifi' && (
              <div className="absolute top-16 sm:top-20 right-5 sm:right-10 z-30 w-64 rounded-xl bg-neutral-950/90 backdrop-blur-xl border border-white/15 p-4 shadow-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">Wi-Fi Connected</span>
                  <Wifi className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-xs text-white/75">SSID: HomeFiber_5G</div>
                <div className="font-mono text-[11px] text-white/50 tabular-nums">
                  5 GHz · 866 Mbps · ADB Ready
                </div>
                <button
                  type="button"
                  onClick={() => setOverlay('none')}
                  className="w-full mt-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-white font-medium"
                >
                  Close
                </button>
              </div>
            )}

            {/* OVERLAY: App Library */}
            {overlay === 'library' && (
              <div className="absolute inset-0 z-30 bg-black/80 backdrop-blur-xl p-6 sm:p-8 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-xl font-medium text-white">
                      App Library
                    </h3>
                    <p className="text-xs text-white/55">
                      Installed apps · Restore any hidden app back to Home
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOverlay('none')}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white"
                  >
                    Done
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 my-4 overflow-y-auto pr-1">
                  {TV_APPS.map((app) => {
                    const isHidden = config.hidden_apps.includes(app.pkg);
                    return (
                      <div
                        key={app.pkg}
                        className="rounded-xl border border-white/10 bg-white/[0.04] p-3 flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-11 aspect-video rounded overflow-hidden border border-white/10 shrink-0">
                            <TvAppBanner pkg={app.pkg} compact />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              {app.name}
                            </div>
                            <div className="font-mono text-[10px] text-white/40 truncate">
                              {app.pkg}
                            </div>
                          </div>
                        </div>
                        {isHidden ? (
                          <button
                            type="button"
                            onClick={() => restoreApp(app.pkg)}
                            className="w-full py-1 rounded bg-white text-neutral-950 text-[11px] font-medium hover:bg-neutral-200"
                          >
                            Add to Home
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => hideApp(app.pkg)}
                            className="w-full py-1 rounded bg-white/10 text-white/75 text-[11px] hover:bg-white/15"
                          >
                            Hide from Home
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="text-[11px] text-white/45">
                  {hiddenAppsList.length} hidden app(s) · Zero bloatware services running
                </div>
              </div>
            )}

            {/* OVERLAY: On-TV Launcher Settings */}
            {overlay === 'settings' && (
              <div className="absolute top-16 sm:top-20 right-5 sm:right-10 z-30 w-72 rounded-xl bg-neutral-950/92 backdrop-blur-xl border border-white/15 p-4 shadow-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">
                    Launcher Quick Settings
                  </span>
                  <button
                    type="button"
                    onClick={() => setOverlay('none')}
                    className="text-xs text-white/55 hover:text-white"
                  >
                    Close
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  {[
                    {
                      label: 'Greeting above clock',
                      val: config.show_greeting,
                      toggle: () =>
                        onChangeConfig({ show_greeting: !config.show_greeting }),
                    },
                    {
                      label: 'CPU & RAM stats line',
                      val: config.show_stats,
                      toggle: () => onChangeConfig({ show_stats: !config.show_stats }),
                    },
                    {
                      label: 'Ambient color glow',
                      val: config.ambient_glow,
                      toggle: () =>
                        onChangeConfig({ ambient_glow: !config.ambient_glow }),
                    },
                    {
                      label: 'Wallpaper backdrop',
                      val: config.wallpaper,
                      toggle: () => onChangeConfig({ wallpaper: !config.wallpaper }),
                    },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.toggle}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg bg-white/[0.05] hover:bg-white/10 text-white/85"
                    >
                      <span>{item.label}</span>
                      <span
                        className={item.val ? 'text-emerald-400 font-medium' : 'text-white/40'}
                      >
                        {item.val ? 'On' : 'Off'}
                      </span>
                    </button>
                  ))}

                  <div className="pt-2 border-t border-white/10 space-y-1.5">
                    <div className="text-[11px] text-white/50">Time Font</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {CLOCK_FONT_OPTIONS.map((font) => (
                        <button
                          key={font.id}
                          type="button"
                          onClick={() => onChangeConfig({ clock_font: font.id })}
                          className={`px-2 py-1.5 rounded-md text-[11px] text-left truncate border ${
                            config.clock_font === font.id
                              ? 'bg-white text-neutral-950 border-white font-medium'
                              : 'bg-white/[0.04] text-white/80 border-white/10 hover:bg-white/10'
                          }`}
                          style={{ fontFamily: font.fontFamily }}
                        >
                          {font.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* OVERLAY: Tile Hold Context Menu (Move / Hide / Launch) */}
            {contextPkg && (
              <div className="absolute inset-0 z-30 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="w-64 rounded-xl bg-neutral-950/95 border border-white/15 p-3 shadow-2xl space-y-1.5">
                  <div className="px-2 py-1 text-xs font-semibold text-white">
                    {appMap.get(contextPkg)?.name}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const app = appMap.get(contextPkg);
                      setContextPkg(null);
                      if (app) setLaunchedApp(app);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-white hover:bg-white/10"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Open App</span>
                  </button>
                  {config.dock_apps.slice(0, config.columns).includes(contextPkg) && (
                    <button
                      type="button"
                      onClick={() => {
                        setMovingPkg(contextPkg);
                        setContextPkg(null);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-white hover:bg-white/10"
                    >
                      <Move className="w-3.5 h-3.5" />
                      <span>Move Tile</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => hideApp(contextPkg)}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-rose-300 hover:bg-rose-500/15"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide from Home</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setContextPkg(null)}
                    className="w-full py-1.5 mt-1 rounded-lg bg-white/10 text-xs text-white/75 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* OVERLAY: Simulated App Launch Screen */}
            {launchedApp && (
              <div
                onClick={() => setLaunchedApp(null)}
                className="absolute inset-0 z-40 flex flex-col items-center justify-center p-6 text-center cursor-pointer"
                style={{ background: launchedApp.bgGradient }}
              >
                <div className="font-display text-4xl sm:text-5xl font-semibold text-white">
                  {launchedApp.name}
                </div>
                <p className="mt-2 text-xs sm:text-sm text-white/70">
                  Launched cleanly via <span className="font-mono">{launchedApp.pkg}</span>
                </p>
                <span className="mt-6 px-4 py-2 rounded-lg bg-white/15 border border-white/20 text-xs font-medium text-white">
                  Click or press Esc / Back to return Home
                </span>
              </div>
            )}

            {/* OVERLAY: Simulated TV Input Source View */}
            {launchedInput && (
              <div
                onClick={() => setLaunchedInput(null)}
                className="absolute inset-0 z-40 bg-gradient-to-br from-[#070B14] via-[#0B1222] to-[#05070B] flex flex-col items-center justify-center p-6 text-center cursor-pointer"
              >
                <div className="inline-flex items-center gap-2 text-xs font-mono text-white/55 mb-2">
                  <Tv className="w-4 h-4" />
                  <span>TV INPUT ACTIVE</span>
                </div>
                <div className="font-display text-4xl sm:text-5xl font-light text-white">
                  {launchedInput.label}
                </div>
                <p className="mt-2 text-xs sm:text-sm text-white/70">
                  {launchedInput.detail} · {launchedInput.connected ? 'Signal Locked (4K 60Hz HDR)' : 'Waiting for signal'}
                </p>
                <span className="mt-6 px-4 py-2 rounded-lg bg-white/15 border border-white/20 text-xs font-medium text-white">
                  Click or press Esc / Back to return Home
                </span>
              </div>
            )}

            {/* OVERLAY: Drifting Clock Screensaver */}
            {overlay === 'screensaver' && (
              <div
                onClick={() => setOverlay('none')}
                className="absolute inset-0 z-40 bg-black flex items-center justify-center cursor-pointer overflow-hidden"
              >
                {config.clock_wallpaper && (
                  <>
                    <img
                      src={resolvedWallpaperSrc}
                      alt={config.custom_wallpaper_url ? 'Custom PC Wallpaper' : activeWallpaper.label}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        backgroundColor: `rgba(0,0,0,${
                          config.clock_wallpaper_dim / 100
                        })`,
                      }}
                    />
                  </>
                )}
                {!config.clock_wallpaper && focusedApp && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `radial-gradient(circle at 50% 50%, ${focusedApp.accentHex}28 0%, transparent 60%)`,
                    }}
                  />
                )}
                <div
                  className="relative z-10 text-center transition-transform duration-1000 tv-spring"
                  style={{
                    transform: `translate(${screensaverOffset.x}px, ${screensaverOffset.y}px)`,
                  }}
                >
                  <div
                    className="text-6xl sm:text-8xl text-white tracking-tight tabular-nums"
                    style={{
                      fontFamily: clockFontFamily,
                      fontWeight: clockWeightValue,
                    }}
                  >
                    {timeStr}
                  </div>
                  <div className="mt-2 font-display text-sm sm:text-lg font-light text-white/60">
                    {dateStr}
                  </div>
                  <div className="mt-6 text-[11px] text-white/35">
                    OLED burn-in drift active · Click or press any key to wake
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Virtual D-Pad Remote Bar (under TV screen) */}
      {comparisonMode === 'clean' && (
        <div className="w-full max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <Monitor className="w-3.5 h-3.5 text-neutral-500" />
            <span>
              Click tiles or use <span className="text-neutral-200 font-medium">Arrow keys</span>,{' '}
              <span className="text-neutral-200 font-medium">Enter</span>,{' '}
              <span className="text-neutral-200 font-medium">M</span> (move/hide),{' '}
              <span className="text-neutral-200 font-medium">Esc</span> (screensaver)
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleDpad('left')}
              className="p-1.5 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200"
              aria-label="Remote Left"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleDpad('up')}
              className="p-1.5 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200"
              aria-label="Remote Up"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleDpad('ok')}
              className="px-2.5 py-1 rounded-md bg-white text-neutral-950 text-xs font-semibold hover:bg-neutral-200"
            >
              OK
            </button>
            <button
              type="button"
              onClick={() => handleDpad('down')}
              className="p-1.5 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200"
              aria-label="Remote Down"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleDpad('right')}
              className="p-1.5 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200"
              aria-label="Remote Right"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleDpad('back')}
              className="ml-1 px-2.5 py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-xs text-neutral-300"
            >
              Back
            </button>
          </div>
        </div>
      )}

      {/* Subtle summary caption on Stock comparison */}
      {comparisonMode === 'stock' && (
        <div className="w-full max-w-[1200px] mx-auto flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07] text-xs text-neutral-400">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>
              Stock Google TV fills the home screen with sponsored trailers, rental rows, and background telemetry.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setComparisonMode('clean')}
            className="text-white font-medium hover:underline whitespace-nowrap shrink-0"
          >
            Switch to CleanYourTV →
          </button>
        </div>
      )}
    </div>
  );
};
