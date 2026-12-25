import { createBar } from './bar';
import { connectDialog } from './dialog';
import { saveChoice } from '../consent';
import { readChoice } from '../storage';
import { getTexts } from '../translations';
import type { ConsentConfig } from '../config';
import type { Choice } from '../storage';

/**
 * Shows the cookie bar to a visitor without a stored choice and connects the settings dialog.
 */
export function mountConsentUi(config: ConsentConfig): void {
  const texts = getTexts(config.locale);
  let bar: HTMLElement | null = null;

  const apply = (choice: Choice): void => {
    saveChoice(choice, config);
    bar?.remove();
    bar = null;
  };

  if (!readChoice()) {
    bar = createBar(config, texts, apply);
    document.body.append(bar);
  }
  connectDialog(config, texts, apply);
}
