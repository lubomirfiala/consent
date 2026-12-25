import { dataLayer } from './events';

/**
 * Loads one tag manager container. Call it only after the consent default is in the data layer.
 */
export function loadGtm(containerId: string): void {
  dataLayer().push({
    'gtm.start': Date.now(),
    event: 'gtm.js',
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(containerId)}`;
  document.head.appendChild(script);
}
