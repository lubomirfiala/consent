import { button, element } from './elements';
import { readChoice } from '../storage';
import type { ConsentConfig } from '../config';
import type { Choice } from '../storage';
import type { Texts } from '../translations';

// A click on an element with this attribute or this class opens the dialog.
const triggerSelector = '[data-cookie-settings-trigger], .cookie-settings-trigger';
const titleId = 'consent-dialog-title';

interface Row {
  row: HTMLElement;
  input: HTMLInputElement;
}

function createRow(title: string, description: string): Row {
  const row = element('div', 'consent-dialog-row');
  const label = element('label', 'consent-dialog-label');
  const input = element('input', 'consent-dialog-checkbox');
  input.type = 'checkbox';
  label.append(input, element('span', 'consent-dialog-label-text', title));
  row.append(label, element('p', 'consent-dialog-description', description));
  return {
    row,
    input,
  };
}

interface SettingsDialog {
  open(): void;
}

function createDialog(config: ConsentConfig, texts: Texts, apply: (choice: Choice) => void): SettingsDialog {
  const dialog = element('dialog', 'consent-dialog');
  dialog.setAttribute('aria-labelledby', titleId);

  const head = element('div', 'consent-dialog-head');
  const title = element('h2', 'consent-dialog-title', texts.dialogTitle);
  title.id = titleId;
  const close = element('button', 'consent-dialog-close', '✕');
  close.type = 'button';
  close.setAttribute('aria-label', texts.close);
  close.addEventListener('click', () => { dialog.close(); });
  head.append(title, close);

  const necessary = createRow(texts.necessaryTitle, texts.necessaryDescription);
  necessary.input.checked = true;
  necessary.input.disabled = true;
  const analytics = createRow(texts.analyticsTitle, texts.analyticsDescription);
  const marketing = createRow(texts.marketingTitle, texts.marketingDescription);

  const body = element('div', 'consent-dialog-body');
  body.append(
    element('p', 'consent-dialog-intro', texts.intro),
    element('p', 'consent-dialog-intro', texts.introWhy),
    necessary.row,
    analytics.row,
    marketing.row,
  );

  const foot = element('div', 'consent-dialog-foot');
  foot.append(button(texts.save, 'primary', config, () => {
    apply({
      analytics: analytics.input.checked,
      marketing: marketing.input.checked,
    });
    dialog.close();
  }));

  // a click on the backdrop has the dialog element itself as its target
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.append(head, body, foot);
  document.body.append(dialog);

  return {
    open(): void {
      const choice = readChoice();
      analytics.input.checked = choice?.analytics === true;
      marketing.input.checked = choice?.marketing === true;
      if (!dialog.open) dialog.showModal();
    },
  };
}

/**
 * Opens the settings dialog on a click on a trigger element. The dialog is created on the first click.
 */
export function connectDialog(config: ConsentConfig, texts: Texts, apply: (choice: Choice) => void): void {
  let dialog: SettingsDialog | null = null;
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !event.target.closest(triggerSelector)) return;
    event.preventDefault();
    dialog = dialog ?? createDialog(config, texts, apply);
    dialog.open();
  });
}
