import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronRight,
  Download,
  ExternalLink,
  FileCode2,
  FolderUp,
  Github,
  Languages,
  Palette,
  Pin,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { CATEGORIES_META, PRESET_THEMES } from '../../data/defaults';
import {
  AppearanceMode,
  CategoryId,
  DictFile,
  KeyboardLayoutType,
  ModuBoardState,
  ModuleKey,
} from '../../types/moduboard';
import {
  AdwActionRow,
  AdwAdvancedAccordion,
  AdwCard,
  AdwPillButton,
  AdwSection,
  AdwSegmented,
  AdwSelectRow,
  AdwSheet,
  AdwSliderRow,
  AdwSwitch,
  AdwToggleRow,
} from '../ui/AdwControls';
import { ModuBoardLogo } from '../ui/ModuBoardVisuals';

interface CategoryDetailScreenProps {
  categoryId: CategoryId;
  state: ModuBoardState;
  forceOpenAdvanced?: boolean;
  onUpdate: (updater: (prev: ModuBoardState) => ModuBoardState) => void;
  onBack: () => void;
  onOpenModule: (key: ModuleKey) => void;
  onOpenThemeStudio: () => void;
  onOpenOnboarding: () => void;
  onNotify: (msg: string) => void;
}

const LAYOUT_OPTIONS: KeyboardLayoutType[] = [
  'QWERTY',
  'AZERTY',
  'QWERTZ',
  'Colemak',
  'Dvorak',
];

const SKIN_TONES = [
  { emoji: '✋', label: 'Padrão' },
  { emoji: '✋🏻', label: 'Claro' },
  { emoji: '✋🏼', label: 'Médio claro' },
  { emoji: '✋🏽', label: 'Médio' },
  { emoji: '✋🏾', label: 'Médio escuro' },
  { emoji: '✋🏿', label: 'Escuro' },
];

