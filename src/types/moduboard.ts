export type AppearanceMode = 'system' | 'light' | 'dark';

export type MainTab = 'home' | 'modules';

export type CategoryId =
  | 'languages'
  | 'keyboard_layout'
  | 'typing_correction'
  | 'appearance_themes'
  | 'emojis'
  | 'top_bar'
  | 'dictionaries_backup'
  | 'system_about';

export type ModuleKey =
  | 'ai_assistant'
  | 'clipboard'
  | 'cursor_touchpad'
  | 'text_expander'
  | 'multilingual'
  | 'key_popups'
  | 'glide_typing'
  | 'split_keyboard'
  | 'privacy_incognito'
  | 'physical_keyboard';

export type KeyboardLayoutType = 'QWERTY' | 'AZERTY' | 'QWERTZ' | 'Colemak' | 'Dvorak';

export interface LanguageItem {
  code: string;
  name: string;
  nativeName: string;
  enabled: boolean;
  layout: KeyboardLayoutType;
}

export interface CustomLayoutItem {
  id: string;
  name: string;
  base: KeyboardLayoutType;
  rows: string[];
}

export interface CustomThemeColors {
  keyboardBg: string;
  keyBg: string;
  functionalKeyBg: string;
  spacebarBg: string;
  keyText: string;
  hintText: string;
  suggestionText: string;
  spacebarText: string;
  accent: string;
  gestureTrail: string;
}

export interface SavedTheme {
  id: string;
  name: string;
  preset?: boolean;
  darkVariant?: boolean;
  colors: CustomThemeColors;
}

export interface ToolbarKeyItem {
  id: string;
  label: string;
  enabled: boolean;
  pinned: boolean;
}

export interface PersonalWord {
  id: string;
  word: string;
  shortcut?: string;
  language: string;
}

export interface DictFile {
  id: string;
  language: string;
  code: string;
  kind: 'Principal' | 'Adicional';
  sizeKb: number;
  wordsCount: number;
  version: string;
}

export interface AIQuickAction {
  id: string;
  label: string;
  prompt: string;
}

export interface TextShortcut {
  id: string;
  trigger: string;
  expansion: string;
  language: string;
}

export interface ModuBoardState {
  // Onboarding & System activation status
  onboardingCompleted: boolean;
  systemActive: boolean;
  appearanceMode: AppearanceMode;

  // 1. Idiomas
  languages: LanguageItem[];
  activeLanguageCode: string;
  localizedNumberRowByLang: boolean;

  // 2. Teclado & Layout
  keyboardHeight: number; // 80..120
  numberRowEnabled: boolean;
  numberRowLocalized: boolean;
  numberRowHints: boolean;
  numberRowInSymbols: boolean;
  keyPopupOnPress: boolean;
  vibrateOnPress: boolean;
  vibrationDurationMs: number; // 5..60
  vibrateInDnd: boolean;
  soundOnPress: boolean;
  soundVolume: number; // 0..100
  longPressDelayMs: number; // 150..600
  // Advanced
  bottomRowHeight: number; // 80..130
  keySpacing: number; // 2..12
  bottomPadding: number; // 0..32
  sidePadding: number; // 0..24
  returnAlphaAfterSymbolSpace: boolean;
  returnAlphaAfterNumpadSpace: boolean;
  secondaryLayouts: Record<string, string>;
  customLayouts: CustomLayoutItem[];

  // 3. Escrita & Correção
  autoCorrect: boolean;
  autoCorrectConfidence: 'Moderada' | 'Alta' | 'Agressiva';
  backspaceUndoesAutoCorrect: boolean;
  blockOffensiveWords: boolean;
  doubleSpacePeriod: boolean;
  autoSpaceAfterPunctuation: boolean;
  autoSpaceAfterSuggestion: boolean;
  showSuggestions: boolean;
  nextWordSuggestions: boolean;
  spellCheckerSuggestions: boolean;
  // Advanced
  moreAutoCorrect: boolean;
  correctCapitalizedSuggestions: boolean;
  shiftRemovesAutoSpace: boolean;
  alwaysShowSuggestions: boolean;
  dontAlwaysShowInWebFields: boolean;
  alwaysUseCenterSuggestion: boolean;
  punctuationSuggestions: boolean;
  urlDetection: boolean;

  // 4. Aparência & Temas
  activeThemeId: string;
  customThemes: SavedTheme[];
  themeStyle: 'Arredondado' | 'Plano' | 'Contorno';
  keyBorders: boolean;
  iconStyle: 'GNOME Adwaita' | 'Material' | 'Minimalista';
  // Advanced
  separateLightDarkColors: boolean;
  navbarColor: string;
  bgImagePortrait: string;
  bgImageLandscape: string;
  shiftedShiftIcon: boolean;
  customIconsPreset: string;
  spacebarCustomText: string;
  customFont: string;
  keyboardFontScale: number; // 80..130
  hintFontScale: number; // 70..130

  // 5. Emojis
  dedicatedEmojiKey: boolean;
  emojiIntegratedSearch: boolean;
  emojiBarSuggestions: boolean;
  emojiSkinTone: string;
  emojiFontScale: number; // 80..130
  // Advanced
  emojiMaxVersions: 'Unicode 15.1 (Todas)' | 'Unicode 14.0' | 'Unicode 13.1 (Compatível)';
  emojiCustomFontFile: string;
  fitEmojiToKey: boolean;
  showEmojiDescriptions: boolean;
  returnAlphaAfterEmoji: boolean;
  emojiBottomRowLayout: 'Categorias + Voltar' | 'Compacta' | 'Clássica';

