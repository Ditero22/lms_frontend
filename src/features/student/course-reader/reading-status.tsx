import { CheckCircle2, Circle } from 'lucide-react';

export function ReadingStatus({ read, compact = false }: { read: boolean; compact?: boolean }) {
  const Icon = read ? CheckCircle2 : Circle;
  return <span className={'inline-flex shrink-0 items-center gap-1 text-xs font-semibold ' + (read ? 'text-teal-800' : 'text-stone-600')}>
    <Icon size={14} aria-hidden="true" /><span className={compact ? 'sr-only' : undefined}>{read ? 'Read' : 'Unread'}</span>
  </span>;
}
