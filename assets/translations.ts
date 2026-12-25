export interface Texts {
  barLabel: string;
  barMessage: string;
  // `{link}` marks the place of the policy link
  policyNotice: string;
  policyLink: string;
  rejectAll: string;
  analyticsOnly: string;
  acceptAll: string;
  dialogTitle: string;
  intro: string;
  introWhy: string;
  necessaryTitle: string;
  necessaryDescription: string;
  analyticsTitle: string;
  analyticsDescription: string;
  marketingTitle: string;
  marketingDescription: string;
  save: string;
  close: string;
}

const translations = {
  cs: {
    barLabel: 'Souhlas s cookies',
    barMessage: 'Abychom vám poskytli co nejlepší zážitek, používáme cookies.',
    policyNotice: 'Více v {link}.',
    policyLink: 'zásadách používání cookies',
    rejectAll: 'Odmítnout vše',
    analyticsOnly: 'Jen analytické',
    acceptAll: 'Přijmout vše',
    dialogTitle: 'Nastavení cookies',
    intro: 'Tento web používá cookies ke zlepšení vašeho procházení a poskytování personalizovaného obsahu.',
    introWhy: 'Můžete zvolit, které kategorie cookies povolíte. Vaše předvolby jsou uloženy a lze je kdykoli změnit.',
    necessaryTitle: 'Nezbytné',
    necessaryDescription: 'Vyžadováno pro správné fungování webu. Nelze vypnout.',
    analyticsTitle: 'Analytické',
    analyticsDescription: 'Pomáhají nám pochopit, jak návštěvníci web používají.',
    marketingTitle: 'Marketingové',
    marketingDescription: 'Slouží k zobrazování personalizované reklamy.',
    save: 'Uložit nastavení',
    close: 'Zavřít',
  },
  en: {
    barLabel: 'Cookie consent',
    barMessage: 'We use cookies to give you the best experience.',
    policyNotice: 'More in our {link}.',
    policyLink: 'cookie policy',
    rejectAll: 'Reject all',
    analyticsOnly: 'Analytics only',
    acceptAll: 'Accept all',
    dialogTitle: 'Cookie settings',
    intro: 'This website uses cookies to improve your browsing and to provide personalised content.',
    introWhy: 'You can choose which cookie categories you allow. Your preferences are stored and you can change them at any time.',
    necessaryTitle: 'Necessary',
    necessaryDescription: 'Required for the website to work correctly. Cannot be turned off.',
    analyticsTitle: 'Analytics',
    analyticsDescription: 'Help us understand how visitors use the website.',
    marketingTitle: 'Marketing',
    marketingDescription: 'Used to show personalised advertising.',
    save: 'Save settings',
    close: 'Close',
  },
  sk: {
    barLabel: 'Súhlas s cookies',
    barMessage: 'Aby sme vám poskytli čo najlepší zážitok, používame cookies.',
    policyNotice: 'Viac v {link}.',
    policyLink: 'zásadách používania cookies',
    rejectAll: 'Odmietnuť všetko',
    analyticsOnly: 'Len analytické',
    acceptAll: 'Prijať všetko',
    dialogTitle: 'Nastavenie cookies',
    intro: 'Tento web používa cookies na zlepšenie vášho prehliadania a poskytovanie personalizovaného obsahu.',
    introWhy: 'Môžete si zvoliť, ktoré kategórie cookies povolíte. Vaše predvoľby sú uložené a môžete ich kedykoľvek zmeniť.',
    necessaryTitle: 'Nevyhnutné',
    necessaryDescription: 'Vyžadované pre správne fungovanie webu. Nedajú sa vypnúť.',
    analyticsTitle: 'Analytické',
    analyticsDescription: 'Pomáhajú nám pochopiť, ako návštevníci web používajú.',
    marketingTitle: 'Marketingové',
    marketingDescription: 'Slúžia na zobrazovanie personalizovanej reklamy.',
    save: 'Uložiť nastavenia',
    close: 'Zavrieť',
  },
  de: {
    barLabel: 'Cookie-Einwilligung',
    barMessage: 'Wir verwenden Cookies, um Ihnen das beste Erlebnis zu bieten.',
    policyNotice: 'Mehr in unserer {link}.',
    policyLink: 'Cookie-Richtlinie',
    rejectAll: 'Alle ablehnen',
    analyticsOnly: 'Nur Analyse',
    acceptAll: 'Alle akzeptieren',
    dialogTitle: 'Cookie-Einstellungen',
    intro: 'Diese Website verwendet Cookies, um Ihr Surferlebnis zu verbessern und personalisierte Inhalte bereitzustellen.',
    introWhy: 'Sie können wählen, welche Cookie-Kategorien Sie zulassen. Ihre Einstellungen werden gespeichert und können jederzeit geändert werden.',
    necessaryTitle: 'Notwendig',
    necessaryDescription: 'Erforderlich für die korrekte Funktion der Website. Kann nicht deaktiviert werden.',
    analyticsTitle: 'Analyse',
    analyticsDescription: 'Helfen uns zu verstehen, wie Besucher die Website nutzen.',
    marketingTitle: 'Marketing',
    marketingDescription: 'Dienen zur Anzeige personalisierter Werbung.',
    save: 'Einstellungen speichern',
    close: 'Schließen',
  },
  pl: {
    barLabel: 'Zgoda na pliki cookie',
    barMessage: 'Używamy plików cookie, aby zapewnić Ci jak najlepsze wrażenia.',
    policyNotice: 'Więcej w {link}.',
    policyLink: 'polityce plików cookie',
    rejectAll: 'Odrzuć wszystkie',
    analyticsOnly: 'Tylko analityczne',
    acceptAll: 'Zaakceptuj wszystkie',
    dialogTitle: 'Ustawienia plików cookie',
    intro: 'Ta strona używa plików cookie, aby ułatwić przeglądanie i dostarczać spersonalizowane treści.',
    introWhy: 'Możesz wybrać, na które kategorie plików cookie się zgadzasz. Twoje preferencje są zapisywane i możesz je zmienić w dowolnym momencie.',
    necessaryTitle: 'Niezbędne',
    necessaryDescription: 'Wymagane do prawidłowego działania strony. Nie można ich wyłączyć.',
    analyticsTitle: 'Analityczne',
    analyticsDescription: 'Pomagają nam zrozumieć, jak odwiedzający korzystają ze strony.',
    marketingTitle: 'Marketingowe',
    marketingDescription: 'Służą do wyświetlania spersonalizowanych reklam.',
    save: 'Zapisz ustawienia',
    close: 'Zamknij',
  },
} satisfies Record<string, Texts>;

/**
 * The texts for a locale such as `cs` or `cs_CZ`. An unknown locale gives the English texts.
 */
export function getTexts(locale: string): Texts {
  const language = locale.toLowerCase().split(/[-_]/)[0] ?? '';
  return (translations as Record<string, Texts | undefined>)[language] ?? translations.en;
}
