import { useLayoutEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

/** Leaves the header and menu off while this page is open, for lessons that fill the page. */
export function useBare(bare: boolean) {
  const setBare = useOutletContext<((bare: boolean) => void) | undefined>();
  useLayoutEffect(() => { if (!bare) return; setBare?.(true); return () => setBare?.(false); }, [bare, setBare]);
}

/** Names only: an account with nothing but an admission number has no name to say. */
export function firstName(name?: string | null) {
  const first = name?.trim().split(/\s+/)[0] ?? '';
  return /^\p{L}/u.test(first) && !/\d/.test(first) ? first : '';
}
