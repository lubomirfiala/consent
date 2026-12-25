export type AnalyticsValue = string | number | boolean;

/**
 * The data layer that the tag manager reads. The function creates it on the first call.
 */
export function dataLayer(): unknown[] {
  const host = window as unknown as { dataLayer?: unknown[] };
  host.dataLayer = host.dataLayer ?? [];
  return host.dataLayer;
}

/**
 * Pushes one event to the data layer.
 */
export function trackEvent(name: string, params: Record<string, AnalyticsValue> = {}): void {
  try {
    dataLayer().push({
      ...params,
      event: name,
    });
  } catch {
    // a failure here must not break the page
  }
}
