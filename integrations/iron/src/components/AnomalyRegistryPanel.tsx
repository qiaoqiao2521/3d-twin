/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { Check, Copy, Eye, Radio, Search, Sparkles, Tag, X } from 'lucide-react';
import type { CybertronCharacterId } from '../forge/forgeCharacters';
import {
  type AnomalyRegistryTabId,
  CTHULHU_ANOMALY_REGISTRY,
  HORROR_ANOMALY_REGISTRY,
  PARADOX_ANOMALY_REGISTRY,
  RECENT_ANIMAL_ANOMALY_REGISTRY,
  filterAnomalyRegistry,
  getAnomalyRegistryByTab,
} from '../forge/anomalyRegistry';

interface AnomalyRegistryPanelProps {
  open: boolean;
  characterId: CybertronCharacterId;
  onSelectCharacter: (charId: CybertronCharacterId) => void;
  onClose: () => void;
}

export function AnomalyRegistryPanel({
  open,
  characterId,
  onSelectCharacter,
  onClose,
}: AnomalyRegistryPanelProps) {
  const [activeTab, setActiveTab] = useState<AnomalyRegistryTabId>('animals');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleEntries = useMemo(() => {
    const source = getAnomalyRegistryByTab(activeTab);
    return filterAnomalyRegistry(source, searchQuery);
  }, [activeTab, searchQuery]);

  if (!open) return null;

  const isAnimalTab = activeTab === 'animals';
  const isHorrorTab = activeTab === 'horror';

  const headerBadge = isAnimalTab
    ? 'BIO-DYNAMIC'
    : isHorrorTab
      ? 'HORROR-STILL'
      : 'STILL-IDLE';

  const headerBadgeClass = isAnimalTab
    ? 'bg-lime-500/15 border-lime-400/40 text-lime-200'
    : isHorrorTab
      ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
      : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200';

  const searchPlaceholder = isAnimalTab
    ? '检索动物 ID (如 b_cheetah) 或分类标签 (猫科/鳄目)...'
    : isHorrorTab
      ? '检索恐怖体 ID (如 h_spider_bridge) 或恐怖特征...'
      : '检索程序 ID (如 c_hastur) 或反逻辑特征...';

  const handleCopyProceduralId = (id: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(id).catch(() => {
        // Clipboard permission optional inside embedded iframes
      });
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1500);
  };

  return (
    <aside
      data-testid="anomaly-registry-panel"
      aria-label="Anomaly Registry"
      className={`pointer-events-auto fixed left-2.5 md:left-3.5 top-[132px] bottom-[190px] z-30 w-[348px] max-w-[calc(100vw-20px)] flex flex-col rounded-lg bg-[#050a14]/94 border shadow-[0_18px_48px_rgba(0,0,0,0.72)] backdrop-blur-md overflow-hidden ${
        isHorrorTab
          ? 'border-rose-500/50'
          : isAnimalTab
            ? 'border-lime-500/45'
            : 'border-emerald-500/40'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 px-3 py-2.5 border-b border-slate-800/90 bg-[#07111e]/95">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Eye
              className={`w-3.5 h-3.5 shrink-0 ${
                isHorrorTab ? 'text-rose-400' : isAnimalTab ? 'text-lime-400' : 'text-emerald-400'
              }`}
            />
            <h2
              className={`font-display text-xs font-bold tracking-wider uppercase ${
                isHorrorTab ? 'text-rose-300' : isAnimalTab ? 'text-lime-300' : 'text-emerald-300'
              }`}
            >
              Anomaly Registry
            </h2>
            <span
              className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${headerBadgeClass}`}
            >
              {headerBadge}
            </span>
          </div>
          <p className="mt-0.5 text-[10.5px] text-slate-400 leading-snug">
            {isAnimalTab
              ? '最近生成 5 尊仿生动物档案 · 程序 ID 与生物学分类标签快速检索'
              : isHorrorTab
                ? '恐怖禁区 5 尊噩梦实体 · 暗渊静滞观测与惊悚动作直达'
                : '异常实体档案馆 · 静滞观测 · 反逻辑特征与程序化 ID 快速检索'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Anomaly Registry"
          data-testid="anomaly-registry-close"
          className="rounded p-1 text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 4-Category Archive Switcher */}
      <div
        role="tablist"
        aria-label="Anomaly Registry Archives"
        className="grid grid-cols-2 gap-1 px-2.5 pt-2 pb-1.5 border-b border-slate-800/80 bg-[#040812]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'animals'}
          data-testid="anomaly-tab-animals"
          onClick={() => setActiveTab('animals')}
          className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'animals'
              ? 'bg-lime-500/20 text-lime-200 border border-lime-400/65'
              : 'bg-slate-900/70 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          🐾 荒野五兽 ({RECENT_ANIMAL_ANOMALY_REGISTRY.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'horror'}
          data-testid="anomaly-tab-horror"
          onClick={() => setActiveTab('horror')}
          className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'horror'
              ? 'bg-rose-500/20 text-rose-200 border border-rose-400/65'
              : 'bg-slate-900/70 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          🩸 恐怖禁区 ({HORROR_ANOMALY_REGISTRY.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'cthulhu'}
          data-testid="anomaly-tab-cthulhu"
          onClick={() => setActiveTab('cthulhu')}
          className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'cthulhu'
              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/60'
              : 'bg-slate-900/70 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          🐙 克苏鲁古神 ({CTHULHU_ANOMALY_REGISTRY.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'paradox'}
          data-testid="anomaly-tab-paradox"
          onClick={() => setActiveTab('paradox')}
          className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'paradox'
              ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/60'
              : 'bg-slate-900/70 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          🌀 零号悖论 ({PARADOX_ANOMALY_REGISTRY.length})
        </button>
      </div>

      {/* Quick Retrieval Search */}
      <div className="px-2.5 py-2 border-b border-slate-800/75 bg-[#050912]">
        <label htmlFor="anomaly-registry-search" className="sr-only">
          Search Anomaly Registry by procedural ID, classification tag, or trait
        </label>
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2 pointer-events-none" />
          <input
            id="anomaly-registry-search"
            data-testid="anomaly-registry-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded bg-slate-950/90 border border-slate-800 focus:border-emerald-400/60 focus:outline-none pl-7 pr-7 py-1 text-[11px] text-slate-100 placeholder:text-slate-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-1.5 rounded p-0.5 text-slate-500 hover:text-slate-200"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Registry List */}
      <div
        role="list"
        aria-label="Registered Anomalies"
        className="flex-1 overflow-y-auto px-2.5 py-2 space-y-2"
      >
        {visibleEntries.length === 0 ? (
          <div className="rounded border border-slate-800 bg-slate-950/70 px-3 py-6 text-center text-[11px] text-slate-400">
            未检索到匹配的实体档案记录
          </div>
        ) : (
          visibleEntries.map((entry) => {
            const isActive = characterId === entry.proceduralId;
            const isCopied = copiedId === entry.proceduralId;
            const activeCardClass = isHorrorTab
              ? 'bg-rose-950/35 border-rose-400/70 shadow-[0_0_16px_rgba(244,63,94,0.2)]'
              : isAnimalTab
                ? 'bg-lime-950/30 border-lime-400/70 shadow-[0_0_16px_rgba(163,230,53,0.16)]'
                : 'bg-emerald-950/35 border-emerald-400/70 shadow-[0_0_16px_rgba(16,185,129,0.16)]';

            const tagPillClass = isHorrorTab
              ? 'bg-rose-950/75 border-rose-500/45 text-rose-200'
              : isAnimalTab
                ? 'bg-lime-950/70 border-lime-500/45 text-lime-200'
                : 'bg-slate-900/90 border-slate-700/70 text-slate-200';

            const traitHeading = isAnimalTab
              ? '仿生解剖特征：'
              : isHorrorTab
                ? '极恐异象特征：'
                : '反逻辑特征：';

            const traitHeadingClass = isHorrorTab
              ? 'text-rose-300/95'
              : isAnimalTab
                ? 'text-lime-300/95'
                : 'text-emerald-300/95';

            const cadenceHeading = isAnimalTab
              ? '仿生步态律动：'
              : isHorrorTab
                ? '惊悚待机动作：'
                : '诡异律动：';

            return (
              <article
                key={entry.proceduralId}
                role="listitem"
                data-testid={`anomaly-item-${entry.proceduralId}`}
                className={`rounded-md border p-2.5 transition-colors ${
                  isActive
                    ? activeCardClass
                    : 'bg-[#08101d]/90 border-slate-800/90 hover:border-slate-600/90'
                }`}
              >
                {/* Top Meta Row: Archive Code + Monospace Procedural ID + Copy */}
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: entry.accentHex }}
                    />
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">
                      {entry.archiveCode}
                    </span>
                    <code
                      data-testid={`anomaly-id-${entry.proceduralId}`}
                      className="rounded bg-slate-950 border border-slate-700/80 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-amber-300 truncate"
                    >
                      {entry.proceduralId}
                    </code>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyProceduralId(entry.proceduralId)}
                    aria-label={`Copy procedural ID ${entry.proceduralId}`}
                    title={`复制程序 ID: ${entry.proceduralId}`}
                    className="flex items-center gap-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700/75 px-1.5 py-0.5 text-[10px] text-slate-300 hover:text-white transition-colors shrink-0"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-2.5 h-2.5 text-emerald-400" />
                        <span className="text-emerald-300">已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-2.5 h-2.5" />
                        <span>ID</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Entity Title */}
                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                  <h3 className="text-[12px] font-bold text-slate-100 leading-tight">
                    {entry.name}
                  </h3>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    {entry.shortTitle}
                  </span>
                </div>

                {/* Animal / Horror Classification Tags */}
                {entry.classificationTags && entry.classificationTags.length > 0 && (
                  <div
                    data-testid={`anomaly-tags-${entry.proceduralId}`}
                    aria-label="Classification Tags"
                    className="mt-1.5 flex flex-wrap items-center gap-1"
                  >
                    <Tag
                      className={`w-2.5 h-2.5 shrink-0 ${
                        isHorrorTab ? 'text-rose-400' : 'text-lime-400'
                      }`}
                    />
                    {entry.classificationTags.map((tag) => (
                      <span
                        key={tag}
                        className={`rounded border px-1.5 py-0.5 text-[9.5px] font-semibold leading-none ${tagPillClass}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Trait Description */}
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                  <span className={`font-semibold ${traitHeadingClass}`}>{traitHeading}</span>
                  {entry.antiLogicalTrait}
                </p>

                {/* Cadence Row */}
                <div
                  className={`mt-1.5 flex items-start gap-1 rounded bg-slate-950/85 border px-2 py-1 text-[10px] ${
                    isHorrorTab
                      ? 'border-rose-900/70 text-rose-200/95'
                      : 'border-slate-800/90 text-cyan-200/95'
                  }`}
                >
                  <Radio
                    className={`w-3 h-3 mt-0.5 shrink-0 ${
                      isHorrorTab ? 'text-rose-400' : 'text-cyan-400'
                    }`}
                  />
                  <span className="leading-snug">
                    <span className="text-slate-400">{cadenceHeading}</span>
                    {entry.uncannyIdleCadence}
                  </span>
                </div>

                {/* Footer: Form Inversion + Instant Retrieve Button */}
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-slate-400 truncate" title={entry.formInversion}>
                    {entry.formInversion}
                  </span>
                  <button
                    type="button"
                    data-testid={`anomaly-retrieve-${entry.proceduralId}`}
                    onClick={() => onSelectCharacter(entry.proceduralId)}
                    className={`flex items-center gap-1 rounded px-2 py-0.5 text-[10.5px] font-semibold transition-colors shrink-0 ${
                      isActive
                        ? isHorrorTab
                          ? 'bg-rose-500 text-white'
                          : isAnimalTab
                            ? 'bg-lime-400 text-slate-950'
                            : 'bg-emerald-400 text-slate-950'
                        : isHorrorTab
                          ? 'bg-slate-800 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-500/50'
                          : isAnimalTab
                            ? 'bg-slate-800 hover:bg-lime-400 text-lime-200 hover:text-slate-950 border border-lime-500/45'
                            : 'bg-slate-800 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-500/45'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{isActive ? '观测中' : '调取实体'}</span>
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Footer note */}
      <div className="px-3 py-1.5 border-t border-slate-800/85 bg-[#040812] text-[10px] text-slate-400 flex items-center justify-between">
        <span>
          {isAnimalTab
            ? '动态仿生步态 · 荒野五兽分类档案'
            : isHorrorTab
              ? '暗渊静滞观测室 · 极恐待机动作'
              : '静滞观测室 · 零位移 / 零公路'}
        </span>
        <span
          className={`font-mono ${
            isHorrorTab ? 'text-rose-300/90' : isAnimalTab ? 'text-lime-300/90' : 'text-emerald-300/90'
          }`}
        >
          {visibleEntries.length} / 5 条档案
        </span>
      </div>
    </aside>
  );
}
