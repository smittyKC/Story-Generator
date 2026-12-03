import React, { useEffect, useMemo, useState } from 'react';
import { X, Search, Check } from 'lucide-react';
import type { DeckDefinition, NameGender } from '../data/resourceCatalog';
import type { ResourceItem } from '../data/storyStarters';

interface MasterListModalProps {
  definition: DeckDefinition | null;
  currentItemId: string | null;
  currentValue: string | null;
  onSelect: (item: ResourceItem, gender?: NameGender) => void;
  onClose: () => void;
}

export function MasterListModal({
  definition,
  currentItemId,
  currentValue,
  onSelect,
  onClose
}: MasterListModalProps) {
  const [query, setQuery] = useState('');
  const [subgroupFilter, setSubgroupFilter] = useState<string>('All');

  useEffect(() => {
    setQuery('');
    setSubgroupFilter('All');
  }, [definition?.id]);

  useEffect(() => {
    if (!definition) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [definition, onClose]);

  const subgroups = useMemo(() => {
    if (!definition) return [];
    const set = new Set<string>();
    for (const item of definition.items) {
      if (item.subgroup) set.add(item.subgroup);
    }
    return Array.from(set);
  }, [definition]);

  const filteredItems = useMemo(() => {
    if (!definition) return [];
    const q = query.trim().toLowerCase();
    return definition.items.filter((item) => {
      if (subgroupFilter === 'Added Only' && item.source !== 'added') return false;
      if (subgroupFilter === 'Original Resource' && item.source !== 'pdf') return false;
      if (
        subgroupFilter !== 'All' &&
        subgroupFilter !== 'Added Only' &&
        subgroupFilter !== 'Original Resource' &&
        item.subgroup !== subgroupFilter
      ) {
        return false;
      }
      if (q && !item.text.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [definition, query, subgroupFilter]);

  if (!definition) return null;

  const hasAddedItems = definition.items.some((i) => i.source === 'added');
  const hasPdfItems = definition.items.some((i) => i.source === 'pdf');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="master-list-title"
      data-testid="master-list-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      {/* Modal shell: sticky/fixed header with always-visible X, only inner body scrolls */}
      <div
        className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-[#FCFBF7] text-stone-900 shadow-2xl border border-stone-300 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Header — X button always visible regardless of scroll */}
        <div className="shrink-0 bg-[#1B1D23] text-[#F5F3EE] px-5 py-4 border-b border-stone-700">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
                Master List · {definition.items.length} Possibilities
              </p>
              <h2 id="master-list-title" className="font-display text-xl font-bold text-white mt-0.5">
                {definition.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close master list"
              data-testid="close-master-list"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-600 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search & filters */}
          <div className="mt-3 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${definition.title.toLowerCase()}...`}
                className="w-full rounded-lg bg-zinc-900 border border-zinc-700 pl-9 pr-3 py-2 text-sm text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            {(subgroups.length > 0 || (hasAddedItems && hasPdfItems)) && (
              <div className="flex flex-wrap items-center gap-1.5">
                {['All', ...subgroups, ...(hasAddedItems && hasPdfItems ? ['Original Resource', 'Added Only'] : [])].map(
                  (filterLabel) => (
                    <button
                      key={filterLabel}
                      type="button"
                      onClick={() => setSubgroupFilter(filterLabel)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        subgroupFilter === filterLabel
                          ? 'bg-amber-400 text-stone-950 font-semibold'
                          : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                      }`}
                    >
                      {filterLabel}
                    </button>
                  )
                )}
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Body */}
        <div
          data-testid="master-list-scroll-body"
          className="flex-1 overflow-y-auto px-4 py-3 divide-y divide-stone-200/80"
        >
          {filteredItems.length === 0 ? (
            <p className="py-10 text-center text-sm text-stone-500">
              No items match “{query}”.
            </p>
          ) : (
            filteredItems.map((item, index) => {
              const isSelected =
                (currentItemId && item.id === currentItemId) ||
                (!currentItemId && currentValue === item.text);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    const inferredGender = definition.isNameGenerator
                      ? (item.subgroup?.toLowerCase() as NameGender | undefined)
                      : undefined;
                    onSelect(item, inferredGender);
                    onClose();
                  }}
                  className={`w-full text-left px-3 py-2.5 flex items-center justify-between gap-3 rounded-lg transition-colors ${
                    isSelected
                      ? 'bg-emerald-50 text-emerald-950 font-semibold'
                      : 'hover:bg-stone-100 text-stone-800'
                  }`}
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono text-xs text-stone-400 tabular-nums shrink-0">
                      {index + 1}.
                    </span>
                    <span className="text-sm leading-snug">{item.text}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs text-stone-500">
                    {item.subgroup && <span>{item.subgroup}</span>}
                    {item.source === 'added' && !definition.isNameGenerator && (
                      <span className="text-amber-700 font-medium">Added</span>
                    )}
                    {isSelected && <Check className="w-4 h-4 text-emerald-700" />}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
