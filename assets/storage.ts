/**
 * What the visitor permits. `null` in the code means that the visitor did not choose yet.
 */
export interface Choice {
  analytics: boolean;
  marketing: boolean;
}

// The key and the shape are those of the store that wrote the choice before this module.
const storageKey = 'CookiePreferences';
const storageVersion = 1;

export function readChoice(): Choice | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const stored = JSON.parse(raw) as { preferences?: Record<string, unknown> } | null;
    const preferences = stored?.preferences;
    if (preferences?.evaluated !== true) return null;
    return {
      analytics: preferences.analytics === true,
      marketing: preferences.marketing === true,
    };
  } catch {
    // no storage access or a damaged value: the visitor chooses again
    return null;
  }
}

export function writeChoice(choice: Choice): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      preferences: {
        evaluated: true,
        analytics: choice.analytics,
        marketing: choice.marketing,
        version: storageVersion,
      },
    }));
  } catch {
    // without storage access, the choice applies to this page only
  }
}
