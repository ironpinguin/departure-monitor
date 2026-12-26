import { useCallback, useSyncExternalStore } from 'react';

/**
 * Custom hook for responsive design using CSS media queries
 * @param query - CSS media query string (e.g., '(max-width: 768px)')
 * @returns boolean - true if the media query matches
 */
export function useMediaQuery(query: string): boolean {
  // The media query list is an external store: subscribe to its changes and
  // read the current value during render.
  const subscribe = useCallback((onChange: () => void) => {
    const mediaQueryList = window.matchMedia(query);
    mediaQueryList.addEventListener('change', onChange);
    return () => {
      mediaQueryList.removeEventListener('change', onChange);
    };
  }, [query]);

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * Predefined breakpoint hooks for common responsive design needs
 */
export const useIsMobile = () => useMediaQuery('(max-width: 767px)');
export const useIsTablet = () => useMediaQuery('(min-width: 768px) and (max-width: 1023px)');
export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)');
export const useIsSmallMobile = () => useMediaQuery('(max-width: 480px)');
export const useIsLargeMobile = () => useMediaQuery('(min-width: 481px) and (max-width: 767px)');