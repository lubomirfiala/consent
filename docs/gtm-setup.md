# GTM container setup

A website with the `lubomirfiala/consent` package sends Google Consent Mode signals and named events to the data layer. This document tells the analytics person how to configure the GTM container so that the tags use them.

## Terms

| Term | Meaning |
|---|---|
| GTM | Google Tag Manager. |
| Container | The GTM configuration of this website, edited at tagmanager.google.com. |
| Data layer | The global array `window.dataLayer`. The website pushes to it, and the container reads it. |
| Consent Mode | The Google standard that tells Google tags what the visitor permits. The website uses version 2. |
| Consent signal | One of `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`. Its value is `granted` or `denied`. |
| Advanced variant | The Consent Mode variant in which Google tags fire on each page load. Without consent, they set no cookies and send data with no identifier. |
| Google tag | A tag that reads the consent signals itself: the GA4 tag, GA4 event tags, Google Ads tags, Floodlight tags. |
| Other tag | A tag of another company (for example Sklik or Meta Pixel) or a custom HTML tag. It does not read the consent signals itself. |
| Key event | A GA4 event marked as a conversion. |

## What the website sends

### On each page load

The website pushes these entries in this order, and only then loads the container:

1. `consent default` with all four signals `denied`.
2. `consent update` with the stored choice of the visitor. A visitor without a stored choice gets no update.
3. `gtm.js`, the start of the container.

The container therefore knows the consent before its first tag fires. The default is the same for all countries.

### When the visitor chooses

A click on a button of the cookie bar, or a save in the cookie settings dialog, pushes two entries:

1. `consent update` with the new signals.
2. The event `consent_update` with two parameters.

| Visitor choice | `analytics_storage` | `ad_storage` | `ad_user_data` | `ad_personalization` |
|---|---|---|---|---|
| "Reject all" | denied | denied | denied | denied |
| "Analytics only" | granted | denied | denied | denied |
| "Accept all" | granted | granted | granted | granted |

In the settings dialog, the "Analytics" checkbox controls `analytics_storage`. The "Marketing" checkbox controls the three other signals.

The button texts are in the language of the website. The tables use the English texts.

### Events

| Event | When | Parameters |
|---|---|---|
| `consent_update` | The visitor made or changed the choice | `consent_analytics`, `consent_marketing`: each `true` or `false` |
| `contact_click` | A click on a phone link or an e-mail link | `method`: `phone` or `email` |
| `cta_click` | A click on a call-to-action link or button, if the website configured a selector for such elements | `link_text`: the button text, 100 characters at most; `link_url`: the target address, empty for a button without one |

No event contains personal data. A phone link or an e-mail link never sends its number or address.

The website no longer sends the old event `cookie_consent`.

## Container setup

### 1. Turn on the consent overview

Admin → Container Settings → Additional Settings → select "Enable consent overview". The Tags page then shows the consent state of each tag.

### 2. Do not set the consent in the container

The website sets the default and the updates. Do not add a consent template tag or a consent management tag that sets them again. Two sources of the signals give results that are hard to find.

### 3. Google tags

- Give the GA4 Google tag the trigger "Initialization - All Pages".
- Leave the consent settings of each Google tag at "No additional consent required". The built-in consent checks do the work.
- Do not add a trigger on `consent_update` to a Google tag. Google tags read each consent update themselves.

Without consent, a Google tag fires, sets no cookies, and sends data with no identifier. This is the advanced variant, and the website owner selected it.

### 4. GA4 event tags

For each of `contact_click` and `cta_click`:

1. Create a Data Layer Variable for each parameter of the event (`method`, `link_text`, `link_url`).
2. Create a Custom Event trigger with the event name.
3. Create a GA4 Event tag with the same event name, the parameters from the variables, and that trigger.

In GA4, register `method`, `link_text` and `link_url` as custom dimensions, and mark `contact_click` as a key event.

### 5. Other tags

A tag of another company does not read the consent signals. For each such tag:

1. Open Advanced Settings → Consent Settings → "Require additional consent for tag to fire".
2. Add `ad_storage` for a marketing tag, or `analytics_storage` for a measurement tag.
3. Keep the usual page trigger. It fires the tag on each page for a visitor who chose before.
4. Add a second trigger: a Custom Event trigger with the event name `consent_update`. It fires the tag on the page where the visitor gives the consent.
5. Set the tag firing option to "Once per page".

The Data Layer Variables `consent_analytics` and `consent_marketing` are available for trigger conditions. The additional consent check of step 2 is sufficient in most cases.

### 6. Remove the old setup

- Remove each trigger and each trigger exception that uses the event `cookie_consent`.
- Remove the variable that read the `type` field of that event, if no tag uses it.
- A tag that fired on `cookie_consent` gets the setup of section 3 or section 5.

## How to examine the result

Use the GTM preview (Tag Assistant) on the website.

1. Open the website in a private window. The first entry in the event list is "Consent Default". Its Consent tab shows all four signals as Denied. "Container Loaded" comes after it.
2. Click "Analytics only". A "Consent Update" entry appears. Its Consent tab shows `analytics_storage` as Granted and the three other signals as Denied. The event `consent_update` follows.
3. Load a second page. The list starts with "Consent Default", then "Consent Update" with the same values as in step 2, then "Container Loaded".
4. Open the cookie settings from the link in the page footer, change the checkboxes and save. A new "Consent Update" entry shows the new values.
5. In the browser network tool, look at a GA4 `collect` request. Its `gcs` parameter shows the consent that GA4 received:

| `gcs` value | Meaning |
|---|---|
| `G100` | Analytics denied, advertising denied |
| `G101` | Analytics granted, advertising denied |
| `G111` | Analytics granted, advertising granted |
| `G110` | Analytics denied, advertising granted |

## Notes

- "Reject all" does not stop all data to Google. With the advanced variant, Google tags continue to send data with no identifier. The cookie policy page of the website must say this.
- The website has no `<noscript>` GTM frame. A visitor without JavaScript sends nothing.
- On a Sulu website, an editor sets the container ID in the administration: Webspaces → Analytics, type "Google Tag Manager".
- A website can send more events with the `trackEvent` function of the package. The website documents those events itself.
