import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  FolderOpen,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { MODULES_META } from '../../data/defaults';
import {
  AIQuickAction,
  ModuBoardState,
  ModuleKey,
  TextShortcut,
} from '../../types/moduboard';
import {
  AdwActionRow,
  AdwCard,
  AdwPillButton,
  AdwSection,
  AdwSegmented,
  AdwSelectRow,
  AdwSheet,
  AdwSliderRow,
  AdwToggleRow,
} from '../ui/AdwControls';
import { getModuleIcon } from '../ui/ModuBoardVisuals';

interface ModuleDetailScreenProps {
  moduleKey: ModuleKey;
  state: ModuBoardState;
  onUpdate: (updater: (prev: ModuBoardState) => ModuBoardState) => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}

const MODELS_BY_PROVIDER: Record<
  ModuBoardState['modules']['ai_assistant']['provider'],
  string[]
> = {
  Gemini: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash-lite'],
  OpenAI: ['gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4.1'],
  Groq: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768'],
  OpenRouter: [
    'google/gemini-2.5-flash',
    'anthropic/claude-3.7-sonnet',
    'openai/gpt-4o-mini',
    'meta-llama/llama-3.3-70b-instruct',
  ],
  'Customizado OpenAI-compatible': ['local-llm-8b', 'qwen2.5-14b-instruct', 'custom-model'],
};

