# 01 — Архитектура и граници

**Статус:** предложение, основано на предоставения HTML/CSS/JS; live audit не е извършен. Цел: бърз, достъпен, разпознаваем институционален сайт и споделени app/family интерфейси, удобни за родители и учители. Официално име: Куклен театър – Русе.

## Слоеве
CMS (WP + ACF + Entase sync) → REST client → validation/normalization → domain services → Astro page/layout → domain components → UI primitives → tokens. Данните и бизнес правилата не се решават от CSS или компонентните шаблони. Избягвай отделни копия на компонент за всяка страница. Native server-rendered HTML първо; islands или TS модули само за нужните интеракции. Без iframe wrapper, bridge, дублирани router-и и jQuery/Elementor runtime.

```text
src/
  components/{ui,brand,navigation,sections,media,editorial}/
  components/theatre/{program,productions,tickets,news,people,audiences,family}/
  layouts/{BaseLayout,SiteLayout,AppLayout,ProductionLayout,ArticleLayout}.astro
  pages/                 # canonical routes след audit; /ui/ private/noindex
  styles/{index,tokens,themes,fonts,base,typography,wordpress-content,print,utilities}.css
  lib/wordpress/{client,schemas,normalize,queries,cache}.ts
  lib/theatre/{dates,program,productions,tickets,filters}.ts
  lib/{media,seo,security}/
  scripts/{theme,lightbox,video,favorites,navigation}.ts
  types/
public/                 # разрешени бранд ресурси, icons
fixtures/               # публични минимални примери, без лични данни
 tests/{unit,component,e2e}/
docs/
```

## Layouts и маршрути
BaseLayout: lang, head, SEO, theme initialization, skip link, landmarks, глобални стилове. SiteLayout: официално лого, институционална навигация, main/footer. AppLayout: компактна навигация, safe areas, sticky/floating mobile ribbon. ProductionLayout и ArticleLayout композират секции, не дублират глобалните рамки. Режими content/wide/full bleed. Два layout-а са предложение, не задължение за два отделни сайта. Запази публичните WordPress URL адреси (включително кирилица), canonical, redirect map и hash `#event-YYYY-MM-DD-HH-MM`, след проверка. App Next използва `/app-next/show/{id}/`, V15 `/app/програма/`, `/app/спектакли/`, `/app/новини/`, `/app/любими/`, `/app/за-родители/`; не ги приемай като бъдещи canonical адреси автоматично.

## Rendering / deployment
Начална хипотеза: статично генериране на история, творци, статии и стабилни production страници при webhook/rebuild; динамична програма и чувствителни билетни данни с кратък договорен TTL или SSR. Избери след проверка на Hostinger план, Node runtime, adapters, build hooks, cron, домейни, TLS, caching и recovery. Статичният fallback не трябва да показва стар статус като актуален. Сайтът остава използваем при недостъпен CMS; distinguish stale, empty, error, unavailable. Не кеширай персонални данни публично. Staging защитен от индексиране (noindex и по възможност контрол на достъпа), robots.txt сам не гарантира деиндексация.

## Страници и композиции
| Страница | Компоненти |
|---|---|
| Начало | WelcomeHero, FeaturedPerformance, UpcomingEvents, AudienceGrid, NewsGrid, institutional links |
| Програма | FunctionalHero, MonthPicker, PeriodFilters, SearchForm, CategoryFilters, ResultsCounter, DayGroup, EventGrid, EventCard |
| Репертоар | FunctionalHero, CategoryFilters, SeasonFilter, ProductionGrid, ProductionCard |
| Спектакъл | ProductionHero, ProductionActions, PerformanceDates, RichText, CreativeTeam, Gallery, VideoGallery, Notice |
| Новини | EditorialHero, NewsGrid, NewsCard, Pagination |
| Статия | EditorialHero/ArticleHeader, WordPressContent, Figure, Gallery, ShareActions |
| Творци, история, награди | EditorialHero, PersonCard, Timeline, AwardCard, WordPressContent |
| Родители, учители, партньори | EditorialHero, FeatureCard, FAQ, Notice, CTA, Contacts; форми само след audit |
| Моят театър | AppLayout, FavoriteButton, FavoritesList; Family features само след проверка |
| /ui/ | токени, всички компоненти, fixture състояния, responsive, themes, print |

## Безопасност и операционни правила
Публични данни чрез read-only заявки. Credentials само server environment, никога PUBLIC_* или browser bundle. Allowlist протоколи/домейни, validate JSON, sanitize HTML на сървъра, CSP след проверка на embeds, ограничени upstream timeouts. Форми: server validation, spam/rate limits, CSRF според архитектурата, privacy/consent. Не извличай лични клиентски данни за fixtures. Preview и production разделени. Deployment с rollback и проверка на WordPress unaffected.

## Уточнение: платформено независима компонентна библиотека
Следващата структура има предимство пред първоначалното предложение за местоположение на споделени стилове и интеракции. Точните build entry points се определят след Phase 0.
```text
design-system/
  css/                  # tokens, themes, base, typography, components, editorial, print
  js/                   # portable modules; TS source допустим, export като JS
  icons/
templates/
  html/                 # standalone pages
  partials/             # component HTML examples
src/
  components/           # Astro adapters / typed composition
  layouts/
  pages/
  lib/                  # data/domain/SEO
docs/
reference/              # historical starter references, not second live token source
```
CSS/JS shared package → Astro adapters, standalone HTML, WordPress embeds. Глобални base/reset само в standalone/site entry; scoped embed entry за чужд документ. Astro-only layouts, routing, data loaders и server actions остават в src/. Подробности в [08](08-html-portability.md).
