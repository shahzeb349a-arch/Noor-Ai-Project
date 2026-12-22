import React from 'react';
import { AlertCircle, BookOpen, Compass, Info, Loader2 } from 'lucide-react';
import type { ContentSourceType } from '../model/types';
import type { UiStrings } from '../i18n/translations';

interface NoorCardProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  className?: string;
}

export function NoorCard({ children, className = '', ...rest }: NoorCardProps) {
  return (
    <section
      {...rest}
      className={`rounded-2xl border border-[#DCE1DA] dark:border-[#1F324D] bg-white dark:bg-[#0F1D32] p-5 sm:p-6 transition-colors ${className}`}
    >
      {children}
    </section>
  );
}

interface NoorSectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function NoorSectionHeader({ title, subtitle, action }: NoorSectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0A1628] dark:text-[#F1F5F9] tracking-tight text-balance">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

interface NoorButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'default' | 'large';
}

export function NoorButton({
  variant = 'primary',
  size = 'default',
  className = '',
  children,
  ...rest
}: NoorButtonProps) {
  const sizeClass =
    size === 'large'
      ? 'min-h-[56px] px-7 py-3.5 text-base'
      : 'min-h-[48px] px-5 py-2.5 text-sm';

  const variantClass =
    variant === 'primary'
      ? 'bg-[#0B6E4F] hover:bg-[#08583F] dark:bg-[#14966D] dark:hover:bg-[#117F5C] text-white dark:text-[#08111F] font-semibold'
      : variant === 'secondary'
        ? 'bg-[#0A1628] hover:bg-[#10223D] dark:bg-[#1A3154] dark:hover:bg-[#223E69] text-white font-semibold'
        : 'border border-[#DCE1DA] dark:border-[#1F324D] bg-transparent hover:bg-[#F0F2EE] dark:hover:bg-[#10223D] text-[#0A1628] dark:text-[#F1F5F9] font-medium';

  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B27] disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${sizeClass} ${variantClass} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

interface NoorSourceLineProps {
  sourceType: ContentSourceType;
  citation?: string;
  strings: UiStrings;
}

export function NoorSourceLine({ sourceType, citation, strings }: NoorSourceLineProps) {
  const colorClass =
    sourceType === 'QURAN_PRIMARY'
      ? 'text-[#0B6E4F] dark:text-[#34D399]'
      : sourceType === 'HADITH_VERIFIED'
        ? 'text-[#9E7812] dark:text-[#E0B94C]'
        : sourceType === 'SCHOLARLY_NOTE'
          ? 'text-[#334155] dark:text-[#CBD5E1]'
          : 'text-[#0369A1] dark:text-[#38BDF8]';

  return (
    <div className={`flex flex-wrap items-center gap-2 text-xs font-medium ${colorClass}`}>
      <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{strings.sourceLabels[sourceType]}</span>
      {citation && (
        <>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{citation}</span>
        </>
      )}
    </div>
  );
}

export function NoorLoadingState({ label }: { label: string }) {
  return (
    <div
      className="flex items-center justify-center gap-3 py-10 text-sm text-[#475569] dark:text-[#94A3B8]"
      role="status"
      aria-live="polite"
    >
      <Loader2 className="w-5 h-5 animate-spin text-[#0B6E4F] dark:text-[#14966D]" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function NoorEmptyState({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4">
      <Compass className="w-8 h-8 text-[#9E7812] dark:text-[#E0B94C] mb-3" aria-hidden="true" />
      <p className="text-base font-semibold text-[#0A1628] dark:text-[#F1F5F9]">{title}</p>
      <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8] max-w-md">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function NoorErrorState({
  message,
  onRetry,
  retryLabel = 'Retry'
}: {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#FCA5A5] dark:border-[#7F1D1D] bg-[#FEF2F2] dark:bg-[#2B1215] p-4"
      role="alert"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-[#B91C1C] dark:text-[#F87171] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-sm text-[#7F1D1D] dark:text-[#FECACA]">{message}</p>
      </div>
      {onRetry && (
        <NoorButton variant="outline" onClick={onRetry}>
          {retryLabel}
        </NoorButton>
      )}
    </div>
  );
}

export function NoorInfoCallout({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F0F2EE] dark:bg-[#10223D] p-4 flex items-start gap-3">
      <Info className="w-5 h-5 text-[#0B6E4F] dark:text-[#E0B94C] shrink-0 mt-0.5" aria-hidden="true" />
      <div className="text-sm">
        <p className="font-semibold text-[#0A1628] dark:text-[#F1F5F9]">{title}</p>
        <p className="mt-1 text-[#475569] dark:text-[#94A3B8] leading-relaxed">{body}</p>
      </div>
    </div>
  );
}
