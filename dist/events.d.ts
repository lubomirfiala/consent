export type AnalyticsValue = string | number | boolean;
/**
 * The data layer that the tag manager reads. The function creates it on the first call.
 */
export declare function dataLayer(): unknown[];
/**
 * Pushes one event to the data layer.
 */
export declare function trackEvent(name: string, params?: Record<string, AnalyticsValue>): void;
