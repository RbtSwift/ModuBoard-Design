import React from 'react';
import { ChevronRight, RotateCcw, Sparkles } from 'lucide-react';
import { MODULES_META } from '../../data/defaults';
import { ModuBoardState, ModuleKey } from '../../types/moduboard';
import { AdwCard, AdwSection, AdwSwitch } from '../ui/AdwControls';
import { getModuleIcon } from '../ui/ModuBoardVisuals';

interface ModulesScreenProps {
  state: ModuBoardState;
  onToggleModule: (key: ModuleKey, enabled: boolean) => void;
  onOpenModule: (key: ModuleKey) => void;
  onResetModules: () => void;
}

export const ModulesScreen: React.FC<ModulesScreenProps> = ({
  state,
  onToggleModule,
  onOpenModule,
  onResetModules,
}) => {
  const activeCount = MODULES_META.filter(
    (m) => state.modules[m.key].enabled,
  ).length;

  return (
    <div className="space-y-5">
      {/* Header matching ModuDock ModulesContent */}
      <div className="flex items-end justify-between gap-3 pt-1">
        <div>
          <h1 className="text-[21px] font-bold tracking-tight text-[#1E1E1E] dark:text-[#F3F4F6]">
            Módulos
          </h1>
          <p className="text-[12.5px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5 tabular-nums">
            {activeCount} de {MODULES_META.length} módulos ativos no ModuBoard
          </p>
        </div>

        <button
          type="button"
          onClick={onResetModules}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold text-[#1C71D8] dark:text-[#99C1F1] hover:bg-[#3584E4]/10 dark:hover:bg-[#62A0EA]/15 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Redefinir padrão</span>
        </button>
      </div>

      {/* Exclusive Featured Module Card */}
      <AdwSection title="Módulo Exclusivo">
        {MODULES_META.filter((m) => m.exclusive).map((mod) => {
          const isOn = state.modules[mod.key].enabled;
          return (
            <AdwCard
              key={mod.key}
              onClick={() => onOpenModule(mod.key)}
              className="p-4 bg-[#3584E4]/[0.06] dark:bg-[#62A0EA]/[0.12] border-[#3584E4]/25 dark:border-[#62A0EA]/30"
            >
              <div className="flex items-center gap-3.5">
                <div
                  style={{ backgroundColor: mod.accent }}
                  className="w-11 h-11 rounded-full text-white flex items-center justify-center shrink-0"
                >
                  {getModuleIcon(mod.key, 'w-5 h-5')}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5">
                    <span className="text-[15px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6]">
                      {mod.title}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#1C71D8] dark:text-[#99C1F1]">
                      <Sparkles className="w-3 h-3" />
                      {mod.badge}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#64748B] dark:text-[#CBD5E1] mt-0.5 leading-snug">
                    {mod.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <AdwSwitch
                    checked={isOn}
                    ariaLabel={`Ativar ${mod.title}`}
                    onChange={(v) => onToggleModule(mod.key, v)}
                  />
                  <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
                </div>
              </div>
            </AdwCard>
          );
        })}
      </AdwSection>

      {/* Native Modules Grouped Card (ModuDock list aesthetics) */}
      <AdwSection title="Módulos Nativos">
        <AdwCard className="overflow-hidden">
          {MODULES_META.filter((m) => !m.exclusive).map((mod) => {
            const isOn = state.modules[mod.key].enabled;
            return (
              <div
                key={mod.key}
                onClick={() => onOpenModule(mod.key)}
                className="flex items-center gap-3.5 px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#363636] last:border-b-0 hover:bg-[#F4F6F9]/75 dark:hover:bg-[#303030]/65 transition-colors cursor-pointer"
              >
                <div
                  style={{ backgroundColor: mod.accent }}
                  className={`w-10 h-10 rounded-full text-white flex items-center justify-center shrink-0 transition-opacity ${
                    isOn ? 'opacity-100' : 'opacity-65'
                  }`}
                >
                  {getModuleIcon(mod.key, 'w-[18px] h-[18px]')}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-semibold text-[#1E1E1E] dark:text-[#F3F4F6] truncate">
                      {mod.title}
                    </span>
                    <span className="text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] shrink-0">
                      · {mod.badge}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5 line-clamp-1">
                    {mod.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <AdwSwitch
                    checked={isOn}
                    ariaLabel={`Ativar ${mod.title}`}
                    onChange={(v) => onToggleModule(mod.key, v)}
                  />
                  <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
                </div>
              </div>
            );
          })}
        </AdwCard>
      </AdwSection>
    </div>
  );
};
