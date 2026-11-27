# 05 — WordPress editorial compatibility, reset и print

Старите статии трябва да работят без редактиране. Parent Hello и child custom CSS са референция, не dependency. Използвай един scoped `.wp-content` или `WordPressContent.astro`; динамичният HTML изисква global selectors ограничени до wrapper (Astro scoped CSS не достига автоматично всички set:html nodes).

## Съвместимост
| Източник | Запази | Адаптация |
|---|---|---|
| Child `.alignleft/right` | обтичане, max 38% | logical margins; при тесен container float none, centered |
| Child `.aligncenter/none` | естествен aspect ratio, auto height | center max 42.5rem при нужда, mobile max 70dvh/svh по контекст; без изрязване |
| `.wp-caption`, `.wp-caption-text`, figcaption | caption и подравняване | caption токен, muted contrast, margin .65rem; не ограничавай целия caption box до 70vh |
| `.gallery-columns-1…9` | editor columns | desktop configured, tablet max 3, narrow max 2; 1 остава 1; 4:3 actual CSS (коментарът 3:4 е грешен); gap responsive 8–12px equivalents |
| `.gallery-item/.gallery-icon` | grid, no floats; image link | ratio 4:3, object-fit cover for photos, 7px, caption below; без Elementor-specific JS |
| `.alignwide/.alignfull` | wide/full | grid named tracks, no -80px or 100vw overflow |
| Gutenberg blocks | proposed compatibility | wp-block-image/gallery/columns/quote/table/embed, actual content audit; preserve meaningful classes |
| tables | H striped, borders, header | semantic table; scroll wrapper, sticky header optional; no global hover if static |
| links, lists, quotes | readable native markup | underlined in prose, list markers restored after Preflight, quote accent border, pre/code wrap or scroll |

V15 `safeRich()` removes scripts/style/iframe/forms/svg/math/video etc and allowlists only classic gallery/align classes; also strips all but href/src/alt/title/width/height, forces external target and lazy loads images. Do not copy this exact function: new sanitizer server-compatible, maintained library, explicit allowlist preserving necessary Gutenberg classes, captions, table headers/scope, safe srcset, anchor IDs, safe same-origin link behavior. No event attributes, executable URLs, arbitrary iframe, inline CSS or scripts. Embed known providers through VideoFacade. Review existing shortcode-rendered HTML before deciding allowlist; don't pretend all embeds are safe. Render sanitized HTML via set:html only at trust boundary. Legacy internal URLs map to new frontend only when confirmed; external link behavior consistent and explicit.

## Reset and base
Preserve border-box, root text-size-adjust, body margin 0, responsive image dimensions, font inherit for controls, hidden/template semantics, textarea resize vertical, details/summary, fieldset/legend, sub/sup, abbr, screen-reader/skip links. Preflight removes default list styling: restore in editor content. Use visible :focus-visible and high contrast. Do not inherit Hello pink #c36, gray body, fixed 3px radius, global white-space nowrap, transition:all, fixed widths or global overflow-x clip. Child `margin-block-end:1` invalid, replace with meaningful relative value. Parent custom-media requires build transform if used; prefer verified CSS/toolchain. No global reset that overrides third-party ticket widgets blindly.

## Print
Separate print.css: remove nav, glass, shadows, controls/favorites/filters only when unnecessary; keep theatre brand name, title, date/time/status, essential contacts, editorial content and stable URLs. Program compact list, avoid splitting event rows where feasible, widows/orphans, table header repeat, links printed only when useful (no long internal tracking URLs). Check A4 portrait/landscape, multiple pages, dark theme forced readable print. No separate PDF generator required for basic print. Proposed functionality, not inherited working feature.
