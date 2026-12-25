import { button, element } from './elements';
import type { ConsentConfig } from '../config';
import type { Choice } from '../storage';
import type { Texts } from '../translations';

function policyNotice(url: string, texts: Texts): HTMLElement {
  const notice = element('span', 'consent-bar-policy');
  const [
    before = '',
    after = '',
  ] = texts.policyNotice.split('{link}');
  const link = element('a', 'consent-link', texts.policyLink);
  link.href = url;
  notice.append(before, link, after);
  return notice;
}

/**
 * The bar that asks a visitor without a stored choice.
 */
export function createBar(config: ConsentConfig, texts: Texts, apply: (choice: Choice) => void): HTMLElement {
  const bar = element('div', 'consent-bar');
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', texts.barLabel);

  const message = element('p', 'consent-bar-message', texts.barMessage);
  if (config.policyUrl) message.append(' ', policyNotice(config.policyUrl, texts));

  const actions = element('div', 'consent-bar-actions');
  actions.append(
    button(texts.rejectAll, 'secondary', config, () => { apply({
      analytics: false,
      marketing: false,
    }); }),
    button(texts.analyticsOnly, 'secondary', config, () => { apply({
      analytics: true,
      marketing: false,
    }); }),
    button(texts.acceptAll, 'primary', config, () => { apply({
      analytics: true,
      marketing: true,
    }); }),
  );

  bar.append(message, actions);
  return bar;
}
