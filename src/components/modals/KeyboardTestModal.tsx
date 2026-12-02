import React, { useMemo, useState } from 'react';
import {
  ArrowUp,
  Check,
  Clipboard,
  ClipboardCheck,
  CornerDownLeft,
  Delete,
  Eraser,
  EyeOff,
  Globe,
  RotateCcw,
  Send,
  Smile,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { PRESET_THEMES } from '../../data/defaults';
import {
  AIQuickAction,
  KeyboardLayoutType,
  ModuBoardState,
} from '../../types/moduboard';
import { AdwPillButton } from '../ui/AdwControls';

interface KeyboardTestModalProps {
  open: boolean;
  onClose: () => void;
  state: ModuBoardState;
  isDark: boolean;
  onNotify: (msg: string) => void;
}

const LAYOUT_ROWS: Record<KeyboardLayoutType, [string[], string[], string[]]> = {
  QWERTY: [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
  ],
  AZERTY: [
    ['a', 'z', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['q', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm'],
    ['w', 'x', 'c', 'v', 'b', 'n'],
  ],
  QWERTZ: [
    ['q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['y', 'x', 'c', 'v', 'b', 'n', 'm'],
  ],
  Colemak: [
    ['q', 'w', 'f', 'p', 'g', 'j', 'l', 'u', 'y', ';'],
    ['a', 'r', 's', 't', 'd', 'h', 'n', 'e', 'i', 'o'],
    ['z', 'x', 'c', 'v', 'b', 'k', 'm'],
  ],
  Dvorak: [
    ["'", ',', '.', 'p', 'y', 'f', 'g', 'c', 'r', 'l'],
    ['a', 'o', 'e', 'u', 'i', 'd', 'h', 't', 'n', 's'],
    [';', 'q', 'j', 'k', 'x', 'b', 'm', 'w', 'v', 'z'],
  ],
};

const SYMBOL_ROWS: [string[], string[], string[]] = [
  ['@', '#', 'R$', '%', '&', '-', '+', '(', ')', '/'],
  ['*', '"', "'", ':', ';', '!', '?', '_', '=', '~'],
  ['[', ']', '{', '}', '<', '>', '\\'],
];

const NUMBER_HINTS = ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'];

const SAMPLE_TEXT =
  'oi pessoal, amanha vamos apresentar o novo prototipo do moduboard com estilo gnome libadwaita, preciso deixar essa mensagem mais clara antes de mandar pro time.';

function simulateAiTransform(source: string, actionLabel: string, customPrompt?: string): string {
  const clean = source.trim() || 'Olá! Estou testando o teclado ModuBoard.';
  const lowerAction = `${actionLabel} ${customPrompt ?? ''}`.toLowerCase();

  if (lowerAction.includes('corrig')) {
    return clean
      .replace(/\boi\b/gi, 'Olá')
      .replace(/\bamanha\b/gi, 'amanhã')
      .replace(/\bprototipo\b/gi, 'protótipo')
      .replace(/\bmoduboard\b/gi, 'ModuBoard')
      .replace(/\bgnome\b/gi, 'GNOME')
      .replace(/\blibadwaita\b/gi, 'Libadwaita')
      .replace(/\bpro\b/gi, 'para o')
      .replace(/^[a-z]/, (c) => c.toUpperCase())
      .replace(/([^.!?])$/, '$1.');
  }

  if (lowerAction.includes('formal')) {
    return `Prezados, gostaria de confirmar que amanhã apresentaremos o novo protótipo do ModuBoard, desenvolvido sob as diretrizes do GNOME Libadwaita. Caso precisem de algum detalhe prévio, fico à disposição.`;
  }

  if (lowerAction.includes('resum')) {
    return `Resumo: Apresentação do protótipo ModuBoard (GNOME Libadwaita) confirmada para amanhã com a equipe.`;
  }

  if (lowerAction.includes('traduz')) {
    return `Hi everyone, tomorrow we will present the new ModuBoard prototype designed with GNOME Libadwaita styling. I want to make this message clearer before sharing it with the team.`;
  }

  if (lowerAction.includes('amig') || lowerAction.includes('leve') || lowerAction.includes('informal')) {
    return `E aí, pessoal! Amanhã vamos mostrar o novo protótipo do ModuBoard no estilo GNOME Libadwaita — vai ficar bem legal, já estou animando tudo por aqui!`;
  }

  const instruction = customPrompt?.trim() || actionLabel;
  return `${clean.replace(/^[a-z]/, (c) => c.toUpperCase())} (${instruction}: versão refinada pronta para envio.)`;
}

export const KeyboardTestModal: React.FC<KeyboardTestModalProps> = ({
  open,
  onClose,
  state,
  isDark,
  onNotify,
}) => {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [aiSlotOpen, setAiSlotOpen] = useState(true);
  const [aiCommand, setAiCommand] = useState('');
  const [activeInputTarget, setActiveInputTarget] = useState<'editor' | 'ai_prompt'>('editor');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [activeAiChip, setActiveAiChip] = useState<string | null>(null);
  const [copiedFlag, setCopiedFlag] = useState(false);

  // Keyboard interactive states
  const [shift, setShift] = useState(false);
  const [symbolsMode, setSymbolsMode] = useState(false);
  const [emojiPanelOpen, setEmojiPanelOpen] = useState(false);
  const [clipboardPanelOpen, setClipboardPanelOpen] = useState(false);
  const [pressedKey, setPressedKey] = useState<string | null>(null);

  const activeLang =
    state.languages.find((l) => l.code === state.activeLanguageCode) ??
    state.languages[0];

  const activeTheme = useMemo(() => {
    const all = [...PRESET_THEMES, ...state.customThemes];
    const found = all.find((t) => t.id === state.activeThemeId);
    if (found) {
      // If Padrão Adwaita is selected and dark mode is active with separateLightDarkColors, adapt seamlessly
      if (found.id === 'adwaita_default' && isDark && state.separateLightDarkColors) {
        return PRESET_THEMES.find((t) => t.id === 'adwaita_dark') ?? found;
      }
      return found;
    }
    return isDark ? PRESET_THEMES[1] : PRESET_THEMES[0];
  }, [state.activeThemeId, state.customThemes, state.separateLightDarkColors, isDark]);

  const colors = activeTheme.colors;

  const isSplitActive =
    state.modules.split_keyboard.enabled && state.modules.split_keyboard.portrait;

  const showTopBar =
    !state.hideTopBarGlobally && state.topBarMode !== 'Oculta';
  const showToolbarIcons =
    showTopBar &&
    (state.topBarMode === 'Teclas da barra e sugestões' ||
      state.topBarMode === 'Apenas teclas da barra');
  const showSuggestionWords =
    showTopBar &&
    state.showSuggestions &&
    (state.topBarMode === 'Teclas da barra e sugestões' ||
      state.topBarMode === 'Apenas sugestões');

  const keyHeightPx = Math.round(42 * (state.keyboardHeight / 100));
  const keyRadiusClass =
    state.themeStyle === 'Plano'
      ? 'rounded-sm'
      : state.themeStyle === 'Contorno'
        ? 'rounded-xl'
        : 'rounded-lg';

  const currentSuggestions = useMemo(() => {
    const words = text.trim().split(/\s+/);
    const last = (words[words.length - 1] || '').toLowerCase();
    if (last.startsWith('mod')) return ['ModuBoard', 'modular', 'modo'];
    if (last.startsWith('gno')) return ['GNOME', 'Libadwaita', 'Adwaita'];
    if (last.startsWith('obg')) return ['Obrigado!', 'obrigado', 'obrigada'];
    if (state.emojiBarSuggestions && last.includes('feliz')) return ['😊', 'feliz', 'alegria'];
    return ['ModuBoard', 'teclado', 'GNOME'];
  }, [text, state.emojiBarSuggestions]);

  const clipboardSamples = [
    'https://moduboard.org/temas',
    'contato@moduboard.org',
    'Reunião de design amanhã às 10h',
  ];

  const emojiList = [
    '😀',
    '😊',
    '🔥',
    '✨',
    '🚀',
    state.emojiSkinTone,
    '👍',
    '💙',
    '⌨️',
    '🐧',
    '🎉',
    '💡',
  ];

  if (!open) return null;

  const triggerAiAction = (label: string, customPrompt?: string) => {
    setActiveAiChip(label);
    setAiLoading(true);
    setAiResult(null);
    setCopiedFlag(false);
    window.setTimeout(() => {
      const transformed = simulateAiTransform(text, label, customPrompt);
      setAiLoading(false);
      setAiResult(transformed);
    }, 520);
  };

  const applyKeyPress = (char: string) => {
    setPressedKey(char);
    window.setTimeout(() => setPressedKey(null), 150);

    const out = shift && !symbolsMode ? char.toUpperCase() : char;
    if (activeInputTarget === 'ai_prompt') {
      setAiCommand((prev) => prev + out);
    } else {
      setText((prev) => prev + out);
    }
    if (shift) setShift(false);
  };

  const handleSpace = () => {
    if (activeInputTarget === 'ai_prompt') {
      setAiCommand((prev) => prev + ' ');
      return;
    }

    setText((prev) => {
      // Check live Text Expander shortcuts if enabled!
      if (state.modules.text_expander.enabled) {
        const match = prev.match(/(\S+)$/);
        if (match) {
          const token = match[1];
          const shortcut = state.modules.text_expander.shortcuts.find(
            (s) => s.trigger === token,
          );
          if (shortcut) {
            onNotify(`Atalho "${token}" expandido`);
            return prev.slice(0, prev.length - token.length) + shortcut.expansion + ' ';
          }
        }
      }
      // Double space period
      if (state.doubleSpacePeriod && prev.endsWith(' ') && !prev.endsWith('. ')) {
        return prev.slice(0, -1) + '. ';
      }
      return prev + ' ';
    });

    if (symbolsMode && state.returnAlphaAfterSymbolSpace) {
      setSymbolsMode(false);
    }
  };

  const handleBackspace = () => {
    if (activeInputTarget === 'ai_prompt') {
      setAiCommand((prev) => prev.slice(0, -1));
    } else {
      setText((prev) => prev.slice(0, -1));
    }
  };

  const handleEnter = () => {
    if (activeInputTarget === 'ai_prompt') {
      if (aiCommand.trim()) {
        triggerAiAction('Comando livre', aiCommand);
      }
    } else {
      setText((prev) => prev + '\n');
    }
  };

  const rows = symbolsMode ? SYMBOL_ROWS : LAYOUT_ROWS[activeLang.layout];

  const keyStyle = (isFunctional = false, isAccent = false): React.CSSProperties => {
    const bg = isAccent
      ? colors.accent
      : isFunctional
        ? colors.functionalKeyBg
        : colors.keyBg;
    const isOutline = state.themeStyle === 'Contorno' && !isAccent;
    return {
      backgroundColor: isOutline ? 'transparent' : bg,
      color: isAccent ? '#FFFFFF' : colors.keyText,
      borderColor: isOutline
        ? colors.accent
        : state.keyBorders
          ? 'rgba(148, 163, 184, 0.28)'
          : 'transparent',
      borderWidth: isOutline || state.keyBorders ? 1 : 0,
      height: `${keyHeightPx}px`,
      fontSize: `${Math.round(15 * (state.keyboardFontScale / 100))}px`,
    };
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#FAFAFA] dark:bg-[#1E1E1E] pt-safe">
      {/* Top Bar of Isolated Keyboard Tester */}
      <header className="flex items-center justify-between gap-3 px-4 sm:px-6 h-14 bg-white dark:bg-[#252525] border-b border-[#E2E8F0] dark:border-[#363636] shrink-0">
        <div className="min-w-0">
          <div className="text-[15.5px] font-bold text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
            Testar Teclado
          </div>
          <div className="text-[11.5px] text-[#64748B] dark:text-[#9CA3AF] truncate">
            {activeLang.name} · {activeLang.layout} · {activeTheme.name}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setText(SAMPLE_TEXT);
              setAiResult(null);
            }}
            title="Restaurar texto de exemplo"
            className="w-9 h-9 rounded-full bg-[#F1F5F9] dark:bg-[#343434] flex items-center justify-center hover:bg-[#E2E8F0] dark:hover:bg-[#404040] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#475569] dark:text-[#CBD5E1]" />
          </button>
          <button
            type="button"
            onClick={() => {
              setText('');
              setAiResult(null);
            }}
            title="Limpar campo"
            className="w-9 h-9 rounded-full bg-[#F1F5F9] dark:bg-[#343434] flex items-center justify-center hover:bg-[#E2E8F0] dark:hover:bg-[#404040] cursor-pointer"
          >
            <Eraser className="w-4 h-4 text-[#475569] dark:text-[#CBD5E1]" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar teste do teclado"
            className="h-9 px-3.5 rounded-full bg-[#3584E4] dark:bg-[#62A0EA] text-white dark:text-[#101824] text-[12.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Fechar</span>
          </button>
        </div>
      </header>

      {/* Isolated Clean Text Field */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 flex flex-col max-w-3xl w-full mx-auto">
        <div
          onClick={() => setActiveInputTarget('editor')}
          className={`flex-1 min-h-[120px] rounded-2xl bg-white dark:bg-[#2A2A2A] border p-4 flex flex-col transition-colors ${
            activeInputTarget === 'editor'
              ? 'border-[#3584E4] dark:border-[#62A0EA] ring-2 ring-[#3584E4]/15'
              : 'border-[#E2E8F0] dark:border-[#3A3A3A]'
          }`}
        >
          <div className="flex items-center justify-between text-[11.5px] text-[#64748B] dark:text-[#9CA3AF] mb-2">
            <span>Campo de texto isolado · toque nas teclas abaixo para digitar</span>
            <span className="font-mono tabular-nums">{text.length} caracteres</span>
          </div>
          <textarea
            value={text}
            onFocus={() => setActiveInputTarget('editor')}
            onChange={(e) => setText(e.target.value)}
            placeholder="Digite aqui usando o teclado ModuBoard abaixo..."
            className="flex-1 w-full resize-none bg-transparent text-[15.5px] leading-relaxed text-[#1E1E1E] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none"
          />
          {state.modules.privacy_incognito.enabled &&
            state.modules.privacy_incognito.incognitoMode && (
              <div className="mt-2 pt-2 border-t border-[#F1F5F9] dark:border-[#363636] inline-flex items-center gap-1.5 text-[11.5px] text-[#64748B] dark:text-[#9CA3AF]">
                <EyeOff className="w-3.5 h-3.5" />
                <span>Modo anônimo ativo — aprendizado pausado</span>
              </div>
            )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* IME WINDOW: SLOT SUPERIOR DE IA + CORPO DO TECLADO                */}
      {/* ================================================================= */}
      <div className="w-full max-w-3xl mx-auto shrink-0 pb-safe">
        {/* SLOT SUPERIOR: Faixa do Assistente de IA (Acima da barra do teclado, sem cobrir as teclas) */}
        {state.modules.ai_assistant.enabled && aiSlotOpen && (
          <div className="mx-2 mb-1.5 rounded-2xl bg-white dark:bg-[#2A2A2A] border border-[#3584E4]/30 dark:border-[#62A0EA]/35 p-2.5 space-y-2 shadow-sm">
            {/* Row 1: Scrollable Quick Action Chips + Close (X) */}
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#3584E4] dark:bg-[#62A0EA] text-white dark:text-[#101824] flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>

              <div className="flex-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {state.modules.ai_assistant.quickActions.map((qa: AIQuickAction) => {
                  const active = activeAiChip === qa.label;
                  return (
                    <button
                      key={qa.id}
                      type="button"
                      onClick={() => triggerAiAction(qa.label, qa.prompt)}
                      className={`px-3 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#3584E4] dark:bg-[#62A0EA] text-white dark:text-[#101824]'
                          : 'bg-[#F1F5F9] dark:bg-[#353535] text-[#1E1E1E] dark:text-[#F3F4F6] hover:bg-[#E2E8F0] dark:hover:bg-[#404040]'
                      }`}
                    >
                      {qa.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setAiSlotOpen(false);
                  setActiveInputTarget('editor');
                }}
                aria-label="Fechar Slot Superior de IA"
                className="w-7 h-7 rounded-full bg-[#F1F5F9] dark:bg-[#383838] hover:bg-[#E2E8F0] dark:hover:bg-[#454545] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5 text-[#475569] dark:text-[#CBD5E1]" />
              </button>
            </div>

            {/* Row 2: Free-form Command Field (uses the keyboard below!) */}
            <div
              onClick={() => setActiveInputTarget('ai_prompt')}
              className={`flex items-center gap-2 rounded-xl px-3 py-1.5 bg-[#F4F6F9] dark:bg-[#323232] border transition-colors ${
                activeInputTarget === 'ai_prompt'
                  ? 'border-[#3584E4] dark:border-[#62A0EA]'
                  : 'border-transparent'
              }`}
            >
              <input
                type="text"
                value={aiCommand}
                onFocus={() => setActiveInputTarget('ai_prompt')}
                onChange={(e) => setAiCommand(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && aiCommand.trim()) {
                    e.preventDefault();
                    triggerAiAction('Comando livre', aiCommand);
                  }
                }}
                placeholder='Comando livre (ex.: "Deixe mais amigável") — use o teclado abaixo'
                className="flex-1 bg-transparent text-[12.5px] text-[#1E1E1E] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none"
              />
              <button
                type="button"
                disabled={!aiCommand.trim() || aiLoading}
                onClick={() => triggerAiAction('Comando livre', aiCommand)}
                aria-label="Executar comando de IA"
                className="w-7 h-7 rounded-full bg-[#3584E4] dark:bg-[#62A0EA] text-white dark:text-[#101824] flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Row 3: Compact Loading or Generated Result + 3 Pill Actions */}
            {aiLoading && (
              <div className="rounded-xl bg-[#F4F6F9] dark:bg-[#323232] p-2.5 space-y-1.5">
                <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#3584E4] dark:text-[#62A0EA]">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                  <span>
                    Processando com {state.modules.ai_assistant.provider} ({state.modules.ai_assistant.model})...
                  </span>
                </div>
                <div className="h-2 w-4/5 rounded-full bg-[#3584E4]/25 animate-adw-pulse" />
                <div className="h-2 w-3/5 rounded-full bg-[#3584E4]/15 animate-adw-pulse" />
              </div>
            )}

            {aiResult && !aiLoading && (
              <div className="rounded-xl bg-[#F4F6F9] dark:bg-[#323232] p-2.5 space-y-2 border border-[#E2E8F0] dark:border-[#3E3E3E]">
                <p className="text-[12.5px] leading-snug text-[#1E1E1E] dark:text-[#F3F4F6] max-h-20 overflow-y-auto">
                  {aiResult}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <AdwPillButton
                    size="sm"
                    onClick={() => {
                      setText(aiResult);
                      setAiResult(null);
                      setActiveInputTarget('editor');
                      onNotify('Texto substituído no campo');
                    }}
                  >
                    Substituir
                  </AdwPillButton>
                  <AdwPillButton
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setText((prev) => (prev ? `${prev}\n\n${aiResult}` : aiResult));
                      setAiResult(null);
                      setActiveInputTarget('editor');
                      onNotify('Resultado inserido abaixo');
                    }}
                  >
                    Inserir abaixo
                  </AdwPillButton>
                  <AdwPillButton
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(aiResult);
                      } catch {
                        // Clipboard API fallback
                      }
                      setCopiedFlag(true);
                      onNotify('Resultado copiado');
                    }}
                  >
                    {copiedFlag ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <ClipboardCheck className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedFlag ? 'Copiado' : 'Copiar'}</span>
                  </AdwPillButton>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CORPO VISUAL DO TECLADO (IME) */}
        <div
          style={{
            backgroundColor: colors.keyboardBg,
            paddingLeft: `${Math.max(4, state.sidePadding)}px`,
            paddingRight: `${Math.max(4, state.sidePadding)}px`,
            paddingBottom: `${Math.max(8, state.bottomPadding)}px`,
          }}
          className="rounded-t-2xl sm:rounded-2xl pt-1.5 select-none border-t border-black/10 dark:border-white/10 transition-colors"
        >
          {/* Barra Superior do Teclado (Sugestões + Teclas da Barra) */}
          {showTopBar && (
            <div className="flex items-center justify-between gap-2 px-1.5 pb-1.5 min-h-[36px]">
              {showToolbarIcons && (
                <div className="flex items-center gap-1">
                  {state.modules.ai_assistant.enabled && (
                    <button
                      type="button"
                      onClick={() => setAiSlotOpen((v) => !v)}
                      title="Alternar Slot Superior de IA"
                      style={{
                        backgroundColor: aiSlotOpen
                          ? colors.accent
                          : colors.functionalKeyBg,
                        color: aiSlotOpen ? '#FFFFFF' : colors.keyText,
                      }}
                      className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>
                  )}

                  {state.modules.clipboard.enabled && (
                    <button
                      type="button"
                      onClick={() => {
                        setClipboardPanelOpen((v) => !v);
                        setEmojiPanelOpen(false);
                      }}
                      title="Área de Transferência"
                      style={{
                        backgroundColor: clipboardPanelOpen
                          ? colors.accent
                          : colors.functionalKeyBg,
                        color: clipboardPanelOpen ? '#FFFFFF' : colors.keyText,
                      }}
                      className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                    >
                      <Clipboard className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setText((prev) => prev.replace(/\s*\S+\s*$/, ''))}
                    title="Desfazer última palavra"
                    style={{
                      backgroundColor: colors.functionalKeyBg,
                      color: colors.keyText,
                    }}
                    className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {showSuggestionWords && (
                <div className="flex-1 flex items-center justify-around gap-1 overflow-x-auto no-scrollbar">
                  {currentSuggestions.map((word, idx) => (
                    <button
                      key={word}
                      type="button"
                      onClick={() => {
                        const addSpace = state.autoSpaceAfterSuggestion ? ' ' : '';
                        if (activeInputTarget === 'ai_prompt') {
                          setAiCommand((prev) => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}${word}${addSpace}`);
                        } else {
                          setText((prev) => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}${word}${addSpace}`);
                        }
                      }}
                      style={{
                        color: idx === 1 ? colors.accent : colors.suggestionText,
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[13px] whitespace-nowrap cursor-pointer hover:bg-black/5 dark:hover:bg-white/10 ${
                        idx === 1 ? 'font-bold' : 'font-medium opacity-85'
                      }`}
                    >
                      {word}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Optional inline Emoji Panel */}
          {emojiPanelOpen && (
            <div className="px-1.5 pb-2">
              <div
                style={{ backgroundColor: colors.functionalKeyBg }}
                className="rounded-xl p-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
              >
                {emojiList.map((emo) => (
                  <button
                    key={emo}
                    type="button"
                    onClick={() => {
                      applyKeyPress(emo);
                      if (state.returnAlphaAfterEmoji) setEmojiPanelOpen(false);
                    }}
                    style={{
                      fontSize: `${Math.round(20 * (state.emojiFontScale / 100))}px`,
                    }}
                    className="w-9 h-9 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    {emo}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Optional inline Clipboard History Strip */}
          {clipboardPanelOpen && (
            <div className="px-1.5 pb-2">
              <div
                style={{ backgroundColor: colors.functionalKeyBg }}
                className="rounded-xl p-2 space-y-1"
              >
                <div
                  style={{ color: colors.hintText }}
                  className="text-[10.5px] font-semibold px-1"
                >
                  Histórico da Área de Transferência
                </div>
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                  {clipboardSamples.map((clip) => (
                    <button
                      key={clip}
                      type="button"
                      onClick={() => {
                        setText((prev) => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}${clip}`);
                        if (state.modules.clipboard.returnAlphaAfterPaste) {
                          setClipboardPanelOpen(false);
                        }
                        onNotify('Item colado do histórico');
                      }}
                      style={{
                        backgroundColor: colors.keyBg,
                        color: colors.keyText,
                      }}
                      className="px-3 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {clip}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Keys Body */}
          <div style={{ rowGap: `${Math.max(4, state.keySpacing)}px` }} className="flex flex-col px-1">
            {/* Number Row (if enabled) */}
            {state.numberRowEnabled && (!symbolsMode || state.numberRowInSymbols) && (
              <div
                style={{ gap: `${Math.max(3, state.keySpacing)}px` }}
                className="flex items-center"
              >
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((num, idx) => (
                  <React.Fragment key={num}>
                    {isSplitActive && idx === 5 && (
                      <div style={{ width: `${state.modules.split_keyboard.spacerWidthPercent}%` }} />
                    )}
                    <button
                      type="button"
                      onClick={() => applyKeyPress(num)}
                      style={{
                        ...keyStyle(false, false),
                        height: `${Math.round(keyHeightPx * 0.82)}px`,
                      }}
                      className={`relative flex-1 ${keyRadiusClass} font-semibold flex items-center justify-center active:scale-95 transition-transform cursor-pointer`}
                    >
                      {state.numberRowHints && (
                        <span
                          style={{ color: colors.hintText }}
                          className="absolute top-0.5 right-1 text-[8.5px] font-mono opacity-80"
                        >
                          {NUMBER_HINTS[idx]}
                        </span>
                      )}
                      {num}
                    </button>
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* Row 1 */}
            <div
              style={{ gap: `${Math.max(3, state.keySpacing)}px` }}
              className="flex items-center"
            >
              {rows[0].map((k, idx) => {
                const label = shift && !symbolsMode ? k.toUpperCase() : k;
                const isPopped = state.keyPopupOnPress && pressedKey === k;
                return (
                  <React.Fragment key={`r1-${k}-${idx}`}>
                    {isSplitActive && idx === Math.floor(rows[0].length / 2) && (
                      <div style={{ width: `${state.modules.split_keyboard.spacerWidthPercent}%` }} />
                    )}
                    <button
                      type="button"
                      onClick={() => applyKeyPress(k)}
                      style={keyStyle(false, false)}
                      className={`relative flex-1 ${keyRadiusClass} font-medium flex items-center justify-center active:scale-95 transition-transform cursor-pointer`}
                    >
                      {isPopped && (
                        <span
                          style={{
                            backgroundColor: colors.accent,
                            color: '#FFFFFF',
                          }}
                          className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 w-10 h-10 rounded-xl shadow-md flex items-center justify-center text-[18px] font-bold z-20"
                        >
                          {label}
                        </span>
                      )}
                      {label}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Row 2 */}
            <div
              style={{ gap: `${Math.max(3, state.keySpacing)}px` }}
              className="flex items-center px-2.5"
            >
              {rows[1].map((k, idx) => {
                const label = shift && !symbolsMode ? k.toUpperCase() : k;
                const isPopped = state.keyPopupOnPress && pressedKey === k;
                return (
                  <React.Fragment key={`r2-${k}-${idx}`}>
                    {isSplitActive && idx === Math.floor(rows[1].length / 2) && (
                      <div style={{ width: `${state.modules.split_keyboard.spacerWidthPercent}%` }} />
                    )}
                    <button
                      type="button"
                      onClick={() => applyKeyPress(k)}
                      style={keyStyle(false, false)}
                      className={`relative flex-1 ${keyRadiusClass} font-medium flex items-center justify-center active:scale-95 transition-transform cursor-pointer`}
                    >
                      {isPopped && (
                        <span
                          style={{
                            backgroundColor: colors.accent,
                            color: '#FFFFFF',
                          }}
                          className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 w-10 h-10 rounded-xl shadow-md flex items-center justify-center text-[18px] font-bold z-20"
                        >
                          {label}
                        </span>
                      )}
                      {label}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Row 3: Shift + Letters + Backspace */}
            <div
              style={{ gap: `${Math.max(3, state.keySpacing)}px` }}
              className="flex items-center"
            >
              <button
                type="button"
                onClick={() => setShift((v) => !v)}
                style={keyStyle(true, shift)}
                aria-label="Shift"
                className={`w-12 sm:w-14 ${keyRadiusClass} flex items-center justify-center active:scale-95 transition-transform cursor-pointer`}
              >
                <ArrowUp className="w-4 h-4" />
              </button>

              {rows[2].map((k, idx) => {
                const label = shift && !symbolsMode ? k.toUpperCase() : k;
                const isPopped = state.keyPopupOnPress && pressedKey === k;
                return (
                  <React.Fragment key={`r3-${k}-${idx}`}>
                    {isSplitActive && idx === Math.floor(rows[2].length / 2) && (
                      <div style={{ width: `${state.modules.split_keyboard.spacerWidthPercent}%` }} />
                    )}
                    <button
                      type="button"
                      onClick={() => applyKeyPress(k)}
                      style={keyStyle(false, false)}
                      className={`relative flex-1 ${keyRadiusClass} font-medium flex items-center justify-center active:scale-95 transition-transform cursor-pointer`}
                    >
                      {isPopped && (
                        <span
                          style={{
                            backgroundColor: colors.accent,
                            color: '#FFFFFF',
                          }}
                          className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 w-10 h-10 rounded-xl shadow-md flex items-center justify-center text-[18px] font-bold z-20"
                        >
                          {label}
                        </span>
                      )}
                      {label}
                    </button>
                  </React.Fragment>
                );
              })}

              <button
                type="button"
                onClick={handleBackspace}
                style={keyStyle(true, false)}
                aria-label="Apagar"
                className={`w-12 sm:w-14 ${keyRadiusClass} flex items-center justify-center active:scale-95 transition-transform cursor-pointer`}
              >
                <Delete className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom Row: Symbols, Emoji (if enabled), Language (if multilingual), Spacebar, Period, Enter */}
            <div
              style={{ gap: `${Math.max(3, state.keySpacing)}px` }}
              className="flex items-center"
            >
              <button
                type="button"
                onClick={() => {
                  setSymbolsMode((v) => !v);
                  setEmojiPanelOpen(false);
                }}
                style={keyStyle(true, symbolsMode)}
                className={`px-3 min-w-[48px] ${keyRadiusClass} text-[12.5px] font-semibold flex items-center justify-center active:scale-95 transition-transform cursor-pointer`}
              >
                {symbolsMode ? 'ABC' : '?123'}
              </button>

              {state.dedicatedEmojiKey && (
                <button
                  type="button"
                  onClick={() => {
                    setEmojiPanelOpen((v) => !v);
                    setClipboardPanelOpen(false);
                  }}
                  style={keyStyle(true, emojiPanelOpen)}
                  aria-label="Emojis"
                  className={`w-10 ${keyRadiusClass} flex items-center justify-center active:scale-95 transition-transform cursor-pointer`}
                >
                  <Smile className="w-4 h-4" />
                </button>
              )}

              {state.modules.multilingual.enabled &&
                state.modules.multilingual.languageSwitchKey && (
                  <button
                    type="button"
                    onClick={() => onNotify(`Idioma ativo: ${activeLang.name}`)}
                    style={keyStyle(true, false)}
                    aria-label="Trocar idioma"
                    className={`w-10 ${keyRadiusClass} flex items-center justify-center active:scale-95 transition-transform cursor-pointer`}
                  >
                    <Globe className="w-4 h-4" />
                  </button>
                )}

              <button
                type="button"
                onClick={handleSpace}
                style={{
                  backgroundColor:
                    state.themeStyle === 'Contorno'
                      ? 'transparent'
                      : colors.spacebarBg,
                  color: colors.spacebarText,
                  borderColor:
                    state.themeStyle === 'Contorno'
                      ? colors.accent
                      : state.keyBorders
                        ? 'rgba(148, 163, 184, 0.28)'
                        : 'transparent',
                  borderWidth:
                    state.themeStyle === 'Contorno' || state.keyBorders ? 1 : 0,
                  height: `${keyHeightPx}px`,
                }}
                className={`flex-1 ${keyRadiusClass} text-[12px] font-medium flex items-center justify-center active:scale-[0.99] transition-transform cursor-pointer truncate px-2`}
              >
                {state.spacebarCustomText.trim() ||
                  `${activeLang.name.split(' ')[0]} · ${activeLang.layout}`}
              </button>

              <button
                type="button"
                onClick={() => applyKeyPress('.')}
                style={keyStyle(true, false)}
                className={`w-10 ${keyRadiusClass} font-bold flex items-center justify-center active:scale-95 transition-transform cursor-pointer`}
              >
                .
              </button>

              <button
                type="button"
                onClick={handleEnter}
                style={keyStyle(false, true)}
                aria-label="Enter"
                className={`w-14 ${keyRadiusClass} flex items-center justify-center active:scale-95 transition-transform cursor-pointer`}
              >
                <CornerDownLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
