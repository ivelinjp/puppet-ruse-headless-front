# 03 — Компонентна библиотека и договори

Това е приоритетният документ. Всяка единица има отговорност, вход, варианти, състояния и критерий за приемане. Статусите **N** = App Next HTML/CSS, **V** = V15 HTML/CSS/JS, **H** = Hello parent/child, **P** = предложение. Наличието на CSS не доказва работеща интеракция. Имената и props са предложения. Не създавай компоненти без реална употреба само за да попълниш списъка.

## Общ контракт
- `.astro` по подразбиране, `interface Props`; semantic attributes passthrough само за позволени props, slots за композиция, без произволен HTML от API. `class` само за ограничени layout overrides. Използвай `data-component` за тестове, не за CSS specificity войни.
- Всяка интеракция има видимо име или accessible name, keyboard, focus, disabled/busy/selected състояния, touch target, no-JS fallback където е възможно. Link за навигация, button за действие; link не получава фиктивен disabled. `aria-current=page` за navigation, `aria-pressed` за toggle, `aria-expanded` за disclosure. `role=alert` само за важна нова грешка, `role=status` за асинхронно обновяване.
- Token variants вместо свободни hex стойности; tone не е status. Не добавяй href без проверка. Не прави цяла карта интерактивна с вложени бутони; използвай заглавие и отделни CTA.
- Дефинирай default, optional props и какво става при липса. `undefined` не е нула; `0` възраст/продължителност не означава автоматично известна стойност. Дълги заглавия, празни slots, счупени снимки и липсващи данни не разрушават layout.
- Общи тестови fixtures: нормален запис, дълъг български текст, липсваща снимка, липсващи optional данни, empty, loading, error, light/dark, narrow/wide. Фокус и интеракции се проверяват с клавиатура и touch.

## 3.1 Foundations и layout primitives
| Компонент | Произход | Вход и варианти | Критерий |
|---|---|---|---|
| Container | N/V/H | width: content/wide/app/full; default slot | fluid gutter, без хоризонтално преливане |
| Section | P | spacing: compact/default/spacious; labelledBy; slot | секция само със смислено заглавие |
| Stack / Cluster | N `.actions,.meta,.pills` | gap, align, wrap | предпочитай utilities вместо компонент при еднократна употреба |
| Grid | N `.event-grid,.library-grid` V `.catalog,.newsgrid` | minCardWidth, gap, maxColumns | minmax(0,1fr), responsive без orphan overflow |
| Surface | N `.event-card` V `.ptr-v15-ribbon` | tone, elevation none/soft/elevated/floating; glass opt-in | непрозрачен fallback, dark, 7px, не задължително интерактивна |
| Divider | N `.day-heading::after` V `.dayline` | tone, decorative | aria-hidden ако декоративен |
| VisuallyHidden / SkipLink | N `.visually-hidden,.skip` V `.sr-only,.ptr-skip` H `.screen-reader-text` | text, target | видим при focus, target съществува |

