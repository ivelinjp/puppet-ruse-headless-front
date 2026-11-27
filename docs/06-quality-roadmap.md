# 06 — План, приемане и тестове

## Фази
| Фаза | Deliverable | Gate |
|---|---|---|
| 0 Discovery | read-only audit, source map, blockers, REST samples, hosting decision | review before coding |
| 1 Foundation | Astro TS/Tailwind scaffold, tokens/themes, BaseLayout, /ui/, README, env.example | clean build/typecheck, user review |
| 2 Component library | primitives, brand, layouts, media, editorial, interactive states | approved UI catalog, responsive + a11y |
| 3 Data layer | runtime schemas, normalization, date/ticket tests, cache, fixtures | verified data match to WP |
| 4 Vertical slice | program → production → ticket URL, real content | match schedule/URLs/status, mobile tests |
| 5 Site | homepage, news/repertoire, people/history/awards, audiences | SEO + content parity |
| 6 App/family | shared layout, favorites, PWA only after audit | personal data and storage/consent review |
| 7 Deployment | preview, performance/accessibility/SEO check, rollback | explicit approval |

Design and data can proceed in parallel after audit. No all-page build before component contracts. Avoid implementing speculative features until needed. Record decision log and update AGENTS.md. Git small commits; no credentials or production data dumps. Preview is not production.

## Acceptance matrix
| Test | Expected |
|---|---|
| 320/375/390/640/768/1024/1440px + container widths | no document horizontal overflow; cards adapt independently |
| 200% text, 400% zoom at desktop equivalent 320 CSS px | no loss of essential content/actions; exception for inherently two-dimensional tables |
| system font increased | rem sizes respond, no clipped controls |
| Bulgarian long titles, Cyrillic glyphs, URL | correct forms, natural wrapping, no orphan clipping |
| light/dark/system/forced-colors/contrast | readable content, focus and control boundaries, no flash where possible |
| keyboard only | logical tab order, skip link, menus, dialog focus/restore, visible focus, no trap except modal |
| screen reader | landmarks, headings, labels, unique IDs, status announcements, meaningful image alt |
| reduced-motion/transparency | no shimmer/hover movement when reduced motion; solid nav fallback |
| slow network/offline/CMS error | loading → content or retry/error; stale labeled; no false live ticket status |
| empty filters | clear no-results, reset preserves necessary month |
| two performances same date, DST, leap day, invalid time | independent event IDs, Sofia timezone, validated dates |
| sold/cash/past/guest/cancelled/unknown | correct status and action from verified rule, guest separate |
| missing poster/cover/age/duration/author | fallback without fabricated data |
| WP classic/Gutenberg gallery, captions, wide/full, long table | faithful layout and safe HTML; no page overflow |
| video/consent | no external player before allowed action; fallback usable |
| mobile safe areas/fixed nav | no obscured CTA/focus; modal top layer |
| print | readable A4, content intact, controls removed |
| SEO | canonical, correct status/redirect, sitemap and schema, staging noindex |
| performance | measure LCP/INP/CLS (targets <=2.5s/200ms/0.1 at p75 in field when available); reserve image space; no unnecessary JS |

Use automated typecheck/build/unit tests for dates/URLs/normalization/tickets, component screenshots, browser E2E keyboard/navigation, axe or equivalent plus manual review. Automated checks do not establish WCAG compliance. Validate WCAG 2.2 AA (text contrast 4.5:1 normal, 3:1 large, non-text 3:1 when applicable, target-size rules). Target 44 CSS px as project usability goal, not universal WCAG AA requirement. Test actual Akrobat. Measure real content, not just fixtures. Document failures and unresolved blockers.

## Допълнителни gates за HTML-first
Phase 1: избери shared CSS/JS entry points, standalone и scoped embed builds; провери еднакви tokens в Astro и HTML. Phase 2: за всеки подходящ компонент /ui/ показва Astro usage и HTML пример; създай standalone page/partials export и parity tests. Phase 4: проверка на HTML output без Astro runtime за статичния presentation слой; dynamic ticket data се проверява отделно. Phase 7: проверка на вграждане в WordPress тестова среда само след разрешение.
| Тест | Критерий |
|---|---|
| Standalone HTML през прост HTTP server | CSS/JS assets работят без Astro server и Tailwind compiler |
| Astro vs HTML | еднакъв markup contract, tokens, variants, responsive и focus |
| Embed в host с конфликтни стилове | няма глобален reset или leakage; документирани host ограничения |
| Multiple instances / re-init | уникални IDs, без двойни listeners, cleanup |
| JS disabled | основното съдържание и native links/controls работят |
| Export paths/CSP | относителни assets, без необявени runtime зависимости или inline handlers |
| Dynamic features | fixtures ясно обозначени; реални API/auth/consent зависимости документирани |
