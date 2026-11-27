# 04 — WordPress, ACF, Entase и data layer

## Проверено в предоставения V15 export (не live REST)
REST root `/wp-json/wp/v2/`, videos `/wp-json/ptr-app/v1/videos/`; V15 listQuery uses `per_page=100&page=…&acf_format=standard&_fields=…`, X-WP-TotalPages, 14s timeout; summary list vs on-demand full detail, separate failures for program/productions/news, fallback production lookup by include IDs. Това доказва написан клиентски код, не достъпност на endpoints днес.

| Domain | REST resource / field from V15 | Normalized |
|---|---|---|
| Performance | programa.id, slug,title.rendered,link | id,slug,title,canonicalUrl |
| Date/time | acf.event_date,event_time,event_extra_time | localDate, startsAt, optional extraTime |
| Relationship | acf.related_spectacle (ID/array/object in legacy) | productionId nullable |
| Note/image | acf.event_subheading,event_cover | note, image |
| Ticket | acf.ticket_link,is_sold_out,is_box_office_only,is_guest | ticket state + guest |
| Category | event-type | termIds |
| Production | spektakli.id,slug,title,link,content.rendered | identity + descriptionHtml |
| Artwork | featured_media/_embedded wp:featuredmedia; acf.spectacle_cover | poster vs stage cover |
| Meta | acf.age,duration,spectacle_avtor,spectacle_premiere_date | age,minutes,author,premiere |
| Team/special | acf.spectacle-team,special_info | sanitized rich text |
| Relations | acf.related_programa, production-type,season | performanceIds,categoryIds,seasonIds |
| Galleries | V15 acf.photo_gallery.gallery, nested arrays/full_image_url | Media[] |
| Video | acf.spectacle-youtube, content, special_info + custom endpoint | Video[] (allowlist) |
| News | posts; exact summary/detail contract to verify | ArticleSummary/Article |

Historical ACF config has `gallery` photo_gallery vs V15 `photo_gallery.gallery`; old six groups show_in_rest=0. Verify actual plugin REST extension and shape instead of enabling all fields. Also historical fields `related_actors`, `coloring_image`, `entase_pid`, `team_related_productions`, `year_achieved`, `sponsor_site/facebook/insta` need audit. Distinguish post type registration from REST base. No assumptions about custom statuses, passwords or permissions.

## Data rules
1. Fetch publicly published content; validate response shape, normalize WP ids/terms/images/relations. Validate booleans explicitly (string "0" is not false in JS). Use nullable optional fields; omit missing metadata. URL parser + allowed schemes and approved hosts; Entase domain allowlist from actual links. Don't expose tokens to browser.
2. Dates: Europe/Sofia, ISO localDate and timezone-aware instant; use explicit year when possible. V15 guesses year from publication date (-100/+400 days) and has past threshold start minus current time (past if started >45 min ago). This is **legacy policy to verify**, not a new theatre rule. Prefer canonical date from CMS; if legacy text lacks year, record ambiguity, validate leap/day/month/time/DST; never silently use publication date for schedule. Sunday JS 0 → ISO 7. Format bg-BG with theatre timezone irrespective of visitor device. Do not assume event_extra_time is a second performance without verifying.
3. Ticket decision: V15 order past > sold > cash > valid URL > none; guest separately. Draft/cancelled status must be confirmed from Entase sync and WP publication status. Proposed normalized union available/sold-out/box-office/past/cancelled/unknown; unknown not sold out. Recheck policy for status on current or recently started events. Do not invent stock/price. Keep tracking params only if approved. Test separate 11:00 and 12:30 entries.
4. Taxonomy: V15 rolls child terms to base slug, merges production and event categories, current season filters repertoire; counts depend on search and population, disables zero results. Verify semantics and season resolution; maintain deterministic sort and locale search `toLocaleLowerCase('bg')`; normalize whitespace/diacritics conservatively. Preserve GET parameters month/period/q; proposed category/season/onlyScheduled after route audit.
5. Media: WP image variants and srcset; resolve featured_media efficiently (embed or batch). Preserve dimensions/alt/captions. Don't fetch full gallery for every listing. Production poster vs stage cover separate. Never assume image URLs are still valid. Video endpoint and YouTube/Vimeo extraction: approved providers, validate IDs, no raw iframe HTML from WP.
6. Cache: server layer with explicit TTL, conditional request if available, bounded concurrency, pagination and retry only idempotent reads, no infinite retry. Distinguish 404, timeout, empty 200, partial response, stale. For ticket availability avoid stale positive assertions. Logs exclude secrets. Test failure path for one source while others work.
7. Existing favorites V15 localStorage `ptr_liked`; App Next theme `ptr-family-theme`. Treat as legacy keys, not automatically cross-origin transferable. No identity/auth migration without audit. Preserve local-only favorites if approved; handle JSON/storage failures and deleted productions.

## Audit deliverables
MCP list tools (read only); /wp-json index and OPTIONS/public GET samples; complete CPT/taxonomy/ACF mapping with return formats and REST visibility; active snippets and ownership; Entase sync schedule and statuses; existing calendar/ICS; production URLs and anchor rules; SEO metadata + JSON-LD; redirects; media/font assets and CORS; App/Family plugin sources, PWA service workers/scope/manifest; analytics and consent; Hostinger hosting constraints. Redact secrets. Record source/time, sample payload subset, unknowns, proposed changes separately. Never expose ACF private fields just to make UI easier.