## 3.2 UI primitives
| Компонент | Произход | Props / variants | Поведение и критерии |
|---|---|---|---|
| Button | N `.button` V `.btn,.tiny-cta,.tiny-link` | variant primary/secondary/solid/soft/inverse-outline/text; size default/compact; href OR type; iconBefore/After; busy, disabled; slot | primary orange→yellow; min target 44px, multiline, disabled не изпраща; anchor при href |
| Icon | N `.icon` V `ICONS` | name от allowlist, size em, decorative default true, label ако meaningful | stroke ~1.7–1.8 при viewBox 24; SVG без remote arbitrary markup; no repeated title IDs |
| IconButton | V `.iconbtn` N `.month-arrow` | label задължително, icon, href/type, pressed | 44x44 target, native keyboard |
| Tag | N `.tag,.tag-age` V `.tag.ice/.peach/.pink` | label, tone, optional icon | noninteractive; age ice, duration neutral; не разчитай само на цвят |
| Pill | N `.pill` V `.pill.active` | label, selected, count, href OR toggle; disabled | `aria-current` за URL или `aria-pressed` за toggle; wrap, count optional, не смесвай двете |
| Badge / Counter | V `.nav-count,.filter-count` | value, label, tone | визуално число, контекстен accessible name, без шум в live region |
| StatusIndicator | V `.statusline,.state-dot` | status, label, optional stale timestamp | dot + текст, не показвай live ако непроверено |
| Alert / Notice | N `.notice` V `.alert,.notice,.parent-tip` | status info/warning/error/success, title, message slot, actions slot, dismissible | статичен aside или динамичен live role според случая; error ≠ empty |
| EmptyState | N `.empty-state` V `.empty` | icon, title, description, action slot | различи no results / no upcoming / no favorites; reset само при активен филтър |
| Skeleton | N `.app-refresh-skeleton` V `.ptr-skeleton*` | shape text/card/poster/event/article; count | aria-hidden; отделно status; съвпада с финална геометрия; reduced motion |
| LoadingState | N template `app-loading` V `loadingStatus()` | message, skeleton variant | aria-busy на областта, no indefinite shimmer без error path |
| ErrorState | N template `app-load-error` V `printAlert()` | message, retry/fallback | recoverable action, не показвай server internals |
| Accordion / FAQ | V `.accordion` H details/summary | title, open, content slot; group optional | native details, keyboard; без JS ако не е нужен |
| Dialog | N `.photo-dialog` V `.ptr-lightbox-overlay` | label/labelledBy, close, content slot | native dialog/showModal, focus restore, Esc, background inert; no arbitrary high z-index |
| Pagination | N `.pagination` V news pagination H `.pagination` | page, totalPages, URL builder | links + aria-current; не губи query filters; first/last/no results |
| PrintButton | H print CSS / P | label | `window.print()` след действие, hidden on print |

## 3.3 Forms
| Компонент | Контракт | Приемане |
|---|---|---|
| FormField | id, label, hint, error, required; input slot | label for; describedby hint/error, aria-invalid; error не само в червено |
| Input | type, name, id, value, autocomplete, required/disabled/readonly, min/max | min-block-size 44px, native semantics, no password autofill hacks |
| Textarea | rows, name, id, required, maxlength | vertical resize, no fixed height |
| Select | options value/label/disabled, name, selected | native select, клавиатура, без fake dropdown |
| Checkbox / Radio | name/value, checked, disabled, label | native input, голяма label зона, не заменяй с div |
| Fieldset | legend, slot | група radio/checkbox, видим legend |
| SearchForm | action, query, hidden params, label, placeholder | GET + submit; запазва month/period/category; empty search валиден |
| FormHint / FormError | id, text | видим и програмно свързан текст |

Произход H: parent input/textarea/select/fieldset/legend. N/V search. Общият визуален стил е нов; заявки за групово посещение и контакти са бъдещи приложения, не съществуващ backend. Server validation и privacy задължителни.

