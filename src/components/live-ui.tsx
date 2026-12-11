import { useToast } from '@/components/toasts';
import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export const button = 'inline-flex min-h-9 items-center justify-center rounded-lg bg-teal-800 px-4 py-1.5 text-sm font-semibold text-white hover:bg-teal-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:opacity-50 motion-safe:transition-colors';
export const card = 'surface-lift rounded-2xl border border-line bg-surface/95 p-5 sm:p-7';
export const field = 'mt-1 block w-full rounded-xl border border-line bg-surface/90 px-3 py-2.5 text-ink placeholder:text-ink/55';
export const pageTitle = 'mb-3 text-3xl font-semibold tracking-tight sm:text-4xl';

export function avatarInitials(name?: string | null) {
  return (name || 'Learner').trim().split(/\s+/).map(part => part[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
}

export function UserAvatar({ name, src, size = 'sm', className = '' }: { name?: string | null; src?: string | null; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const initials = avatarInitials(name);
  const sizes = { sm: 'size-9 text-xs', md: 'size-12 text-sm', lg: 'size-20 text-xl' };
  return <span aria-hidden="true" className={'grid shrink-0 place-items-center overflow-hidden rounded-full border border-emerald-200/80 bg-[#174b3f] font-semibold tracking-wide text-emerald-50 shadow-[0_3px_12px_rgb(23_75_63_/_0.22)] ' + sizes[size] + ' ' + className}>{src ? <img src={src} alt="" className="size-full object-cover" /> : initials}</span>;
}

export function ErrorMessage({ error }: { error: unknown }) {
  if (!error) return null;
  return <p role="alert" className="my-3 rounded-xl bg-red-50 p-3 text-sm text-red-900">{error instanceof Error ? error.message : 'Try again.'}</p>;
}

export function ActionForm({ children, label, action }: {
  children?: ReactNode;
  label: string;
  action: (data: FormData) => Promise<void>;
}) {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    try {
      await action(new FormData(form));
      toast('success', label === 'Sign in' ? 'You signed in.' : 'Saved successfully.');
      form.reset();
    } catch (error) {
      toast('error', error instanceof Error ? error.message : 'The request could not be completed. Try again.');
    } finally {
      setPending(false);
    }
  }
  return <form onSubmit={submit} className="space-y-3">
    <fieldset disabled={pending} className="grid gap-3">{children}</fieldset>
    <button className={button} disabled={pending}>{pending ? 'Saving…' : label}</button>
  </form>;
}

export function PasswordInput({ label, name, autoComplete, minLength }: { label: string; name: string; autoComplete?: string; minLength?: number }) {
  const [visible, setVisible] = useState(false);
  const id = useId();
  return <div className="grid gap-1 text-sm font-medium">
    <label htmlFor={id}>{label}</label>
    <span className="relative block">
      <input id={id} className={field + ' pr-12'} name={name} required type={visible ? 'text' : 'password'} autoComplete={autoComplete} minLength={minLength} />
      <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} title={visible ? 'Hide password' : 'Show password'}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-ink/60 hover:bg-ink/5 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-teal-800"
        onClick={() => setVisible(current => !current)}>
        {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </button>
    </span>
  </div>;
}

export function Input({ label, name, type = 'text', autoComplete, required = true, max, maxLength }: { label: string; name: string; type?: string; autoComplete?: string; required?: boolean; max?: string; maxLength?: number }) {
  if (type === 'password') return <PasswordInput label={label} name={name} autoComplete={autoComplete} />;
  return <label className="text-sm font-medium">{label}<input className={field} name={name} required={required} max={max} maxLength={maxLength} type={type} autoComplete={autoComplete} /></label>;
}
