# Snow Foundation / Install 01
Reusable no-dependency installation guidance. Embed install.css and install.js in a product's offline HTML shell (Chronos does this intentionally); call SnowInstall.mount with id, name, icon, url, tagline, backup, bannerHost, menuEntry and footerEntry. Host is an empty element; menu and footer are buttons initially hidden. Product owns manifest, service worker and data backup. Dismissal uses a product-specific localStorage key; standalone hides prompts. iOS/browser detection is best effort, browser menu remains fallback. Do not automatically launch Safari or claim browser installation support based on user agent. No runtime network dependency. Copy guidance is user-triggered only. Do not add a shared worker or change unrelated products.

## Feedback 02
See [FEEDBACK.md](FEEDBACK.md) for reusable local operation feedback and reduced-motion support.

## Dialog 03 / Motion 04
See [DIALOG.md](DIALOG.md) for dialog structure, keyboard handling and shared motion tokens.

## Theme 05
See [THEME.md](THEME.md) for semantic visual tokens and product overrides.

## Observe 06 / Product Footer
See [OBSERVE.md](OBSERVE.md) for explicit consent and minimal error envelopes, and [FOOTER.md](FOOTER.md) for product footer and dialog integration. Lab demonstrations use synthetic events and memory-only consent, not Sentry. Starter 1.1 embeds the reusable cores without SDK, DSN or activation.