## 3.4 Бранд и секции
| Компонент | Произход | Договор |
|---|---|---|
| Brand | N `.brand` V `.brand-mark.has-logo` | logo src/dimensions, theatre name, optional tagline, href; декоративно alt само ако текстът присъства; реално лого |
| BrandPattern | V `.hero::after` | decorative checker strip; CSS-only, opt-in, aria-hidden |
| BrandDecoration | V `.hero::before,.feature-deco` | circles/geometric motif; pointer-events none, не закрива текст |
| Eyebrow | N/V `.eyebrow,.sun` | text, optional dot, tone/inverse; не заглавие по подразбиране |
| SectionHeading | N `.section-heading` V `.section-head` | heading level, visual size, title, eyebrow, description, accent, actions slot; логична h hierarchy |
| FeatureStamp | V `.feature-stamp` | label/icon; circular decorative exception, не закрива афиш |
| IconTile | V `.parent-icon` | icon, tone, size; без nth-child |
| FeatureCard | V `.parents-card` | title, body, icon, tone, optional href/action; равни височини чрез grid stretch, действия bottom |
| AudienceGrid | V `.parents-grid` | items: FeatureCard model; 1/2/3 columns според container; parents/teachers/partners са предложени употреби |
| HeroBase | N/V `.hero-inner` | title, eyebrow, lead, cover, slots, inverse theme; няма глобален state/router |
| WelcomeHero | V `.hero`, `.feature-photo` | title/lead, primary & secondary actions, featured slot; decorative brand opt-in |
| FunctionalHero | N `.functional-hero` | title/lead, background optional, controls slot; compact, filter wrap; full bleed без 100vw overflow |
| ProductionHero | N `.hero.has-poster` V `.hero.is-production` | Production model, cover, poster, author, meta, optional actions; missing poster/cover variants; no duplicated same cover below hero |
| EditorialHero | P (V context hero аналог) | title, eyebrow, lead, cover optional, heading accent; content/wide/full variants |
| FeaturedPerformance | V `.hero-art,.feature-content,.feature-stamp` | Performance + Production summary; title/date + CTA; image fallback; mobile compact, не скривай основна информация |

ProductionHero: desktop grid copy + poster, сценична снимка като background с navy overlay; mobile App Next C-подобен вариант title/author над poster+meta, действия след тях. Използвай normal flow или grid, не отрицателни margins без резервирано място. Вариантите от V15 preview A/B/C са исторически експерименти, не копирай query preview в production. Афишът е отделен от cover и не се изрязва в detail; fallback gradient ако cover липсва. Дълъг title 2–4 реда не води до overlap. Тествай контраста върху светла снимка и high contrast.

## 3.5 Навигация и shell
| Компонент | Източник | Props / поведение |
|---|---|---|
| SiteHeader | N `.site-header` V `.site-head` | brand, navigation, actions; mobile layout с видимо име/достъпен home link |
| SiteNavigation | P (V `.topnav` аналог) | NavItem[]; links, current path, disclosure за подменю; no JS fallback |
| AppNavigation | N `.app-nav` V `.ptr-v15-ribbon` | items, current, optional counters; desktop horizontal, mobile fixed bottom glass, safe area clearance |
| QuickContacts | N `.quick-contacts` | публичен телефон/имейл/адрес; native details; focus, не скрива essential info |
| ThemeSwitcher | N `.theme-control` | system/light/dark; native select или accessible disclosure; storage failure fallback |
| Breadcrumbs | P (WP structured data има аналог) | items label/href; last current; schema only if visible and valid |
| BackLink | V `.detail-back` | href fallback, label; не разчитай само на history.back() |
| SiteFooter | N/V `.footer` | institution, contact links, legal, optional verified status; no fake live |

Theme: early small inline script с try/catch и CSP-compatible setup; `data-theme`, `color-scheme`, localStorage, system preference changes only в system mode; работещ default без JS. App nav: reserve clearance и scroll padding, hide/avoid overlap while modal open, never cover focus. Native links и normal routes; не наследявай `postMessage` bridge.

