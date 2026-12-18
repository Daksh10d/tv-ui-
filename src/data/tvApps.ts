import { LauncherConfig, TvApp, TvInputSource } from '../types/tv';

export interface WallpaperAsset {
  id: string;
  label: string;
  themeMatch: string;
  src: string;
  caption: string;
}

export const WALLPAPER_ASSETS: WallpaperAsset[] = [
  {
    id: 'aurora',
    label: 'Arctic Aurora',
    themeMatch: 'aurora',
    src: '/src/assets/images/wallpaper_aurora_1797596872690.jpg',
    caption: 'Lofoten · Northern Lights',
  },
  {
    id: 'ridgelines',
    label: 'Twilight Ridgelines',
    themeMatch: 'ridgelines',
    src: '/src/assets/images/wallpaper_ridgelines_1797596872519.jpg',
    caption: 'Dusk · Valley Mist',
  },
  {
    id: 'stockholm',
    label: 'Stockholm Blue Hour',
    themeMatch: 'stockholm',
    src: '/src/assets/images/wallpaper_stockholm_1797596876253.jpg',
    caption: 'Blå Timmen · Archipelago',
  },
  {
    id: 'midnight-glass',
    label: 'Midnight Glass',
    themeMatch: 'midnight-glass',
    src: '/src/assets/images/wallpaper_midnight_glass_1797596875813.jpg',
    caption: 'Obsidian · Refracted Waves',
  },
  {
    id: 'cinematic',
    label: 'Alpine Dusk',
    themeMatch: 'cinematic',
    src: '/src/assets/images/wallpaper_cinematic_1797596875633.jpg',
    caption: 'Above the Clouds · Dusk',
  },
];

export const TV_APPS: TvApp[] = [
  {
    pkg: 'com.netflix.ninja',
    name: 'Netflix',
    subtitle: '4K Dolby Vision · Originals & Cinema',
    accentHex: '#E50914',
    bgGradient: 'linear-gradient(135deg, #240508 0%, #7F0911 55%, #1A0406 100%)',
    badgeText: 'N',
    category: 'Streaming',
  },
  {
    pkg: 'com.google.android.youtube.tv',
    name: 'YouTube',
    subtitle: 'Subscriptions · 4K HDR Streams',
    accentHex: '#FF2424',
    bgGradient: 'linear-gradient(135deg, #1E0707 0%, #991B1B 60%, #140404 100%)',
    badgeText: 'YT',
    category: 'Video',
  },
  {
    pkg: 'com.amazon.amazonvideo.livingroom',
    name: 'Prime Video',
    subtitle: 'Movies, Series & Live Sports',
    accentHex: '#00A8E1',
    bgGradient: 'linear-gradient(135deg, #061826 0%, #0369A1 60%, #07131E 100%)',
    badgeText: 'prime',
    category: 'Streaming',
  },
  {
    pkg: 'com.disney.disneyplus',
    name: 'Disney+',
    subtitle: 'Pixar, Marvel, Star Wars & National Geographic',
    accentHex: '#1D4ED8',
    bgGradient: 'linear-gradient(135deg, #050B24 0%, #1E3A8A 60%, #070C1F 100%)',
    badgeText: 'D+',
    category: 'Streaming',
  },
  {
    pkg: 'com.apple.atve.androidtv.appletv',
    name: 'Apple TV',
    subtitle: 'Apple Originals & 4K Library',
    accentHex: '#A1A1AA',
    bgGradient: 'linear-gradient(135deg, #121316 0%, #27272A 60%, #09090B 100%)',
    badgeText: 'TV',
    category: 'Streaming',
  },
  {
    pkg: 'com.liskovsoft.smarttubetv.beta',
    name: 'SmartTube',
    subtitle: 'Ad-Free YouTube Client · SponsorBlock',
    accentHex: '#F97316',
    bgGradient: 'linear-gradient(135deg, #1F0E06 0%, #9A3412 60%, #140A05 100%)',
    badgeText: 'ST',
    category: 'Video',
  },
  {
    pkg: 'in.startv.hotstar',
    name: 'JioHotstar',
    subtitle: 'Live Cricket, Cinema & Series',
    accentHex: '#2563EB',
    bgGradient: 'linear-gradient(135deg, #07112B 0%, #1D4ED8 60%, #0A1433 100%)',
    badgeText: 'HS',
    category: 'Streaming',
  },
  {
    pkg: 'com.wbd.stream',
    name: 'Max',
    subtitle: 'HBO, Warner Bros. & DC',
    accentHex: '#3B82F6',
    bgGradient: 'linear-gradient(135deg, #050C24 0%, #1E40AF 60%, #070E29 100%)',
    badgeText: 'max',
    category: 'Streaming',
  },
  {
    pkg: 'com.plexapp.android',
    name: 'Plex',
    subtitle: 'Personal Media Server & Live Channels',
    accentHex: '#E5A00D',
    bgGradient: 'linear-gradient(135deg, #1A1405 0%, #92600A 60%, #120E04 100%)',
    badgeText: 'plex',
    category: 'Media',
  },
  {
    pkg: 'com.stremio.one',
    name: 'Stremio',
    subtitle: 'Unified Add-on Media Hub',
    accentHex: '#8B5CF6',
    bgGradient: 'linear-gradient(135deg, #160C2B 0%, #5B21B6 60%, #0F081F 100%)',
    badgeText: 'S',
    category: 'Media',
  },
  {
    pkg: 'org.jellyfin.androidtv',
    name: 'Jellyfin',
    subtitle: 'Open-Source Home Media Library',
    accentHex: '#06B6D4',
    bgGradient: 'linear-gradient(135deg, #0B192C 0%, #4F46E5 55%, #0E7490 100%)',
    badgeText: 'JF',
    category: 'Media',
  },
  {
    pkg: 'org.xbmc.kodi',
    name: 'Kodi',
    subtitle: 'Local 4K Playback & Add-ons',
    accentHex: '#38BDF8',
    bgGradient: 'linear-gradient(135deg, #071926 0%, #0284C7 60%, #06121C 100%)',
    badgeText: 'K',
    category: 'Media',
  },
  {
    pkg: 'com.spotify.tv.android',
    name: 'Spotify',
    subtitle: 'Music, Podcasts & TV Lyrics',
    accentHex: '#22C55E',
    bgGradient: 'linear-gradient(135deg, #061B0E 0%, #15803D 60%, #041209 100%)',
    badgeText: 'SP',
    category: 'Music',
  },
  {
    pkg: 'tv.twitch.android.app',
    name: 'Twitch',
    subtitle: 'Live Gaming & Creator Streams',
    accentHex: '#9333EA',
    bgGradient: 'linear-gradient(135deg, #170926 0%, #6B21A8 60%, #10061C 100%)',
    badgeText: 'TW',
    category: 'Video',
  },
  {
    pkg: 'com.valvesoftware.steamlink',
    name: 'Steam Link',
    subtitle: 'Low-Latency PC Game Streaming',
    accentHex: '#3B82F6',
    bgGradient: 'linear-gradient(135deg, #0A111F 0%, #1E3A8A 60%, #070B14 100%)',
    badgeText: 'SL',
    category: 'Gaming',
  },
  {
    pkg: 'org.videolan.vlc',
    name: 'VLC',
    subtitle: 'Direct USB & SMB Network Player',
    accentHex: '#F97316',
    bgGradient: 'linear-gradient(135deg, #1E0F05 0%, #C2410C 60%, #120903 100%)',
    badgeText: 'VLC',
    category: 'Media',
  },
];