export const ModuleDetailScreen: React.FC<ModuleDetailScreenProps> = ({
  moduleKey,
  state,
  onUpdate,
  onBack,
  onNotify,
}) => {
  const meta = MODULES_META.find((m) => m.key === moduleKey)!;

  // AI Assistant local UI state
  const [showApiKey, setShowApiKey] = useState(false);
  const [testingConn, setTestingConn] = useState(false);
  const [connResult, setConnResult] = useState<string | null>(null);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [editingAction, setEditingAction] = useState<AIQuickAction | null>(null);
  const [actionLabel, setActionLabel] = useState('');
  const [actionPrompt, setActionPrompt] = useState('');

  // Text Expander local UI state
  const [shortcutFilter, setShortcutFilter] = useState('Todos');
  const [shortcutModalOpen, setShortcutModalOpen] = useState(false);
  const [editingShortcut, setEditingShortcut] = useState<TextShortcut | null>(null);
  const [shortcutTrigger, setShortcutTrigger] = useState('');
  const [shortcutExpansion, setShortcutExpansion] = useState('');
  const [shortcutLang, setShortcutLang] = useState('pt-BR');

  const updateMod = <K extends ModuleKey>(
    key: K,
    patch: Partial<ModuBoardState['modules'][K]>,
  ) => {
    onUpdate((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        [key]: {
          ...prev.modules[key],
          ...patch,
        },
      },
    }));
  };

  const handleTestConnection = () => {
    setTestingConn(true);
    setConnResult(null);
    window.setTimeout(() => {
      const ms = 92 + Math.floor(Math.random() * 68);
      setTestingConn(false);
      setConnResult(
        `Conectado a ${state.modules.ai_assistant.provider} (${state.modules.ai_assistant.model}) · ${ms} ms`,
      );
      onNotify(`Conexão validada em ${ms} ms`);
    }, 650);
  };

  const openActionEditor = (action?: AIQuickAction) => {
    if (action) {
      setEditingAction(action);
      setActionLabel(action.label);
      setActionPrompt(action.prompt);
    } else {
      setEditingAction(null);
      setActionLabel('');
      setActionPrompt('');
    }
    setActionModalOpen(true);
  };

  const saveQuickAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionLabel.trim() || !actionPrompt.trim()) return;
    const current = state.modules.ai_assistant.quickActions;
    const next = editingAction
      ? current.map((a) =>
          a.id === editingAction.id
            ? { ...a, label: actionLabel.trim(), prompt: actionPrompt.trim() }
            : a,
        )
      : [
          ...current,
          {
            id: `qa_${Date.now()}`,
            label: actionLabel.trim(),
            prompt: actionPrompt.trim(),
          },
        ];
    updateMod('ai_assistant', { quickActions: next });
    setActionModalOpen(false);
    onNotify(editingAction ? 'Ação rápida atualizada' : 'Nova ação rápida adicionada');
  };

  const openShortcutEditor = (item?: TextShortcut) => {
    if (item) {
      setEditingShortcut(item);
      setShortcutTrigger(item.trigger);
      setShortcutExpansion(item.expansion);
      setShortcutLang(item.language);
    } else {
      setEditingShortcut(null);
      setShortcutTrigger('');
      setShortcutExpansion('');
      setShortcutLang('pt-BR');
    }
    setShortcutModalOpen(true);
  };

  const saveShortcut = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shortcutTrigger.trim() || !shortcutExpansion.trim()) return;
    const current = state.modules.text_expander.shortcuts;
    const next = editingShortcut
      ? current.map((s) =>
          s.id === editingShortcut.id
            ? {
                ...s,
                trigger: shortcutTrigger.trim(),
                expansion: shortcutExpansion.trim(),
                language: shortcutLang,
              }
            : s,
        )
      : [
          {
            id: `ts_${Date.now()}`,
            trigger: shortcutTrigger.trim(),
            expansion: shortcutExpansion.trim(),
            language: shortcutLang,
          },
          ...current,
        ];
    updateMod('text_expander', { shortcuts: next });
    setShortcutModalOpen(false);
    onNotify(editingShortcut ? 'Atalho atualizado' : 'Atalho criado');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar para Módulos"
          className="w-10 h-10 rounded-full bg-white dark:bg-[#2A2A2A] border border-[#E2E8F0] dark:border-[#3A3A3A] flex items-center justify-center hover:bg-[#F4F6F9] dark:hover:bg-[#323232] transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4 text-[#1E1E1E] dark:text-[#F3F4F6]" />
        </button>
        <div
          style={{ backgroundColor: meta.accent }}
          className="w-10 h-10 rounded-full text-white flex items-center justify-center shrink-0"
        >
          {getModuleIcon(moduleKey, 'w-5 h-5')}
        </div>
        <div className="min-w-0">
          <h1 className="text-[18px] font-bold tracking-tight text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
            {meta.title}
          </h1>
          <p className="text-[12px] text-[#64748B] dark:text-[#9CA3AF]">
            Módulos · {meta.badge}
          </p>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 1. ASSISTENTE DE IA [Exclusivo · Slot Superior]                   */}
      {/* ================================================================= */}
      {moduleKey === 'ai_assistant' && (
        <div className="space-y-4">
          <AdwCard className="overflow-hidden">
            <AdwToggleRow
              title="Ativar módulo Assistente de IA"
              subtitle="Exibe o Slot Superior acoplado acima da barra do teclado no IME"
              checked={state.modules.ai_assistant.enabled}
              onChange={(v) => updateMod('ai_assistant', { enabled: v })}
            />
          </AdwCard>

          <AdwSection title="Provedor e credenciais">
            <AdwCard className="overflow-hidden">
              <AdwSelectRow
                title="Provedor"
                value={state.modules.ai_assistant.provider}
                options={[
                  { value: 'Gemini', label: 'Gemini' },
                  { value: 'OpenAI', label: 'OpenAI' },
                  { value: 'Groq', label: 'Groq' },
                  { value: 'OpenRouter', label: 'OpenRouter' },
                  {
                    value: 'Customizado OpenAI-compatible',
                    label: 'Customizado OpenAI-compatible',
                  },
                ]}
                onChange={(provider) => {
                  const defaultModel = MODELS_BY_PROVIDER[provider][0];
                  updateMod('ai_assistant', { provider, model: defaultModel });
                  setConnResult(null);
                }}
              />

              {state.modules.ai_assistant.provider ===
                'Customizado OpenAI-compatible' && (
                <div className="px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] space-y-1.5">
                  <label className="text-[13px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
                    URL base (OpenAI-compatible)
                  </label>
                  <input
                    type="url"
                    value={state.modules.ai_assistant.baseUrl}
                    onChange={(e) =>
                      updateMod('ai_assistant', { baseUrl: e.target.value })
                    }
                    placeholder="https://seu-endpoint.exemplo/v1"
                    className="w-full h-10 rounded-xl bg-[#F4F6F9] dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3 font-mono text-[12.5px] focus:outline-none focus:ring-2 focus:ring-[#FF6EA0]"
                  />
                </div>
              )}

              <div className="px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] space-y-1.5">
                <label className="text-[13px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
                  Chave de API
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={state.modules.ai_assistant.apiKey}
                    onChange={(e) =>
                      updateMod('ai_assistant', { apiKey: e.target.value })
                    }
                    placeholder="Cole sua chave de API local do dispositivo"
                    className="flex-1 h-10 rounded-xl bg-[#F4F6F9] dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3 font-mono text-[12.5px] focus:outline-none focus:ring-2 focus:ring-[#FF6EA0]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey((v) => !v)}
                    aria-label={showApiKey ? 'Ocultar chave' : 'Mostrar chave'}
                    className="w-10 h-10 rounded-xl bg-[#F4F6F9] dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] flex items-center justify-center cursor-pointer"
                  >
                    {showApiKey ? (
                      <EyeOff className="w-4 h-4 text-[#64748B]" />
                    ) : (
                      <Eye className="w-4 h-4 text-[#64748B]" />
                    )}
                  </button>
                </div>
              </div>

              <AdwSelectRow
                title="Modelo"
                value={state.modules.ai_assistant.model}
                options={MODELS_BY_PROVIDER[
                  state.modules.ai_assistant.provider
                ].map((m) => ({ value: m, label: m }))}
                onChange={(model) => updateMod('ai_assistant', { model })}
              />

              <div className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  {connResult ? (
                    <div className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#26A269] dark:text-[#8FF0A4]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{connResult}</span>
                    </div>
                  ) : (
                    <span className="text-[12.5px] text-[#64748B] dark:text-[#9CA3AF]">
                      Verifique latência e autenticação do provedor selecionado
                    </span>
                  )}
                </div>
                <AdwPillButton
                  size="sm"
                  disabled={testingConn}
                  onClick={handleTestConnection}
                >
                  {testingConn ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Zap className="w-3.5 h-3.5" />
                  )}
                  <span>{testingConn ? 'Testando...' : 'Testar conexão'}</span>
                </AdwPillButton>
              </div>
            </AdwCard>
          </AdwSection>

          <AdwSection
            title="Ações rápidas editáveis (Slot Superior)"
            action={
              <AdwPillButton
                size="sm"
                variant="secondary"
                onClick={() => openActionEditor()}
              >
                <Plus className="w-3.5 h-3.5" />
                Nova ação
              </AdwPillButton>
            }
          >
            <AdwCard className="overflow-hidden">
              {state.modules.ai_assistant.quickActions.map((qa) => (
                <div
                  key={qa.id}
                  className="flex items-start justify-between gap-3 px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] last:border-b-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6]">
                      <Sparkles className="w-3.5 h-3.5 text-[#FF6EA0] dark:text-[#FF8BB3]" />
                      <span>{qa.label}</span>
                    </div>
                    <p className="text-[12px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5 leading-snug">
                      {qa.prompt}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openActionEditor(qa)}
                      aria-label={`Editar ${qa.label}`}
                      className="w-8 h-8 rounded-full hover:bg-[#F1F5F9] dark:hover:bg-[#383838] flex items-center justify-center cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5 text-[#64748B] dark:text-[#9CA3AF]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (state.modules.ai_assistant.quickActions.length <= 1) {
                          onNotify('Mantenha pelo menos uma ação rápida');
                          return;
                        }
                        updateMod('ai_assistant', {
                          quickActions:
                            state.modules.ai_assistant.quickActions.filter(
                              (item) => item.id !== qa.id,
                            ),
                        });
                        onNotify(`Ação "${qa.label}" removida`);
                      }}
                      aria-label={`Remover ${qa.label}`}
                      className="w-8 h-8 rounded-full hover:bg-[#C01C28]/10 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-[#94A3B8] hover:text-[#C01C28]" />
                    </button>
                  </div>
                </div>
              ))}
            </AdwCard>
          </AdwSection>

          <AdwSheet
            open={actionModalOpen}
            onClose={() => setActionModalOpen(false)}
            title={editingAction ? 'Editar ação rápida' : 'Nova ação rápida de IA'}
            subtitle="Aparecerá imediatamente nos chips do Slot Superior ao testar o teclado"
          >
            <form onSubmit={saveQuickAction} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
                  Nome do chip
                </label>
                <input
                  type="text"
                  value={actionLabel}
                  onChange={(e) => setActionLabel(e.target.value)}
                  placeholder="Ex.: Mais amigável, Em tópicos..."
                  className="w-full h-11 rounded-xl bg-white dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3.5 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#FF6EA0]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
                  Instrução / Prompt
                </label>
                <textarea
                  rows={3}
                  value={actionPrompt}
                  onChange={(e) => setActionPrompt(e.target.value)}
                  placeholder="Descreva como a IA deve transformar o texto digitado..."
                  className="w-full rounded-xl bg-white dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] p-3 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#FF6EA0]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <AdwPillButton
                  variant="secondary"
                  onClick={() => setActionModalOpen(false)}
                >
                  Cancelar
                </AdwPillButton>
                <AdwPillButton
                  type="submit"
                  disabled={!actionLabel.trim() || !actionPrompt.trim()}
                >
                  Salvar ação
                </AdwPillButton>
              </div>
            </form>
          </AdwSheet>
        </div>
      )}

      {/* ================================================================= */}
      {/* 2. ÁREA DE TRANSFERÊNCIA                                          */}
      {/* ================================================================= */}
      {moduleKey === 'clipboard' && (
        <div className="space-y-4">
          <AdwCard className="overflow-hidden">
            <AdwToggleRow
              title="Ativar histórico da área de transferência"
              checked={state.modules.clipboard.enabled}
              onChange={(v) => updateMod('clipboard', { enabled: v })}
            />
            <AdwSelectRow
              title="Tempo de retenção do histórico"
              value={state.modules.clipboard.retentionTime}
              options={[
                { value: '1 hora', label: '1 hora' },
                { value: '6 horas', label: '6 horas' },
                { value: '24 horas', label: '24 horas' },
                { value: '7 dias', label: '7 dias' },
                { value: 'Sem limite', label: 'Sem limite' },
              ]}
              onChange={(v) => updateMod('clipboard', { retentionTime: v })}
            />
            <AdwToggleRow
              title="Mostrar itens fixados no topo"
              checked={state.modules.clipboard.pinnedOnTop}
              onChange={(v) => updateMod('clipboard', { pinnedOnTop: v })}
            />
            <AdwToggleRow
              title="Adicionar imagens e outros arquivos ao histórico"
              checked={state.modules.clipboard.saveImagesAndFiles}
              onChange={(v) =>
                updateMod('clipboard', { saveImagesAndFiles: v })
              }
            />
            <AdwSliderRow
              title="Limite de tamanho da área de transferência"
              value={state.modules.clipboard.maxItemsLimit}
              min={10}
              max={100}
              step={5}
              unit=" itens"
              onChange={(v) => updateMod('clipboard', { maxItemsLimit: v })}
            />
            <AdwToggleRow
              title="Sugerir conteúdo da área de transferência na barra"
              checked={state.modules.clipboard.suggestInTopBar}
              onChange={(v) => updateMod('clipboard', { suggestInTopBar: v })}
            />
            <AdwToggleRow
              title="Voltar ao teclado alfabético após colar"
              checked={state.modules.clipboard.returnAlphaAfterPaste}
              onChange={(v) =>
                updateMod('clipboard', { returnAlphaAfterPaste: v })
              }
            />
          </AdwCard>

          <AdwSection title="Layout da área de transferência">
            <AdwCard className="overflow-hidden">
              <div className="px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] space-y-1.5">
                <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
                  Teclas da barra da área de transferência
                </div>
                <input
                  type="text"
                  value={state.modules.clipboard.clipboardToolbarKeys}
                  onChange={(e) =>
                    updateMod('clipboard', {
                      clipboardToolbarKeys: e.target.value,
                    })
                  }
                  className="w-full h-10 rounded-xl bg-[#F4F6F9] dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#FF6EA0]"
                />
              </div>
              <AdwSelectRow
                title="Layout da linha inferior da área de transferência"
                value={state.modules.clipboard.clipboardBottomLayout}
                options={[
                  {
                    value: 'Padrão (Colar + Fixar)',
                    label: 'Padrão (Colar + Fixar)',
                  },
                  { value: 'Compacto', label: 'Compacto' },
                  { value: 'Estendido', label: 'Estendido' },
                ]}
                onChange={(v) =>
                  updateMod('clipboard', { clipboardBottomLayout: v })
                }
              />
            </AdwCard>
          </AdwSection>
        </div>
      )}

      {/* ================================================================= */}
      {/* 3. CURSOR & TOUCHPAD                                              */}
      {/* ================================================================= */}
      {moduleKey === 'cursor_touchpad' && (
        <div className="space-y-4">
          <AdwCard className="overflow-hidden">
            <AdwToggleRow
              title="Ativar gestos de cursor e touchpad"
              checked={state.modules.cursor_touchpad.enabled}
              onChange={(v) => updateMod('cursor_touchpad', { enabled: v })}
            />
            <AdwSelectRow
              title="Deslize horizontal na barra de espaço"
              value={state.modules.cursor_touchpad.spacebarHorizontalSwipe}
              options={[
                { value: 'Mover cursor', label: 'Mover cursor' },
                { value: 'Trocar idioma', label: 'Trocar idioma' },
                {
                  value: 'Alternar teclado numérico',
                  label: 'Alternar teclado numérico',
                },
                { value: 'Alternar D-pad', label: 'Alternar D-pad' },
                { value: 'Nenhuma ação', label: 'Nenhuma ação' },
              ]}
              onChange={(v) =>
                updateMod('cursor_touchpad', { spacebarHorizontalSwipe: v })
              }
            />
            <AdwSelectRow
              title="Deslize vertical na barra de espaço"
              value={state.modules.cursor_touchpad.spacebarVerticalSwipe}
              options={[
                { value: 'Modo touchpad', label: 'Modo touchpad' },
                { value: 'Ocultar teclado', label: 'Ocultar teclado' },
                { value: 'Mover cursor', label: 'Mover cursor' },
                { value: 'Trocar idioma', label: 'Trocar idioma' },
                {
                  value: 'Alternar teclado numérico',
                  label: 'Alternar teclado numérico',
                },
                { value: 'Alternar D-pad', label: 'Alternar D-pad' },
                { value: 'Nenhuma ação', label: 'Nenhuma ação' },
              ]}
              onChange={(v) =>
                updateMod('cursor_touchpad', { spacebarVerticalSwipe: v })
              }
            />
            <AdwSelectRow
              title="Deslize na tecla apagar"
              value={state.modules.cursor_touchpad.backspaceSwipe}
              options={[
                { value: 'Desativado', label: 'Desativado' },
                { value: 'Apagar letras', label: 'Apagar letras' },
                { value: 'Apagar palavras', label: 'Apagar palavras' },
              ]}
              onChange={(v) =>
                updateMod('cursor_touchpad', { backspaceSwipe: v })
              }
            />
            <AdwToggleRow
              title="Ocultar teclado por deslize"
              checked={state.modules.cursor_touchpad.swipeDownHideKeyboard}
              onChange={(v) =>
                updateMod('cursor_touchpad', { swipeDownHideKeyboard: v })
              }
            />
            <AdwToggleRow
              title="Tecla D-pad"
              subtitle="Adiciona acesso rápido às setas direcionais e seleção"
              checked={state.modules.cursor_touchpad.dpadKey}
              onChange={(v) => updateMod('cursor_touchpad', { dpadKey: v })}
            />
            <AdwSliderRow
              title="Distância de troca por deslize"
              value={state.modules.cursor_touchpad.swipeSwitchDistance}
              min={10}
              max={60}
              unit=" dp"
              onChange={(v) =>
                updateMod('cursor_touchpad', { swipeSwitchDistance: v })
              }
            />
            <AdwSliderRow
              title="Sensibilidade do touchpad"
              value={state.modules.cursor_touchpad.touchpadSensitivity}
              min={20}
              max={100}
              unit="%"
              onChange={(v) =>
                updateMod('cursor_touchpad', { touchpadSensitivity: v })
              }
            />
            <AdwToggleRow
              title="Rolagem nas bordas do touchpad"
              checked={state.modules.cursor_touchpad.touchpadEdgeScrolling}
              onChange={(v) =>
                updateMod('cursor_touchpad', { touchpadEdgeScrolling: v })
              }
            />
          </AdwCard>
        </div>
      )}

      {/* ================================================================= */}
      {/* 4. EXPANSOR DE TEXTO                                              */}
      {/* ================================================================= */}
      {moduleKey === 'text_expander' && (
        <div className="space-y-4">
          <AdwCard className="overflow-hidden">
            <AdwToggleRow
              title="Ativar expansão automática de atalhos"
              subtitle="Expande ao pressionar espaço (ex.: digite @@ + espaço no Testar Teclado)"
              checked={state.modules.text_expander.enabled}
              onChange={(v) => updateMod('text_expander', { enabled: v })}
            />
            <AdwSelectRow
              title="Formato da tecla de timestamp (data e hora rápida)"
              value={state.modules.text_expander.timestampFormat}
              options={[
                { value: 'dd/MM/yyyy HH:mm', label: '02/12/2026 09:56' },
                { value: 'yyyy-MM-dd', label: '2026-12-02' },
                { value: 'HH:mm:ss', label: '09:56:40' },
                { value: 'dd MMM yyyy', label: '02 dez 2026' },
              ]}
              onChange={(v) =>
                updateMod('text_expander', { timestampFormat: v })
              }
            />
          </AdwCard>

          <AdwSection
            title="Lista de atalhos"
            action={
              <AdwPillButton
                size="sm"
                onClick={() => openShortcutEditor()}
              >
                <Plus className="w-3.5 h-3.5" />
                Criar atalho
              </AdwPillButton>
            }
          >
            <div className="flex flex-wrap gap-1.5 px-1">
              {['Todos', 'pt-BR', 'en-US'].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setShortcutFilter(lang)}
                  className={`px-3 py-1 rounded-full text-[12px] font-semibold cursor-pointer ${
                    shortcutFilter === lang
                      ? 'bg-[#FF6EA0] text-white'
                      : 'bg-[#EFEFEF] dark:bg-[#323232] text-[#64748B] dark:text-[#CBD5E1]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <AdwCard className="overflow-hidden">
              {state.modules.text_expander.shortcuts
                .filter(
                  (s) =>
                    shortcutFilter === 'Todos' ||
                    s.language === shortcutFilter ||
                    s.language === 'Todos',
                )
                .map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] last:border-b-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[13px] font-bold text-[#D93870] dark:text-[#FF8BB3]">
                          {s.trigger}
                        </span>
                        <span className="text-[#94A3B8]">→</span>
                        <span className="text-[13.5px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
                          {s.expansion}
                        </span>
                      </div>
                      <div className="text-[11.5px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
                        Idioma: {s.language}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openShortcutEditor(s)}
                        aria-label={`Editar atalho ${s.trigger}`}
                        className="w-8 h-8 rounded-full hover:bg-[#F1F5F9] dark:hover:bg-[#383838] flex items-center justify-center cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5 text-[#64748B]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateMod('text_expander', {
                            shortcuts:
                              state.modules.text_expander.shortcuts.filter(
                                (item) => item.id !== s.id,
                              ),
                          });
                          onNotify(`Atalho "${s.trigger}" excluído`);
                        }}
                        aria-label={`Excluir atalho ${s.trigger}`}
                        className="w-8 h-8 rounded-full hover:bg-[#C01C28]/10 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-[#94A3B8] hover:text-[#C01C28]" />
                      </button>
                    </div>
                  </div>
                ))}
            </AdwCard>
          </AdwSection>

          <AdwSheet
            open={shortcutModalOpen}
            onClose={() => setShortcutModalOpen(false)}
            title={editingShortcut ? 'Editar atalho' : 'Novo atalho de texto'}
            subtitle="Digite o gatilho curto e a frase que será inserida automaticamente"
          >
            <form onSubmit={saveShortcut} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
                    Atalho
                  </label>
                  <input
                    type="text"
                    value={shortcutTrigger}
                    onChange={(e) => setShortcutTrigger(e.target.value)}
                    placeholder="Ex.: @@ ou end"
                    className="w-full h-10 rounded-xl bg-white dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3 font-mono text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#FF6EA0]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
                    Idioma
                  </label>
                  <select
                    value={shortcutLang}
                    onChange={(e) => setShortcutLang(e.target.value)}
                    className="w-full h-10 rounded-xl bg-white dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3 text-[13.5px]"
                  >
                    <option value="Todos">Todos</option>
                    <option value="pt-BR">pt-BR</option>
                    <option value="en-US">en-US</option>
                    <option value="es-ES">es-ES</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
                  Frase / Palavra expandida
                </label>
                <textarea
                  rows={3}
                  value={shortcutExpansion}
                  onChange={(e) => setShortcutExpansion(e.target.value)}
                  placeholder="Texto completo a expandir..."
                  className="w-full rounded-xl bg-white dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] p-3 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#FF6EA0]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <AdwPillButton
                  variant="secondary"
                  onClick={() => setShortcutModalOpen(false)}
                >
                  Cancelar
                </AdwPillButton>
                <AdwPillButton
                  type="submit"
                  disabled={!shortcutTrigger.trim() || !shortcutExpansion.trim()}
                >
                  Salvar atalho
                </AdwPillButton>
              </div>
            </form>
          </AdwSheet>
        </div>
      )}

      {/* ================================================================= */}
      {/* 5. MODO MULTILÍNGUE                                               */}
      {/* ================================================================= */}
      {moduleKey === 'multilingual' && (
        <div className="space-y-4">
          <AdwCard className="overflow-hidden">
            <AdwToggleRow
              title="Ativar Modo Multilíngue"
              checked={state.modules.multilingual.enabled}
              onChange={(v) => updateMod('multilingual', { enabled: v })}
            />
          </AdwCard>

          <AdwSection title="Idiomas secundários simultâneos">
            <AdwCard className="overflow-hidden">
              {state.languages.map((lang) => {
                const checked =
                  state.modules.multilingual.simultaneousLanguages.includes(
                    lang.code,
                  );
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      const list =
                        state.modules.multilingual.simultaneousLanguages;
                      const next = checked
                        ? list.filter((c) => c !== lang.code)
                        : [...list, lang.code];
                      updateMod('multilingual', { simultaneousLanguages: next });
                    }}
                    className="w-full flex items-center justify-between px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] last:border-b-0 hover:bg-[#F4F6F9]/70 dark:hover:bg-[#303030]/60 cursor-pointer text-left"
                  >
                    <div>
                      <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
                        {lang.name}
                      </div>
                      <div className="text-[12px] text-[#64748B] dark:text-[#9CA3AF]">
                        {lang.nativeName}
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        checked
                          ? 'bg-[#FF6EA0] border-transparent text-white'
                          : 'border-[#CBD5E1] dark:border-[#525252]'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </AdwCard>
          </AdwSection>

          <AdwCard className="overflow-hidden">
            <AdwToggleRow
              title="Salvar idioma por aplicativo"
              subtitle="Lembra automaticamente o idioma usado em cada app"
              checked={state.modules.multilingual.saveLanguagePerApp}
              onChange={(v) =>
                updateMod('multilingual', { saveLanguagePerApp: v })
              }
            />
            <AdwToggleRow
              title="Tecla de troca de idioma"
              checked={state.modules.multilingual.languageSwitchKey}
              onChange={(v) =>
                updateMod('multilingual', { languageSwitchKey: v })
              }
            />
            <AdwSelectRow
              title="Comportamento da tecla de idioma"
              value={state.modules.multilingual.languageKeyBehavior}
              options={[
                { value: 'Trocar idioma', label: 'Trocar idioma' },
                {
                  value: 'Trocar para outros métodos de entrada',
                  label: 'Trocar para outros métodos de entrada',
                },
                { value: 'Trocar ambos', label: 'Trocar ambos' },
              ]}
              onChange={(v) =>
                updateMod('multilingual', { languageKeyBehavior: v })
              }
            />
            <AdwToggleRow
              title="Pressionar barra de espaço prolongadamente para trocar idioma"
              checked={state.modules.multilingual.longPressSpacebarSwitch}
              onChange={(v) =>
                updateMod('multilingual', { longPressSpacebarSwitch: v })
              }
            />
          </AdwCard>
        </div>
      )}

      {/* ================================================================= */}
      {/* 6. ATALHOS NAS TECLAS (POP-UPS)                                   */}
      {/* ================================================================= */}
      {moduleKey === 'key_popups' && (
        <div className="space-y-4">
          <AdwCard className="overflow-hidden">
            <AdwToggleRow
              title="Ativar módulo Atalhos nas Teclas (Pop-ups)"
              checked={state.modules.key_popups.enabled}
              onChange={(v) => updateMod('key_popups', { enabled: v })}
            />
            <AdwToggleRow
              title="Mostrar dicas nas teclas"
              checked={state.modules.key_popups.showKeyHints}
              onChange={(v) => updateMod('key_popups', { showKeyHints: v })}
            />
            <AdwToggleRow
              title="Mostrar dicas de teclas pop-up"
              checked={state.modules.key_popups.showPopupHints}
              onChange={(v) => updateMod('key_popups', { showPopupHints: v })}
            />
            <div className="px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] space-y-2">
              <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
                Nível das teclas pop-up
              </div>
              <AdwSegmented
                value={state.modules.key_popups.popupKeyLevel}
                options={[
                  { value: 'Normal', label: 'Normal' },
                  { value: 'Principal', label: 'Principal' },
                  { value: 'Mais', label: 'Mais' },
                  { value: 'Todas', label: 'Todas' },
                ]}
                onChange={(v) => updateMod('key_popups', { popupKeyLevel: v })}
              />
            </div>
            <AdwSelectRow
              title="Ordem das teclas pop-up"
              value={state.modules.key_popups.popupKeyOrder}
              options={[
                { value: 'Padrão do idioma', label: 'Padrão do idioma' },
                {
                  value: 'Mais usados primeiro',
                  label: 'Mais usados primeiro',
                },
                { value: 'Alfabética', label: 'Alfabética' },
              ]}
              onChange={(v) => updateMod('key_popups', { popupKeyOrder: v })}
            />
            <AdwSelectRow
              title="Fonte das dicas"
              value={state.modules.key_popups.hintSource}
              options={[
                { value: 'Layout e símbolos', label: 'Layout e símbolos' },
                { value: 'Apenas layout', label: 'Apenas layout' },
                { value: 'Personalizada', label: 'Personalizada' },
              ]}
              onChange={(v) => updateMod('key_popups', { hintSource: v })}
            />
            <AdwToggleRow
              title="Remover teclas pop-up redundantes"
              checked={state.modules.key_popups.removeRedundantPopups}
              onChange={(v) =>
                updateMod('key_popups', { removeRedundantPopups: v })
              }
            />
            <AdwToggleRow
              title="Mostrar teclas TLD (.com / .br)"
              checked={state.modules.key_popups.showTldKeys}
              onChange={(v) => updateMod('key_popups', { showTldKeys: v })}
            />
            <div className="px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] space-y-1.5">
              <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
                Personalizar moedas
              </div>
              <input
                type="text"
                value={state.modules.key_popups.customCurrencies}
                onChange={(e) =>
                  updateMod('key_popups', { customCurrencies: e.target.value })
                }
                className="w-full h-10 rounded-xl bg-[#F4F6F9] dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3 font-mono text-[13px] focus:outline-none focus:ring-2 focus:ring-[#FF6EA0]"
              />
            </div>
            <div className="px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] space-y-1.5">
              <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
                Personalizar pontuação
              </div>
              <input
                type="text"
                value={state.modules.key_popups.customPunctuation}
                onChange={(e) =>
                  updateMod('key_popups', { customPunctuation: e.target.value })
                }
                className="w-full h-10 rounded-xl bg-[#F4F6F9] dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3 font-mono text-[13px] focus:outline-none focus:ring-2 focus:ring-[#FF6EA0]"
              />
            </div>
            <AdwToggleRow
              title="Pressão prolongada em símbolos para abrir teclado numérico"
              checked={state.modules.key_popups.longPressSymbolsNumpad}
              onChange={(v) =>
                updateMod('key_popups', { longPressSymbolsNumpad: v })
              }
            />
          </AdwCard>
        </div>
      )}

      {/* ================================================================= */}
      {/* 7. DIGITAÇÃO POR DESLIZE (GLIDE)                                  */}
      {/* ================================================================= */}
      {moduleKey === 'glide_typing' && (
        <div className="space-y-4">
          <AdwCard className="overflow-hidden">
            <AdwToggleRow
              title="Ativar digitação por gestos"
              checked={state.modules.glide_typing.enabled}
              onChange={(v) => updateMod('glide_typing', { enabled: v })}
            />
            <AdwToggleRow
              title="Mostrar trilha do gesto"
              checked={state.modules.glide_typing.showTrail}
              onChange={(v) => updateMod('glide_typing', { showTrail: v })}
            />
            <AdwSliderRow
              title="Duração da trilha do gesto"
              value={state.modules.glide_typing.trailDurationMs}
              min={100}
              max={600}
              step={10}
              unit=" ms"
              disabled={!state.modules.glide_typing.showTrail}
              onChange={(v) =>
                updateMod('glide_typing', { trailDurationMs: v })
              }
            />
            <AdwToggleRow
              title="Prévia flutuante"
              checked={state.modules.glide_typing.floatingPreview}
              onChange={(v) =>
                updateMod('glide_typing', { floatingPreview: v })
              }
            />
            <AdwToggleRow
              title="Prévia dinâmica flutuante"
              disabled={!state.modules.glide_typing.floatingPreview}
              checked={state.modules.glide_typing.dynamicFloatingPreview}
              onChange={(v) =>
                updateMod('glide_typing', { dynamicFloatingPreview: v })
              }
            />
            <AdwToggleRow
              title="Gestos com frases"
              checked={state.modules.glide_typing.phraseGestures}
              onChange={(v) =>
                updateMod('glide_typing', { phraseGestures: v })
              }
            />
            <AdwSliderRow
              title="Intervalo de digitação rápida"
              value={state.modules.glide_typing.fastTypingIntervalMs}
              min={50}
              max={300}
              step={10}
              unit=" ms"
              onChange={(v) =>
                updateMod('glide_typing', { fastTypingIntervalMs: v })
              }
            />
            <AdwToggleRow
              title="Espaço automático antes de gestos"
              checked={state.modules.glide_typing.autoSpaceBeforeGlide}
              onChange={(v) =>
                updateMod('glide_typing', { autoSpaceBeforeGlide: v })
              }
            />
            <AdwToggleRow
              title="Espaço automático após gestos"
              checked={state.modules.glide_typing.autoSpaceAfterGlide}
              onChange={(v) =>
                updateMod('glide_typing', { autoSpaceAfterGlide: v })
              }
            />
            <AdwActionRow
              title="Carregar biblioteca externa de digitação por gestos"
              subtitle={state.modules.glide_typing.externalLibraryName}
              icon={<FolderOpen className="w-4 h-4 text-[#813D9C] dark:text-[#DC8ADD]" />}
              valueText="Carregar .so"
              onClick={() => {
                updateMod('glide_typing', {
                  externalLibraryName: 'libjni_latinimegoogle.so (Carregada · ARM64)',
                });
                onNotify('Biblioteca externa de gestos carregada');
              }}
            />
          </AdwCard>
        </div>
      )}

      {/* ================================================================= */}
      {/* 8. TECLADO DIVIDIDO (SPLIT)                                       */}
      {/* ================================================================= */}
      {moduleKey === 'split_keyboard' && (
        <div className="space-y-4">
          <AdwCard className="overflow-hidden">
            <AdwToggleRow
              title="Ativar módulo Teclado Dividido"
              checked={state.modules.split_keyboard.enabled}
              onChange={(v) => updateMod('split_keyboard', { enabled: v })}
            />
            <AdwToggleRow
              title="Ativar em modo Retrato"
              subtitle="Aplica divisão central imediatamente na prévia do teclado"
              checked={state.modules.split_keyboard.portrait}
              onChange={(v) => updateMod('split_keyboard', { portrait: v })}
            />
            <AdwToggleRow
              title="Ativar em modo Paisagem"
              checked={state.modules.split_keyboard.landscape}
              onChange={(v) => updateMod('split_keyboard', { landscape: v })}
            />
            <AdwToggleRow
              title="Ativar em aparelho Dobrado"
              checked={state.modules.split_keyboard.folded}
              onChange={(v) => updateMod('split_keyboard', { folded: v })}
            />
            <AdwToggleRow
              title="Ativar em Dobrado em paisagem"
              checked={state.modules.split_keyboard.foldedLandscape}
              onChange={(v) =>
                updateMod('split_keyboard', { foldedLandscape: v })
              }
            />
            <AdwSliderRow
              title="Espaçamento do divisor central"
              value={state.modules.split_keyboard.spacerWidthPercent}
              min={10}
              max={40}
              unit="%"
              onChange={(v) =>
                updateMod('split_keyboard', { spacerWidthPercent: v })
              }
            />
          </AdwCard>
        </div>
      )}

      {/* ================================================================= */}
      {/* 9. PRIVACIDADE & MODO ANÔNIMO                                     */}
      {/* ================================================================= */}
      {moduleKey === 'privacy_incognito' && (
        <div className="space-y-4">
          <AdwCard className="overflow-hidden">
            <AdwToggleRow
              title="Ativar módulo Privacidade & Modo Anônimo"
              checked={state.modules.privacy_incognito.enabled}
              onChange={(v) => updateMod('privacy_incognito', { enabled: v })}
            />
            <AdwToggleRow
              title="Modo anônimo (pausa aprendizado)"
              subtitle="Nenhuma palavra digitada ou histórico será salvo enquanto ativo"
              checked={state.modules.privacy_incognito.incognitoMode}
              onChange={(v) =>
                updateMod('privacy_incognito', { incognitoMode: v })
              }
            />
            <AdwToggleRow
              title="Sugestões personalizadas"
              disabled={state.modules.privacy_incognito.incognitoMode}
              checked={state.modules.privacy_incognito.personalizedSuggestions}
              onChange={(v) =>
                updateMod('privacy_incognito', { personalizedSuggestions: v })
              }
            />
            <AdwToggleRow
              title="Adicionar palavras automaticamente ao dicionário pessoal"
              disabled={state.modules.privacy_incognito.incognitoMode}
              checked={state.modules.privacy_incognito.autoAddPersonalWords}
              onChange={(v) =>
                updateMod('privacy_incognito', { autoAddPersonalWords: v })
              }
            />
            <AdwToggleRow
              title="Procurar nomes de contatos nas sugestões"
              checked={state.modules.privacy_incognito.lookupContactNames}
              onChange={(v) =>
                updateMod('privacy_incognito', { lookupContactNames: v })
              }
            />
            <AdwToggleRow
              title="Procurar nomes de aplicativos nas sugestões"
              checked={state.modules.privacy_incognito.lookupAppNames}
              onChange={(v) =>
                updateMod('privacy_incognito', { lookupAppNames: v })
              }
            />
          </AdwCard>
        </div>
      )}

      {/* ================================================================= */}
      {/* 10. TECLADO FÍSICO                                                */}
      {/* ================================================================= */}
      {moduleKey === 'physical_keyboard' && (
        <div className="space-y-4">
          <AdwCard className="overflow-hidden">
            <AdwToggleRow
              title="Ativar suporte a teclado físico"
              subtitle="Otimiza atalhos e layout ao conectar teclados Bluetooth ou USB-C"
              checked={state.modules.physical_keyboard.enabled}
              onChange={(v) => updateMod('physical_keyboard', { enabled: v })}
            />
            <AdwToggleRow
              title="Mostrar barra superior apenas com teclado físico"
              checked={
                state.modules.physical_keyboard.showTopBarOnlyWithPhysical
              }
              onChange={(v) =>
                updateMod('physical_keyboard', {
                  showTopBarOnlyWithPhysical: v,
                })
              }
            />
            <AdwToggleRow
              title="Alt + tecla física para abrir emojis"
              checked={state.modules.physical_keyboard.altKeyOpensEmoji}
              onChange={(v) =>
                updateMod('physical_keyboard', { altKeyOpensEmoji: v })
              }
            />
          </AdwCard>
        </div>
      )}
    </div>
  );
};
