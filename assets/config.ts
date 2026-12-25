export type ButtonKind = 'primary' | 'secondary';

/**
 * The values that the website gives to the script, as JSON in `#consent-config`.
 */
export interface ConsentConfig {
  locale: string;
  policyUrl: string | null;
  consentLogUrl: string | null;
  buttonClasses: Partial<Record<ButtonKind, string>>;
  buttonLabelClass: string | null;
  ctaSelector: string | null;
}

const text = (value: unknown): string | null => (
  typeof value === 'string' && value.trim() !== '' ? value.trim() : null
);

export function readConfig(): ConsentConfig {
  let raw: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(document.getElementById('consent-config')?.textContent ?? '{}');
    if (parsed && typeof parsed === 'object') raw = parsed as Record<string, unknown>;
  } catch {
    // a damaged config gives the defaults
  }
  const classes = (raw.buttonClasses ?? {}) as Record<string, unknown>;
  const buttonClasses: Partial<Record<ButtonKind, string>> = {};
  const primary = text(classes.primary);
  const secondary = text(classes.secondary);
  if (primary) buttonClasses.primary = primary;
  if (secondary) buttonClasses.secondary = secondary;
  return {
    locale: text(raw.locale) ?? 'en',
    policyUrl: text(raw.policyUrl),
    consentLogUrl: text(raw.consentLogUrl),
    buttonClasses,
    buttonLabelClass: text(raw.buttonLabelClass),
    ctaSelector: text(raw.ctaSelector),
  };
}

/**
 * The container IDs of the tag manager. Each one comes from a meta tag in the page head.
 */
export function readContainerIds(): string[] {
  const ids = Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="consent-gtm-id"]'))
    .map((meta) => meta.content.trim())
    .filter((id) => id !== '');
  return Array.from(new Set(ids));
}