export const DEFAULT_INPUT_SOURCES: TvInputSource[] = [
  { id: 'hdmi1', label: 'HDMI 1', detail: 'PlayStation 5', connected: true, kind: 'hdmi' },
  { id: 'hdmi2', label: 'HDMI 2 (eARC)', detail: 'Sonos Arc Ultra', connected: true, kind: 'hdmi' },
  { id: 'hdmi3', label: 'HDMI 3', detail: 'No Signal', connected: false, kind: 'hdmi' },
  { id: 'av', label: 'AV', detail: 'Composite Input', connected: false, kind: 'av' },
  { id: 'live', label: 'Live TV', detail: 'Digital Tuner', connected: true, kind: 'tuner' },
];

export const DEFAULT_LAUNCHER_CONFIG: LauncherConfig = {
  themeId: 'default',
  columns: 4,
  rows_below_dock: 0,
  dock_apps: [
    'com.netflix.ninja',
    'com.amazon.amazonvideo.livingroom',
    'com.google.android.youtube.tv',
    'com.apple.atve.androidtv.appletv',
  ],
  hidden_apps: ['org.videolan.vlc', 'com.valvesoftware.steamlink'],
  background_color: '#000000',
  wallpaper: false,
  wallpaper_id: 'aurora',
  custom_wallpaper_url: null,
  wallpaper_dim: 20,
  clock_font: 'outfit',
  clock_weight: 'thin',
  ambient_glow: true,
  app_glow: false,
  glow_style: 'radial',
  glass_style: 'glass',
  dock_band: true,
  dock_glass: false,
  dock_opacity: 75,
  dock_title: true,
  cinematic_home: false,
  show_greeting: true,
  show_stats: false,
  icon_only_buttons: false,
  fade_rows: false,
  clock_wallpaper: false,
  clock_wallpaper_dim: 45,
  reduced_motion: false,
};

export interface ClockFontOption {
  id: LauncherConfig['clock_font'];
  label: string;
  fontFamily: string;
  sampleNote: string;
}

export const CLOCK_FONT_OPTIONS: ClockFontOption[] = [
  {
    id: 'outfit',
    label: 'Outfit',
    fontFamily: '"Outfit", system-ui, sans-serif',
    sampleNote: 'CleanYourTV Default',
  },
  {
    id: 'jakarta',
    label: 'Plus Jakarta',
    fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    sampleNote: 'Modern Sans',
  },
  {
    id: 'antonio',
    label: 'Antonio',
    fontFamily: '"Antonio", system-ui, sans-serif',
    sampleNote: 'Tall Condensed',
  },
  {
    id: 'cormorant',
    label: 'Cormorant',
    fontFamily: '"Cormorant Garamond", Georgia, serif',
    sampleNote: 'Editorial Serif',
  },
  {
    id: 'jetbrains',
    label: 'JetBrains Mono',
    fontFamily: '"JetBrains Mono", monospace',
    sampleNote: 'Digital Mono',
  },
  {
    id: 'bricolage',
    label: 'Bricolage',
    fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
    sampleNote: 'Display Grotesque',
  },
];

export function resolveClockFontFamily(fontId: LauncherConfig['clock_font']): string {
  return (
    CLOCK_FONT_OPTIONS.find((f) => f.id === fontId)?.fontFamily ||
    '"Outfit", system-ui, sans-serif'
  );
}

export function resolveWallpaperForTheme(themeId: string): string {
  const lower = themeId.toLowerCase();
  if (lower.includes('aurora')) return 'aurora';
  if (lower.includes('ridge') || lower.includes('twilight') || lower.includes('ruska')) return 'ridgelines';
  if (lower.includes('stockholm') || lower.includes('sweden') || lower.includes('aerial')) return 'stockholm';
  if (lower.includes('midnight') || lower.includes('glass') || lower.includes('prism') || lower.includes('orba')) return 'midnight-glass';
  return 'cinematic';
}
