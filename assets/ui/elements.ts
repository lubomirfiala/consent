import type { ButtonKind, ConsentConfig } from '../config';

export function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

/**
 * A button with the classes of the website when the config gives them, and with the package classes when not.
 */
export function button(
  label: string,
  kind: ButtonKind,
  config: ConsentConfig,
  onClick: () => void,
): HTMLButtonElement {
  const el = element('button', config.buttonClasses[kind] ?? `consent-btn consent-btn-${kind}`);
  el.type = 'button';
  el.append(element('span', config.buttonLabelClass ?? 'consent-btn-label', label));
  el.addEventListener('click', onClick);
  return el;
}