  // 6. Barra Superior
  topBarMode:
    | 'Teclas da barra e sugestões'
    | 'Apenas teclas da barra'
    | 'Apenas sugestões'
    | 'Oculta';
  toolbarKeys: ToolbarKeyItem[];
  hideTopBarGlobally: boolean;
  // Advanced
  quickPinKeys: boolean;
  autoShowTopBar: boolean;
  autoHideTopBar: boolean;
  variableBarDirection: boolean;
  customKeycodesMap: string;

  // 7. Dicionários & Backup
  personalDictionary: PersonalWord[];
  dictionaries: DictFile[];
  lastBackupDate: string;
  // Advanced
  personalDictWeight: number; // 50..250
  internalDictionaryEnabled: boolean;

  // 8. Sistema & Sobre
  showSetupWizardIcon: boolean;
  debugMode: boolean;
  showSuggestionInfo: boolean;
  forceNonDistinctMultitouch: boolean;
  glideInputPreview: boolean;

  // 10 Módulos
  modules: {
    ai_assistant: {
      enabled: boolean;
      provider: 'Gemini' | 'OpenAI' | 'Groq' | 'OpenRouter' | 'Customizado OpenAI-compatible';
      baseUrl: string;
      apiKey: string;
      model: string;
      quickActions: AIQuickAction[];
    };
    clipboard: {
      enabled: boolean;
      retentionTime: '1 hora' | '6 horas' | '24 horas' | '7 dias' | 'Sem limite';
      pinnedOnTop: boolean;
      saveImagesAndFiles: boolean;
      maxItemsLimit: number;
      suggestInTopBar: boolean;
      returnAlphaAfterPaste: boolean;
      clipboardToolbarKeys: string;
      clipboardBottomLayout: 'Padrão (Colar + Fixar)' | 'Compacto' | 'Estendido';
    };
    cursor_touchpad: {
      enabled: boolean;
      spacebarHorizontalSwipe:
        | 'Mover cursor'
        | 'Trocar idioma'
        | 'Alternar teclado numérico'
        | 'Alternar D-pad'
        | 'Nenhuma ação';
      spacebarVerticalSwipe:
        | 'Modo touchpad'
        | 'Ocultar teclado'
        | 'Mover cursor'
        | 'Trocar idioma'
        | 'Alternar teclado numérico'
        | 'Alternar D-pad'
        | 'Nenhuma ação';
      backspaceSwipe: 'Desativado' | 'Apagar letras' | 'Apagar palavras';
      swipeDownHideKeyboard: boolean;
      dpadKey: boolean;
      swipeSwitchDistance: number; // 10..60
      touchpadSensitivity: number; // 20..100
      touchpadEdgeScrolling: boolean;
    };
    text_expander: {
      enabled: boolean;
      shortcuts: TextShortcut[];
      timestampFormat: 'dd/MM/yyyy HH:mm' | 'yyyy-MM-dd' | 'HH:mm:ss' | 'dd MMM yyyy';
    };
    multilingual: {
      enabled: boolean;
      simultaneousLanguages: string[];
      saveLanguagePerApp: boolean;
      languageSwitchKey: boolean;
      languageKeyBehavior:
        | 'Trocar idioma'
        | 'Trocar para outros métodos de entrada'
        | 'Trocar ambos';
      longPressSpacebarSwitch: boolean;
    };
    key_popups: {
      enabled: boolean;
      showKeyHints: boolean;
      showPopupHints: boolean;
      popupKeyLevel: 'Normal' | 'Principal' | 'Mais' | 'Todas';
      popupKeyOrder: 'Padrão do idioma' | 'Mais usados primeiro' | 'Alfabética';
      hintSource: 'Layout e símbolos' | 'Apenas layout' | 'Personalizada';
      removeRedundantPopups: boolean;
      showTldKeys: boolean;
      customCurrencies: string;
      customPunctuation: string;
      longPressSymbolsNumpad: boolean;
    };
    glide_typing: {
      enabled: boolean;
      showTrail: boolean;
      trailDurationMs: number; // 100..600
      floatingPreview: boolean;
      dynamicFloatingPreview: boolean;
      phraseGestures: boolean;
      fastTypingIntervalMs: number; // 50..300
      autoSpaceBeforeGlide: boolean;
      autoSpaceAfterGlide: boolean;
      externalLibraryName: string;
    };
    split_keyboard: {
      enabled: boolean;
      portrait: boolean;
      landscape: boolean;
      folded: boolean;
      foldedLandscape: boolean;
      spacerWidthPercent: number; // 10..40
    };
    privacy_incognito: {
      enabled: boolean;
      incognitoMode: boolean;
      personalizedSuggestions: boolean;
      autoAddPersonalWords: boolean;
      lookupContactNames: boolean;
      lookupAppNames: boolean;
    };
    physical_keyboard: {
      enabled: boolean;
      showTopBarOnlyWithPhysical: boolean;
      altKeyOpensEmoji: boolean;
    };
  };
}

export interface SearchIndexItem {
  id: string;
  title: string;
  subtitle: string;
  breadcrumb: string;
  targetType: 'category' | 'module' | 'theme_studio' | 'keyboard_test' | 'onboarding';
  targetId?: CategoryId | ModuleKey;
  isAdvanced?: boolean;
  keywords: string[];
}
