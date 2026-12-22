import React, { useState } from 'react';
import { Check, Copy, FolderTree } from 'lucide-react';
import type { UiStrings } from '../../core/i18n/translations';
import { ANDROID_SCAFFOLD_FILES } from '../../core/data/androidScaffoldManifest';
import { NoorButton, NoorCard, NoorSectionHeader } from '../../core/ui/NoorComponents';

export function AndroidArchitectureView({ strings }: { strings: UiStrings }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const selectedFile = ANDROID_SCAFFOLD_FILES[selectedIndex];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.snippet);
      setCopiedPath(selectedFile.path);
      setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div className="space-y-6">
      <NoorSectionHeader title={strings.architectureTitle} subtitle={strings.architectureSubtitle} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <NoorCard className="lg:col-span-5 space-y-2 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7812] dark:text-[#E0B94C] pb-2 border-b border-[#DCE1DA] dark:border-[#1F324D]">
            <FolderTree className="w-4 h-4" aria-hidden="true" />
            <span>/android Kotlin &amp; Compose Layers</span>
          </div>
          <div className="space-y-1.5 pt-1">
            {ANDROID_SCAFFOLD_FILES.map((file, idx) => (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`w-full min-h-[52px] px-3.5 py-2.5 rounded-xl text-start transition-colors cursor-pointer ${
                  idx === selectedIndex
                    ? 'bg-[#0B6E4F] text-white'
                    : 'bg-[#F7F8F6] dark:bg-[#08111F] text-[#0A1628] dark:text-[#F1F5F9] hover:bg-[#F0F2EE] dark:hover:bg-[#10223D]'
                }`}
              >
                <span className="block text-xs font-semibold">{file.layer}</span>
                <span className="block text-[11px] opacity-80 truncate font-mono-tabular mt-0.5">
                  {file.path}
                </span>
              </button>
            ))}
          </div>
        </NoorCard>

        <NoorCard className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#0B6E4F] dark:text-[#34D399]">
                {selectedFile.layer}
              </p>
              <p className="text-sm font-mono-tabular text-[#0A1628] dark:text-white break-all mt-0.5">
                {selectedFile.path}
              </p>
            </div>
            <NoorButton variant="outline" onClick={handleCopy}>
              {copiedPath === selectedFile.path ? (
                <>
                  <Check className="w-4 h-4 text-[#0B6E4F]" aria-hidden="true" />
                  <span>{strings.copiedCode}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>{strings.copyCode}</span>
                </>
              )}
            </NoorButton>
          </div>

          <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
            {selectedFile.purpose}
          </p>

          <pre
            className="rounded-xl bg-[#08111F] text-[#E2E8F0] p-4 overflow-x-auto text-xs font-mono-tabular leading-relaxed border border-[#1F324D]"
            dir="ltr"
          >
            <code>{selectedFile.snippet}</code>
          </pre>
        </NoorCard>
      </div>
    </div>
  );
}
