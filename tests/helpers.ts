import type { ConsentConfig } from '../assets/config';

const host = window as unknown as { dataLayer?: unknown[] };

/**
 * The data layer as plain values. A consent command is an `arguments` object; it becomes an array.
 */
export function dataLayerEntries(): unknown[] {
  return (host.dataLayer ?? []).map((entry) => (
    Object.prototype.toString.call(entry) === '[object Arguments]'
      ? Array.from(entry as ArrayLike<unknown>)
      : entry
  ));
}

export function resetPage(): void {
  delete host.dataLayer;
  localStorage.clear();
  document.head.innerHTML = '';
  document.body.innerHTML = '';
}

export function addConfigElement(content: string): void {
  const script = document.createElement('script');
  script.type = 'application/json';
  script.id = 'consent-config';
  script.textContent = content;
  document.head.append(script);
}

export function addContainerId(id: string): void {
  const meta = document.createElement('meta');
  meta.name = 'consent-gtm-id';
  meta.content = id;
  document.head.append(meta);
}

export function storeRaw(value: string): void {
  localStorage.setItem('CookiePreferences', value);
}

export const config: ConsentConfig = {
  locale: 'en',
  policyUrl: null,
  consentLogUrl: null,
  buttonClasses: {},
  buttonLabelClass: null,
  ctaSelector: null,
};

export const signals = (analytics: boolean, marketing: boolean): Record<string, string> => ({
  analytics_storage: analytics ? 'granted' : 'denied',
  ad_storage: marketing ? 'granted' : 'denied',
  ad_user_data: marketing ? 'granted' : 'denied',
  ad_personalization: marketing ? 'granted' : 'denied',
});
