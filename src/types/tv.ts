export type GlassStyle = 'glass' | 'rim' | 'halo';
export type GlowStyle = 'radial' | 'horizon';
export type ClockFontId =
  | 'outfit'
  | 'jakarta'
  | 'antonio'
  | 'cormorant'
  | 'jetbrains'
  | 'bricolage';

export interface LauncherConfig {
  themeId: string;
  columns: number; // 4, 5, 6, or 7
  rows_below_dock: number; // 0 or 1+
  dock_apps: string[];
  hidden_apps: string[];
  background_color: string;
  wallpaper: boolean;
  wallpaper_id: string;
  custom_wallpaper_url: string | null;
  wallpaper_dim: number; // 0 - 80
  clock_font: ClockFontId;
  clock_weight: 'thin' | 'regular' | 'bold';
  ambient_glow: boolean;
  app_glow: boolean;
  glow_style: GlowStyle;
  glass_style: GlassStyle;
  dock_band: boolean;
  dock_glass: boolean;
  dock_opacity: number; // 0 - 100
  dock_title: boolean;
  cinematic_home: boolean;
  show_greeting: boolean;
  show_stats: boolean;
  icon_only_buttons: boolean;
  fade_rows: boolean;
  clock_wallpaper: boolean;
  clock_wallpaper_dim: number;
  reduced_motion: boolean;
}

export interface TvApp {
  pkg: string;
  name: string;
  subtitle: string;
  accentHex: string;
  bgGradient: string;
  badgeText: string;
  category: 'Streaming' | 'Video' | 'Media' | 'Music' | 'Gaming';
}

export interface RawThemeEntry {
  id: string;
  config: Record<string, unknown>;
}

export interface DebloatPackage {
  pkg: string;
  note: string;
}

export interface TvModelSummary {
  slug: string;
  tv: string;
  brand: string;
  os: string;
  packageCount: number;
}

export interface TvModelDetail {
  slug: string;
  tv: string;
  brand: string;
  os: string;
  notes: string;
  packages: DebloatPackage[];
}

export interface TvInputSource {
  id: string;
  label: string;
  detail: string;
  connected: boolean;
  kind: 'hdmi' | 'av' | 'tuner';
}
