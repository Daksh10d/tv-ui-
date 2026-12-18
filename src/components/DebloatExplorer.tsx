import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Search,
  ShieldCheck,
  Tv,
} from 'lucide-react';
import { TvModelDetail, TvModelSummary } from '../types/tv';
import { buildDebloatTxt, buildQuickCommands } from '../utils/configGenerators';

interface DebloatExplorerProps {
  selectedThemeId: string;
  selectedModel: TvModelDetail | null;
  onSelectModel: (model: TvModelDetail | null) => void;
  selectedPackages: Set<string>;
  onChangePackages: (next: Set<string>) => void;
  tvIp: string;
  onChangeTvIp: (ip: string) => void;
}

interface CatalogResponse {
  total: number;
  totalCatalog: number;
  brands: string[];
  items: TvModelSummary[];
}

export const DebloatExplorer: React.FC<DebloatExplorerProps> = ({
  selectedThemeId,
  selectedModel,
  onSelectModel,
  selectedPackages,
  onChangePackages,
  tvIp,
  onChangeTvIp,
}) => {
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState('All');
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoadingList(true);
      setErrorMsg(null);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set('q', query.trim());
        if (brand !== 'All') params.set('brand', brand);
        params.set('limit', '80');

        const res = await fetch(`/api/tvs?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Failed to load TV models');
        const data = (await res.json()) as CatalogResponse;
        if (!cancelled) {
          setCatalog(data);
        }
      } catch (err) {
        if (!cancelled && (err as Error).name !== 'AbortError') {
          setErrorMsg('Could not load TV catalog from server.');
        }
      } finally {
        if (!cancelled) setLoadingList(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [query, brand]);

  const loadModelDetail = async (slug: string) => {
    setLoadingDetail(true);
    try {
      const res = await fetch(`/api/tvs/${encodeURIComponent(slug)}`);
      if (!res.ok) throw new Error('Model not found');
      const detail = (await res.json()) as TvModelDetail;
      onSelectModel(detail);
      onChangePackages(new Set(detail.packages.map((p) => p.pkg)));
    } catch {
      setErrorMsg('Could not load package list for this TV model.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const togglePackage = (pkg: string) => {
    const next = new Set(selectedPackages);
    if (next.has(pkg)) next.delete(pkg);
    else next.add(pkg);
    onChangePackages(next);
  };

  const applySafetyKeep = (pattern: RegExp, keep: boolean) => {
    if (!selectedModel) return;
    const next = new Set(selectedPackages);
    for (const item of selectedModel.packages) {
      if (pattern.test(item.pkg) || pattern.test(item.note)) {
        if (keep) next.delete(item.pkg);
        else next.add(item.pkg);
      }
    }
    onChangePackages(next);
  };

  const customDebloatTxt = useMemo(() => {
    if (!selectedModel) return '';
    return buildDebloatTxt(selectedModel, selectedPackages);
  }, [selectedModel, selectedPackages]);

  const quickCommands = useMemo(() => {
    return buildQuickCommands(
      tvIp,
      selectedModel?.slug || null,
      selectedThemeId
    );
  }, [tvIp, selectedModel, selectedThemeId]);

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const downloadDebloat = () => {
    if (!customDebloatTxt) return;
    const blob = new Blob([customDebloatTxt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedModel?.slug || 'custom'}-debloat.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Searchable 552 TV Models Catalog */}
      <div className="lg:col-span-5 rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 flex flex-col gap-4 h-[680px]">
        <div>
          <h2 className="font-display text-lg font-medium text-white">
            TV Model Catalog
          </h2>
          <p className="text-xs text-neutral-400 tabular-nums">
            {catalog
              ? `${catalog.totalCatalog} tested TVs across ${catalog.brands.length} brands`
              : 'Loading verified TV profiles...'}
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Sony, TCL, Xiaomi, Hisense, Fire TV..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/35"
            />
          </div>

          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-white/35"
          >
            <option value="All">All Brands</option>
            {catalog?.brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {loadingList ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-14 rounded-lg bg-white/[0.03] border border-white/[0.05] animate-pulse"
              />
            ))
          ) : catalog && catalog.items.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-xs text-neutral-400">
                No TV models matched "{query}".
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setBrand('All');
                }}
                className="px-3 py-1.5 rounded-lg bg-white/10 text-xs text-white hover:bg-white/15"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            catalog?.items.map((item) => {
              const active = selectedModel?.slug === item.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => loadModelDetail(item.slug)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors ${
                    active
                      ? 'bg-white/[0.10] border-white/60'
                      : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.05] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-white truncate">
                      {item.tv}
                    </span>
                    <span className="font-mono text-[10px] text-neutral-400 tabular-nums shrink-0">
                      {item.packageCount} pkgs
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-neutral-500 truncate">
                    <span>{item.brand}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.os || 'Android TV'}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Selected Model Debloat List & Commands */}
      <div className="lg:col-span-7 space-y-5">
        {!selectedModel ? (
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-10 text-center flex flex-col items-center justify-center min-h-[380px] space-y-3">
            <Tv className="w-8 h-8 text-neutral-500" />
            <h3 className="font-display text-lg font-medium text-white">
              Select Your TV Model
            </h3>
            <p className="text-xs text-neutral-400 max-w-md leading-relaxed">
              Pick a TV from the 552 tested profiles on the left to inspect its hardware notes, customize which bloatware packages get disabled with <span className="font-mono">pm disable-user</span>, and generate your exact local ADB commands.
            </p>
          </div>
        ) : loadingDetail ? (
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-8 space-y-4">
            <div className="h-6 w-2/3 bg-white/[0.06] rounded animate-pulse" />
            <div className="h-20 w-full bg-white/[0.04] rounded animate-pulse" />
            <div className="h-64 w-full bg-white/[0.04] rounded animate-pulse" />
          </div>
        ) : (
          <>
            {/* Model Header & Hardware Notes */}
            <section className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-neutral-400">
                    {selectedModel.brand} · {selectedModel.os || 'Android TV'}
                  </div>
                  <h2 className="font-display text-xl font-medium text-white mt-0.5">
                    {selectedModel.tv}
                  </h2>
                </div>
                <div className="font-mono text-xs text-neutral-300 tabular-nums">
                  {selectedPackages.size} / {selectedModel.packages.length} selected to disable
                </div>
              </div>

              {selectedModel.notes && (
                <div className="rounded-lg bg-amber-500/[0.07] border border-amber-500/20 p-3 flex items-start gap-2.5 text-xs text-amber-200/90 leading-relaxed">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{selectedModel.notes}</span>
                </div>
              )}

              {/* Quick Keep Toggles */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] text-neutral-400 mr-1">
                  Quick keep:
                </span>
                <button
                  type="button"
                  onClick={() => applySafetyKeep(/mediashell|chromecast/i, true)}
                  className="px-2.5 py-1 rounded-md bg-white/[0.05] hover:bg-white/[0.10] border border-white/10 text-[11px] text-neutral-200"
                >
                  Keep Chromecast
                </button>
                <button
                  type="button"
                  onClick={() => applySafetyKeep(/katniss|assistant|alexa/i, true)}
                  className="px-2.5 py-1 rounded-md bg-white/[0.05] hover:bg-white/[0.10] border border-white/10 text-[11px] text-neutral-200"
                >
                  Keep Voice Assistant
                </button>
                <button
                  type="button"
                  onClick={() => applySafetyKeep(/ota|update/i, true)}
                  className="px-2.5 py-1 rounded-md bg-white/[0.05] hover:bg-white/[0.10] border border-white/10 text-[11px] text-neutral-200"
                >
                  Keep Firmware Updates
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangePackages(new Set(selectedModel.packages.map((p) => p.pkg)))
                  }
                  className="px-2.5 py-1 rounded-md bg-white/[0.05] hover:bg-white/[0.10] border border-white/10 text-[11px] text-neutral-200"
                >
                  Select All
                </button>
              </div>
            </section>

            {/* Package List */}
            <section className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-white">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Packages disabled via pm disable-user (nothing uninstalled)</span>
                </div>
                <button
                  type="button"
                  onClick={downloadDebloat}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-neutral-950 text-xs font-medium hover:bg-neutral-200"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download debloat.txt</span>
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-white/[0.06] border border-white/[0.07] rounded-lg bg-black/40">
                {selectedModel.packages.map((item) => {
                  const checked = selectedPackages.has(item.pkg);
                  return (
                    <label
                      key={item.pkg}
                      className="flex items-center justify-between gap-3 px-3 py-2 hover:bg-white/[0.03] cursor-pointer text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePackage(item.pkg)}
                          className="accent-white rounded"
                        />
                        <span
                          className={`font-mono truncate ${
                            checked ? 'text-neutral-200' : 'text-neutral-500 line-through'
                          }`}
                        >
                          {item.pkg}
                        </span>
                      </div>
                      {item.note && (
                        <span className="text-[11px] text-neutral-500 truncate max-w-[200px]">
                          {item.note}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Generated Local ADB Commands */}
            <section className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-medium text-white">
                    Local Terminal Commands
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Run on a computer on the same Wi-Fi network as your TV
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={tvIp}
                    onChange={(e) => onChangeTvIp(e.target.value)}
                    placeholder="TV IP (e.g. 192.168.1.50)"
                    className="w-40 px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 font-mono text-xs text-white focus:outline-none focus:border-white/35"
                  />
                  <button
                    type="button"
                    onClick={() => copyText('cmds', quickCommands)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-xs text-white"
                  >
                    {copiedKey === 'cmds' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedKey === 'cmds' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <pre className="overflow-x-auto rounded-lg bg-black/60 border border-white/[0.07] p-3 font-mono text-[11px] leading-relaxed text-neutral-300">
                {quickCommands}
              </pre>
            </section>
          </>
        )}
      </div>
    </div>
  );
};
