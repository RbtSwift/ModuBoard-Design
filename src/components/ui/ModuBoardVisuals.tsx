import React from 'react';
import {
  BookOpen,
  ClipboardList,
  Columns2,
  EyeOff,
  Globe,
  Hand,
  Info,
  Keyboard,
  Languages,
  LayoutPanelTop,
  Move,
  Palette,
  Smile,
  Sparkles,
  SpellCheck,
  Type,
  Usb,
  Wand2,
} from 'lucide-react';
import { CategoryId, ModuleKey } from '../../types/moduboard';

export const ModuBoardLogo: React.FC<{ size?: number }> = ({ size = 32 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mbLogoGrad" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3584E4" />
          <stop offset="1" stopColor="#1C71D8" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="10" fill="url(#mbLogoGrad)" />
      {/* Modular keycap grid */}
      <rect x="7" y="8" width="5.5" height="5.5" rx="1.8" fill="white" fillOpacity="0.96" />
      <rect x="15.25" y="8" width="5.5" height="5.5" rx="1.8" fill="white" fillOpacity="0.96" />
      <rect x="23.5" y="8" width="5.5" height="5.5" rx="1.8" fill="white" fillOpacity="0.72" />
      <rect x="7" y="15.5" width="5.5" height="5.5" rx="1.8" fill="white" fillOpacity="0.82" />
      <rect x="15.25" y="15.5" width="5.5" height="5.5" rx="1.8" fill="white" fillOpacity="0.96" />
      <rect x="23.5" y="15.5" width="5.5" height="5.5" rx="1.8" fill="white" fillOpacity="0.96" />
      {/* Rounded GNOME spacebar */}
      <rect x="9" y="23.2" width="18" height="4.8" rx="2.4" fill="white" />
    </svg>
  );
};

interface KeyboardHeroIllustrationProps {
  isDark: boolean;
  aiEnabled: boolean;
  accentColor?: string;
}

