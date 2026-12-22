import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, WifiOff } from 'lucide-react';
import type { LanguageCode } from '../../core/model/types';
import type { UiStrings } from '../../core/i18n/translations';
import { MODULE_ROADMAP } from '../../core/data/offlineContent';
import { NoorCard, NoorEmptyState, NoorSectionHeader } from '../../core/ui/NoorComponents';

interface ModulesViewProps {
  language: LanguageCode;
  strings: UiStrings;
}

type ModuleFilter = 'all' | 'ready' | 'scheduled';

export function ModulesView({ language, strings }: ModulesViewProps) {
  const [filter, setFilter] = useState<ModuleFilter>('all');

  const filteredModules = useMemo(() => {
    if (filter === 'ready') {
      return MODULE_ROADMAP.filter((m) => m.availability === 'FOUNDATION_READY');
    }
    if (filter === 'scheduled') {
      return MODULE_ROADMAP.filter((m) => m.availability === 'SCHEDULED_NEXT');
    }
    return MODULE_ROADMAP;
  }, [filter]);

  return (
    <div className="space-y-6">
      <NoorSectionHeader title={strings.modulesTitle} subtitle={strings.modulesSubtitle} />

      <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F0F2EE] dark:bg-[#10223D]">
        {(
          [
            { id: 'all', label: strings.filterAll },
            { id: 'ready', label: strings.filterReady },
            { id: 'scheduled', label: strings.filterScheduled }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              filter === tab.id
                ? 'bg-white dark:bg-[#0A1628] text-[#0A1628] dark:text-white shadow-xs'
                : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0A1628] dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filteredModules.length === 0 ? (
        <NoorCard>
          <NoorEmptyState
            title="No modules match this filter"
            description="Switch filters to inspect all modules in the build sequence."
          />
        </NoorCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredModules.map((module) => {
            const isReady = module.availability === 'FOUNDATION_READY';
            const title =
              language === 'ur' ? module.titleUr : language === 'ar' ? module.titleAr : module.titleEn;
            const summary =
              language === 'ur' ? module.summaryUr : language === 'ar' ? module.summaryAr : module.summaryEn;

            return (
              <NoorCard key={module.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-mono-tabular font-medium text-[#9E7812] dark:text-[#E0B94C]">
                      {String(module.sequenceOrder).padStart(2, '0')} · {module.phaseLabel}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        isReady
                          ? 'text-[#0B6E4F] dark:text-[#34D399]'
                          : 'text-[#475569] dark:text-[#94A3B8]'
                      }`}
                    >
                      {isReady ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{isReady ? strings.statusFoundationReady : strings.statusScheduledNext}</span>
                    </span>
                  </div>

                  <h3
                    className={`${
                      language === 'ur' ? 'font-urdu text-xl' : 'text-lg'
                    } font-semibold text-[#0A1628] dark:text-white`}
                  >
                    {title}
                  </h3>
                  <p
                    className={`${
                      language === 'ur' ? 'font-urdu text-base' : 'text-sm'
                    } text-[#475569] dark:text-[#94A3B8] leading-relaxed`}
                  >
                    {summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#DCE1DA] dark:border-[#1F324D] flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
                  <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {module.offlineCapable ? strings.offlineCapableTag : strings.backendRequiredTag}
                  </span>
                </div>
              </NoorCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