export const CategoryDetailScreen: React.FC<CategoryDetailScreenProps> = ({
  categoryId,
  state,
  forceOpenAdvanced = false,
  onUpdate,
  onBack,
  onOpenModule,
  onOpenThemeStudio,
  onOpenOnboarding,
  onNotify,
}) => {
  const meta = CATEGORIES_META.find((c) => c.id === categoryId)!;

  // Local states for modals & forms across categories
  const [newWord, setNewWord] = useState('');
  const [newWordShortcut, setNewWordShortcut] = useState('');
  const [dictLangFilter, setDictLangFilter] = useState<string>('Todos');
  const [restorePreviewOpen, setRestorePreviewOpen] = useState(false);
  const [selectedDict, setSelectedDict] = useState<DictFile | null>(null);
  const [createLayoutOpen, setCreateLayoutOpen] = useState(false);
  const [newLayoutName, setNewLayoutName] = useState('');
  const [newLayoutBase, setNewLayoutBase] = useState<KeyboardLayoutType>('QWERTY');
  const [keycodesModalOpen, setKeycodesModalOpen] = useState(false);
  const [iconsModalOpen, setIconsModalOpen] = useState(false);

  const activeLang =
    state.languages.find((l) => l.code === state.activeLanguageCode) ??
    state.languages[0];

  const moveToolbarKey = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= state.toolbarKeys.length) return;
    onUpdate((prev) => {
      const next = [...prev.toolbarKeys];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, toolbarKeys: next };
    });
  };

  const handleAddPersonalWord = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newWord.trim();
    if (!clean) return;
    onUpdate((prev) => ({
      ...prev,
      personalDictionary: [
        {
          id: `w_${Date.now()}`,
          word: clean,
          shortcut: newWordShortcut.trim() || undefined,
          language:
            dictLangFilter === 'Todos' ? prev.activeLanguageCode : dictLangFilter,
        },
        ...prev.personalDictionary,
      ],
    }));
    setNewWord('');
    setNewWordShortcut('');
    onNotify(`"${clean}" adicionada ao dicionário pessoal`);
  };

  const handleCreateCustomLayout = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newLayoutName.trim();
    if (!clean) return;
    onUpdate((prev) => ({
      ...prev,
      customLayouts: [
        ...prev.customLayouts,
        {
          id: `cl_${Date.now()}`,
          name: clean,
          base: newLayoutBase,
          rows: ['q w e r t y u i o p', 'a s d f g h j k l', 'z x c v b n m'],
        },
      ],
    }));
    setNewLayoutName('');
    setCreateLayoutOpen(false);
    onNotify(`Layout personalizado "${clean}" criado`);
  };

  const handleAddSimulatedDict = () => {
    const exists = state.dictionaries.some((d) => d.code === 'es_ES.dict');
    const newDict: DictFile = exists
      ? {
          id: `d_${Date.now()}`,
          language: 'Francês (França)',
          code: 'fr_FR.dict',
          kind: 'Adicional',
          sizeKb: 1380,
          wordsCount: 152900,
          version: '2025.04',
        }
      : {
          id: `d_${Date.now()}`,
          language: 'Espanhol (Espanha)',
          code: 'es_ES.dict',
          kind: 'Principal',
          sizeKb: 1510,
          wordsCount: 175600,
          version: '2025.04',
        };
    onUpdate((prev) => ({
      ...prev,
      dictionaries: [...prev.dictionaries, newDict],
    }));
    onNotify(`Dicionário ${newDict.code} importado`);
  };

  return (
    <div className="space-y-5">
      {/* Subscreen Header with Back Arrow */}
      <div className="flex items-center gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar"
          className="w-10 h-10 rounded-full bg-white dark:bg-[#2A2A2A] border border-[#E2E8F0] dark:border-[#3A3A3A] flex items-center justify-center hover:bg-[#F4F6F9] dark:hover:bg-[#323232] transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4 text-[#1E1E1E] dark:text-[#F3F4F6]" />
        </button>
        <div className="min-w-0">
          <h1 className="text-[19px] font-bold tracking-tight text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
            {categoryId === 'emojis' ? 'Emojis (Painel Nativo)' : meta.title}
          </h1>
          <p className="text-[12px] text-[#64748B] dark:text-[#9CA3AF]">
            Início · {meta.title}
          </p>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 1. IDIOMAS                                                        */}
      {/* ================================================================= */}
      {categoryId === 'languages' && (
        <div className="space-y-4">
          <AdwSection title="Idiomas do teclado">
            <AdwCard className="overflow-hidden">
              {state.languages.map((lang) => {
                const isActive = lang.code === state.activeLanguageCode;
                return (
                  <div
                    key={lang.code}
                    className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] last:border-b-0"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (!lang.enabled) return;
                        onUpdate((p) => ({ ...p, activeLanguageCode: lang.code }));
                        onNotify(`Idioma principal: ${lang.name}`);
                      }}
                      className="flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
                          {lang.name}
                        </span>
                        {isActive && (
                          <span className="text-[11px] font-semibold text-[#3584E4] dark:text-[#62A0EA]">
                            · Principal
                          </span>
                        )}
                      </div>
                      <div className="text-[12px] text-[#64748B] dark:text-[#9CA3AF]">
                        {lang.nativeName} · {lang.layout}
                      </div>
                    </button>
                    <AdwSwitch
                      checked={lang.enabled}
                      ariaLabel={`Ativar ${lang.name}`}
                      onChange={(checked) => {
                        const enabledCount = state.languages.filter((l) => l.enabled).length;
                        if (!checked && enabledCount <= 1) {
                          onNotify('Mantenha pelo menos um idioma ativo');
                          return;
                        }
                        onUpdate((prev) => {
                          const updated = prev.languages.map((l) =>
                            l.code === lang.code ? { ...l, enabled: checked } : l,
                          );
                          const nextActive =
                            !checked && prev.activeLanguageCode === lang.code
                              ? updated.find((l) => l.enabled)?.code ?? prev.activeLanguageCode
                              : prev.activeLanguageCode;
                          return {
                            ...prev,
                            languages: updated,
                            activeLanguageCode: nextActive,
                          };
                        });
                      }}
                    />
                  </div>
                );
              })}
            </AdwCard>
          </AdwSection>

          <AdwSection title={`Layout principal · ${activeLang.name}`}>
            <AdwCard className="p-3.5 space-y-3">
              <div className="flex flex-wrap gap-2">
                {LAYOUT_OPTIONS.map((layout) => {
                  const selected = activeLang.layout === layout;
                  return (
                    <button
                      key={layout}
                      type="button"
                      onClick={() => {
                        onUpdate((prev) => ({
                          ...prev,
                          languages: prev.languages.map((l) =>
                            l.code === activeLang.code ? { ...l, layout } : l,
                          ),
                        }));
                        onNotify(`Layout alterado para ${layout}`);
                      }}
                      className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#3584E4] dark:bg-[#62A0EA] text-white dark:text-[#101824]'
                          : 'bg-[#F1F5F9] dark:bg-[#343434] text-[#475569] dark:text-[#CBD5E1] hover:bg-[#E2E8F0] dark:hover:bg-[#3F3F3F]'
                      }`}
                    >
                      {layout}
                    </button>
                  );
                })}
              </div>
              <p className="text-[12px] text-[#64748B] dark:text-[#9CA3AF]">
                O layout selecionado é aplicado imediatamente na prévia do botão Testar Teclado.
              </p>
            </AdwCard>
          </AdwSection>

          {/* Highlighted Shortcut Card -> Módulo: Modo Multilíngue */}
          <AdwCard
            onClick={() => onOpenModule('multilingual')}
            className="p-4 bg-[#3584E4]/[0.07] dark:bg-[#62A0EA]/[0.13] border-[#3584E4]/25 dark:border-[#62A0EA]/30 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#3584E4] dark:bg-[#62A0EA] text-white dark:text-[#101824] flex items-center justify-center shrink-0">
                <Languages className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[14px] font-semibold text-[#1A5FB4] dark:text-[#99C1F1]">
                  Módulo: Modo Multilíngue
                </div>
                <div className="text-[12px] text-[#64748B] dark:text-[#CBD5E1]">
                  Idiomas simultâneos, salvar idioma por app e tecla de troca rápida
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#3584E4] dark:text-[#62A0EA] shrink-0" />
          </AdwCard>

          <AdwAdvancedAccordion forceOpen={forceOpenAdvanced}>
            <AdwToggleRow
              title="Linha numérica localizada por idioma"
              subtitle="Usa numerais nativos quando o idioma selecionado possuir escrita própria"
              checked={state.localizedNumberRowByLang}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, localizedNumberRowByLang: v }))
              }
            />
          </AdwAdvancedAccordion>
        </div>
      )}

      {/* ================================================================= */}
      {/* 2. TECLADO & LAYOUT                                               */}
      {/* ================================================================= */}
      {categoryId === 'keyboard_layout' && (
        <div className="space-y-4">
          <AdwSection title="Dimensões e resposta">
            <AdwCard className="overflow-hidden">
              <AdwSliderRow
                title="Altura do teclado"
                subtitle="Ajusta a altura vertical das linhas na janela IME"
                value={state.keyboardHeight}
                min={80}
                max={120}
                unit="%"
                onChange={(v) => onUpdate((p) => ({ ...p, keyboardHeight: v }))}
              />
              <AdwToggleRow
                title="Pop-up ao pressionar tecla"
                subtitle="Exibe prévia ampliada da letra acima do dedo ao tocar"
                checked={state.keyPopupOnPress}
                onChange={(v) => onUpdate((p) => ({ ...p, keyPopupOnPress: v }))}
              />
              <AdwSliderRow
                title="Tempo de pressão prolongada"
                subtitle="Atraso para abrir acentos e símbolos secundários"
                value={state.longPressDelayMs}
                min={150}
                max={600}
                step={10}
                unit=" ms"
                onChange={(v) => onUpdate((p) => ({ ...p, longPressDelayMs: v }))}
              />
            </AdwCard>
          </AdwSection>

          <AdwSection title="Linha numérica">
            <AdwCard className="overflow-hidden">
              <AdwToggleRow
                title="Ativar linha numérica"
                subtitle="Exibe uma fileira dedicada de 1 a 0 no topo do teclado"
                checked={state.numberRowEnabled}
                onChange={(v) => onUpdate((p) => ({ ...p, numberRowEnabled: v }))}
              />
              <AdwToggleRow
                title="Linha numérica localizada"
                checked={state.numberRowLocalized}
                disabled={!state.numberRowEnabled}
                onChange={(v) =>
                  onUpdate((p) => ({ ...p, numberRowLocalized: v }))
                }
              />
              <AdwToggleRow
                title="Dicas na linha numérica"
                subtitle="Mostra símbolos alternativos nos cantos dos números"
                checked={state.numberRowHints}
                disabled={!state.numberRowEnabled}
                onChange={(v) => onUpdate((p) => ({ ...p, numberRowHints: v }))}
              />
              <AdwToggleRow
                title="Linha numérica em símbolos"
                checked={state.numberRowInSymbols}
                disabled={!state.numberRowEnabled}
                onChange={(v) =>
                  onUpdate((p) => ({ ...p, numberRowInSymbols: v }))
                }
              />
            </AdwCard>
          </AdwSection>

          <AdwSection title="Vibração e som">
            <AdwCard className="overflow-hidden">
              <AdwToggleRow
                title="Vibrar ao pressionar tecla"
                checked={state.vibrateOnPress}
                onChange={(v) => onUpdate((p) => ({ ...p, vibrateOnPress: v }))}
              />
              <AdwSliderRow
                title="Duração da vibração"
                value={state.vibrationDurationMs}
                min={5}
                max={60}
                unit=" ms"
                disabled={!state.vibrateOnPress}
                onChange={(v) =>
                  onUpdate((p) => ({ ...p, vibrationDurationMs: v }))
                }
              />
              <AdwToggleRow
                title="Vibrar no modo Não Perturbe"
                checked={state.vibrateInDnd}
                disabled={!state.vibrateOnPress}
                onChange={(v) => onUpdate((p) => ({ ...p, vibrateInDnd: v }))}
              />
              <AdwToggleRow
                title="Som ao pressionar tecla"
                checked={state.soundOnPress}
                onChange={(v) => onUpdate((p) => ({ ...p, soundOnPress: v }))}
              />
              <AdwSliderRow
                title="Volume do som"
                value={state.soundVolume}
                min={0}
                max={100}
                unit="%"
                disabled={!state.soundOnPress}
                onChange={(v) => onUpdate((p) => ({ ...p, soundVolume: v }))}
              />
            </AdwCard>
          </AdwSection>

          <AdwAdvancedAccordion forceOpen={forceOpenAdvanced}>
            <AdwSliderRow
              title="Altura da linha inferior"
              value={state.bottomRowHeight}
              min={80}
              max={130}
              unit="%"
              onChange={(v) => onUpdate((p) => ({ ...p, bottomRowHeight: v }))}
            />
            <AdwSliderRow
              title="Espaçamento entre teclas"
              value={state.keySpacing}
              min={2}
              max={12}
              unit=" dp"
              onChange={(v) => onUpdate((p) => ({ ...p, keySpacing: v }))}
            />
            <AdwSliderRow
              title="Espaçamento inferior"
              value={state.bottomPadding}
              min={0}
              max={32}
              unit=" dp"
              onChange={(v) => onUpdate((p) => ({ ...p, bottomPadding: v }))}
            />
            <AdwSliderRow
              title="Espaçamento lateral"
              value={state.sidePadding}
              min={0}
              max={24}
              unit=" dp"
              onChange={(v) => onUpdate((p) => ({ ...p, sidePadding: v }))}
            />

            <div className="px-4 py-2.5 bg-[#F8FAFC] dark:bg-[#232323] border-b border-[#F1F5F9] dark:border-[#363636] text-[12px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
              Voltar ao teclado alfabético após
            </div>
            <AdwToggleRow
              title="Símbolo e espaço"
              checked={state.returnAlphaAfterSymbolSpace}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, returnAlphaAfterSymbolSpace: v }))
              }
            />
            <AdwToggleRow
              title="Teclado numérico e espaço"
              checked={state.returnAlphaAfterNumpadSpace}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, returnAlphaAfterNumpadSpace: v }))
              }
            />

            <div className="px-4 py-2.5 bg-[#F8FAFC] dark:bg-[#232323] border-b border-[#F1F5F9] dark:border-[#363636] text-[12px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
              Layouts secundários
            </div>
            {Object.entries(state.secondaryLayouts).map(([key, val]) => (
              <AdwSelectRow
                key={key}
                title={key}
                value={val}
                options={[
                  { value: val, label: val },
                  { value: 'Compacto Adwaita', label: 'Compacto Adwaita' },
                  { value: 'Clássico AOSP', label: 'Clássico AOSP' },
                ].filter(
                  (opt, idx, arr) =>
                    arr.findIndex((o) => o.value === opt.value) === idx,
                )}
                onChange={(nextVal) =>
                  onUpdate((p) => ({
                    ...p,
                    secondaryLayouts: { ...p.secondaryLayouts, [key]: nextVal },
                  }))
                }
              />
            ))}

            <div className="px-4 py-2.5 bg-[#F8FAFC] dark:bg-[#232323] border-b border-[#F1F5F9] dark:border-[#363636] text-[12px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
              Layouts personalizados
            </div>
            <div className="p-4 space-y-3">
              <div className="flex flex-wrap gap-2">
                <AdwPillButton
                  size="sm"
                  onClick={() => setCreateLayoutOpen(true)}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Criar layout
                </AdwPillButton>
                <AdwPillButton
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    onUpdate((prev) => ({
                      ...prev,
                      customLayouts: [
                        ...prev.customLayouts,
                        {
                          id: `cl_imp_${Date.now()}`,
                          name: 'Importado Colemak-DH',
                          base: 'Colemak',
                          rows: ['q w f p b j l u y', 'a r s t g m n e i o', 'z x c d v k h'],
                        },
                      ],
                    }));
                    onNotify('Layout .json carregado com sucesso');
                  }}
                >
                  <FolderUp className="w-3.5 h-3.5" />
                  Carregar layout
                </AdwPillButton>
              </div>

              {state.customLayouts.length === 0 ? (
                <p className="text-[12.5px] text-[#64748B] dark:text-[#9CA3AF]">
                  Nenhum layout personalizado salvo.
                </p>
              ) : (
                <div className="space-y-2">
                  {state.customLayouts.map((cl) => (
                    <div
                      key={cl.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#F4F6F9] dark:bg-[#303030] px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
                          {cl.name}
                        </div>
                        <div className="text-[11.5px] text-[#64748B] dark:text-[#9CA3AF]">
                          Base {cl.base} · {cl.rows.length} linhas
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdate((p) => ({
                            ...p,
                            customLayouts: p.customLayouts.filter(
                              (item) => item.id !== cl.id,
                            ),
                          }));
                          onNotify(`Layout "${cl.name}" excluído`);
                        }}
                        aria-label={`Excluir layout personalizado ${cl.name}`}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11.5px] font-semibold text-[#C01C28] dark:text-[#F66151] hover:bg-[#C01C28]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Excluir</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </AdwAdvancedAccordion>

          <AdwSheet
            open={createLayoutOpen}
            onClose={() => setCreateLayoutOpen(false)}
            title="Criar layout personalizado"
            subtitle="Defina um nome e o mapa base de teclas"
          >
            <form onSubmit={handleCreateCustomLayout} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
                  Nome do layout
                </label>
                <input
                  type="text"
                  value={newLayoutName}
                  onChange={(e) => setNewLayoutName(e.target.value)}
                  placeholder="Ex.: PT-BR Compacto Dev"
                  className="w-full h-11 rounded-xl bg-white dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3.5 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#3584E4]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
                  Layout base
                </label>
                <div className="flex flex-wrap gap-2">
                  {LAYOUT_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setNewLayoutBase(opt)}
                      className={`px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                        newLayoutBase === opt
                          ? 'bg-[#3584E4] text-white'
                          : 'bg-[#F1F5F9] dark:bg-[#363636] text-[#64748B] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <AdwPillButton
                  variant="secondary"
                  onClick={() => setCreateLayoutOpen(false)}
                >
                  Cancelar
                </AdwPillButton>
                <AdwPillButton type="submit" disabled={!newLayoutName.trim()}>
                  Salvar layout
                </AdwPillButton>
              </div>
            </form>
          </AdwSheet>
        </div>
      )}

      {/* ================================================================= */}
      {/* 3. ESCRITA & CORREÇÃO                                             */}
      {/* ================================================================= */}
      {categoryId === 'typing_correction' && (
        <div className="space-y-4">
          <AdwSection title="Correção automática">
            <AdwCard className="overflow-hidden">
              <AdwToggleRow
                title="Correção automática"
                subtitle="Corrige erros de digitação ao tocar em espaço ou pontuação"
                checked={state.autoCorrect}
                onChange={(v) => onUpdate((p) => ({ ...p, autoCorrect: v }))}
              />
              <div className="px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] space-y-2">
                <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
                  Confiança da correção automática
                </div>
                <AdwSegmented
                  value={state.autoCorrectConfidence}
                  options={[
                    { value: 'Moderada', label: 'Moderada' },
                    { value: 'Alta', label: 'Alta' },
                    { value: 'Agressiva', label: 'Agressiva' },
                  ]}
                  onChange={(v) =>
                    onUpdate((p) => ({ ...p, autoCorrectConfidence: v }))
                  }
                />
              </div>
              <AdwToggleRow
                title="Backspace desfaz correção automática"
                checked={state.backspaceUndoesAutoCorrect}
                onChange={(v) =>
                  onUpdate((p) => ({ ...p, backspaceUndoesAutoCorrect: v }))
                }
              />
              <AdwToggleRow
                title="Bloquear palavras potencialmente ofensivas"
                checked={state.blockOffensiveWords}
                onChange={(v) =>
                  onUpdate((p) => ({ ...p, blockOffensiveWords: v }))
                }
              />
            </AdwCard>
          </AdwSection>

          <AdwSection title="Pontuação e sugestões">
            <AdwCard className="overflow-hidden">
              <AdwToggleRow
                title="Ponto final com dois espaços"
                subtitle="Tocar duas vezes em espaço insere ponto seguido de espaço"
                checked={state.doubleSpacePeriod}
                onChange={(v) =>
                  onUpdate((p) => ({ ...p, doubleSpacePeriod: v }))
                }
              />
              <AdwToggleRow
                title="Espaço automático após pontuação"
                checked={state.autoSpaceAfterPunctuation}
                onChange={(v) =>
                  onUpdate((p) => ({ ...p, autoSpaceAfterPunctuation: v }))
                }
              />
              <AdwToggleRow
                title="Espaço automático após escolher sugestão"
                checked={state.autoSpaceAfterSuggestion}
                onChange={(v) =>
                  onUpdate((p) => ({ ...p, autoSpaceAfterSuggestion: v }))
                }
              />
              <AdwToggleRow
                title="Mostrar sugestões"
                checked={state.showSuggestions}
                onChange={(v) => onUpdate((p) => ({ ...p, showSuggestions: v }))}
              />
              <AdwToggleRow
                title="Sugestões da próxima palavra"
                disabled={!state.showSuggestions}
                checked={state.nextWordSuggestions}
                onChange={(v) =>
                  onUpdate((p) => ({ ...p, nextWordSuggestions: v }))
                }
              />
              <AdwToggleRow
                title="Sugestões do corretor ortográfico"
                disabled={!state.showSuggestions}
                checked={state.spellCheckerSuggestions}
                onChange={(v) =>
                  onUpdate((p) => ({ ...p, spellCheckerSuggestions: v }))
                }
              />
            </AdwCard>
          </AdwSection>

          <AdwAdvancedAccordion forceOpen={forceOpenAdvanced}>
            <AdwToggleRow
              title="Mais correção automática"
              subtitle="Aplica correções mesmo em palavras curtas ou digitadas rápido"
              checked={state.moreAutoCorrect}
              onChange={(v) => onUpdate((p) => ({ ...p, moreAutoCorrect: v }))}
            />
            <AdwToggleRow
              title="Corrigir sugestões capitalizadas"
              checked={state.correctCapitalizedSuggestions}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, correctCapitalizedSuggestions: v }))
              }
            />
            <AdwToggleRow
              title="Shift remove espaço automático"
              checked={state.shiftRemovesAutoSpace}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, shiftRemovesAutoSpace: v }))
              }
            />
            <AdwToggleRow
              title="Sempre mostrar sugestões"
              checked={state.alwaysShowSuggestions}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, alwaysShowSuggestions: v }))
              }
            />
            <AdwToggleRow
              title="Não mostrar sempre em campos de texto web"
              checked={state.dontAlwaysShowInWebFields}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, dontAlwaysShowInWebFields: v }))
              }
            />
            <AdwToggleRow
              title="Sempre usar a sugestão central"
              checked={state.alwaysUseCenterSuggestion}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, alwaysUseCenterSuggestion: v }))
              }
            />
            <AdwToggleRow
              title="Sugestões de pontuação"
              checked={state.punctuationSuggestions}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, punctuationSuggestions: v }))
              }
            />
            <AdwToggleRow
              title="Detecção de URLs"
              subtitle="Evita autocorreção ao digitar endereços e domínios"
              checked={state.urlDetection}
              onChange={(v) => onUpdate((p) => ({ ...p, urlDetection: v }))}
            />
          </AdwAdvancedAccordion>
        </div>
      )}

      {/* ================================================================= */}
      {/* 4. APARÊNCIA & TEMAS                                              */}
      {/* ================================================================= */}
      {categoryId === 'appearance_themes' && (
        <div className="space-y-4">
          {/* 3 Visual GNOME Thumbnails (Exact ModuDock pattern) */}
          <AdwSection title="Modo claro, escuro ou sistema">
            <AdwCard className="p-3.5">
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    { id: 'system', label: 'Sistema' },
                    { id: 'light', label: 'Claro' },
                    { id: 'dark', label: 'Escuro' },
                  ] as { id: AppearanceMode; label: string }[]
                ).map((opt) => {
                  const selected = state.appearanceMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onUpdate((p) => ({ ...p, appearanceMode: opt.id }));
                        onNotify(`Modo ${opt.label} ativado`);
                      }}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                    >
                      <div
                        className={`relative w-full aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all ${
                          selected
                            ? 'border-[#3584E4] dark:border-[#62A0EA]'
                            : 'border-[#E2E8F0] dark:border-[#3A3A3A]'
                        }`}
                      >
                        {opt.id === 'system' ? (
                          <div className="flex h-full w-full">
                            <MiniThemeThumb dark={false} />
                            <MiniThemeThumb dark={true} />
                          </div>
                        ) : (
                          <MiniThemeThumb dark={opt.id === 'dark'} />
                        )}
                        {selected && (
                          <span className="absolute right-1.5 bottom-1.5 w-4 h-4 rounded-full bg-[#3584E4] dark:bg-[#62A0EA] text-white dark:text-[#101824] flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[12px] font-semibold ${
                          selected
                            ? 'text-[#1C71D8] dark:text-[#99C1F1]'
                            : 'text-[#64748B] dark:text-[#9CA3AF]'
                        }`}
                      >
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </AdwCard>
          </AdwSection>

          {/* Galeria de temas */}
          <AdwSection
            title="Galeria de temas"
            action={
              <AdwPillButton size="sm" onClick={onOpenThemeStudio}>
                <Palette className="w-3.5 h-3.5" />
                Estúdio (.modutheme)
              </AdwPillButton>
            }
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[...PRESET_THEMES, ...state.customThemes].map((theme) => {
                const selected = state.activeThemeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      onUpdate((p) => ({ ...p, activeThemeId: theme.id }));
                      onNotify(`Tema "${theme.name}" aplicado`);
                    }}
                    className={`rounded-2xl p-3 border text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-[#3584E4] dark:border-[#62A0EA] ring-2 ring-[#3584E4]/20 bg-white dark:bg-[#2A2A2A]'
                        : 'border-[#E2E8F0] dark:border-[#3A3A3A] bg-white dark:bg-[#2A2A2A] hover:border-[#94A3B8]'
                    }`}
                  >
                    {/* Mini Keyboard Swatch Preview */}
                    <div
                      style={{ backgroundColor: theme.colors.keyboardBg }}
                      className="rounded-xl p-2 space-y-1.5 border border-black/5 dark:border-white/5"
                    >
                      <div className="grid grid-cols-5 gap-1">
                        {['Q', 'W', 'E', 'R', 'T'].map((k) => (
                          <div
                            key={k}
                            style={{
                              backgroundColor: theme.colors.keyBg,
                              color: theme.colors.keyText,
                            }}
                            className="h-4 rounded text-[8px] font-semibold flex items-center justify-center"
                          >
                            {k}
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-1">
                        <div
                          style={{ backgroundColor: theme.colors.functionalKeyBg }}
                          className="h-3.5 w-6 rounded"
                        />
                        <div
                          style={{ backgroundColor: theme.colors.spacebarBg }}
                          className="h-3.5 flex-1 rounded"
                        />
                        <div
                          style={{ backgroundColor: theme.colors.accent }}
                          className="h-3.5 w-7 rounded"
                        />
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-1">
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
                          {theme.name}
                        </div>
                        <div className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                          {theme.preset ? 'Predefinido' : 'Meus Temas'}
                        </div>
                      </div>
                      {selected && (
                        <span className="w-5 h-5 rounded-full bg-[#3584E4] dark:bg-[#62A0EA] text-white dark:text-[#101824] flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </AdwSection>

          <AdwSection title="Estilo visual das teclas">
            <AdwCard className="overflow-hidden">
              <div className="px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] space-y-2">
                <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
                  Estilo do tema
                </div>
                <AdwSegmented
                  value={state.themeStyle}
                  options={[
                    { value: 'Arredondado', label: 'Arredondado' },
                    { value: 'Plano', label: 'Plano' },
                    { value: 'Contorno', label: 'Contorno' },
                  ]}
                  onChange={(v) => onUpdate((p) => ({ ...p, themeStyle: v }))}
                />
              </div>
              <AdwToggleRow
                title="Bordas das teclas"
                subtitle="Exibe contorno sutil em cada tecla no corpo do teclado"
                checked={state.keyBorders}
                onChange={(v) => onUpdate((p) => ({ ...p, keyBorders: v }))}
              />
              <AdwSelectRow
                title="Estilo dos ícones"
                value={state.iconStyle}
                options={[
                  { value: 'GNOME Adwaita', label: 'GNOME Adwaita' },
                  { value: 'Material', label: 'Material' },
                  { value: 'Minimalista', label: 'Minimalista' },
                ]}
                onChange={(v) => onUpdate((p) => ({ ...p, iconStyle: v }))}
              />
            </AdwCard>
          </AdwSection>

          <AdwAdvancedAccordion forceOpen={forceOpenAdvanced}>
            <AdwToggleRow
              title="Cores do tema claro e noturno separadas"
              checked={state.separateLightDarkColors}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, separateLightDarkColors: v }))
              }
            />
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636]">
              <div>
                <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
                  Cor da barra de navegação
                </div>
                <div className="text-[12px] text-[#64748B] dark:text-[#9CA3AF]">
                  Sincroniza a barra inferior do Android com o teclado
                </div>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span className="font-mono text-[12px] text-[#64748B] dark:text-[#9CA3AF]">
                  {state.navbarColor.toUpperCase()}
                </span>
                <input
                  type="color"
                  value={state.navbarColor}
                  onChange={(e) =>
                    onUpdate((p) => ({ ...p, navbarColor: e.target.value }))
                  }
                  className="w-8 h-8 rounded-full border border-[#E2E8F0] dark:border-[#3A3A3A] cursor-pointer bg-transparent"
                />
              </label>
            </div>
            <div className="px-4 py-2.5 bg-[#F8FAFC] dark:bg-[#232323] border-b border-[#F1F5F9] dark:border-[#363636] text-[12px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
              Imagem de fundo
            </div>
            <AdwSelectRow
              title="Imagem em modo retrato"
              value={state.bgImagePortrait}
              options={[
                { value: 'Nenhuma', label: 'Nenhuma' },
                { value: 'Adwaita Gradiente Sutil', label: 'Adwaita Gradiente Sutil' },
                { value: 'Malha Geométrica GNOME', label: 'Malha Geométrica GNOME' },
              ]}
              onChange={(v) => onUpdate((p) => ({ ...p, bgImagePortrait: v }))}
            />
            <AdwSelectRow
              title="Imagem em modo paisagem"
              value={state.bgImageLandscape}
              options={[
                { value: 'Nenhuma', label: 'Nenhuma' },
                { value: 'Adwaita Gradiente Sutil', label: 'Adwaita Gradiente Sutil' },
                { value: 'Malha Geométrica GNOME', label: 'Malha Geométrica GNOME' },
              ]}
              onChange={(v) => onUpdate((p) => ({ ...p, bgImageLandscape: v }))}
            />
            <AdwToggleRow
              title="Ícone de shift deslocado"
              checked={state.shiftedShiftIcon}
              onChange={(v) => onUpdate((p) => ({ ...p, shiftedShiftIcon: v }))}
            />
            <AdwActionRow
              title="Personalizar ícones"
              subtitle="Substituir ícones de Enter, Backspace, Shift e Espaço"
              valueText={state.customIconsPreset}
              onClick={() => setIconsModalOpen(true)}
            />
            <div className="px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] space-y-1.5">
              <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
                Texto da barra de espaço
              </div>
              <input
                type="text"
                value={state.spacebarCustomText}
                onChange={(e) =>
                  onUpdate((p) => ({ ...p, spacebarCustomText: e.target.value }))
                }
                placeholder="Vazio usa o idioma ativo (ex.: Português)"
                className="w-full h-10 rounded-xl bg-[#F4F6F9] dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#3584E4]"
              />
            </div>
            <AdwSelectRow
              title="Fonte personalizada"
              value={state.customFont}
              options={[
                { value: 'Plus Jakarta Sans (Padrão)', label: 'Plus Jakarta Sans (Padrão)' },
                { value: 'Cantarell (GNOME)', label: 'Cantarell (GNOME)' },
                { value: 'JetBrains Mono', label: 'JetBrains Mono' },
                { value: 'Sistema Android', label: 'Sistema Android' },
              ]}
              onChange={(v) => onUpdate((p) => ({ ...p, customFont: v }))}
            />
            <AdwSliderRow
              title="Escala da fonte do teclado"
              value={state.keyboardFontScale}
              min={80}
              max={130}
              unit="%"
              onChange={(v) => onUpdate((p) => ({ ...p, keyboardFontScale: v }))}
            />
            <AdwSliderRow
              title="Escala da fonte das dicas"
              value={state.hintFontScale}
              min={70}
              max={130}
              unit="%"
              onChange={(v) => onUpdate((p) => ({ ...p, hintFontScale: v }))}
            />
          </AdwAdvancedAccordion>

          <AdwSheet
            open={iconsModalOpen}
            onClose={() => setIconsModalOpen(false)}
            title="Personalizar ícones"
            subtitle="Escolha o pacote simbólico para as teclas funcionais"
          >
            <div className="space-y-2">
              {['GNOME Simbólico', 'Contorno Fino', 'Geométrico Sólido', 'Clássico HeliBoard'].map(
                (preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      onUpdate((p) => ({ ...p, customIconsPreset: preset }));
                      setIconsModalOpen(false);
                      onNotify(`Pacote de ícones "${preset}" selecionado`);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left cursor-pointer ${
                      state.customIconsPreset === preset
                        ? 'border-[#3584E4] bg-[#3584E4]/10 text-[#1C71D8] dark:text-[#99C1F1]'
                        : 'border-[#E2E8F0] dark:border-[#3A3A3A] bg-white dark:bg-[#2F2F2F]'
                    }`}
                  >
                    <span className="text-[14px] font-medium">{preset}</span>
                    {state.customIconsPreset === preset && <Check className="w-4 h-4" />}
                  </button>
                ),
              )}
            </div>
          </AdwSheet>
        </div>
      )}

      {/* ================================================================= */}
      {/* 5. EMOJIS (PAINEL NATIVO DO SISTEMA)                              */}
      {/* ================================================================= */}
      {categoryId === 'emojis' && (
        <div className="space-y-4">
          <AdwSection title="Acesso e sugestões">
            <AdwCard className="overflow-hidden">
              <AdwToggleRow
                title="Tecla dedicada de emoji"
                subtitle="Exibe o atalho de emojis ao lado da barra de espaço"
                checked={state.dedicatedEmojiKey}
                onChange={(v) =>
                  onUpdate((p) => ({ ...p, dedicatedEmojiKey: v }))
                }
              />
              <AdwToggleRow
                title="Busca integrada de emojis"
                subtitle="Permite pesquisar emojis por palavra-chave no painel"
                checked={state.emojiIntegratedSearch}
                onChange={(v) =>
                  onUpdate((p) => ({ ...p, emojiIntegratedSearch: v }))
                }
              />
              <AdwToggleRow
                title="Sugestões de emojis na barra"
                subtitle="Sugere emojis correspondentes conforme você digita"
                checked={state.emojiBarSuggestions}
                onChange={(v) =>
                  onUpdate((p) => ({ ...p, emojiBarSuggestions: v }))
                }
              />
            </AdwCard>
          </AdwSection>

          <AdwSection title="Tom de pele e tamanho">
            <AdwCard className="overflow-hidden">
              <div className="px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] space-y-2.5">
                <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
                  Tom de pele padrão dos emojis
                </div>
                <div className="flex items-center justify-between gap-2">
                  {SKIN_TONES.map((tone) => {
                    const selected = state.emojiSkinTone === tone.emoji;
                    return (
                      <button
                        key={tone.label}
                        type="button"
                        title={tone.label}
                        onClick={() => {
                          onUpdate((p) => ({ ...p, emojiSkinTone: tone.emoji }));
                          onNotify(`Tom de pele: ${tone.label}`);
                        }}
                        className={`w-11 h-11 rounded-full text-[22px] flex items-center justify-center transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#3584E4]/15 dark:bg-[#62A0EA]/25 ring-2 ring-[#3584E4] dark:ring-[#62A0EA] scale-105'
                            : 'bg-[#F4F6F9] dark:bg-[#323232] hover:bg-[#E2E8F0] dark:hover:bg-[#3E3E3E]'
                        }`}
                      >
                        {tone.emoji}
                      </button>
                    );
                  })}
                </div>
              </div>
              <AdwSliderRow
                title="Escala da fonte de emojis"
                value={state.emojiFontScale}
                min={80}
                max={130}
                unit="%"
                onChange={(v) => onUpdate((p) => ({ ...p, emojiFontScale: v }))}
              />
            </AdwCard>
          </AdwSection>

          <AdwAdvancedAccordion forceOpen={forceOpenAdvanced}>
            <AdwSelectRow
              title="Versões máximas do emoji"
              value={state.emojiMaxVersions}
              options={[
                { value: 'Unicode 15.1 (Todas)', label: 'Unicode 15.1 (Todas)' },
                { value: 'Unicode 14.0', label: 'Unicode 14.0' },
                {
                  value: 'Unicode 13.1 (Compatível)',
                  label: 'Unicode 13.1 (Compatível)',
                },
              ]}
              onChange={(v) => onUpdate((p) => ({ ...p, emojiMaxVersions: v }))}
            />
            <AdwActionRow
              title="Fonte personalizada de emojis (.ttf)"
              subtitle="Substituir a fonte de emojis padrão do Android"
              valueText={state.emojiCustomFontFile}
              onClick={() => {
                const next =
                  state.emojiCustomFontFile === 'Sistema (Noto Color Emoji)'
                    ? 'Twemoji-ModuBoard.ttf'
                    : 'Sistema (Noto Color Emoji)';
                onUpdate((p) => ({ ...p, emojiCustomFontFile: next }));
                onNotify(`Fonte de emojis: ${next}`);
              }}
            />
            <AdwToggleRow
              title="Ajustar emoji à tecla"
              checked={state.fitEmojiToKey}
              onChange={(v) => onUpdate((p) => ({ ...p, fitEmojiToKey: v }))}
            />
            <AdwToggleRow
              title="Mostrar descrições de emojis"
              checked={state.showEmojiDescriptions}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, showEmojiDescriptions: v }))
              }
            />
            <AdwToggleRow
              title="Voltar ao teclado alfabético após inserir emoji"
              checked={state.returnAlphaAfterEmoji}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, returnAlphaAfterEmoji: v }))
              }
            />
            <AdwSelectRow
              title="Layout da linha inferior de emojis"
              value={state.emojiBottomRowLayout}
              options={[
                { value: 'Categorias + Voltar', label: 'Categorias + Voltar' },
                { value: 'Compacta', label: 'Compacta' },
                { value: 'Clássica', label: 'Clássica' },
              ]}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, emojiBottomRowLayout: v }))
              }
            />
          </AdwAdvancedAccordion>
        </div>
      )}

      {/* ================================================================= */}
      {/* 6. BARRA SUPERIOR                                                 */}
      {/* ================================================================= */}
      {categoryId === 'top_bar' && (
        <div className="space-y-4">
          <AdwSection title="Modo da barra superior">
            <AdwCard className="p-3.5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(
                  [
                    'Teclas da barra e sugestões',
                    'Apenas teclas da barra',
                    'Apenas sugestões',
                    'Oculta',
                  ] as ModuBoardState['topBarMode'][]
                ).map((mode) => {
                  const selected = state.topBarMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onUpdate((p) => ({ ...p, topBarMode: mode }))}
                      className={`px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-left transition-all cursor-pointer border ${
                        selected
                          ? 'bg-[#3584E4]/12 dark:bg-[#62A0EA]/20 border-[#3584E4] dark:border-[#62A0EA] text-[#1C71D8] dark:text-[#99C1F1]'
                          : 'bg-[#F4F6F9] dark:bg-[#303030] border-transparent text-[#475569] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>
            </AdwCard>
          </AdwSection>

          <AdwSection title="Teclas da barra superior e teclas fixadas">
            <AdwCard className="overflow-hidden">
              {state.toolbarKeys.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[#F1F5F9] dark:border-[#363636] last:border-b-0"
                >
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveToolbarKey(idx, -1)}
                      aria-label={`Mover ${item.label} para cima`}
                      className="w-7 h-7 rounded-full bg-[#F1F5F9] dark:bg-[#363636] flex items-center justify-center disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === state.toolbarKeys.length - 1}
                      onClick={() => moveToolbarKey(idx, 1)}
                      aria-label={`Mover ${item.label} para baixo`}
                      className="w-7 h-7 rounded-full bg-[#F1F5F9] dark:bg-[#363636] flex items-center justify-center disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="min-w-0 flex-1 pl-1">
                    <div className="text-[13.5px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
                      {item.label}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-[#9CA3AF]">
                      {item.pinned ? 'Tecla fixada na barra' : 'Na bandeja expansível'}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdate((p) => ({
                        ...p,
                        toolbarKeys: p.toolbarKeys.map((k) =>
                          k.id === item.id ? { ...k, pinned: !k.pinned } : k,
                        ),
                      }))
                    }
                    title={item.pinned ? 'Desafixar' : 'Fixar na barra'}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      item.pinned
                        ? 'bg-[#3584E4]/15 text-[#1C71D8] dark:text-[#99C1F1]'
                        : 'text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#363636]'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>

                  <AdwSwitch
                    checked={item.enabled}
                    ariaLabel={`Ativar tecla ${item.label}`}
                    onChange={(checked) =>
                      onUpdate((p) => ({
                        ...p,
                        toolbarKeys: p.toolbarKeys.map((k) =>
                          k.id === item.id ? { ...k, enabled: checked } : k,
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </AdwCard>
          </AdwSection>

          <AdwCard className="overflow-hidden">
            <AdwToggleRow
              title="Ocultar barra globalmente"
              subtitle="Remove a faixa de sugestões e ferramentas em todos os apps"
              checked={state.hideTopBarGlobally}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, hideTopBarGlobally: v }))
              }
            />
          </AdwCard>

          <AdwAdvancedAccordion forceOpen={forceOpenAdvanced}>
            <AdwToggleRow
              title="Fixar teclas rapidamente"
              subtitle="Pressionar e segurar um ícone na barra fixa ou desafixa"
              checked={state.quickPinKeys}
              onChange={(v) => onUpdate((p) => ({ ...p, quickPinKeys: v }))}
            />
            <AdwToggleRow
              title="Mostrar barra automaticamente"
              checked={state.autoShowTopBar}
              onChange={(v) => onUpdate((p) => ({ ...p, autoShowTopBar: v }))}
            />
            <AdwToggleRow
              title="Ocultar barra automaticamente"
              checked={state.autoHideTopBar}
              onChange={(v) => onUpdate((p) => ({ ...p, autoHideTopBar: v }))}
            />
            <AdwToggleRow
              title="Direção variável da barra"
              checked={state.variableBarDirection}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, variableBarDirection: v }))
              }
            />
            <AdwActionRow
              title="Personalizar códigos das teclas"
              subtitle="Mapeamento avançado de keycodes da barra"
              valueText="Editar"
              onClick={() => setKeycodesModalOpen(true)}
            />
          </AdwAdvancedAccordion>

          <AdwSheet
            open={keycodesModalOpen}
            onClose={() => setKeycodesModalOpen(false)}
            title="Personalizar códigos das teclas"
            subtitle="Mapeamento de ações personalizadas para teclas da barra superior"
          >
            <div className="space-y-3">
              <textarea
                rows={4}
                value={state.customKeycodesMap}
                onChange={(e) =>
                  onUpdate((p) => ({ ...p, customKeycodesMap: e.target.value }))
                }
                className="w-full rounded-xl bg-white dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] p-3 font-mono text-[12.5px] focus:outline-none focus:ring-2 focus:ring-[#3584E4]"
              />
              <div className="flex justify-end">
                <AdwPillButton
                  onClick={() => {
                    setKeycodesModalOpen(false);
                    onNotify('Códigos das teclas salvos');
                  }}
                >
                  Aplicar códigos
                </AdwPillButton>
              </div>
            </div>
          </AdwSheet>
        </div>
      )}

      {/* ================================================================= */}
      {/* 7. DICIONÁRIOS & BACKUP                                           */}
      {/* ================================================================= */}
      {categoryId === 'dictionaries_backup' && (
        <div className="space-y-4">
          <AdwSection title="Backup e Restauração (.modubackup)">
            <AdwCard className="p-4 space-y-3">
              <div className="text-[12.5px] text-[#64748B] dark:text-[#9CA3AF]">
                Inclui todas as configurações, temas .modutheme, atalhos e dicionário pessoal. Último backup:{' '}
                <span className="font-semibold text-[#1E1E1E] dark:text-[#F3F4F6]">
                  {state.lastBackupDate}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <AdwPillButton
                  onClick={() => {
                    const now = new Date();
                    const formatted = `Hoje, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                    onUpdate((p) => ({ ...p, lastBackupDate: formatted }));
                    onNotify('Backup moduboard-backup.modubackup exportado');
                  }}
                >
                  <Download className="w-4 h-4" />
                  Fazer backup
                </AdwPillButton>
                <AdwPillButton
                  variant="outline"
                  onClick={() => setRestorePreviewOpen(true)}
                >
                  <Upload className="w-4 h-4" />
                  Restaurar backup
                </AdwPillButton>
              </div>
            </AdwCard>
          </AdwSection>

          <AdwSection title="Dicionário pessoal">
            <AdwCard className="p-4 space-y-3.5">
              <div className="flex flex-wrap items-center gap-2">
                {['Todos', 'pt-BR', 'en-US', 'es-ES'].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setDictLangFilter(lang)}
                    className={`px-3 py-1 rounded-full text-[12px] font-semibold cursor-pointer ${
                      dictLangFilter === lang
                        ? 'bg-[#3584E4] dark:bg-[#62A0EA] text-white dark:text-[#101824]'
                        : 'bg-[#F1F5F9] dark:bg-[#343434] text-[#64748B] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>

              <form onSubmit={handleAddPersonalWord} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  placeholder="Adicionar palavra..."
                  className="flex-1 h-10 rounded-xl bg-[#F4F6F9] dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#3584E4]"
                />
                <input
                  type="text"
                  value={newWordShortcut}
                  onChange={(e) => setNewWordShortcut(e.target.value)}
                  placeholder="Atalho (opcional)"
                  className="sm:w-36 h-10 rounded-xl bg-[#F4F6F9] dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#3584E4]"
                />
                <AdwPillButton type="submit" disabled={!newWord.trim()}>
                  <Plus className="w-4 h-4" />
                  Adicionar
                </AdwPillButton>
              </form>

              <div className="divide-y divide-[#F1F5F9] dark:divide-[#363636] border-t border-[#F1F5F9] dark:border-[#363636]">
                {state.personalDictionary
                  .filter(
                    (w) =>
                      dictLangFilter === 'Todos' || w.language === dictLangFilter,
                  )
                  .map((w) => (
                    <div
                      key={w.id}
                      className="flex items-center justify-between py-2.5 gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6]">
                          {w.word}
                          {w.shortcut && (
                            <span className="ml-2 font-mono text-[11.5px] text-[#3584E4] dark:text-[#62A0EA]">
                              ({w.shortcut})
                            </span>
                          )}
                        </div>
                        <div className="text-[11.5px] text-[#64748B] dark:text-[#9CA3AF]">
                          {w.language}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdate((p) => ({
                            ...p,
                            personalDictionary: p.personalDictionary.filter(
                              (item) => item.id !== w.id,
                            ),
                          }));
                          onNotify(`Palavra "${w.word}" removida`);
                        }}
                        aria-label={`Excluir palavra ${w.word}`}
                        className="w-8 h-8 rounded-full hover:bg-[#C01C28]/10 text-[#94A3B8] hover:text-[#C01C28] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </AdwCard>
          </AdwSection>

          <AdwSection
            title="Dicionários de idioma (.dict)"
            action={
              <AdwPillButton size="sm" variant="secondary" onClick={handleAddSimulatedDict}>
                <Plus className="w-3.5 h-3.5" />
                Adicionar novo dicionário
              </AdwPillButton>
            }
          >
            <AdwCard className="overflow-hidden">
              {state.dictionaries.map((dict) => (
                <div
                  key={dict.id}
                  onClick={() => setSelectedDict(dict)}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] last:border-b-0 hover:bg-[#F4F6F9]/70 dark:hover:bg-[#303030]/60 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
                      {dict.language}
                    </div>
                    <div className="text-[12px] text-[#64748B] dark:text-[#9CA3AF] flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono">{dict.code}</span>
                      <span>·</span>
                      <span
                        className={
                          dict.kind === 'Principal'
                            ? 'text-[#3584E4] dark:text-[#62A0EA] font-semibold'
                            : 'text-[#64748B] dark:text-[#9CA3AF]'
                        }
                      >
                        {dict.kind}
                      </span>
                      <span>·</span>
                      <span className="tabular-nums">{dict.wordsCount.toLocaleString('pt-BR')} palavras</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
                </div>
              ))}
            </AdwCard>
          </AdwSection>

          <AdwAdvancedAccordion forceOpen={forceOpenAdvanced}>
            <AdwSliderRow
              title="Peso da palavra no dicionário pessoal"
              subtitle="Prioridade dada às suas palavras nas sugestões"
              value={state.personalDictWeight}
              min={50}
              max={250}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, personalDictWeight: v }))
              }
            />
            <AdwToggleRow
              title="Dicionário interno"
              subtitle="Mantém o vocabulário embutido ativo caso falte um .dict externo"
              checked={state.internalDictionaryEnabled}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, internalDictionaryEnabled: v }))
              }
            />
            <AdwActionRow
              title="Backup nativo de compatibilidade (HeliBoard)"
              subtitle="Exporta preferências e dicionários no formato .zip compatível com HeliBoard"
              valueText="Exportar"
              onClick={() =>
                onNotify('Pacote de compatibilidade HeliBoard gerado')
              }
            />
          </AdwAdvancedAccordion>

          {/* Restore Preview Modal */}
          <AdwSheet
            open={restorePreviewOpen}
            onClose={() => setRestorePreviewOpen(false)}
            title="Prévia de Restauração (.modubackup)"
            subtitle="Verifique os itens encontrados no arquivo antes de aplicar"
          >
            <div className="space-y-4">
              <AdwCard className="p-4 space-y-2.5 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-[#9CA3AF]">Arquivo</span>
                  <span className="font-mono font-semibold">moduboard_2026_full.modubackup</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-[#9CA3AF]">Configurações gerais</span>
                  <span className="font-semibold text-[#26A269] dark:text-[#8FF0A4]">8 categorias prontas</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-[#9CA3AF]">Temas .modutheme</span>
                  <span className="font-semibold tabular-nums">2 temas personalizados</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-[#9CA3AF]">Dicionário pessoal</span>
                  <span className="font-semibold tabular-nums">48 palavras sincronizadas</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-[#9CA3AF]">Módulos e ações de IA</span>
                  <span className="font-semibold tabular-nums">10 módulos + 4 prompts</span>
                </div>
              </AdwCard>
              <div className="flex justify-end gap-2">
                <AdwPillButton
                  variant="secondary"
                  onClick={() => setRestorePreviewOpen(false)}
                >
                  Cancelar
                </AdwPillButton>
                <AdwPillButton
                  onClick={() => {
                    setRestorePreviewOpen(false);
                    onNotify('Backup .modubackup restaurado com sucesso');
                  }}
                >
                  <RotateCcw className="w-4 h-4" />
                  Aplicar restauração
                </AdwPillButton>
              </div>
            </div>
          </AdwSheet>

          {/* Dictionary Details Modal */}
          <AdwSheet
            open={!!selectedDict}
            onClose={() => setSelectedDict(null)}
            title={selectedDict?.language ?? 'Detalhes do dicionário'}
            subtitle={selectedDict?.code}
          >
            {selectedDict && (
              <div className="space-y-4">
                <AdwCard className="p-4 space-y-2.5 text-[13px]">
                  <div className="flex justify-between">
                    <span className="text-[#64748B] dark:text-[#9CA3AF]">Tipo</span>
                    <span className="font-semibold">{selectedDict.kind}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B] dark:text-[#9CA3AF]">Palavras indexadas</span>
                    <span className="font-mono tabular-nums font-semibold">
                      {selectedDict.wordsCount.toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B] dark:text-[#9CA3AF]">Tamanho em disco</span>
                    <span className="font-mono tabular-nums font-semibold">
                      {(selectedDict.sizeKb / 1024).toFixed(2)} MB
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B] dark:text-[#9CA3AF]">Versão do pacote</span>
                    <span className="font-mono font-semibold">{selectedDict.version}</span>
                  </div>
                </AdwCard>
                <div className="flex justify-between gap-2">
                  <AdwPillButton
                    variant="danger"
                    onClick={() => {
                      const target = selectedDict;
                      onUpdate((p) => ({
                        ...p,
                        dictionaries: p.dictionaries.filter(
                          (d) => d.id !== target.id,
                        ),
                      }));
                      setSelectedDict(null);
                      onNotify(`Dicionário ${target.code} removido`);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                    Remover dicionário
                  </AdwPillButton>
                  <AdwPillButton
                    variant="secondary"
                    onClick={() => setSelectedDict(null)}
                  >
                    Fechar
                  </AdwPillButton>
                </div>
              </div>
            )}
          </AdwSheet>
        </div>
      )}

      {/* ================================================================= */}
      {/* 8. SISTEMA & SOBRE (AdwAboutWindow)                               */}
      {/* ================================================================= */}
      {categoryId === 'system_about' && (
        <div className="space-y-4">
          <AdwCard className="p-6 flex flex-col items-center text-center rounded-3xl">
            <ModuBoardLogo size={60} />
            <h2 className="mt-3.5 text-[20px] font-bold text-[#1E1E1E] dark:text-[#F3F4F6]">
              ModuBoard
            </h2>
            <p className="text-[13px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
              Versão 1.0.0 · Licença open-source GPLv3
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#26A269] dark:text-[#8FF0A4]">
              <ShieldCheck className="w-4 h-4" />
              <span>Software livre · Privacidade local em primeiro lugar</span>
            </div>
            <p className="mt-3 max-w-md text-[12.5px] leading-relaxed text-[#64748B] dark:text-[#9CA3AF]">
              Teclado modular construído com arquitetura limpa inspirada no ecossistema GNOME Libadwaita e créditos especiais ao projeto{' '}
              <strong className="text-[#1E1E1E] dark:text-[#F3F4F6]">HeliBoard</strong> pela base de dicionários e motor open-source.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <AdwPillButton
                variant="secondary"
                onClick={() =>
                  onNotify('Abrindo repositório github.com/moduboard/moduboard')
                }
              >
                <Github className="w-4 h-4" />
                GitHub do projeto
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </AdwPillButton>
              <AdwPillButton
                variant="outline"
                onClick={() =>
                  onNotify('Log de diagnóstico salvo em moduboard-log-1.0.0.txt')
                }
              >
                <Save className="w-4 h-4" />
                Salvar log
              </AdwPillButton>
            </div>
          </AdwCard>

          <AdwCard className="overflow-hidden">
            <AdwActionRow
              title="Créditos ao HeliBoard"
              subtitle="Engine base de layouts, dicionários .dict e compatibilidade de backup"
              valueText="GPLv3"
              onClick={() =>
                onNotify('ModuBoard reconhece e agradece a comunidade HeliBoard')
              }
            />
            <AdwActionRow
              title="Licença open-source"
              subtitle="GNU General Public License v3.0 — código auditável e sem telemetria"
              valueText="GPLv3"
              onClick={() => onNotify('Licença GNU GPLv3 ativa')}
            />
          </AdwCard>

          <AdwAdvancedAccordion forceOpen={forceOpenAdvanced}>
            <AdwToggleRow
              title="Mostrar ícone do assistente de configuração"
              subtitle="Exibe um atalho circular do assistente na barra superior do aplicativo"
              checked={state.showSetupWizardIcon}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, showSetupWizardIcon: v }))
              }
            />
            <AdwActionRow
              title="Reabrir assistente de configuração"
              subtitle="Voltar para a tela inicial de boas-vindas e ativação em 3 passos"
              icon={<Wand2 className="w-4 h-4 text-[#3584E4] dark:text-[#62A0EA]" />}
              valueText="Abrir"
              onClick={onOpenOnboarding}
            />
            <div className="px-4 py-2.5 bg-[#F8FAFC] dark:bg-[#232323] border-b border-[#F1F5F9] dark:border-[#363636] text-[12px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
              Depuração
            </div>
            <AdwToggleRow
              title="Modo de depuração"
              checked={state.debugMode}
              onChange={(v) => onUpdate((p) => ({ ...p, debugMode: v }))}
            />
            <AdwToggleRow
              title="Mostrar informações de sugestões"
              subtitle="Exibe pontuação de confiança e fonte do dicionário nas palavras"
              checked={state.showSuggestionInfo}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, showSuggestionInfo: v }))
              }
            />
            <AdwToggleRow
              title="Forçar toque multitoque não distinto"
              checked={state.forceNonDistinctMultitouch}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, forceNonDistinctMultitouch: v }))
              }
            />
            <AdwToggleRow
              title="Prévia de entrada por deslize"
              checked={state.glideInputPreview}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, glideInputPreview: v }))
              }
            />
            <AdwActionRow
              title="Exportar dicionários dinâmicos"
              subtitle="Gera arquivo local com bigramas e estatísticas aprendidas"
              icon={<FileCode2 className="w-4 h-4 text-[#3584E4] dark:text-[#62A0EA]" />}
              valueText="Exportar"
              onClick={() =>
                onNotify('Dicionários dinâmicos exportados localmente')
              }
            />
          </AdwAdvancedAccordion>
        </div>
      )}
    </div>
  );
};

const MiniThemeThumb: React.FC<{ dark: boolean }> = ({ dark }) => (
  <div
    className={`flex-1 h-full p-2 flex flex-col justify-between ${
      dark ? 'bg-[#1E1E1E]' : 'bg-[#F5F7FA]'
    }`}
  >
    <div
      className={`w-3/4 h-1.5 rounded-sm border ${
        dark
          ? 'bg-[#2C2C2C] border-[#383838]'
          : 'bg-white border-[#E2E8F0]'
      }`}
    />
    <div className="space-y-1">
      <div
        className={`w-full h-2.5 rounded-sm border ${
          dark
            ? 'bg-[#2C2C2C] border-[#383838]'
            : 'bg-white border-[#E2E8F0]'
        }`}
      />
      <div
        className={`w-2/3 h-2.5 rounded-sm ${
          dark ? 'bg-[#62A0EA]/40' : 'bg-[#3584E4]/30'
        }`}
      />
    </div>
  </div>
);
