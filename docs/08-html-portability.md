# 08 — HTML-first / Platform-independent Design System

## Цел и приоритет
Astro + TypeScript + Tailwind е предпочитаната технология за headless сайта, но не е задължителна зависимост на визуалната библиотека. Изграждаме HTML-first компоненти, които могат да се използват в чист HTML, Astro, WordPress PHP templates, shortcodes, Elementor HTML widgets, microsites, интерактивни образователни материали и App/PWA. Не изграждаме втори паралелен UI kit. Тази спецификация има предимство при конфликт с по-ранните предложения за Astro-only scoped styles и директории.

## Граници
| Layer | Отговорност |
|---|---|
| HTML contract | семантика, класове kt-*, data hooks, ARIA, slots/regions |
| Shared CSS | tokens, themes, typography, component variants, content, print |
| Shared JS | theme, dialog/lightbox, gallery, video facade, disclosure, enhancement |
| Astro | typed props, composition, route/layout, SSR/SSG, integration |
| WordPress/domain | authoritative content, validation, Entase rules, auth, persistence |
| Tailwind | build-time utilities/composition; готов CSS, без compiler при потребителя |

Основните компоненти не зависят от Astro-generated scope attributes или React/Vue runtime. Astro-specific scoped styles са допустими за уникални page/layout compositions. Статичното HTML не може само да осигури SSR, server actions, auth, live ticket availability или актуално CMS съдържание; обозначавай зависимости и fixtures.

## Предложена структура
```text
design-system/
  css/{tokens,themes,fonts,base,typography,components,wordpress-content,print}.css
  js/{theme,dialog,lightbox,gallery,video,filters}.ts
  icons/
templates/
  html/{homepage,programme,production,article,parents}.html
  partials/{button,event-card,production-card,news-card,hero,navigation}.html
src/
  components/
  layouts/
  pages/ui/
  lib/
docs/
reference/
```
Имената са предложения. След audit избери build tooling и canonical source. Не копирай reference/tokens.css като втори независим runtime източник. Не въвеждай custom elements или Shadow DOM по подразбиране; само при доказана полза.

## Component contract
Всеки преносим компонент има:
1. Семантичен HTML contract с класове kt-*, предвидими modifier класове и data attributes за JS.
2. Typed Astro adapter, който рендерира същия contract, приема нормализирани данни и използва slots само когато са полезни.
3. Shared CSS със семантични токени, радиус 0.4375rem, Akrobat 400/800, fluid typography, container queries и accessible states.
4. Optional JS module с документирани init/cleanup, multiple instances и idempotency; native fallback преди enhancement.
5. Pure HTML example, Astro usage, assets, variants, states, responsive tests и integration caveats.

Пример за contract (fixture, не действителен билет):
```html
<article class="kt-event-card" data-component="event-card">
  <img class="kt-poster" src="./assets/demo-poster.svg" alt="" width="320" height="400">
  <div class="kt-event-content">
    <time datetime="2026-12-09T18:00:00+02:00">9 декември, 18:00 ч.</time>
    <h3>Примерен спектакъл</h3>
    <span class="kt-tag kt-tag--ice">3+ години</span>
    <span class="kt-ticket-status">Демонстрационен запис</span>
  </div>
</article>
```
Astro adapter генерира този markup от PerformanceView; реалният TicketButton използва само проверен статус и URL. Не използвай href="#" за симулация на покупка.

## Exports
Предвиди build artifacts (имена за уточняване): standalone full CSS, tokens/themes CSS, component CSS, editorial CSS, scoped embed CSS, ESM JS modules, HTML pages и partials. Ако се ползват Tailwind utilities в HTML примери, build трябва да сканира съответните източници или да осигури еквивалентен компилиран CSS. Не разчитай на CDN Tailwind. HTML примерите да са използваеми през обикновен HTTP server без Astro. ES modules и fetch може да не работят чрез file://; документирай това. Не включвай шрифтове без право за разпространение; използвай разрешени assets.

## WordPress и embeds
Standalone CSS може да съдържа reset; embed bundle не трябва да променя html/body, host headings, links, forms или общи класове извън root (например .kt-root). Scoped tokens/theme selectors, unique IDs, collision-resistant classes, предвидима specificity. Проверявай Elementor/WordPress host styles; scoped selectors не гарантират пълна изолация от host CSS. Без iframe по подразбиране. За несъвместим host документирай ограниченията и разгледай изолация само ако необходима. Външни scripts/styles следват CSP и consent; WordPress enqueue вместо случайно дублиране на assets. Не вграждай credentials.

## Каталог /ui/
За всеки подходящ компонент: визуален пример, Astro usage, copyable pure HTML, CSS classes/tokens, JS module, props/slots, variants/states, light/dark, narrow/wide containers, keyboard и missing data. Маркирай static fixtures; не показвай фиктивни ticket availability или personal data като реални. Генерирай примери от canonical render/fixtures при възможност; ако markup е дублиран, parity tests са задължителни. /ui/ остава вътрешен/noindex според основната архитектура.

## Приемане
Провери standalone pages през прост HTTP server; Astro и HTML с общи assets; 320px+, text zoom/reflow, keyboard, forced colors, reduced motion, multiple instances, JS off, dark theme, CMS rich text и scoped embed. Изпълни тестовете преди да обявиш компонента за готов. Не променяй staging/production без разрешение. Phase 0 остава read-only audit; този документ не разрешава deployment.
