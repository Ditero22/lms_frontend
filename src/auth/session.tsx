import { useToast } from '@/components/toasts';
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, type Model } from '@/api/client';

type Session = Model<'Session'>;
const SessionContext = createContext<{
  session: Session | null;
  login: (data: FormData) => Promise<Session>;
  request: <T>(path: string, method: string, data?: object | FormData, key?: string) => Promise<T>;
  logout: () => Promise<void>;
} | null>(null);

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('Missing session provider');
  return session;
}

export function usePrivate<T>(path: string, enabled = true, poll?: number) {
  const { session } = useSession();
  return useQuery({
    queryKey: ['private', session?.user_id, path],
    queryFn: ({ signal }) => api<T>(path, { signal }),
    enabled: Boolean(session) && enabled,
    refetchInterval: poll,
    retry: false,
  });
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const cache = useQueryClient();
  const toast = useToast();
  const identity = useQuery({
    queryKey: ['session'],
    queryFn: async ({ signal }) => {
      try {
        return await api<Session>('/me', { signal });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          cache.removeQueries({ queryKey: ['private'] });
          return null;
        }
        throw error;
      }
    },
    retry: false,
  });
  const session = identity.error ? null : identity.data ?? null;

  useEffect(() => {
    function onOtherTabChange(event: StorageEvent) {
      if (event.key !== 'edudtro-session-change') return;
      void cache.cancelQueries({queryKey:['private']});
      cache.removeQueries({queryKey:['private']});
      cache.setQueryData(['session'], null);
      void cache.invalidateQueries({queryKey:['session']});
    }
    window.addEventListener('storage', onOtherTabChange);
    return () => window.removeEventListener('storage', onOtherTabChange);
  }, [cache]);

  function notifyOtherTabs(){
    try {localStorage.setItem('edudtro-session-change',crypto.randomUUID());}
    catch { /* Storage can be disabled by browser privacy preferences. */ }
  }

  async function login(data: FormData) {
    if (!data.get('code')) data.delete('code');
    const user = await api<Session>('/sessions', { method: 'POST', body: JSON.stringify(Object.fromEntries(data)) });
    await cache.cancelQueries({ queryKey: ['private'] });
    cache.removeQueries({ queryKey: ['private'] });
    cache.setQueryData(['session'], user);
    notifyOtherTabs();
    return user;
  }

  async function request<T>(path: string, method: string, data?: object | FormData, key?: string) {
    const headers: Record<string, string> = { 'X-CSRF-Token': session?.csrf_token ?? '' };
    if (key) headers['Idempotency-Key'] = key;
    try {
      return await api<T>(path, { method, headers, body: data instanceof FormData ? data : data && JSON.stringify(data) });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        cache.removeQueries({ queryKey: ['private'] });
        cache.setQueryData(['session'], null);
      }
      toast('error', error instanceof Error ? error.message : 'The request could not be completed. Try again.');
      throw error;
    }
  }

  async function logout() {
    await request('/sessions/current', 'DELETE');
    await cache.cancelQueries({ queryKey: ['private'] });
    cache.removeQueries({ queryKey: ['private'] });
    cache.setQueryData(['session'], null);
    notifyOtherTabs();
    toast('info', 'You signed out.');
  }

  if (identity.isPending) return <main className="p-8"><h1 className="text-3xl font-semibold">AI EduDtro</h1><p role="status">Checking your session…</p></main>;
  if (identity.isError) return <main className="p-8"><h1 className="text-3xl font-semibold">AI EduDtro</h1><p role="alert">{identity.error.message}</p>
    <button onClick={() => void identity.refetch()}>Retry connection</button></main>;
  return <SessionContext.Provider key={session?.user_id} value={{ session, login, request, logout }}>{children}</SessionContext.Provider>;
}
