import { beforeEach, describe, expect, it } from 'vitest';
import { readConfig, readContainerIds } from '../assets/config';
import { addConfigElement, addContainerId, config, resetPage } from './helpers';

beforeEach(resetPage);

describe('config', () => {
  it('gives the defaults without a config element', () => {
    expect(readConfig()).toEqual(config);
  });

  it.each(['not json', 'null', '[]', '"text"'])('gives the defaults for the damaged config %s', (content) => {
    addConfigElement(content);
    expect(readConfig()).toEqual(config);
  });

  it('reads each field and treats an empty text as no value', () => {
    addConfigElement(JSON.stringify({
      locale: 'cs',
      policyUrl: ' /cookies ',
      consentLogUrl: '',
      buttonClasses: { primary: 'btn primary', secondary: '' },
      buttonLabelClass: 'content',
      ctaSelector: 'a.btn',
    }));

    expect(readConfig()).toEqual({
      locale: 'cs',
      policyUrl: '/cookies',
      consentLogUrl: null,
      buttonClasses: { primary: 'btn primary' },
      buttonLabelClass: 'content',
      ctaSelector: 'a.btn',
    });
  });

  it('reads the container IDs from the meta tags, without empty and repeated values', () => {
    addContainerId('GTM-ONE');
    addContainerId(' ');
    addContainerId('GTM-ONE');
    addContainerId('GTM-TWO');

    expect(readContainerIds()).toEqual(['GTM-ONE', 'GTM-TWO']);
  });
});
