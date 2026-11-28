# 07 — Референции, произход и ограничения

| Source | Evidence | Use |
|---|---|---|
| app-next - Copy.html | App Next exported program HTML, 96 lines; header/nav/hero/month/filter/day/event, loading/error templates, links | semantic structure and progressive enhancement |
| app.css | App Next CSS, 291 source lines in conversation | light/dark, responsive, typography, components, focus, safe areas |
| Pasted text(8).txt | App V15 standalone HTML/CSS/JS, ~6888 lines | brand, full client behavior, component renderers, REST contracts |
| Pasted text (2)(1).txt | App V15 parent HTML, ~282 lines | glass ribbon, fallback lightbox, iframe bridge (do not port) |
| Hello Elementor Child custom CSS | pasted user message | aligned images, captions, classic WP gallery responsive columns |
| Hello Elementor parent/reset CSS | pasted user message | reset, forms, tables, print, alignment, focus |
| ACF-config.txt | historical PHP export | group/field names and registration, not live |
| Site-Info-From-Health-Screen.txt / server_child_information.txt | historical environment snapshots | audit comparisons only |
| Куклен-театър-Русе.code-snippets.json | historical snippets export | audit actual enabled business logic |
| puppetruse.com.WordPress.2025-05-12.xml | historical WXR | CPT/content/relationships migration audit, potentially sensitive |
| redirection-puppetruse-com-13_05_2025.json | historical redirects | preserve canonical routes after audit |

Selected V15 source sections (line numbers from supplied file): 31–48 tokens; 229–515 hero/featured; 308–375 buttons; 622–1005 controls/event cards; 1007–1149 production/news; 1154–1269 status/alerts; 1417–1545 accordion/gallery/audience; 1983–2124 lightbox; 2213–2345 poster artwork; 2348–2381 brand accents; 2404–2525 videos; 2901–3177 production hero; 3180–3605 skeleton/accessibility; 3651–3776 editorial; 3779–4115 hero experiments; 4219–4366 weekday/cards; 4500 onward client JS; 5359 categoryPills, 5377 ticketState, 5514 safeRich, 5905 normalizeEvent, 6144 normalizeProd, 6234 SUMMARY_FIELDS, 6360 loadAll. Parent lines 69–87 navigation and 90–275 lightbox/bridge. App Next HTML lines 18–29 navigation, 30–55 controls, 56–80 events, 82–93 templates. App CSS 1–8 tokens, 68–130 hero/cards, 131–198 detail/media, 242–262 dark, 269–289 mobile header.

**Conflicts to resolve:** original radii vary, new 7px wins; 1128 vs 1200 vs 1140 containers separated by intent; V15 and App Next pink different (brand #DB006C vs accessible focus #B9005B); date weekday 0 vs 7 normalize ISO; gallery comment 3:4 vs actual 4:3; V15 poster preview variants vs App Next C-like layout; V15 10–13px labels vs new readable scale; old ACF gallery shape vs current client expectations; conflicting CSS overrides and routes. Do not copy entire legacy cascade.

The package does not contain raw WXR, secrets, fonts, full source exports or user data. Attach original references to Codex locally if needed. Source extraction here is for component design and selected data contracts. Historical exports are not proof of current behavior. The later partial read-only staging findings, including verified REST samples, source access and remaining gaps, are recorded in [wordpress-audit.md](wordpress-audit.md) and [component-inventory.md](component-inventory.md); they do not constitute a complete audit.
