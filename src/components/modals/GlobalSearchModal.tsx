import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { SEARCH_INDEX } from '../../data/defaults';
import { SearchIndexItem } from '../../types/moduboard';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (item: SearchIndexItem) => void;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  onSelect,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const results = useMemo(() => {
    const clean = normalizeText(query.trim());
    if (!clean) return SEARCH_INDEX.slice(0, 12);
    return SEARCH_INDEX.filter((item) => {
      const hay = normalizeText(
        `${item.title} ${item.subtitle} ${item.breadcrumb} ${item.keywords.join(' ')}`,
      );
      return clean.split(/\s+/).every((part) => hay.includes(part));
    });
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-start justify-center p-3 sm:p-6 pt-safe"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl mt-2 rounded-3xl bg-[#FAFAFA] dark:bg-[#262626] border border-[#E2E8F0] dark:border-[#3A3A3A] overflow-hidden shadow-xl flex flex-col max-h-[82vh]"
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-2.5 px-4 py-3 bg-white dark:bg-[#2C2C2C] border-b border-[#E2E8F0] dark:border-[#3A3A3A]">
          <Search className="w-4 h-4 text-[#3584E4] dark:text-[#62A0EA] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar telas, módulos, temas ou ajustes avançados..."
            className="flex-1 bg-transparent text-[14.5px] text-[#1E1E1E] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar busca"
              className="w-7 h-7 rounded-full hover:bg-[#F1F5F9] dark:hover:bg-[#3A3A3A] flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5 text-[#64748B]" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-full text-[12px] font-semibold text-[#64748B] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#3A3A3A] cursor-pointer"
          >
            Fechar
          </button>
        </div>

        {/* Instant Results List */}
        <div className="overflow-y-auto p-2.5 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <div className="text-[14px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6]">
                Nenhum ajuste encontrado
              </div>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#9CA3AF]">
                Tente buscar por "QWERTY", "AMOLED", "IA", "HeliBoard" ou "Glide".
              </p>
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl hover:bg-white dark:hover:bg-[#323232] transition-colors text-left cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#3584E4] dark:text-[#62A0EA]">
                    {item.isAdvanced && <SlidersHorizontal className="w-3 h-3" />}
                    <span>{item.breadcrumb}</span>
                  </div>
                  <div className="text-[14px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6] truncate mt-0.5">
                    {item.title}
                  </div>
                  <div className="text-[12px] text-[#64748B] dark:text-[#9CA3AF] truncate">
                    {item.subtitle}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
