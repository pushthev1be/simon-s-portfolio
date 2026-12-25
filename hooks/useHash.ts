import { useEffect, useState } from 'react';

/** The part of the URL after #, kept in sync, so each listing on a page has its own link and Back works. */
export function useHash(): string {
  const read = () => decodeURIComponent(window.location.hash.slice(1));
  const [hash, setHash] = useState(read);
  useEffect(() => {
    const fn = () => setHash(read());
    window.addEventListener('hashchange', fn);
    return () => window.removeEventListener('hashchange', fn);
  }, []);
  return hash;
}
