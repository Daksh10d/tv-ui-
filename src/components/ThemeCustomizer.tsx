import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  ImagePlus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import themesRaw from '../data/themes.json';
import {
  CLOCK_FONT_OPTIONS,
  DEFAULT_LAUNCHER_CONFIG,
  TV_APPS,
  WALLPAPER_ASSETS,
  resolveWallpaperForTheme,
} from '../data/tvApps';
import {
  GlassStyle,
  GlowStyle,
  LauncherConfig,
  RawThemeEntry,
} from '../types/tv';
import { buildConfigXml, buildThemeConfigJson } from '../utils/configGenerators';
import { readWallpaperFileFromPc } from '../utils/imageUpload';
import { TvAppBanner } from './TvAppBanner';

interface ThemeCustomizerProps {
  config: LauncherConfig;
  onChangeConfig: (patch: Partial<LauncherConfig>) => void;
  onReset: () => void;
}

const FEATURED_THEME_IDS = new Set([
  'default',
  'aurora',
  'midnight-glass',
  'onyx',
  'minimal',
  'cinematic',
  'glass',
  'prismui',
  'retro',
  'ridgelines',
  'six-columns',
  'stockholm',
]);

export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({
  config,
  onChangeConfig,
  onReset,
}) => {
  const [showAllThemes, setShowAllThemes] = useState(false);
  const [codeTab, setCodeTab] = useState<'json' | 'xml'>('json');
  const [copied, setCopied] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const pcFileRef = React.useRef<HTMLInputElement | null>(null);

  const handlePcUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      setUploadError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  const themes = themesRaw as RawThemeEntry[];
  const visibleThemes = useMemo(() => {
    if (showAllThemes) return themes;
    return themes.filter((t) => FEATURED_THEME_IDS.has(t.id));
  }, [themes, showAllThemes]);

  const applyThemePreset = (entry: RawThemeEntry) => {
    const c = entry.config;
    const patch: Partial<LauncherConfig> = {
      themeId: entry.id,
      columns: typeof c.columns === 'number' ? c.columns : DEFAULT_LAUNCHER_CONFIG.columns,
      rows_below_dock:
        typeof c.rows_below_dock === 'number'
          ? c.rows_below_dock
          : DEFAULT_LAUNCHER_CONFIG.rows_below_dock,
      background_color:
        typeof c.background_color === 'string'
          ? c.background_color
          : '#000000',
      wallpaper: typeof c.wallpaper === 'boolean' ? c.wallpaper : false,
      wallpaper_id: resolveWallpaperForTheme(entry.id),
      wallpaper_dim:
        typeof c.wallpaper_dim === 'number' ? c.wallpaper_dim : 20,
      ambient_glow:
        typeof c.ambient_glow === 'boolean' ? c.ambient_glow : true,
      app_glow: typeof c.app_glow === 'boolean' ? c.app_glow : false,
      glow_style:
        c.glow_style === 'horizon' || c.glow_style === 'radial'
          ? (c.glow_style as GlowStyle)
          : 'radial',
      glass_style:
        c.glass_style === 'rim' ||
        c.glass_style === 'halo' ||
        c.glass_style === 'glass'
          ? (c.glass_style as GlassStyle)
          : 'glass',
      dock_band: typeof c.dock_band === 'boolean' ? c.dock_band : true,
      dock_glass: typeof c.dock_glass === 'boolean' ? c.dock_glass : false,
      dock_opacity:
        typeof c.dock_opacity === 'number' ? c.dock_opacity : 75,
      dock_title: typeof c.dock_title === 'boolean' ? c.dock_title : true,
      cinematic_home:
        typeof c.cinematic_home === 'boolean' ? c.cinematic_home : false,
      show_greeting:
        typeof c.show_greeting === 'boolean' ? c.show_greeting : true,
      icon_only_buttons:
        typeof c.icon_only_buttons === 'boolean' ? c.icon_only_buttons : false,
      fade_rows: typeof c.fade_rows === 'boolean' ? c.fade_rows : false,
      clock_wallpaper:
        typeof c.clock_wallpaper === 'boolean' ? c.clock_wallpaper : false,
      clock_wallpaper_dim:
        typeof c.clock_wallpaper_dim === 'number' ? c.clock_wallpaper_dim : 45,
      reduced_motion:
        typeof c.reduced_motion === 'boolean' ? c.reduced_motion : false,
    };

    if (Array.isArray(c.dock_apps)) {
      const validKnown = c.dock_apps.filter(
        (pkg): pkg is string =>
          typeof pkg === 'string' && TV_APPS.some((a) => a.pkg === pkg)
      );
      if (validKnown.length > 0) {
        const remaining = config.dock_apps.filter((p) => !validKnown.includes(p));
        patch.dock_apps = [...validKnown, ...remaining];
      }
    }
    onChangeConfig(patch);
  };

  const toggleDockApp = (pkg: string) => {
    const activeDock = config.dock_apps.slice(0, config.columns);
    if (activeDock.includes(pkg)) {
      if (activeDock.length <= 1) return;
      onChangeConfig({
        dock_apps: config.dock_apps.filter((p) => p !== pkg),
      });
    } else {
      const next = [...activeDock, pkg];
      if (next.length > config.columns) {
        next.shift();
      }
      onChangeConfig({ dock_apps: next });
    }
  };

  const shiftDockApp = (pkg: string, dir: -1 | 1) => {
    const list = [...config.dock_apps];
    const idx = list.indexOf(pkg);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= Math.min(list.length, config.columns)) {
      return;
    }
    [list[idx], list[target]] = [list[target], list[idx]];
    onChangeConfig({ dock_apps: list });
  };

  const generatedCode = useMemo(() => {
    return codeTab === 'json'
      ? buildThemeConfigJson(config)
      : buildConfigXml(config);
  }, [config, codeTab]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const filename = codeTab === 'json' ? 'config.json' : 'config.xml';
    const blob = new Blob([generatedCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Column: Themes & Visual Settings */}
      <div className="lg:col-span-7 space-y-6">
        {/* Theme Presets */}
        <section className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-medium text-white">
                CleanYourTV Themes
              </h2>
              <p className="text-xs text-neutral-400">
                Real theme presets from <span className="font-mono">themes/</span> — pushable without rebuilding the APK
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAllThemes((v) => !v)}
                className="px-3 py-1.5 rounded-lg border border-white/10 text-xs text-neutral-300 hover:text-white hover:bg-white/[0.06] whitespace-nowrap shrink-0"
              >
                {showAllThemes ? 'Featured (12)' : `Show All (${themes.length})`}
              </button>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-xs text-neutral-300 hover:text-white hover:bg-white/[0.06] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {visibleThemes.map((entry) => {
              const isSelected = config.themeId === entry.id;
              const bg =
                typeof entry.config.background_color === 'string'
                  ? entry.config.background_color
                  : '#000000';
              const hasWallpaper = entry.config.wallpaper === true;
              const cols =
                typeof entry.config.columns === 'number'
                  ? entry.config.columns
                  : 4;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => applyThemePreset(entry)}
                  className={`text-left rounded-lg border p-3 transition-colors ${
                    isSelected
                      ? 'border-white bg-white/[0.09]'
                      : 'border-white/[0.08] bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className="w-4 h-4 rounded-sm border border-white/20 shrink-0"
                      style={{ backgroundColor: bg }}
                    />
                    <span className="font-mono text-[10px] text-neutral-400 tabular-nums">
                      {cols} col{hasWallpaper ? ' · img' : ''}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-white truncate">
                    {entry.id}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Dock Apps & Ordering */}
        <section className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-medium text-white">
                Dock Size & App Order
              </h2>
              <p className="text-xs text-neutral-400">
                Choose 4–7 dock slots and pick which streaming apps stay pinned
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-white/[0.04] border border-white/[0.08] rounded-lg">
              {[4, 5, 6, 7].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    const nextDock = [...config.dock_apps];
                    for (const app of TV_APPS) {
                      if (nextDock.length >= num) break;
                      if (!nextDock.includes(app.pkg)) nextDock.push(app.pkg);
                    }
                    onChangeConfig({ columns: num, dock_apps: nextDock });
                  }}
                  className={`px-3 py-1 text-xs font-medium rounded-md tabular-nums transition-colors ${
                    config.columns === num
                      ? 'bg-white text-neutral-950'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {num} Slots
                </button>
              ))}
            </div>
          </div>

          {/* Active Dock Order */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-neutral-300">
              Pinned Dock Order
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {config.dock_apps.slice(0, config.columns).map((pkg, idx) => {
                const app = TV_APPS.find((a) => a.pkg === pkg);
                if (!app) return null;
                return (
                  <div
                    key={pkg}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-white/10 bg-white/[0.03]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 aspect-video rounded overflow-hidden border border-white/15 shrink-0">
                        <TvAppBanner pkg={pkg} compact />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-white truncate">
                          {idx + 1}. {app.name}
                        </div>
                        <div className="font-mono text-[10px] text-neutral-500 truncate">
                          {app.pkg}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => shiftDockApp(pkg, -1)}
                        className="p-1 rounded hover:bg-white/10 text-neutral-300 disabled:opacity-25"
                        aria-label={`Move ${app.name} left`}
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === config.columns - 1}
                        onClick={() => shiftDockApp(pkg, 1)}
                        className="p-1 rounded hover:bg-white/10 text-neutral-300 disabled:opacity-25"
                        aria-label={`Move ${app.name} right`}
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* App Pool */}
          <div className="space-y-2 pt-2 border-t border-white/[0.06]">
            <div className="text-xs font-medium text-neutral-300">
              Toggle Apps in Dock (includes SmartTube ad-free YouTube)
            </div>
            <div className="flex flex-wrap gap-2">
              {TV_APPS.map((app) => {
                const inDock = config.dock_apps
                  .slice(0, config.columns)
                  .includes(app.pkg);
                return (
                  <button
                    key={app.pkg}
                    type="button"
                    onClick={() => toggleDockApp(app.pkg)}
                    className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                      inDock
                        ? 'bg-white text-neutral-950 border-white'
                        : 'bg-white/[0.03] text-neutral-300 border-white/10 hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className="w-7 aspect-video rounded overflow-hidden border border-black/20 shrink-0">
                      <TvAppBanner pkg={app.pkg} compact />
                    </span>
                    <span>{app.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Right Column: Fine Controls + Generated Config */}
      <div className="lg:col-span-5 space-y-6">
        <section className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-4">
          <h2 className="font-display text-lg font-medium text-white">
            Surface & Motion Tuning
          </h2>

          {/* Glass Style */}
          <div className="space-y-1.5">
            <label className="text-xs text-neutral-400">
              Focus Highlight Style (<span className="font-mono">glass_style</span>)
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-white/[0.04] border border-white/[0.08] rounded-lg">
              {(['glass', 'rim', 'halo'] as const).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => onChangeConfig({ glass_style: style })}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                    config.glass_style === style
                      ? 'bg-white text-neutral-950'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {/* Glow Style */}
          <div className="space-y-1.5">
            <label className="text-xs text-neutral-400">
              Ambient Glow Shape (<span className="font-mono">glow_style</span>)
            </label>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-white/[0.04] border border-white/[0.08] rounded-lg">
              {(['radial', 'horizon'] as const).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => onChangeConfig({ glow_style: style })}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                    config.glow_style === style
                      ? 'bg-white text-neutral-950'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {/* Time Font & Weight */}
          <div className="space-y-2 pt-2 border-t border-white/[0.06]">
            <div className="flex items-center justify-between">
              <span className="text-xs text-neutral-400">Time Clock Font</span>
              <div className="flex items-center gap-1 p-0.5 bg-white/[0.04] border border-white/[0.08] rounded-md">
                {(['thin', 'regular', 'bold'] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => onChangeConfig({ clock_weight: w })}
                    className={`px-2 py-0.5 text-[11px] rounded capitalize transition-colors ${
                      config.clock_weight === w
                        ? 'bg-white text-neutral-950 font-medium'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {CLOCK_FONT_OPTIONS.map((font) => (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => onChangeConfig({ clock_font: font.id })}
                  className={`px-2.5 py-2 rounded-lg border text-left transition-colors ${
                    config.clock_font === font.id
                      ? 'border-white bg-white text-neutral-950'
                      : 'border-white/[0.08] bg-white/[0.02] text-neutral-200 hover:border-white/25'
                  }`}
                >
                  <div
                    className="text-sm leading-tight truncate"
                    style={{ fontFamily: font.fontFamily }}
                  >
                    {font.label}
                  </div>
                  <div
                    className={`text-[10px] truncate ${
                      config.clock_font === font.id ? 'text-neutral-600' : 'text-neutral-500'
                    }`}
                  >
                    {font.sampleNote}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Wallpaper Selector (Built-in + PC Upload) */}
          <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-neutral-300">Wallpaper Backdrop</span>
              <div className="flex items-center gap-1.5">
                <input
                  ref={pcFileRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePcUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => pcFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.08] hover:bg-white/[0.14] text-xs text-white"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Upload from PC</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeConfig({ wallpaper: !config.wallpaper })}
                  className={`px-3 py-1 rounded-md text-xs font-medium ${
                    config.wallpaper
                      ? 'bg-white text-neutral-950'
                      : 'bg-white/10 text-neutral-300'
                  }`}
                >
                  {config.wallpaper ? 'Enabled' : 'Pitch Black'}
                </button>
              </div>
            </div>

            {uploadError && (
              <div className="text-[11px] text-rose-300">{uploadError}</div>
            )}

            {config.custom_wallpaper_url && (
              <div className="flex items-center justify-between gap-3 p-2 rounded-lg bg-white/[0.04] border border-white/15">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={config.custom_wallpaper_url}
                    alt="Custom PC Wallpaper"
                    className="w-12 h-7 object-cover rounded border border-white/15 shrink-0"
                  />
                  <span className="text-xs text-white truncate">Custom PC Wallpaper</span>
                </div>
                <button
                  type="button"
                  onClick={() => onChangeConfig({ custom_wallpaper_url: null })}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] text-rose-300 hover:bg-rose-500/15 shrink-0"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remove</span>
                </button>
              </div>
            )}

            {config.wallpaper && (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-5 gap-1.5">
                  {WALLPAPER_ASSETS.map((wp) => (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() =>
                        onChangeConfig({
                          wallpaper_id: wp.id,
                          custom_wallpaper_url: null,
                        })
                      }
                      className={`aspect-video rounded overflow-hidden border transition-all ${
                        !config.custom_wallpaper_url && config.wallpaper_id === wp.id
                          ? 'border-white scale-105'
                          : 'border-white/15 opacity-70 hover:opacity-100'
                      }`}
                      title={wp.label}
                    >
                      <img
                        src={wp.src}
                        alt={wp.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-neutral-400">
                    <span>Wallpaper Dim</span>
                    <span className="font-mono tabular-nums">{config.wallpaper_dim}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={80}
                    value={config.wallpaper_dim}
                    onChange={(e) =>
                      onChangeConfig({ wallpaper_dim: Number(e.target.value) })
                    }
                    className="w-full accent-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Toggle Matrix */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.06]">
            {[
              { key: 'ambient_glow', label: 'Ambient Glow' },
              { key: 'app_glow', label: 'Tile Glow Tint' },
              { key: 'dock_band', label: 'Dock Band' },
              { key: 'dock_glass', label: 'Frosted Dock' },
              { key: 'dock_title', label: 'Top Shelf Title' },
              { key: 'show_greeting', label: 'Greeting' },
              { key: 'show_stats', label: 'CPU / RAM Line' },
              { key: 'icon_only_buttons', label: 'Icon-Only Pills' },
            ].map((item) => {
              const active = Boolean(
                config[item.key as keyof LauncherConfig]
              );
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() =>
                    onChangeConfig({
                      [item.key]: !active,
                    } as Partial<LauncherConfig>)
                  }
                  className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-colors ${
                    active
                      ? 'border-white/25 bg-white/[0.08] text-white'
                      : 'border-white/[0.06] bg-white/[0.02] text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  <span className={active ? 'text-emerald-400 font-medium' : 'text-neutral-600'}>
                    {active ? 'On' : 'Off'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Live Config Output */}
        <section className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 bg-white/[0.04] border border-white/[0.08] rounded-lg">
              <button
                type="button"
                onClick={() => setCodeTab('json')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                  codeTab === 'json'
                    ? 'bg-white text-neutral-950'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                config.json
              </button>
              <button
                type="button"
                onClick={() => setCodeTab('xml')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                  codeTab === 'xml'
                    ? 'bg-white text-neutral-950'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                config.xml
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs text-white"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>

          <pre className="max-h-64 overflow-auto rounded-lg bg-black/60 border border-white/[0.07] p-3 font-mono text-[11px] leading-relaxed text-neutral-300">
            {generatedCode}
          </pre>
        </section>
      </div>
    </div>
  );
};