export const KeyboardHeroIllustration: React.FC<KeyboardHeroIllustrationProps> = ({
  isDark,
  aiEnabled,
  accentColor,
}) => {
  const accent = accentColor || (isDark ? '#62A0EA' : '#3584E4');
  const frameBg = isDark ? '#202227' : '#EFF3F8';
  const frameBorder = isDark ? '#3A3E48' : '#D5DFEC';
  const keyBg = isDark ? '#32353D' : '#FFFFFF';
  const fnKeyBg = isDark ? '#292C33' : '#DDE5F0';
  const keyStroke = isDark ? '#424651' : '#D5DFEC';
  const slotBg = isDark ? '#1D2939' : '#EBF3FE';
  const slotBorder = isDark ? '#35537A' : '#B9D6F8';
  const textMuted = isDark ? '#94A3B8' : '#64748B';

  return (
    <svg
      viewBox="0 0 320 144"
      className="w-full max-w-[300px] h-auto select-none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Ilustração vetorial do teclado ModuBoard com Slot Superior de IA"
    >
      {/* Outer modular keyboard surface */}
      <rect
        x="8"
        y="8"
        width="304"
        height="128"
        rx="18"
        fill={frameBg}
        stroke={frameBorder}
        strokeWidth="1.5"
      />

      {/* Slot Superior de IA */}
      <g opacity={aiEnabled ? 1 : 0.45}>
        <rect
          x="18"
          y="16"
          width="284"
          height="24"
          rx="12"
          fill={slotBg}
          stroke={slotBorder}
          strokeWidth="1.2"
        />
        {/* Sparkle badge */}
        <circle cx="31" cy="28" r="6.5" fill={accent} />
        <path
          d="M31 24.4L31.9 27.1L34.6 28L31.9 28.9L31 31.6L30.1 28.9L27.4 28L30.1 27.1L31 24.4Z"
          fill="white"
        />
        {/* AI Quick Chips inside illustration */}
        <rect x="44" y="21.5" width="44" height="13" rx="6.5" fill={keyBg} stroke={slotBorder} strokeWidth="0.9" />
        <rect x="52" y="26.5" width="28" height="3" rx="1.5" fill={accent} />

        <rect x="94" y="21.5" width="50" height="13" rx="6.5" fill={keyBg} stroke={slotBorder} strokeWidth="0.9" />
        <rect x="103" y="26.5" width="32" height="3" rx="1.5" fill={textMuted} opacity="0.7" />

        <rect x="150" y="21.5" width="44" height="13" rx="6.5" fill={keyBg} stroke={slotBorder} strokeWidth="0.9" />
        <rect x="159" y="26.5" width="26" height="3" rx="1.5" fill={textMuted} opacity="0.7" />

        <rect x="200" y="21.5" width="46" height="13" rx="6.5" fill={keyBg} stroke={slotBorder} strokeWidth="0.9" />
        <rect x="209" y="26.5" width="28" height="3" rx="1.5" fill={textMuted} opacity="0.7" />

        {/* Close indicator */}
        <circle cx="288" cy="28" r="5" fill={fnKeyBg} />
        <path d="M286.2 26.2L289.8 29.8M289.8 26.2L286.2 29.8" stroke={textMuted} strokeWidth="1.2" strokeLinecap="round" />
      </g>

      {/* Row 1 keys */}
      {Array.from({ length: 10 }).map((_, idx) => (
        <rect
          key={`r1-${idx}`}
          x={18 + idx * 28.8}
          y="48"
          width="24.5"
          height="19"
          rx="5.5"
          fill={keyBg}
          stroke={keyStroke}
          strokeWidth="1"
        />
      ))}

      {/* Row 2 keys */}
      {Array.from({ length: 9 }).map((_, idx) => (
        <rect
          key={`r2-${idx}`}
          x={32 + idx * 28.8}
          y="72"
          width="24.5"
          height="19"
          rx="5.5"
          fill={keyBg}
          stroke={keyStroke}
          strokeWidth="1"
        />
      ))}

      {/* Row 3 keys (Shift + 7 letters + Backspace) */}
      <rect x="18" y="96" width="36" height="19" rx="5.5" fill={fnKeyBg} stroke={keyStroke} strokeWidth="1" />
      {Array.from({ length: 7 }).map((_, idx) => (
        <rect
          key={`r3-${idx}`}
          x={59 + idx * 29}
          y="96"
          width="24.5"
          height="19"
          rx="5.5"
          fill={keyBg}
          stroke={keyStroke}
          strokeWidth="1"
        />
      ))}
      <rect x="264" y="96" width="38" height="19" rx="5.5" fill={fnKeyBg} stroke={keyStroke} strokeWidth="1" />

      {/* Bottom row (Symbols, Emoji, Spacebar, Period, Enter accent) */}
      <rect x="18" y="119" width="40" height="11.5" rx="5" fill={fnKeyBg} />
      <rect x="63" y="119" width="26" height="11.5" rx="5" fill={fnKeyBg} />
      <rect x="94" y="119" width="128" height="11.5" rx="5.75" fill={keyBg} stroke={keyStroke} strokeWidth="1" />
      <rect x="140" y="123.3" width="36" height="2.8" rx="1.4" fill={textMuted} opacity="0.45" />
      <rect x="227" y="119" width="24" height="11.5" rx="5" fill={fnKeyBg} />
      <rect x="256" y="119" width="46" height="11.5" rx="5.75" fill={accent} />
    </svg>
  );
};

export function getCategoryIcon(id: CategoryId, className = 'w-5 h-5') {
  switch (id) {
    case 'languages':
      return <Globe className={className} />;
    case 'keyboard_layout':
      return <Keyboard className={className} />;
    case 'typing_correction':
      return <SpellCheck className={className} />;
    case 'appearance_themes':
      return <Palette className={className} />;
    case 'emojis':
      return <Smile className={className} />;
    case 'top_bar':
      return <LayoutPanelTop className={className} />;
    case 'dictionaries_backup':
      return <BookOpen className={className} />;
    case 'system_about':
      return <Info className={className} />;
  }
}

export function getModuleIcon(key: ModuleKey, className = 'w-5 h-5') {
  switch (key) {
    case 'ai_assistant':
      return <Sparkles className={className} />;
    case 'clipboard':
      return <ClipboardList className={className} />;
    case 'cursor_touchpad':
      return <Move className={className} />;
    case 'text_expander':
      return <Type className={className} />;
    case 'multilingual':
      return <Languages className={className} />;
    case 'key_popups':
      return <Wand2 className={className} />;
    case 'glide_typing':
      return <Hand className={className} />;
    case 'split_keyboard':
      return <Columns2 className={className} />;
    case 'privacy_incognito':
      return <EyeOff className={className} />;
    case 'physical_keyboard':
      return <Usb className={className} />;
  }
}