## 3.6 Theatre domain — програма
| Компонент | Източник | Props / структура |
|---|---|---|
| MonthPicker | N `.month-bar` V `.month-select` | month YYYY-MM, prev/next URLs, today URL, locale bg; accessible buttons/links |
| PeriodFilters | N `.pills` | all/week/weekend; URL state; дефинирай period според timezone и месец |
| CategoryFilters | V `categoryPills()` | normalized categories, selected, counts, disabled state; parent taxonomy mapping след audit |
| ProgramFilters | N `.program-tools` V `.controls,.filters` | month/period/search/category + slots; GET; reset, counts |
| ResultsCounter | V `.results` | count, loading, filters active; polite only when changed |
| DayGroup | N `.day-group,.day-heading` V `.daygroup,.dayhead` | localDate, weekday, performances; DateBadge + heading/count + EventGrid |
| DateBadge | N `.date-badge` V `.day-date` | ISO local date, weekday, month/year option; time datetime; weekday tone |
| EventGrid | N `.event-grid` V `.eventgrid` | Performance[] with production lookup; grid 1/2 columns, optional list variant |
| EventCard | N `.event-card` V `eventCard()` | PerformanceView, heading level, poster optional, variant compact/default; date/time/title/meta/note/actions |
| EventDateTime | N `.event-date,.event-time` V `.event-datetime` | local date, start, optional extra time only verified; localized time + machine datetime |
| EventMetadata | N `.meta` V `.event-info` | age/duration/category; only present values; wrap |
| EventNotice | N `.event-note` V `.event-notice` | message, severity if known; no raw unsafe HTML |
| TicketButton | N `.button-primary` V `ticketState()` | TicketState; valid URL only; no CTA for unavailable/cancelled/sold/past; cash instruction when confirmed |
| TicketStatus | N `.ticket-state` V `.event-state` | state + readable label; text not color only; unknown distinguished |
| PerformanceDates | N `.date-panel` V `.detail-panel` | normalized upcoming performances, empty message; heading + list of slots |
| PerformanceSlot | N `.date-row` V `.date-slot` | PerformanceView; date/time/status/CTA; wrap on narrow containers |
| CalendarAction | P (existing site feature to audit) | event id, canonical production URL, ICS URL; no guessed date/time; subscription separate |

EventCard contract: `article aria-labelledby` unique ID, poster on left by default; content flex min-inline-size:0; date then prominent time then linked title; tags, optional note, CTA bottom using flex auto margin. `img width/height, srcset, sizes`; placeholder for missing image. Card images use 4:5 presentation if approved (cropping may lose text; offer contain for poster). Use one component in program/home/repertoire upcoming blocks, no page-specific duplicate. Two separate times on same day remain separate performances even when title identical. Guest is orthogonal badge, not ticket availability. Do not infer sold/cancelled from absence of link. TicketState business decision in lib/theatre/tickets.ts.

## 3.7 Productions, news and institutional components
| Компонент | Източник | Договор |
|---|---|---|
| Poster | N `.poster` V `.production-art-poster` | media, alt, fit contain/cover, ratio, sizes, fallback; detail contain preserves all artwork |
| ProductionArtwork | V `.production-art` | poster over optional blurred cover; optional backdrop; avoid expensive blur on low-end devices |
| ProductionCard | N `.library-card` V `.production-card` | ProductionSummary, nextPerformance optional, layout list/tile; title + badges + next date/CTA; equal heights, no clipping |
| ProductionGrid | N `.library-grid` V `.catalog` | summaries + layout; responsive grid, empty handling outside |
| SeasonFilter | V `isCurrentSeason()` | season terms, selected, current-season flag from verified rule; no hardcoded id |
| ProductionActions | N `.control-zone` V `.ptr-control-zone` | primary/media/secondary slots; anchors to sections; hidden empty groups |
| CreativeTeam | N `.team` V `.production-team` | sanitized teamHtml or structured credits if verified; optional links to people |
| NewsCard | N `.news-card` V `newsCard()` | ArticleSummary; image 16:10 proposed, title, date, excerpt, link; equal heights, no arbitrary truncation of title |
| NewsGrid | N `.news-grid` V `.newsgrid` | ArticleSummary[]; 1–3 cols; load more optional progressive enhancement |
| ArticleHeader | N `.section-heading` V `.news-detail-title` | title, date, categories, cover, byline if real; one H1 |
| ShareActions | V `.read-actions` / P | canonical URL/title; native share if supported, copy fallback, no tracking embeds |
| PersonCard / PersonGrid | P | verified person name, role, portrait, href; no fabricated bios |
| AwardCard / Timeline | P | year, title, award, festival, related production, source; chronology semantic ordered list |
| PartnerCard | P | name, logo, website, relationship; alt/verified links |
| ContactCard | N quick contacts / P | public contact fields; tel/mailto; no personal data |

