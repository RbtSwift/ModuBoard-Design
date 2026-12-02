import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Save, Upload } from 'lucide-react';
import { PRESET_THEMES } from '../../data/defaults';
import {
  CustomThemeColors,
  ModuBoardState,
  SavedTheme,
} from '../../types/moduboard';
import { AdwCard, AdwPillButton, AdwSegmented, AdwSheet } from '../ui/AdwControls';

interface ThemeStudioModalProps {
  open: boolean;
  onClose: () => void;
  state: ModuBoardState;
  onSaveTheme: (theme: SavedTheme) => void;
  onNotify: (msg: string) => void;
}

type ColorFilterTab = 'main' | 'more' | 'all';

interface ColorTokenDef {
  key: keyof CustomThemeColors;
  label: string;
  group: 'main' | 'more';
}

const COLOR_TOKENS: ColorTokenDef[] = [
  { key: 'keyboardBg', label: 'Fundo do teclado', group: 'main' },
  { key: 'keyBg', label: 'Fundo das teclas', group: 'main' },
  { key: 'functionalKeyBg', label: 'Fundo das teclas funcionais', group: 'main' },
  { key: 'spacebarBg', label: 'Fundo da barra de espaço', group: 'more' },
  { key: 'keyText', label: 'Texto das teclas', group: 'main' },
  { key: 'hintText', label: 'Texto das dicas', group: 'more' },
  { key: 'suggestionText', label: 'Texto das sugestões', group: 'more' },
  { key: 'spacebarText', label: 'Texto da barra de espaço', group: 'more' },
  { key: 'accent', label: 'Cor de destaque (Accent)', group: 'main' },
  { key: 'gestureTrail', label: 'Cor da trilha de gestos', group: 'more' },
];

