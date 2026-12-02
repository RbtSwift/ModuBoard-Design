import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Globe,
  Keyboard,
  Monitor,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { AppearanceMode, ModuBoardState } from '../../types/moduboard';
import { AdwCard, AdwPillButton } from '../ui/AdwControls';
import { ModuBoardLogo } from '../ui/ModuBoardVisuals';

interface OnboardingScreenProps {
  state: ModuBoardState;
  isDark: boolean;
  onChangeAppearance: (mode: AppearanceMode) => void;
  onSelectLanguage: (code: string) => void;
  onComplete: () => void;
  onSkip: () => void;
}

const ONBOARDING_LANGUAGES = [
  { code: 'pt-BR', label: 'Português (Brasil)', short: 'PT-BR' },
  { code: 'en-US', label: 'Inglês (EUA)', short: 'EN-US' },
  { code: 'es-ES', label: 'Espanhol', short: 'ES' },
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  state,
  isDark,
  onChangeAppearance,
  onSelectLanguage,
  onComplete,
  onSkip,
}) => {
  const [step1Done, setStep1Done] = useState(false);
  const [step1Loading, setStep1Loading] = useState(false);
  const [step2Done, setStep2Done] = useState(false);
  const [imeDialogOpen, setImeDialogOpen] = useState(false);
  const [selectedIme, setSelectedIme] = useState<'system' | 'moduboard'>('system');

  const activeLang =
    state.languages.find((l) => l.code === state.activeLanguageCode) ??
    state.languages[0];

  const handleEnableInSystem = () => {
    if (step1Done || step1Loading) return;
    setStep1Loading(true);
    window.setTimeout(() => {
      setStep1Loading(false);
      setStep1Done(true);
    }, 340);
  };

  const handleChooseIme = (choice: 'moduboard' | 'system') => {
    setSelectedIme(choice);
    window.setTimeout(() => {
      setImeDialogOpen(false);
      if (choice === 'moduboard') {
        setStep2Done(true);
      } else {
        setStep2Done(false);
      }
    }, 180);
  };

  const canFinish = step1Done && step2Done;

  return (
    <div className="relative w-full min-h-screen bg-[#FAFAFA] dark:bg-[#1E1E1E] text-[#1E1E1E] dark:text-[#F3F4F6] flex flex-col pt-safe pb-safe transition-colors duration-200">
      {/* Subtle Top Cool Adwaita Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[300px] z-0"
        style={{
          background: isDark
            ? 'linear-gradient(180deg, rgba(53, 132, 228, 0.22) 0%, rgba(30, 30, 30, 0.18) 60%, transparent 100%)'
            : 'linear-gradient(180deg, rgba(53, 132, 228, 0.13) 0%, rgba(235, 244, 255, 0.6) 55%, transparent 100%)',
        }}
      />

      <main className="relative z-10 w-full max-w-2xl mx-auto flex-1 flex flex-col justify-between px-4 sm:px-6 py-8 sm:py-12 gap-7">
        {/* AdwStatusPage Centered Header */}
        <div className="flex flex-col items-center text-center pt-2">
          <div className="p-2.5 rounded-[26px] bg-white dark:bg-[#2A2A2A] border border-[#E2E8F0] dark:border-[#3A3A3A] shadow-xs">
            <ModuBoardLogo size={64} />
          </div>

          <h1 className="mt-5 text-[26px] sm:text-[30px] font-bold tracking-[-0.025em] text-[#1E1E1E] dark:text-[#F3F4F6] text-balance">
            Bem-vindo ao ModuBoard
          </h1>
          <p className="mt-2 max-w-md text-[14px] sm:text-[15px] leading-relaxed text-[#64748B] dark:text-[#9CA3AF]">
            Siga os passos abaixo para ativar e configurar seu teclado modular no Android
          </p>
        </div>

        {/* The 3 Adwaita Grouped Step Cards */}
        <div className="space-y-3.5">
          {/* PASSO 1 */}
          <AdwCard
            className={`p-4 sm:p-5 rounded-3xl transition-all duration-300 ${
              step1Done
                ? 'border-[#26A269]/45 dark:border-[#57E389]/40 bg-[#26A269]/[0.03] dark:bg-[#26A269]/[0.07]'
                : ''
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-[15px] shrink-0 transition-all duration-300 ${
                    step1Done
                      ? 'bg-[#26A269] text-white scale-105'
                      : 'bg-[#3584E4] dark:bg-[#62A0EA] text-white dark:text-[#101824]'
                  }`}
                >
                  {step1Done ? <Check className="w-5 h-5 stroke-[2.8]" /> : '1'}
                </div>

                <div className="min-w-0">
                  <h2 className="text-[15px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6] leading-snug">
                    1. Ativar nas Configurações do Sistema
                  </h2>
                  <p className="text-[13px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5 leading-snug">
                    Habilite o ModuBoard na lista de teclados disponíveis no aparelho
                  </p>
                </div>
              </div>

              <div className="sm:shrink-0 pl-[54px] sm:pl-0">
                {step1Done ? (
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full bg-[#26A269]/14 dark:bg-[#26A269]/24 text-[#1D7A4F] dark:text-[#8FF0A4] text-[13px] font-semibold whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Ativado ✓</span>
                  </button>
                ) : (
                  <AdwPillButton
                    variant="primary"
                    disabled={step1Loading}
                    onClick={handleEnableInSystem}
                    className="w-full sm:w-auto"
                  >
                    <Settings className={`w-4 h-4 ${step1Loading ? 'animate-spin' : ''}`} />
                    <span>{step1Loading ? 'Ativando...' : 'Ativar no Sistema'}</span>
                  </AdwPillButton>
                )}
              </div>
            </div>
          </AdwCard>

          {/* PASSO 2 */}
          <AdwCard
            className={`p-4 sm:p-5 rounded-3xl transition-all duration-300 ${
              !step1Done
                ? 'opacity-50 pointer-events-none select-none'
                : step2Done
                  ? 'border-[#26A269]/45 dark:border-[#57E389]/40 bg-[#26A269]/[0.03] dark:bg-[#26A269]/[0.07]'
                  : ''
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-[15px] shrink-0 transition-all duration-300 ${
                    step2Done
                      ? 'bg-[#26A269] text-white scale-105'
                      : step1Done
                        ? 'bg-[#3584E4] dark:bg-[#62A0EA] text-white dark:text-[#101824]'
                        : 'bg-[#E2E8F0] dark:bg-[#3A3A3A] text-[#64748B] dark:text-[#9CA3AF]'
                  }`}
                >
                  {step2Done ? <Check className="w-5 h-5 stroke-[2.8]" /> : '2'}
                </div>

                <div className="min-w-0">
                  <h2 className="text-[15px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6] leading-snug">
                    2. Selecionar Método de Entrada
                  </h2>
                  <p className="text-[13px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5 leading-snug">
                    Defina o ModuBoard como seu teclado principal
                  </p>
                </div>
              </div>

              <div className="sm:shrink-0 pl-[54px] sm:pl-0">
                {step2Done ? (
                  <button
                    type="button"
                    onClick={() => setImeDialogOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full bg-[#26A269]/14 dark:bg-[#26A269]/24 text-[#1D7A4F] dark:text-[#8FF0A4] text-[13px] font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Selecionado ✓</span>
                  </button>
                ) : (
                  <AdwPillButton
                    variant="primary"
                    disabled={!step1Done}
                    onClick={() => setImeDialogOpen(true)}
                    className="w-full sm:w-auto"
                  >
                    <Keyboard className="w-4 h-4" />
                    <span>Selecionar Teclado</span>
                  </AdwPillButton>
                )}
              </div>
            </div>
          </AdwCard>

          {/* PASSO 3: Idioma e Aparência Inicial */}
          <AdwCard className="p-4 sm:p-5 rounded-3xl space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#3584E4]/14 dark:bg-[#62A0EA]/20 text-[#1C71D8] dark:text-[#99C1F1] flex items-center justify-center font-bold text-[15px] shrink-0">
                3
              </div>
              <div className="min-w-0">
                <h2 className="text-[15px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6] leading-snug">
                  3. Idioma e Aparência Inicial
                </h2>
                <p className="text-[13px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5 leading-snug">
                  Deixe o idioma principal e o tema do seu jeito antes de começar
                </p>
              </div>
            </div>

            <div className="pt-1 space-y-3.5 sm:pl-[54px]">
              {/* Idioma Principal */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
                  <Globe className="w-3.5 h-3.5 text-[#3584E4] dark:text-[#62A0EA]" />
                  <span>Idioma principal</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {ONBOARDING_LANGUAGES.map((lang) => {
                    const selected = state.activeLanguageCode === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => onSelectLanguage(lang.code)}
                        className={`px-3 py-2.5 rounded-xl border text-[13px] font-semibold text-left sm:text-center transition-all cursor-pointer flex items-center justify-between sm:justify-center gap-1.5 ${
                          selected
                            ? 'bg-[#3584E4]/12 dark:bg-[#62A0EA]/20 border-[#3584E4] dark:border-[#62A0EA] text-[#1C71D8] dark:text-[#99C1F1]'
                            : 'bg-[#F4F6F9] dark:bg-[#303030] border-transparent text-[#475569] dark:text-[#CBD5E1] hover:bg-[#E8EDF4] dark:hover:bg-[#383838]'
                        }`}
                      >
                        <span className="truncate">{lang.label}</span>
                        {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Aparência (3 temas GNOME) */}
              <div className="space-y-1.5">
                <div className="text-[12px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
                  Aparência do aplicativo
                </div>
                <div
                  className="grid grid-cols-3 gap-2 rounded-2xl bg-[#F1F5F9] dark:bg-[#323232] p-1"
                  role="radiogroup"
                  aria-label="Selecionar aparência inicial"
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
                        className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-[12.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                          selected
                            ? 'bg-white dark:bg-[#444444] text-[#1E1E1E] dark:text-[#F3F4F6] shadow-xs'
                            : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#1E1E1E] dark:hover:text-[#F3F4F6]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </AdwCard>
        </div>

        {/* Footer Final CTA */}
        <div className="flex flex-col items-center gap-3 pt-2 pb-4">
          <button
            type="button"
            disabled={!canFinish}
            onClick={onComplete}
            className={`w-full sm:w-auto sm:min-w-[280px] h-12 px-7 rounded-full font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-all duration-200 ${
              canFinish
                ? 'bg-[#3584E4] hover:bg-[#1C71D8] dark:bg-[#62A0EA] dark:hover:bg-[#3584E4] text-white dark:text-[#101824] shadow-[0_6px_20px_rgba(53,132,228,0.32)] active:scale-[0.98] cursor-pointer'
                : 'bg-[#E2E8F0] dark:bg-[#343434] text-[#94A3B8] dark:text-[#6B7280] cursor-not-allowed'
            }`}
          >
            <span>Concluir e Começar</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="text-[12.5px] font-medium text-[#64748B] dark:text-[#9CA3AF] hover:text-[#1E1E1E] dark:hover:text-[#F3F4F6] py-1 px-3 rounded-full transition-colors cursor-pointer"
          >
            Pular ativação por agora
          </button>
        </div>
      </main>

      {/* Android / GNOME Native-style Input Method Picker Dialog */}
      {imeDialogOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setImeDialogOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ime-picker-title"
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#2A2A2A] border border-[#E2E8F0] dark:border-[#3A3A3A] p-5 shadow-xl space-y-4"
          >
            <div>
              <h3
                id="ime-picker-title"
                className="text-[17px] font-bold text-[#1E1E1E] dark:text-[#F3F4F6]"
              >
                Alterar teclado
              </h3>
              <p className="text-[12.5px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
                Escolha o método de entrada padrão do sistema
              </p>
            </div>

            <div className="space-y-2">
              {/* Option 1: ModuBoard */}
              <button
                type="button"
                onClick={() => handleChooseIme('moduboard')}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedIme === 'moduboard'
                    ? 'bg-[#3584E4]/10 dark:bg-[#62A0EA]/18 border-[#3584E4] dark:border-[#62A0EA]'
                    : 'bg-[#F4F6F9] dark:bg-[#323232] border-transparent hover:bg-[#EAEFF5] dark:hover:bg-[#3A3A3A]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ModuBoardLogo size={28} />
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
                      ModuBoard
                    </div>
                    <div className="text-[12px] text-[#64748B] dark:text-[#9CA3AF] truncate">
                      {activeLang.name}
                    </div>
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    selectedIme === 'moduboard'
                      ? 'border-[#3584E4] dark:border-[#62A0EA]'
                      : 'border-[#94A3B8]'
                  }`}
                >
                  {selectedIme === 'moduboard' && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#3584E4] dark:bg-[#62A0EA]" />
                  )}
                </span>
              </button>

              {/* Option 2: Teclado Padrão do Sistema */}
              <button
                type="button"
                onClick={() => handleChooseIme('system')}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedIme === 'system'
                    ? 'bg-[#3584E4]/10 dark:bg-[#62A0EA]/18 border-[#3584E4] dark:border-[#62A0EA]'
                    : 'bg-[#F4F6F9] dark:bg-[#323232] border-transparent hover:bg-[#EAEFF5] dark:hover:bg-[#3A3A3A]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-[#CBD5E1] dark:bg-[#484848] flex items-center justify-center shrink-0">
                    <Keyboard className="w-4 h-4 text-[#475569] dark:text-[#CBD5E1]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
                      Teclado Padrão do Sistema
                    </div>
                    <div className="text-[12px] text-[#64748B] dark:text-[#9CA3AF] truncate">
                      Android AOSP
                    </div>
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    selectedIme === 'system'
                      ? 'border-[#3584E4] dark:border-[#62A0EA]'
                      : 'border-[#94A3B8]'
                  }`}
                >
                  {selectedIme === 'system' && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#3584E4] dark:bg-[#62A0EA]" />
                  )}
                </span>
              </button>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setImeDialogOpen(false)}
                className="px-4 py-2 rounded-full text-[13px] font-semibold text-[#64748B] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#363636] cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