## 3.8 Media, editorial and family
| Компонент | Източник | Договор |
|---|---|---|
| ResponsiveImage | N srcset V `mediaVariants()` | image model, sizes, loading, fetchpriority, fit, alt; width/height always known if available; hero not lazy |
| Gallery | N `.gallery` V `galleryPhotos()` H WP gallery | photos, columns 1–9, ratio default 4:3, caption, lightbox option; container limits |
| Figure / Caption | H `.wp-caption`, figcaption | media + caption + alignment; semantic figure; decorative alt only where appropriate |
| Lightbox | N `.photo-dialog` V native/parent viewer | photos + selected index; next/prev, Esc, keyboard, focus restore, counter, caption; accessible controls, no iframe bridge |
| VideoFacade | V `.video-open,.video-thumb,.video-play` | validated provider/id/title/thumbnail; activate after user action and consent; placeholder without external player; 16:9 |
| VideoGallery | N `.video-grid` V `.video-card` | videos[], section label, providers; separate thumbnails, no same cover for every video |
| WordPressContent | N `.article-body` V `.article-content,.special-rich` H alignment rules | sanitized HTML only; editorial scope, no raw scripts; content/wide/full |
| RichText | N/V rich text | reuse WordPressContent sanitizer/style, avoid duplicate renderer |
| Table / TableScroll | H table rules / P | caption, headers/rows or sanitized table slot; optional striped; horizontal scroll only when needed, preserve semantics |
| FavoriteButton | V `toggleFavorite()` N data-personal CSS | productionId, pressed; local-only or authenticated after audit, storage unavailable fallback |
| FavoritesList | V `saved()` | production summaries/empty/error; local IDs resolved safely, no personal info |
| FamilyProfile / LoyaltyCard / ColoringGallery | P (future; actual plugins to audit) | no implementation before confirming data, consent, access, audience and existing behavior |

Lightbox behavior: default image link works without JS; JS enhancement validates URL, opens native dialog, updates selected image/caption/counter, arrow keys and Esc; optional swipe never sole method. Focus returns to actual trigger. Video privacy: no third-party iframe before consent where required; external thumbnails may also contact provider; use approved proxy/local thumbnails or consent-aware loading. WP image links must not all become gallery triggers; distinguish media file vs ordinary link.

## 3.9 Component catalog /ui/
Private or protected/noindex. Each group has anchor navigation, token swatches, real and synthetic edge fixtures explicitly labeled, visual states, side-by-side light/dark, configurable container widths, keyboard/zoom testing, code sample and props. Keep same source component imported from src, never duplicate visual markup in showcase. Include program with two times, full hero with long title/no poster/no cover, ticket states, gallery 1–9 cols, WP floats and captions, tables, forms, FAQ, video consent, print. Show status `reference / implemented / reviewed / approved` per component. Acceptance: desktop and narrow screenshots, no overflow at 320px, accessibility checklist, build, source mapping. No claim of approval without user review.

## Допълнителен задължителен контракт: HTML portability
За всички подходящи primitives, brand, media, editorial и theatre presentation components документирай:
- canonical HTML markup, kt-* classes, data hooks, ARIA attributes и CSS tokens;
- Astro props/slots mapping и чист HTML пример със същия DOM контракт;
- минимални assets, JS initialization/cleanup, no-JS fallback и embed ограничения;
- variants/states, responsive container behavior, light/dark, keyboard и missing data.
Astro компонентите са типизирани adapters/compositions, а не единственият начин за използване на визуалния слой. Не изисквай Astro-specific DOM attributes или runtime за основната функционалност. Сървърни данни, билети, персонални действия и форми изискват реални integration contracts; статичните примери са ясно обозначени fixtures, не фалшива функционалност. /ui/ предоставя HTML copy/export и Astro usage за подходящите компоненти. Избягвай ръчно разминаващи се копия; предпочитай автоматично извличане/рендериране на примери от canonical markup или fixtures и parity tests. Виж [08](08-html-portability.md).