export const ThemeStudioModal: React.FC<ThemeStudioModalProps> = ({
  open,
  onClose,
  state,
  onSaveTheme,
  onNotify,
}) => {
  const allThemes = [...PRESET_THEMES, ...state.customThemes];
  const currentActive =
    allThemes.find((t) => t.id === state.activeThemeId) ?? PRESET_THEMES[0];

  const [themeName, setThemeName] = useState(`${currentActive.name} Custom`);
  const [colors, setColors] = useState<CustomThemeColors>(currentActive.colors);
  const [filterTab, setFilterTab] = useState<ColorFilterTab>('main');
  const [importOpen, setImportOpen] = useState(false);
  const [importJson, setImportJson] = useState('');

  useEffect(() => {
    if (open) {
      const active =
        [...PRESET_THEMES, ...state.customThemes].find(
          (t) => t.id === state.activeThemeId,
        ) ?? PRESET_THEMES[0];
      setThemeName(
        active.preset ? `${active.name} Custom` : active.name,
      );
      setColors({ ...active.colors });
    }
  }, [open, state.activeThemeId, state.customThemes]);

  const visibleTokens = COLOR_TOKENS.filter((token) => {
    if (filterTab === 'all') return true;
    return token.group === filterTab;
  });

  const buildPayload = () =>
    JSON.stringify(
      {
        format: 'modutheme',
        version: 1,
        name: themeName.trim() || 'Meu Tema',
        colors,
      },
      null,
      2,
    );

  const handleExport = () => {
    const blob = new Blob([buildPayload()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(themeName.trim() || 'tema').toLowerCase().replace(/\s+/g, '-')}.modutheme`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Arquivo .modutheme exportado');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPayload());
      onNotify('Tema copiado para a área de transferência');
    } catch {
      onNotify('Código .modutheme pronto para compartilhamento');
    }
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importJson);
      if (!parsed.colors) throw new Error('Formato inválido');
      setThemeName(parsed.name || 'Tema Importado');
      setColors((prev) => ({ ...prev, ...parsed.colors }));
      setImportOpen(false);
      setImportJson('');
      onNotify('Arquivo .modutheme importado para o estúdio');
    } catch {
      onNotify('JSON .modutheme inválido — verifique o conteúdo');
    }
  };

  const handleSaveAndApply = () => {
    const newTheme: SavedTheme = {
      id: `custom_${Date.now()}`,
      name: themeName.trim() || 'Meu Tema',
      colors: { ...colors },
    };
    onSaveTheme(newTheme);
    onNotify(`Tema "${newTheme.name}" salvo e aplicado`);
    onClose();
  };

  return (
    <AdwSheet
      open={open}
      onClose={onClose}
      title="Estúdio de Temas (.modutheme)"
      subtitle="Personalize cada superfície e teste ao vivo no teclado"
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Live Mini-Keyboard Preview */}
        <div
          style={{ backgroundColor: colors.keyboardBg }}
          className="rounded-2xl p-3 border border-black/10 dark:border-white/10 space-y-2 transition-colors"
        >
          {/* Suggestions strip */}
          <div className="flex items-center justify-around py-1 text-[11.5px] font-medium">
            <span style={{ color: colors.suggestionText, opacity: 0.72 }}>
              ModuBoard
            </span>
            <span style={{ color: colors.accent }} className="font-bold">
              GNOME
            </span>
            <span style={{ color: colors.suggestionText, opacity: 0.72 }}>
              Adwaita
            </span>
          </div>

          {/* Key row 1 with hints & gesture trail preview */}
          <div className="relative">
            <div className="grid grid-cols-10 gap-1">
              {['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map((letter, idx) => (
                <div
                  key={letter}
                  style={{
                    backgroundColor: colors.keyBg,
                    color: colors.keyText,
                    borderColor: state.keyBorders
                      ? 'rgba(128,128,128,0.22)'
                      : 'transparent',
                  }}
                  className="relative h-9 rounded-lg border flex items-center justify-center text-[13px] font-semibold select-none"
                >
                  <span
                    style={{ color: colors.hintText }}
                    className="absolute top-0.5 right-1 text-[8px] font-mono"
                  >
                    {(idx + 1) % 10}
                  </span>
                  {letter}
                </div>
              ))}
            </div>
            {/* Subtle simulated gesture trail line */}
            <svg
              viewBox="0 0 300 36"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-75"
              preserveAspectRatio="none"
            >
              <path
                d="M 45 20 Q 105 8, 150 22 T 235 16"
                fill="none"
                stroke={colors.gestureTrail}
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Bottom functional row */}
          <div className="flex items-center gap-1.5">
            <div
              style={{
                backgroundColor: colors.functionalKeyBg,
                color: colors.keyText,
              }}
              className="h-9 px-3 rounded-lg flex items-center justify-center text-[11.5px] font-semibold"
            >
              ?123
            </div>
            <div
              style={{
                backgroundColor: colors.spacebarBg,
                color: colors.spacebarText,
                borderColor: state.keyBorders
                  ? 'rgba(128,128,128,0.22)'
                  : 'transparent',
              }}
              className="h-9 flex-1 rounded-lg border flex items-center justify-center text-[11.5px] font-medium"
            >
              Português (BR)
            </div>
            <div
              style={{
                backgroundColor: colors.accent,
                color: '#FFFFFF',
              }}
              className="h-9 px-4 rounded-lg flex items-center justify-center text-[11.5px] font-semibold"
            >
              ↵
            </div>
          </div>
        </div>

        {/* Nome do tema */}
        <div className="space-y-1.5">
          <label className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
            Nome do tema
          </label>
          <input
            type="text"
            value={themeName}
            onChange={(e) => setThemeName(e.target.value)}
            placeholder="Ex.: Adwaita Rosa Noturno"
            className="w-full h-11 rounded-xl bg-white dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3.5 text-[14px] font-medium focus:outline-none focus:ring-2 focus:ring-[#FF6EA0]"
          />
        </div>

        {/* Filter Tabs */}
        <AdwSegmented<ColorFilterTab>
          value={filterTab}
          options={[
            { value: 'main', label: 'Cores principais' },
            { value: 'more', label: 'Mais cores' },
            { value: 'all', label: 'Todas as cores' },
          ]}
          onChange={setFilterTab}
        />

        {/* Color Pickers List */}
        <AdwCard className="overflow-hidden">
          {visibleTokens.map((token) => (
            <div
              key={token.key}
              className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#F1F5F9] dark:border-[#363636] last:border-b-0"
            >
              <span className="text-[13.5px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
                {token.label}
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={colors[token.key]}
                  onChange={(e) =>
                    setColors((prev) => ({
                      ...prev,
                      [token.key]: e.target.value,
                    }))
                  }
                  className="w-22 h-8 rounded-lg bg-[#F4F6F9] dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-2 font-mono text-[11.5px] uppercase text-center"
                />
                <input
                  type="color"
                  value={
                    /^#[0-9A-Fa-f]{6}$/.test(colors[token.key])
                      ? colors[token.key]
                      : '#FF6EA0'
                  }
                  onChange={(e) =>
                    setColors((prev) => ({
                      ...prev,
                      [token.key]: e.target.value.toUpperCase(),
                    }))
                  }
                  aria-label={token.label}
                  className="w-8 h-8 rounded-full border border-[#E2E8F0] dark:border-[#3A3A3A] cursor-pointer bg-transparent shrink-0"
                />
              </div>
            </div>
          ))}
        </AdwCard>

        {/* Import drawer inline */}
        {importOpen && (
          <AdwCard className="p-3.5 space-y-2.5">
            <div className="text-[12.5px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6]">
              Colar conteúdo .modutheme (JSON)
            </div>
            <textarea
              rows={4}
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              placeholder='{"name": "Meu Tema", "colors": {"keyboardBg": "#1E1E1E", ...}}'
              className="w-full rounded-xl bg-[#F4F6F9] dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] p-2.5 font-mono text-[11.5px] focus:outline-none focus:ring-2 focus:ring-[#FF6EA0]"
            />
            <div className="flex justify-end gap-2">
              <AdwPillButton
                size="sm"
                variant="secondary"
                onClick={() => setImportOpen(false)}
              >
                Cancelar
              </AdwPillButton>
              <AdwPillButton size="sm" onClick={handleImport}>
                <Check className="w-3.5 h-3.5" />
                Aplicar JSON
              </AdwPillButton>
            </div>
          </AdwCard>
        )}

        {/* Export / Import / Copy / Save Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <AdwPillButton size="sm" variant="secondary" onClick={handleExport}>
              <Download className="w-3.5 h-3.5" />
              Exportar .modutheme
            </AdwPillButton>
            <AdwPillButton
              size="sm"
              variant="secondary"
              onClick={() => setImportOpen((v) => !v)}
            >
              <Upload className="w-3.5 h-3.5" />
              Importar
            </AdwPillButton>
            <AdwPillButton size="sm" variant="outline" onClick={handleCopy}>
              <Copy className="w-3.5 h-3.5" />
              Copiar tema
            </AdwPillButton>
          </div>

          <AdwPillButton onClick={handleSaveAndApply}>
            <Save className="w-4 h-4" />
            Salvar e aplicar
          </AdwPillButton>
        </div>
      </div>
    </AdwSheet>
  );
};
