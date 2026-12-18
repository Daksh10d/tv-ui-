import React from 'react';

interface TvAppBannerProps {
  pkg: string;
  compact?: boolean;
  className?: string;
}

export const TvAppBanner: React.FC<TvAppBannerProps> = ({
  pkg,
  compact = false,
  className = '',
}) => {
  switch (pkg) {
    case 'com.netflix.ninja':
      // Official Netflix Android TV banner: bold #E50914 N emblem / wordmark on #000000
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-black ${className}`}
        >
          {compact ? (
            <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
              <path
                d="M5.398 0v.006c3.028 8.556 5.37 15.175 8.348 23.596 2.344.058 4.85.398 4.854.398-2.8-7.924-5.923-16.747-8.487-24zm8.489 0v9.63L18.6 22.951c-.043-7.86-.004-15.913.002-22.95zM5.398 1.05V24c1.873-.225 2.81-.312 4.715-.398v-9.22z"
                fill="#E50914"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 180 56" className="w-3/4 h-3/5" aria-hidden="true">
              <path
                d="M19 42V14h5.6l7.8 18.8V14H38v28h-5.4l-8-19.2V42H19zm27 0V14h16.5v5.2H51.8v6h9.6v5h-9.6v6.6h10.9V42H46zm29.8 0V19.2h-7.4V14h20.4v5.2h-7.4V42h-5.6zm19.5 0V14h16.3v5.2h-10.7v6.3h9.4v5.1h-9.4V42h-5.6zm23.4 0V14h5.7v22.8h10.3V42h-16zm22.4 0V14h5.7v28h-5.7zm12.8 0l8.2-14.4L154.5 14h6.4l4.7 8.8L170.3 14h6.2l-7.5 13.6L177 42h-6.4l-5.2-9.5-5.3 9.5h-6.2z"
                fill="#E50914"
              />
            </svg>
          )}
        </div>
      );

    case 'com.google.android.youtube.tv':
      // Official YouTube vector mark + wordmark on #0F0F0F
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-[#0F0F0F] ${className}`}
        >
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 px-2">
            <svg
              viewBox="0 0 24 24"
              className={compact ? 'w-5 h-5 shrink-0' : 'w-7 h-7 sm:w-9 sm:h-9 shrink-0'}
              aria-hidden="true"
            >
              <path
                d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"
                fill="#FF0000"
              />
              <path d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="#FFFFFF" />
            </svg>
            {!compact && (
              <span
                className="text-sm sm:text-lg font-semibold tracking-tight text-white"
                style={{ fontFamily: '"Antonio", "Outfit", sans-serif' }}
              >
                YouTube
              </span>
            )}
          </div>
        </div>
      );

    case 'com.amazon.amazonvideo.livingroom':
      // Official Prime Video #00A8E1 / #0F171E tile with prime video + smile arrow
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-[#00A8E1] ${className}`}
        >
          <svg
            viewBox="0 0 130 64"
            className={compact ? 'w-7 h-4' : 'w-4/5 h-3/4'}
            aria-hidden="true"
          >
            <text
              x="65"
              y="32"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontWeight="800"
              fontSize="21"
              letterSpacing="-0.5"
            >
              prime video
            </text>
            <path
              d="M36 41c17 10 41 10 58 0"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M88 38.5l8.2 1.8-2.3 7.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      );

    case 'com.disney.disneyplus':
      // Official Disney+ dark navy gradient with signature arc
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-gradient-to-b from-[#040714] via-[#0B1D5A] to-[#0C2E8A] ${className}`}
        >
          <svg
            viewBox="0 0 130 64"
            className={compact ? 'w-7 h-4' : 'w-4/5 h-3/4'}
            aria-hidden="true"
          >
            <path
              d="M28 24c14-15 56-16 74 3"
              fill="none"
              stroke="#7DD3FC"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.9"
            />
            <text
              x="56"
              y="44"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontWeight="700"
              fontSize="26"
            >
              Disney
            </text>
            <path
              d="M99 30v14M92 37h14"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );

    case 'com.apple.atve.androidtv.appletv':
      // Official Apple logo vector + tv on dark slate
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-[#1C1C1E] ${className}`}
        >
          <div className="flex items-center justify-center gap-1 sm:gap-1.5">
            <svg
              viewBox="0 0 24 24"
              className={compact ? 'w-4 h-4' : 'w-6 h-6 sm:w-8 sm:h-8'}
              aria-hidden="true"
            >
              <path
                d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.68-.83 1.14-1.98 1.01-3.13-.98.04-2.16.65-2.86 1.48-.62.72-1.17 1.89-1.02 3.01 1.09.08 2.19-.54 2.87-1.36"
                fill="#FFFFFF"
              />
            </svg>
            <span
              className={
                compact
                  ? 'text-xs font-semibold text-white'
                  : 'text-lg sm:text-2xl font-semibold tracking-tight text-white'
              }
              style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
            >
              tv
            </span>
          </div>
        </div>
      );

    case 'com.liskovsoft.smarttubetv.beta':
      // SmartTube banner: red-orange TV icon + SmartTube
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-[#181210] ${className}`}
        >
          <div className="flex items-center gap-1.5 px-2">
            <svg
              viewBox="0 0 24 24"
              className={compact ? 'w-4 h-4 shrink-0' : 'w-6 h-6 sm:w-8 sm:h-8 shrink-0'}
              aria-hidden="true"
            >
              <rect x="2" y="4" width="20" height="14" rx="3" fill="#FF5722" />
              <path d="M10 8l6 3-6 3V8z" fill="#FFFFFF" />
              <path d="M8 20h8" stroke="#FF5722" strokeWidth="2" strokeLinecap="round" />
            </svg>
            {!compact && (
              <span className="font-display text-xs sm:text-sm font-semibold text-white">
                SmartTube
              </span>
            )}
          </div>
        </div>
      );

    case 'in.startv.hotstar':
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#061238] via-[#0B226B] to-[#040B24] ${className}`}
        >
          <div className="flex items-center gap-1.5 px-2">
            <svg
              viewBox="0 0 24 24"
              className={compact ? 'w-4 h-4 shrink-0' : 'w-6 h-6 sm:w-7 sm:h-7 shrink-0'}
              aria-hidden="true"
            >
              <path
                d="M12 2l2.6 6.7L21.8 9.6l-5.2 4.6 1.5 7-6.1-3.6-6.1 3.6 1.5-7-5.2-4.6 7.2-.9L12 2z"
                fill="#00B4FF"
              />
            </svg>
            {!compact && (
              <span className="font-display text-xs sm:text-base font-semibold text-white">
                Hotstar
              </span>
            )}
          </div>
        </div>
      );

    case 'com.wbd.stream':
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-[#002BE7] ${className}`}
        >
          <span
            className={
              compact
                ? 'text-xs font-extrabold tracking-tight text-white'
                : 'text-lg sm:text-2xl font-extrabold tracking-tight text-white'
            }
            style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
          >
            max
          </span>
        </div>
      );

    case 'com.plexapp.android':
      // Official Plex vector mark
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-[#1F2326] ${className}`}
        >
          <div className="flex items-center gap-1 px-2">
            {!compact && (
              <span className="font-display text-sm sm:text-xl font-bold tracking-tight text-white">
                plex
              </span>
            )}
            <svg
              viewBox="0 0 24 24"
              className={compact ? 'w-4 h-4' : 'w-5 h-5 sm:w-6 sm:h-6'}
              aria-hidden="true"
            >
              <path
                d="M6.8 2h4.9l6.5 10-6.5 10H6.8l6.5-10L6.8 2z"
                fill="#EBAF00"
              />
            </svg>
          </div>
        </div>
      );

    case 'com.stremio.one':
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-[#2A174B] ${className}`}
        >
          <div className="flex items-center gap-1.5 px-2">
            <svg
              viewBox="0 0 24 24"
              className={compact ? 'w-4 h-4 shrink-0' : 'w-6 h-6 sm:w-7 sm:h-7 shrink-0'}
              aria-hidden="true"
            >
              <path d="M12 1L23 12 12 23 1 12 12 1z" fill="#7B5BF5" />
              <path d="M10 8l6 4-6 4V8z" fill="#FFFFFF" />
            </svg>
            {!compact && (
              <span className="font-display text-xs sm:text-base font-semibold text-white">
                Stremio
              </span>
            )}
          </div>
        </div>
      );

    case 'org.jellyfin.androidtv':
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-[#101018] ${className}`}
        >
          <div className="flex items-center gap-1.5 px-2">
            <svg
              viewBox="0 0 24 24"
              className={compact ? 'w-4 h-4 shrink-0' : 'w-6 h-6 sm:w-7 sm:h-7 shrink-0'}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="jellyGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#AA5CC3" />
                  <stop offset="100%" stopColor="#00A4DC" />
                </linearGradient>
              </defs>
              <path
                d="M12 2C8.9 2 3.2 12.6 4.4 16.5c1.1 3.6 14.1 3.6 15.2 0C20.8 12.6 15.1 2 12 2zm0 8.2c1.4 0 3.7 4.4 3.1 6-.5 1.4-5.7 1.4-6.2 0-.6-1.6 1.7-6 3.1-6z"
                fill="url(#jellyGrad)"
              />
            </svg>
            {!compact && (
              <span className="font-display text-xs sm:text-base font-semibold text-white">
                Jellyfin
              </span>
            )}
          </div>
        </div>
      );

    case 'org.xbmc.kodi':
      // Official Kodi icon vector
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-[#0C1D29] ${className}`}
        >
          <div className="flex items-center gap-1.5 px-2">
            <svg
              viewBox="0 0 24 24"
              className={compact ? 'w-4 h-4 shrink-0' : 'w-6 h-6 sm:w-7 sm:h-7 shrink-0'}
              aria-hidden="true"
            >
              <path
                d="M22.24 10.74L13.26 1.76a1.77 1.77 0 0 0-2.52 0L8.08 4.42l5.96 5.96a1.15 1.15 0 0 1 0 1.62l-5.96 5.96 2.66 2.66a1.77 1.77 0 0 0 2.52 0l8.98-8.98a1.77 1.77 0 0 0 0-2.52zm-15.4 7.08L1.76 12.74a1.77 1.77 0 0 1 0-2.52l5.08-5.08 6.32 6.32-6.32 6.36z"
                fill="#17B2E7"
              />
            </svg>
            {!compact && (
              <span className="font-display text-xs sm:text-base font-semibold tracking-wide text-white">
                KODI
              </span>
            )}
          </div>
        </div>
      );

    case 'com.spotify.tv.android':
      // Official Spotify vector mark
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-[#121212] ${className}`}
        >
          <div className="flex items-center gap-1.5 sm:gap-2 px-2">
            <svg
              viewBox="0 0 24 24"
              className={compact ? 'w-4 h-4 shrink-0' : 'w-6 h-6 sm:w-8 sm:h-8 shrink-0'}
              aria-hidden="true"
            >
              <path
                d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"
                fill="#1DB954"
              />
            </svg>
            {!compact && (
              <span className="font-display text-xs sm:text-base font-bold text-white">
                Spotify
              </span>
            )}
          </div>
        </div>
      );

    case 'tv.twitch.android.app':
      // Official Twitch vector mark
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-[#9146FF] ${className}`}
        >
          <div className="flex items-center gap-1.5 px-2">
            <svg
              viewBox="0 0 24 24"
              className={compact ? 'w-4 h-4 shrink-0' : 'w-6 h-6 sm:w-7 sm:h-7 shrink-0'}
              aria-hidden="true"
            >
              <path
                d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"
                fill="#FFFFFF"
              />
            </svg>
            {!compact && (
              <span className="font-display text-xs sm:text-base font-bold text-white">
                twitch
              </span>
            )}
          </div>
        </div>
      );

    case 'com.valvesoftware.steamlink':
      // Official Steam vector mark
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-[#171A21] ${className}`}
        >
          <div className="flex items-center gap-1.5 px-2">
            <svg
              viewBox="0 0 24 24"
              className={compact ? 'w-4 h-4 shrink-0' : 'w-6 h-6 sm:w-7 sm:h-7 shrink-0'}
              aria-hidden="true"
            >
              <path
                d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z"
                fill="#FFFFFF"
              />
            </svg>
            {!compact && (
              <span className="font-display text-xs sm:text-sm font-semibold text-white">
                Steam Link
              </span>
            )}
          </div>
        </div>
      );

    case 'org.videolan.vlc':
      // Official VLC cone vector mark
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-[#1A120B] ${className}`}
        >
          <div className="flex items-center gap-1.5 px-2">
            <svg
              viewBox="0 0 24 24"
              className={compact ? 'w-4 h-4 shrink-0' : 'w-6 h-6 sm:w-7 sm:h-7 shrink-0'}
              aria-hidden="true"
            >
              <path
                d="M12 1c-.62 0-1.15.41-1.32 1L5.8 18.5H3a1 1 0 0 0 0 2h18a1 1 0 0 0 0-2h-2.8L13.32 2A1.38 1.38 0 0 0 12 1z"
                fill="#FF8800"
              />
              <path d="M9.1 7.5h5.8l1.1 3.5H8l1.1-3.5zm-2 6.5h9.8l1.1 3.5H6l1.1-3.5z" fill="#FFFFFF" />
            </svg>
            {!compact && (
              <span className="font-display text-xs sm:text-base font-bold text-white">
                VLC
              </span>
            )}
          </div>
        </div>
      );

    default:
      return (
        <div
          className={`w-full h-full flex items-center justify-center bg-neutral-800 ${className}`}
        >
          <span className="text-xs font-semibold text-white">{pkg}</span>
        </div>
      );
  }
};
