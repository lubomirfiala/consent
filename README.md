# lubomirfiala/consent

Cookie consent for websites that use Google Tag Manager. One script sets the Google Consent Mode v2 signals, loads the tag manager after them, and shows a cookie bar and a settings dialog.

- **Consent first.** The script denies all four consent signals, sends the stored choice of the visitor, and only then loads Google Tag Manager. The container always knows the consent before its first tag fires.
- **Advanced Consent Mode.** Google tags fire on each page load. Without consent they set no cookies and send data with no identifier.
- **Cookie bar and settings dialog.** Three buttons (reject all, analytics only, accept all) and a dialog with a checkbox for analytics and one for marketing. No framework. Texts in Czech, English, Slovak, German and Polish.
- **Your design.** Five CSS variables set the colours and the corner radius. The buttons can use the classes of your website.
- **Events.** `consent_update`, `contact_click` and `cta_click` go to the data layer. Website code can send more with `trackEvent`.
- **Built files.** The package contains built JavaScript and CSS. A website needs no build step and no bundler to use it.

## Contents

- [Installation in a Sulu website](#installation-in-a-sulu-website)
- [Installation in a Symfony website without Sulu](#installation-in-a-symfony-website-without-sulu)
- [Installation without Symfony](#installation-without-symfony)
- [Configuration](#configuration)
- [Styles](#styles)
- [Events](#events)
- [The stored choice](#the-stored-choice)
- [The server log](#the-server-log)
- [Development](#development)

For the setup of the Google Tag Manager container, see [docs/gtm-setup.md](docs/gtm-setup.md).

## Installation in a Sulu website

### 1. Install the package

```bash
composer require lubomirfiala/consent
```

Symfony Flex registers the bundle. If your project does not use Flex, add this line to `config/bundles.php`:

```php
Lubomirfiala\Consent\LubomirfialaConsentBundle::class => ['all' => true],
```

### 2. Install the public files

```bash
bin/console assets:install
```

This copies `consent.js` and `consent.css` to `public/bundles/lubomirfialaconsent/`. A standard Symfony project runs this command after each `composer install`.

### 3. Include the head partial

Put this into the `<head>` of your webspace template:

```twig
{{ include('@LubomirfialaConsent/head.html.twig', {
    locale: app.request.locale,
    policyUrl: '/cookies',
    consentLogUrl: '/api/cookie_consent',
    buttonClasses: { primary: 'btn primary', secondary: 'btn outline' },
    buttonLabelClass: 'content',
    ctaSelector: '.btn',
}, with_context = false) }}
```

Only `locale` is necessary. See [Configuration](#configuration) for each value.

### 4. Remove the Google Tag Manager code of your project

The bundle replaces the two Sulu templates for the analytics type "Google Tag Manager". They no longer write the standard snippet. They write one meta tag with the container ID, and the consent script loads the tag manager.

- Delete `templates/bundles/SuluWebsiteBundle/Analytics/google_tag_manager/`, if your project has it. The templates of the bundle have priority over it.
- Delete each other place where your project loads Google Tag Manager or calls `gtag('consent', …)`.

### 5. Set the container ID

In the Sulu administration, open Webspaces → Analytics and add a record with the type "Google Tag Manager" and your container ID (`GTM-XXXXXXX`). Without a record, the cookie bar works and no tag manager loads.

### 6. Add a link that opens the settings dialog

A visitor must be able to change the choice. Put a link with this attribute into the footer:

```twig
<a href="#" data-cookie-settings-trigger>Cookie settings</a>
```

An element with the class `cookie-settings-trigger` works too. Editors can use that class for a link in a text block.

### 7. Set the colours

See [Styles](#styles).

## Installation in a Symfony website without Sulu

Do steps 1, 2, 3, 6 and 7 of the Sulu installation. In place of steps 4 and 5, write the container ID into the page head yourself:

```twig
<meta name="consent-gtm-id" content="GTM-XXXXXXX">
```

## Installation without Symfony

Copy `public/consent.js` and `public/consent.css` to your website and put this into the `<head>`:

```html
<meta name="consent-gtm-id" content="GTM-XXXXXXX">
<script type="application/json" id="consent-config">
  { "locale": "en", "policyUrl": "/cookies" }
</script>
<link rel="stylesheet" href="/path/to/consent.css">
<script async src="/path/to/consent.js"></script>
```

The meta tag and the config element must come before the script tag. Do not add the Google Tag Manager snippet; the script loads the tag manager.

## Configuration

The head partial takes these variables. Without Symfony, the same names are the fields of the JSON in `#consent-config`.

| Name | Content | Default |
|---|---|---|
| `locale` | The language of the texts: `cs`, `en`, `sk`, `de` or `pl`. A form such as `cs_CZ` works. | `en`, also for an unknown language |
| `policyUrl` | The address of your cookie policy. The bar shows a link to it. | no link |
| `consentLogUrl` | An address that gets a request for each choice. See [The server log](#the-server-log). | no request |
| `buttonClasses` | `{ primary, secondary }`: classes of your website for the buttons, in place of the classes of the package. | the buttons of the package |
| `buttonLabelClass` | The class of the `<span>` inside each button, if your button styles need one. | `consent-btn-label` |
| `ctaSelector` | A CSS selector. A click on an element that matches it sends the `cta_click` event. The element can be a link or a button. | no `cta_click` event |

More than one `consent-gtm-id` meta tag loads more than one container.

## Styles

Set these CSS variables on `:root`. Each one has a neutral default.

```css
:root {
  --consent-primary: #066624;     /* the primary button, the links, the checkboxes */
  --consent-secondary: #6b7280;   /* the secondary text */
  --consent-background: #ffffff;  /* the background of the bar and the dialog */
  --consent-text: #111827;        /* the text */
  --consent-radius: .5rem;        /* the corner radius */
}
```

For a dark theme, give the variables the values of your theme tokens, for example `--consent-background: var(--surface)`.

All classes of the package start with `consent-`. The bar is `.consent-bar`, and the dialog is `.consent-dialog`.

## Events

The script pushes these entries to `window.dataLayer`.

On each page load, in this order:

1. `consent default` with `analytics_storage`, `ad_storage`, `ad_user_data` and `ad_personalization` set to `denied`.
2. `consent update` with the stored choice, if the visitor chose before.
3. `gtm.js`, and the tag manager loads.

When the visitor chooses:

| Choice | `analytics_storage` | `ad_storage`, `ad_user_data`, `ad_personalization` |
|---|---|---|
| Reject all | denied | denied |
| Analytics only | granted | denied |
| Accept all | granted | granted |

Then the event `consent_update` follows.

| Event | When | Parameters |
|---|---|---|
| `consent_update` | The visitor made or changed the choice | `consent_analytics`, `consent_marketing`: `true` or `false` |
| `contact_click` | A click on a `tel:` or `mailto:` link | `method`: `phone` or `email` |
| `cta_click` | A click on an element that matches `ctaSelector` | `link_text` (100 characters at most), `link_url` (empty when the element has no target address) |

A contact link never sends its number or its address.

### Events of your website

Website code can send its own events with `trackEvent`. Import it from the built file in `vendor/`:

```ts
import { trackEvent } from '../vendor/lubomirfiala/consent/dist/index.js';

trackEvent('generate_lead', { form_id: 'contact' });
```

The file has type declarations. With Vite, an alias keeps the import short:

```ts
// vite.config.ts
resolve: {
  alias: { '@consent': resolve('./vendor/lubomirfiala/consent/dist/index.js') },
},
```

```json
// tsconfig.json
"paths": { "@consent": ["vendor/lubomirfiala/consent/dist/index.d.ts"] }
```

`trackEvent(name, params)` pushes `{ ...params, event: name }` to the data layer. It never throws. Do not put personal data into an event.

## The stored choice

The choice is in the local storage of the browser, under the key `CookiePreferences`:

```json
{"preferences":{"evaluated":true,"analytics":true,"marketing":false,"version":1}}
```

A visitor with a stored choice does not see the bar again. The key and the format are those of the earlier Vue cookie bar of the Telion Sulu bootstrap, so a website that replaces that bar keeps the choices of its visitors.

## The server log

With `consentLogUrl`, each choice sends this request:

```
POST <consentLogUrl>
Content-Type: application/ld+json

{"preferences":["analytics","marketing"]}
```

The list contains `analytics`, `marketing`, the two, or nothing. The package does not contain the endpoint; your website gives it. A failed request has no effect on the consent, and the visitor sees no error.

## Development

The build tools run in a Node container. You need Docker and Make.

| Command | What it does |
|---|---|
| `make install` | Installs the Node packages |
| `make build` | Builds `public/` and `dist/` from `assets/` |
| `make test` | Runs the unit tests |
| `make lint` | Runs ESLint |
| `make check` | Runs the lint, the type check, the tests and the build. Fails when the committed build is not the build of the current source. |

| Folder | Content |
|---|---|
| `assets/` | The TypeScript and CSS source |
| `src/` | The Symfony bundle |
| `templates/` | The head partial, and in `templates/sulu/` the two templates for the Sulu analytics record |
| `tests/` | The unit tests |
| `public/` | Built: the files that a page loads |
| `dist/` | Built: the file that website code imports, with type declarations |

Composer runs no build, so `public/` and `dist/` are in git. After each change in `assets/`, run `make build` and commit the built files together with the source.

### Release

1. `make check` passes.
2. `make bump-patch`, `make bump-minor` or `make bump-major` creates the version tag.
3. `git push --follow-tags`. Packagist reads the new tag.

## License

MIT
