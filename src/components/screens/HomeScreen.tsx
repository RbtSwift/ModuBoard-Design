import React from 'react';
import {
  CheckCircle2,
  Keyboard,
  Monitor,
  Moon,
  Palette,
  Sparkles,
  Sun,
  AlertCircle,
} from 'lucide-react';
import { CATEGORIES_META, PRESET_THEMES } from '../../data/defaults';
import { AppearanceMode, CategoryId, ModuBoardState } from '../../types/moduboard';
import { AdwCard, AdwPillButton } from '../ui/AdwControls';
import { getCategoryIcon, KeyboardHeroIllustration } from '../ui/ModuBoardVisuals';

interface HomeScreenProps {
  state: ModuBoardState;
  isDark: boolean;
  onToggleSystemActive: () => void;
  onChangeAppearance: (mode: AppearanceMode) => void;
  onOpenKeyboardTest: () => void;
  onOpenThemeStudio: () => void;
  onOpenCategory: (id: CategoryId) => void;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  state,
  isDark,
  onToggleSystemActive,
  onChangeAppearance,
  onOpenKeyboardTest,
  onOpenThemeStudio,
  onOpenCategory,
}) => {
  const activeLang =
    state.languages.find((l) => l.code === state.activeLanguageCode) ??
    state.languages[0];
  const allThemes = [...PRESET_THEMES, ...state.customThemes];
  const activeTheme =
    allThemes.find((t) => t.id === state.activeThemeId) ?? PRESET_THEMES[0];

  const enabledLanguagesCount = state.languages.filter((l) => l.enabled).length;
  const enabledToolbarCount = state.toolbarKeys.filter((k) => k.enabled).length;

  const categorySubtitles: Record<CategoryId, string> = {
    languages: `${enabledLanguagesCount} ativos · ${activeLang.layout}`,
    keyboard_layout: `Altura ${state.keyboardHeight}% · ${state.numberRowEnabled ? 'Linha num.' : 'Compacto'}`,
    typing_correction: state.autoCorrect
      ? `Correção ${state.autoCorrectConfidence.toLowerCase()}`
      : 'Correção pausada',
    appearance_themes: activeTheme.name,
    emojis: state.dedicatedEmojiKey ? `Tecla ativa · ${state.emojiSkinTone}` : 'Painel nativo',
    top_bar: state.hideTopBarGlobally ? 'Oculta globalmente' : `${enabledToolbarCount} teclas ativas`,
    dictionaries_backup: `${state.personalDictionary.length} palavras · ${state.dictionaries.length} .dict`,
    system_about: 'v1.0.0 · GPLv3',
  };

  return (
    <div className="space-y-3.5">
      {/* Card Hero de Status (Layout ModuDock) */}
      <AdwCard className="p-4 sm:p-5 rounded-3xl">
        {/* Top Row: Title + Toggleable System Status Pill */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[17px] font-bold tracking-tight text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
              ModuBoard
            </h1>
          </div>

          <button
            type="button"
            onClick={onToggleSystemActive}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-all duration-150 active:scale-[0.97] cursor-pointer whitespace-nowrap shrink-0 ${
              state.systemActive
                ? 'bg-[#26A269]/12 dark:bg-[#26A269]/22 text-[#1D7A4F] dark:text-[#8FF0A4]'
                : 'bg-[#E66100]/14 dark:bg-[#E66100]/22 text-[#B54B00] dark:text-[#FFBE6F]'
            }`}
          >
            {state.systemActive ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{state.systemActive ? 'Ativo no Sistema' : 'Ativar agora'}</span>
          </button>
        </div>

        {/* Center Illustration + Active Language & Layout */}
        <div className="flex flex-col items-center text-center py-4 sm:py-5">
          <KeyboardHeroIllustration
            isDark={isDark}
            aiEnabled={state.modules.ai_assistant.enabled}
            accentColor={activeTheme.colors.accent}
          />

          <div className="mt-3.5 flex flex-col items-center gap-1">
            <div className="text-[14.5px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6]">
              {activeLang.name} <span className="text-[#94A3B8] mx-1">·</span>{' '}
              <span className="text-[#3584E4] dark:text-[#62A0EA]">{activeLang.layout}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-[12px] text-[#64748B] dark:text-[#9CA3AF]">
              <Sparkles className="w-3.5 h-3.5 text-[#3584E4] dark:text-[#62A0EA]" />
              <span>
                Slot Superior de IA{' '}
                {state.modules.ai_assistant.enabled
                  ? `pronto (${state.modules.ai_assistant.provider})`
                  : 'desativado'}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Divider + Test Keyboard CTA & 3-Option Appearance Switcher */}
        <div className="pt-3.5 border-t border-[#F1F5F9] dark:border-[#363636] flex flex-wrap items-center justify-between gap-3">
          <AdwPillButton
            variant="primary"
            onClick={onOpenKeyboardTest}
            className="shadow-xs"
          >
            <Keyboard className="w-4 h-4" />
            <span>Testar Teclado</span>
          </AdwPillButton>

          <div
            className="inline-flex items-center rounded-full bg-[#F1F5F9] dark:bg-[#323232] p-1 gap-0.5"
            role="radiogroup"
            aria-label="Aparência rápida"
          >
            {(
              [
                { id: 'system', label: 'Sistema', icon: Monitor },
                { id: 'light', label: 'Claro', icon: Sun },
                { id: 'dark', label: 'Escuro', icon: Moon },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const selected = state.appearanceMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChangeAppearance(opt.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-white dark:bg-[#444444] text-[#1E1E1E] dark:text-[#F3F4F6] shadow-xs'
                      : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#1E1E1E] dark:hover:text-[#F3F4F6]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </AdwCard>

      {/* Faixa de Ação Rápida (Quick Bar estilo ModuDock) */}
      <AdwCard className="px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#3584E4]/12 dark:bg-[#62A0EA]/20 flex items-center justify-center shrink-0">
            <Palette className="w-[18px] h-[18px] text-[#1C71D8] dark:text-[#99C1F1]" />
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
              Estúdio de Temas (.modutheme)
            </div>
            <div className="text-[12px] text-[#64748B] dark:text-[#9CA3AF] truncate">
              Tema atual: {activeTheme.name}
            </div>
          </div>
        </div>
        <AdwPillButton variant="outline" size="sm" onClick={onOpenThemeStudio}>
          Personalizar
        </AdwPillButton>
      </AdwCard>

      {/* Grade de 2 Colunas — As 8 Categorias de Configuração (ModuDock Style) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {CATEGORIES_META.map((cat) => {
          const textColor = isDark ? cat.accentTextDark : cat.accentTextLight;
          const bgColor = hexToRgba(cat.accent, isDark ? 0.15 : 0.08);
          const borderColor = hexToRgba(cat.accent, isDark ? 0.26 : 0.22);

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onOpenCategory(cat.id)}
              style={{
                backgroundColor: bgColor,
                borderColor,
              }}
              className="relative h-[112px] rounded-[18px] border p-3.5 text-left overflow-hidden transition-transform duration-150 active:scale-[0.98] hover:brightness-[0.98] dark:hover:brightness-110 cursor-pointer flex flex-col justify-between group"
            >
              <div className="relative z-10 pr-2">
                <div
                  style={{ color: textColor }}
                  className="text-[14px] font-semibold leading-tight line-clamp-2"
                >
                  {cat.title}
                </div>
                <div className="text-[11.5px] font-medium text-[#64748B] dark:text-[#CBD5E1]/80 mt-1 truncate">
                  {categorySubtitles[cat.id]}
                </div>
              </div>

              {/* Large semi-transparent decorative icon in bottom-right corner (ModuDock signature) */}
              <div
                style={{ color: textColor }}
                className="pointer-events-none absolute -right-2.5 -bottom-2.5 opacity-[0.18] dark:opacity-[0.22] transition-transform duration-200 group-hover:scale-105"
                aria-hidden="true"
              >
                {getCategoryIcon(cat.id, 'w-16 h-16 stroke-[1.6]')}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
