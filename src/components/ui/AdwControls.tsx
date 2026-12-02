import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, X } from 'lucide-react';

interface AdwSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
  disabled?: boolean;
}

export const AdwSwitch: React.FC<AdwSwitchProps> = ({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onChange(!checked);
      }}
      className={`relative inline-flex h-[26px] w-[46px] shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3584E4] dark:focus-visible:ring-[#62A0EA] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#2A2A2A] ${
        disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
      } ${
        checked
          ? 'bg-[#3584E4] dark:bg-[#62A0EA]'
          : 'bg-[#D5D8DC] dark:bg-[#484848]'
      }`}
    >
      <span
        className={`inline-block h-[20px] w-[20px] transform rounded-full bg-white shadow-sm transition-transform duration-200 ease-out ${
          checked ? 'translate-x-[23px]' : 'translate-x-[3px]'
        }`}
      />
    </button>
  );
};

interface AdwCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const AdwCard: React.FC<AdwCardProps> = ({
  children,
  className = '',
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl bg-white dark:bg-[#2A2A2A] border border-[#E2E8F0] dark:border-[#3A3A3A] ${
        onClick
          ? 'cursor-pointer active:scale-[0.99] transition-transform duration-150'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

interface AdwSectionProps {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const AdwSection: React.FC<AdwSectionProps> = ({
  title,
  action,
  children,
  className = '',
}) => {
  return (
    <section className={`space-y-2.5 ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between px-1">
          {title && (
            <h3 className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#9CA3AF]">
              {title}
            </h3>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
};

interface AdwToggleRowProps {
  title: string;
  subtitle?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  icon?: React.ReactNode;
  divider?: boolean;
}

export const AdwToggleRow: React.FC<AdwToggleRowProps> = ({
  title,
  subtitle,
  checked,
  onChange,
  disabled = false,
  icon,
  divider = true,
}) => {
  return (
    <div
      onClick={() => !disabled && onChange(!checked)}
      className={`flex items-center justify-between gap-3 px-4 py-3.5 min-h-[54px] transition-colors ${
        disabled
          ? 'opacity-50 cursor-not-allowed'
          : 'cursor-pointer hover:bg-[#F4F6F9]/70 dark:hover:bg-[#303030]/60'
      } ${divider ? 'border-b border-[#F1F5F9] dark:border-[#363636] last:border-b-0' : ''}`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {icon && <div className="shrink-0">{icon}</div>}
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6] leading-snug">
            {title}
          </div>
          {subtitle && (
            <div className="text-[12px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5 leading-snug">
              {subtitle}
            </div>
          )}
        </div>
      </div>
      <AdwSwitch
        checked={checked}
        onChange={onChange}
        ariaLabel={title}
        disabled={disabled}
      />
    </div>
  );
};

interface AdwSliderRowProps {
  title: string;
  subtitle?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  formatValue?: (val: number) => string;
  onChange: (value: number) => void;
  disabled?: boolean;
  divider?: boolean;
}

export const AdwSliderRow: React.FC<AdwSliderRowProps> = ({
  title,
  subtitle,
  value,
  min,
  max,
  step = 1,
  unit = '',
  formatValue,
  onChange,
  disabled = false,
  divider = true,
}) => {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const formatted = formatValue ? formatValue(value) : `${value}${unit}`;

  return (
    <div
      className={`px-4 py-3.5 space-y-2.5 ${
        disabled ? 'opacity-50 pointer-events-none' : ''
      } ${divider ? 'border-b border-[#F1F5F9] dark:border-[#363636] last:border-b-0' : ''}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
            {title}
          </div>
          {subtitle && (
            <div className="text-[12px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
              {subtitle}
            </div>
          )}
        </div>
        <span className="text-[12.5px] font-semibold font-mono tabular-nums text-[#3584E4] dark:text-[#62A0EA] shrink-0">
          {formatted}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, #3584E4 0%, #3584E4 ${pct}%, rgba(148,163,184,0.28) ${pct}%, rgba(148,163,184,0.28) 100%)`,
        }}
        className="adw-slider w-full"
      />
    </div>
  );
};

interface AdwSelectRowProps<T extends string> {
  title: string;
  subtitle?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  divider?: boolean;
}

export function AdwSelectRow<T extends string>({
  title,
  subtitle,
  value,
  options,
  onChange,
  divider = true,
}: AdwSelectRowProps<T>) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3.5 min-h-[54px] ${
        divider ? 'border-b border-[#F1F5F9] dark:border-[#363636] last:border-b-0' : ''
      }`}
    >
      <div className="min-w-0">
        <div className="text-[14px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6]">
          {title}
        </div>
        {subtitle && (
          <div className="text-[12px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
            {subtitle}
          </div>
        )}
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        aria-label={title}
        className="h-9 rounded-xl bg-[#F4F6F9] dark:bg-[#303030] border border-[#E2E8F0] dark:border-[#3A3A3A] px-3 pr-8 text-[13px] font-medium text-[#1E1E1E] dark:text-[#F3F4F6] focus:outline-none focus:ring-2 focus:ring-[#3584E4] dark:focus:ring-[#62A0EA] cursor-pointer sm:max-w-[230px]"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

interface AdwActionRowProps {
  title: string;
  subtitle?: string;
  valueText?: string;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  onClick?: () => void;
  divider?: boolean;
  danger?: boolean;
}

export const AdwActionRow: React.FC<AdwActionRowProps> = ({
  title,
  subtitle,
  valueText,
  icon,
  trailing,
  onClick,
  divider = true,
  danger = false,
}) => {
  return (
    <div
      onClick={onClick}
      className={`flex items-center justify-between gap-3 px-4 py-3.5 min-h-[54px] transition-colors ${
        onClick
          ? 'cursor-pointer hover:bg-[#F4F6F9]/70 dark:hover:bg-[#303030]/60'
          : ''
      } ${divider ? 'border-b border-[#F1F5F9] dark:border-[#363636] last:border-b-0' : ''}`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {icon && <div className="shrink-0">{icon}</div>}
        <div className="min-w-0 flex-1">
          <div
            className={`text-[14px] font-medium leading-snug ${
              danger
                ? 'text-[#C01C28] dark:text-[#F66151]'
                : 'text-[#1E1E1E] dark:text-[#F3F4F6]'
            }`}
          >
            {title}
          </div>
          {subtitle && (
            <div className="text-[12px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5 leading-snug">
              {subtitle}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {valueText && (
          <span className="text-[12.5px] font-medium text-[#64748B] dark:text-[#9CA3AF] max-w-[140px] truncate">
            {valueText}
          </span>
        )}
        {trailing ??
          (onClick ? (
            <ChevronRight className="w-4 h-4 text-[#94A3B8] dark:text-[#6B7280]" />
          ) : null)}
      </div>
    </div>
  );
};

interface AdwSegmentedProps<T extends string> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  compact?: boolean;
}

export function AdwSegmented<T extends string>({
  value,
  options,
  onChange,
  compact = false,
}: AdwSegmentedProps<T>) {
  return (
    <div
      className={`inline-flex items-center rounded-xl bg-[#EFEFEF] dark:bg-[#303030] p-1 gap-1 ${
        compact ? '' : 'w-full'
      }`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`flex-1 rounded-lg font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
              compact ? 'px-2.5 py-1.5 text-[11.5px]' : 'px-3 py-2 text-[12.5px]'
            } ${
              active
                ? 'bg-white dark:bg-[#424242] text-[#1E1E1E] dark:text-[#F3F4F6] shadow-xs'
                : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#1E1E1E] dark:hover:text-[#F3F4F6]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

interface AdwAdvancedAccordionProps {
  children: React.ReactNode;
  forceOpen?: boolean;
  subtitle?: string;
}

export const AdwAdvancedAccordion: React.FC<AdwAdvancedAccordionProps> = ({
  children,
  forceOpen = false,
  subtitle = 'Opções detalhadas de ajuste fino',
}) => {
  const [open, setOpen] = useState(forceOpen);

  useEffect(() => {
    if (forceOpen) setOpen(true);
  }, [forceOpen]);

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-[#2A2A2A] border border-[#E2E8F0] dark:border-[#3A3A3A] overflow-hidden ${
        forceOpen ? 'adw-highlight-flash' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3.5 min-h-[54px] text-left hover:bg-[#F4F6F9]/70 dark:hover:bg-[#303030]/60 transition-colors cursor-pointer"
      >
        <div>
          <div className="text-[14px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6]">
            Ajustes avançados
          </div>
          <div className="text-[12px] text-[#64748B] dark:text-[#9CA3AF]">
            {subtitle}
          </div>
        </div>
        <div
          className={`w-7 h-7 rounded-full bg-[#F1F5F9] dark:bg-[#383838] flex items-center justify-center transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        >
          <ChevronDown className="w-4 h-4 text-[#64748B] dark:text-[#9CA3AF]" />
        </div>
      </button>

      {open && (
        <div className="border-t border-[#F1F5F9] dark:border-[#363636]">
          {children}
        </div>
      )}
    </div>
  );
};

interface AdwPillButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
}

export const AdwPillButton: React.FC<AdwPillButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  className = '',
  type = 'button',
}) => {
  const sizeClass =
    size === 'sm' ? 'h-8 px-3.5 text-[12px]' : 'h-10 px-4 text-[13px]';
  const variantClass = {
    primary:
      'bg-[#3584E4] hover:bg-[#1C71D8] dark:bg-[#62A0EA] dark:hover:bg-[#3584E4] text-white dark:text-[#101824]',
    secondary:
      'bg-[#3584E4]/12 hover:bg-[#3584E4]/20 dark:bg-[#62A0EA]/18 dark:hover:bg-[#62A0EA]/28 text-[#1C71D8] dark:text-[#99C1F1]',
    outline:
      'bg-transparent border border-[#3584E4] dark:border-[#62A0EA] text-[#1C71D8] dark:text-[#99C1F1] hover:bg-[#3584E4]/8 dark:hover:bg-[#62A0EA]/12',
    danger:
      'bg-[#C01C28]/12 hover:bg-[#C01C28]/20 text-[#C01C28] dark:text-[#F66151]',
  }[variant];

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full font-semibold whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${sizeClass} ${variantClass} ${className}`}
    >
      {children}
    </button>
  );
};

interface AdwSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export const AdwSheet: React.FC<AdwSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-2xl',
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#FAFAFA] dark:bg-[#262626] border-t sm:border border-[#E2E8F0] dark:border-[#3A3A3A] overflow-hidden`}
      >
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1.5 rounded-full bg-[#CBD5E1] dark:bg-[#4B4B4B]" />
        </div>
        <div className="flex items-start justify-between gap-3 px-5 pt-3 pb-3 border-b border-[#F1F5F9] dark:border-[#363636]">
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold text-[#1E1E1E] dark:text-[#F3F4F6]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[12.5px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-8 h-8 rounded-full bg-[#F1F5F9] dark:bg-[#383838] hover:bg-[#E2E8F0] dark:hover:bg-[#444444] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4 text-[#1E1E1E] dark:text-[#F3F4F6]" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4 pb-safe">{children}</div>
      </div>
    </div>
  );
};
