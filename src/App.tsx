import React, { useCallback, useEffect, useState } from 'react';
import { Home, Keyboard, LayoutGrid, Search, Wand2 } from 'lucide-react';
import { GlobalSearchModal } from './components/modals/GlobalSearchModal';
import { KeyboardTestModal } from './components/modals/KeyboardTestModal';
import { ThemeStudioModal } from './components/modals/ThemeStudioModal';
import { CategoryDetailScreen } from './components/screens/CategoryDetailScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { ModuleDetailScreen } from './components/screens/ModuleDetailScreen';
import { ModulesScreen } from './components/screens/ModulesScreen';
import { OnboardingScreen } from './components/screens/OnboardingScreen';
import { ModuBoardLogo } from './components/ui/ModuBoardVisuals';
import { DEFAULT_STATE } from './data/defaults';
import {
  AppearanceMode,
  CategoryId,
  MainTab,
  ModuBoardState,
  ModuleKey,
  SavedTheme,
  SearchIndexItem,
} from './types/moduboard';

const LEGACY_STORAGE_KEYS = ['moduboard_state_v1', 'moduboard_state_v2'];
const STORAGE_KEY = 'moduboard_state_v3';

function loadInitialState(): ModuBoardState {
  try {
    const rawV3 = localStorage.getItem(STORAGE_KEY);
    if (rawV3) {
      const parsed = JSON.parse(rawV3);
      return {
        ...DEFAULT_STATE,
        ...parsed,
        modules: {
          ...DEFAULT_STATE.modules,
          ...(parsed.modules ?? {}),
        },
      };
    }

    // Migrate from v2 while ensuring all 10 modules start disabled
    const rawV2 = localStorage.getItem('moduboard_state_v2');
    LEGACY_STORAGE_KEYS.forEach((key) => {
      if (localStorage.getItem(key) !== null) {
        localStorage.removeItem(key);
      }
    });

    if (rawV2) {
      const parsedV2 = JSON.parse(rawV2);
      return {
        ...DEFAULT_STATE,
        ...parsedV2,
        modules: DEFAULT_STATE.modules,
      };
    }

    return DEFAULT_STATE;
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<ModuBoardState>(loadInitialState);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  );

  // Navigation state
  const [showOnboarding, setShowOnboarding] = useState<boolean>(
    () => !state.onboardingCompleted,
  );
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [activeCategory, setActiveCategory] = useState<CategoryId | null>(null);
  const [openAdvancedFlag, setOpenAdvancedFlag] = useState<boolean>(false);
  const [activeModule, setActiveModule] = useState<ModuleKey | null>(null);

  // Modals
  const [searchOpen, setSearchOpen] = useState(false);
  const [themeStudioOpen, setThemeStudioOpen] = useState(false);
  const [keyboardTestOpen, setKeyboardTestOpen] = useState(false);

  // Toast (ModuDock pill toast)
  const [toast, setToast] = useState<string | null>(null);

  const isDark =
    state.appearanceMode === 'dark' ||
    (state.appearanceMode === 'system' && systemDark);

  // Clear browser Cache Storage once on mount and listen to OS dark mode changes
  useEffect(() => {
    if (typeof window !== 'undefined' && 'caches' in window) {
      window.caches
        .keys()
        .then((keys) => Promise.all(keys.map((k) => window.caches.delete(k))))
        .catch(() => {});
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Sync `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Persist user customizations locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const updateState = useCallback(
    (updater: (prev: ModuBoardState) => ModuBoardState) => {
      setState(updater);
    },
    [],
  );

  const handleSelectTab = (tab: MainTab) => {
    setActiveTab(tab);
    setActiveCategory(null);
    setActiveModule(null);
    setOpenAdvancedFlag(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCategory = (id: CategoryId, openAdvanced = false) => {
    setActiveTab('home');
    setActiveModule(null);
    setActiveCategory(id);
    setOpenAdvancedFlag(openAdvanced);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenModule = (key: ModuleKey) => {
    setActiveTab('modules');
    setActiveCategory(null);
    setOpenAdvancedFlag(false);
    setActiveModule(key);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchJump = (item: SearchIndexItem) => {
    if (item.targetType === 'onboarding') {
      setShowOnboarding(true);
      return;
    }
    if (item.targetType === 'keyboard_test') {
      setKeyboardTestOpen(true);
      return;
    }
    if (item.targetType === 'theme_studio') {
      setThemeStudioOpen(true);
      return;
    }
    if (item.targetType === 'category' && item.targetId) {
      handleOpenCategory(item.targetId as CategoryId, !!item.isAdvanced);
      return;
    }
    if (item.targetType === 'module' && item.targetId) {
      handleOpenModule(item.targetId as ModuleKey);
    }
  };

  const handleSaveTheme = (theme: SavedTheme) => {
    updateState((prev) => ({
      ...prev,
      customThemes: [theme, ...prev.customThemes.filter((t) => t.id !== theme.id)],
      activeThemeId: theme.id,
    }));
  };

  const handleToggleModule = (key: ModuleKey, enabled: boolean) => {
    updateState((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        [key]: {
          ...prev.modules[key],
          enabled,
        },
      },
    }));
  };

  const handleResetModules = () => {
    updateState((prev) => ({
      ...prev,
      modules: DEFAULT_STATE.modules,
    }));
    notify('Módulos padrão restaurados');
  };

  const handleChangeAppearance = (mode: AppearanceMode) => {
    updateState((prev) => ({ ...prev, appearanceMode: mode }));
    const label =
      mode === 'system' ? 'Sistema' : mode === 'light' ? 'Claro' : 'Escuro';
    notify(`Aparência: ${label}`);
  };

  const handleOnboardingSelectLanguage = (code: string) => {
    updateState((prev) => ({
      ...prev,
      activeLanguageCode: code,
      languages: prev.languages.map((lang) =>
        lang.code === code ? { ...lang, enabled: true } : lang,
      ),
    }));
  };

  const handleCompleteOnboarding = () => {
    updateState((prev) => ({
      ...prev,
      systemActive: true,
      onboardingCompleted: true,
    }));
    setShowOnboarding(false);
    setActiveTab('home');
    setActiveCategory(null);
    setActiveModule(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify('ModuBoard ativado e pronto para uso!');
  };

  const handleSkipOnboarding = () => {
    updateState((prev) => ({
      ...prev,
      systemActive: false,
      onboardingCompleted: true,
    }));
    setShowOnboarding(false);
    setActiveTab('home');
    setActiveCategory(null);
    setActiveModule(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify('Você pode ativar o ModuBoard tocando em "Ativar agora"');
  };

  if (showOnboarding) {
    return (
      <OnboardingScreen
        state={state}
        isDark={isDark}
        onChangeAppearance={handleChangeAppearance}
        onSelectLanguage={handleOnboardingSelectLanguage}
        onComplete={handleCompleteOnboarding}
        onSkip={handleSkipOnboarding}
      />
    );
  }

  return (
    <div className="relative w-full min-h-screen bg-[#FAFAFA] dark:bg-[#1E1E1E] text-[#1E1E1E] dark:text-[#F3F4F6] transition-colors duration-200">
      {/* Subtle Top ModuDock Pink Adwaita Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[264px] z-0"
        style={{
          background: isDark
            ? 'linear-gradient(180deg, rgba(54, 34, 43, 0.55) 0%, rgba(30, 30, 30, 0.2) 60%, transparent 100%)'
            : 'linear-gradient(180deg, #FCECF2 0%, rgba(255, 246, 249, 0.6) 55%, transparent 100%)',
        }}
      />

      {/* Global Top Headerbar (ModuDock Style) */}
      <header className="sticky top-0 z-20 pt-safe backdrop-blur-md bg-[#FAFAFA]/75 dark:bg-[#1E1E1E]/75">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleSelectTab('home')}
            className="flex items-center gap-2.5 cursor-pointer shrink-0 focus:outline-none"
          >
            <ModuBoardLogo size={32} />
            <span className="text-[20px] font-bold tracking-[-0.02em] text-[#1E1E1E] dark:text-[#F3F4F6] whitespace-nowrap">
              ModuBoard
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {state.showSetupWizardIcon && (
              <button
                type="button"
                onClick={() => setShowOnboarding(true)}
                aria-label="Abrir assistente de configuração"
                title="Reabrir assistente de configuração"
                className="w-11 h-11 rounded-full bg-white/85 dark:bg-[#2A2A2A]/85 border border-[#E2E8F0] dark:border-[#3A3A3A] hover:bg-white dark:hover:bg-[#333333] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Wand2 className="w-[18px] h-[18px] text-[#FF6EA0] dark:text-[#FF8BB3]" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Busca Global nas configurações"
              title="Buscar configurações, módulos e ajustes avançados"
              className="w-11 h-11 rounded-full bg-white/85 dark:bg-[#2A2A2A]/85 border border-[#E2E8F0] dark:border-[#3A3A3A] hover:bg-white dark:hover:bg-[#333333] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-[18px] h-[18px] text-[#1E1E1E] dark:text-[#F3F4F6]" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Scrollable Content (generous pb-28 so nothing hides behind fixed bottom bar) */}
      <main className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-2 pb-28">
        {activeTab === 'home' && !activeCategory && (
          <HomeScreen
            state={state}
            isDark={isDark}
            onToggleSystemActive={() => {
              if (!state.systemActive) {
                setShowOnboarding(true);
                return;
              }
              updateState((prev) => ({ ...prev, systemActive: false }));
              notify('Teclado pausado — toque em "Ativar agora" para abrir o assistente');
            }}
            onChangeAppearance={handleChangeAppearance}
            onOpenKeyboardTest={() => setKeyboardTestOpen(true)}
            onOpenThemeStudio={() => setThemeStudioOpen(true)}
            onOpenCategory={(id) => handleOpenCategory(id, false)}
          />
        )}

        {activeTab === 'home' && activeCategory && (
          <CategoryDetailScreen
            categoryId={activeCategory}
            state={state}
            forceOpenAdvanced={openAdvancedFlag}
            onUpdate={updateState}
            onBack={() => {
              setActiveCategory(null);
              setOpenAdvancedFlag(false);
            }}
            onOpenModule={(key) => handleOpenModule(key)}
            onOpenThemeStudio={() => setThemeStudioOpen(true)}
            onOpenOnboarding={() => setShowOnboarding(true)}
            onNotify={notify}
          />
        )}

        {activeTab === 'modules' && !activeModule && (
          <ModulesScreen
            state={state}
            onToggleModule={handleToggleModule}
            onOpenModule={(key) => handleOpenModule(key)}
            onResetModules={handleResetModules}
          />
        )}

        {activeTab === 'modules' && activeModule && (
          <ModuleDetailScreen
            moduleKey={activeModule}
            state={state}
            onUpdate={updateState}
            onBack={() => setActiveModule(null)}
            onNotify={notify}
          />
        )}
      </main>

      {/* ModuDock-style Pill Toast */}
      {toast && (
        <div className="fixed bottom-24 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
          <div className="rounded-full bg-[#1E1E1E]/92 dark:bg-[#F3F4F6]/95 text-white dark:text-[#1E1E1E] px-4 py-2 text-[12px] font-medium shadow-lg">
            {toast}
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Bar (ModuDock 3-Element Pattern) */}
      <nav
        aria-label="Navegação principal"
        className="fixed bottom-0 inset-x-0 z-30 pb-safe bg-white/95 dark:bg-[#252525]/95 backdrop-blur-md border-t border-[#E2E8F0] dark:border-[#363636]"
      >
        <div className="relative w-full max-w-5xl mx-auto h-[62px] px-6 sm:px-14 flex items-center justify-between">
          {/* 1. Início */}
          <button
            type="button"
            onClick={() => handleSelectTab('home')}
            className="w-24 py-1.5 flex flex-col items-center justify-center gap-0.5 rounded-full transition-colors cursor-pointer"
          >
            <Home
              className={`w-[21px] h-[21px] ${
                activeTab === 'home'
                  ? 'text-[#FF6EA0] dark:text-[#FF8BB3]'
                  : 'text-[#64748B] dark:text-[#9CA3AF]'
              }`}
            />
            <span
              className={`text-[11.5px] font-semibold whitespace-nowrap ${
                activeTab === 'home'
                  ? 'text-[#D93870] dark:text-[#FFA3C2]'
                  : 'text-[#64748B] dark:text-[#9CA3AF]'
              }`}
            >
              Início
            </span>
          </button>

          {/* 2. Elevated Center Primary Pink FAB -> Testar Teclado */}
          <button
            type="button"
            onClick={() => setKeyboardTestOpen(true)}
            aria-label="Testar Teclado"
            title="Testar Teclado (IME + Slot Superior de IA)"
            className="absolute left-1/2 -translate-x-1/2 -top-6 w-14 h-14 rounded-full bg-[#FF6EA0] hover:bg-[#D93870] dark:bg-[#FF6EA0] dark:hover:bg-[#E04D83] text-white shadow-[0_6px_20px_rgba(255,110,160,0.42)] flex items-center justify-center transition-transform duration-150 active:scale-95 cursor-pointer ring-4 ring-[#FAFAFA] dark:ring-[#1E1E1E]"
          >
            <Keyboard className="w-6 h-6" />
          </button>

          {/* 3. Módulos */}
          <button
            type="button"
            onClick={() => handleSelectTab('modules')}
            className="w-24 py-1.5 flex flex-col items-center justify-center gap-0.5 rounded-full transition-colors cursor-pointer"
          >
            <LayoutGrid
              className={`w-[21px] h-[21px] ${
                activeTab === 'modules'
                  ? 'text-[#FF6EA0] dark:text-[#FF8BB3]'
                  : 'text-[#64748B] dark:text-[#9CA3AF]'
              }`}
            />
            <span
              className={`text-[11.5px] font-semibold whitespace-nowrap ${
                activeTab === 'modules'
                  ? 'text-[#D93870] dark:text-[#FFA3C2]'
                  : 'text-[#64748B] dark:text-[#9CA3AF]'
              }`}
            >
              Módulos
            </span>
          </button>
        </div>
      </nav>

      {/* Modals & Drawers */}
      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={handleSearchJump}
      />

      <ThemeStudioModal
        open={themeStudioOpen}
        onClose={() => setThemeStudioOpen(false)}
        state={state}
        onSaveTheme={handleSaveTheme}
        onNotify={notify}
      />

      <KeyboardTestModal
        open={keyboardTestOpen}
        onClose={() => setKeyboardTestOpen(false)}
        state={state}
        isDark={isDark}
        onNotify={notify}
      />
    </div>
  );
}
