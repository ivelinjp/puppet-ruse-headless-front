# Puppetruse Headless — инструкции за Codex

## Мисия и приоритети
Създаваме експериментален независим фронтенд за Куклен театър – Русе. WordPress остава CMS и източник на редакционните данни. Официалният сайт е https://puppetruse.com/, staging CMS е https://staging1.ijpweb.eu/. Не променяй production, staging, настройки, плъгини, REST достъп или deployment без изрично разрешение. Не публикувай тайни, лични данни или административни endpoints. Не използвай автоматично старите конфигурации като актуални.

**Прочети преди работа:** `docs/01-architecture.md`, `docs/02-design-system.md`, `docs/03-components.md`, `docs/04-wordpress-data.md`, `docs/05-editorial.md`, `docs/06-quality-roadmap.md`, `docs/07-source-inventory.md`. `reference/tokens.css` е предложена начална реализация, не тестван production CSS. `reference/component-contracts.ts` е предложен модел, не установена REST схема.

## Правила за работа
- Български за обясненията, английски за имената в кода. Потребителят разбира WordPress, ACF, Elementor, CSS, HTML и частично JS/PHP; обяснявай важните избори, давай пълни файлове и точни инструкции.
- Astro + TypeScript + Tailwind като предпочитан стек. Проверявай актуалните версии и Hostinger runtime; не въвеждай React/Vue без обоснована нужда. Използвай native HTML и минимален JS, progressive enhancement, Astro slots и типизирани props.
- Референциите са App Next (семантика, responsive, теми), App V15 (бранд, компоненти, интеракции), Hello Elementor Child (редакционен HTML), Parent/reset (основи). Новите изрични изисквания имат предимство. Не копирай iframe архитектура, монолитен JS, Elementor CSS или временни preview overrides.
- Радиус за правоъгълни компоненти `0.4375rem` (7 CSS px при root 16px). Pills и действително кръгли елементи са предложени семантични изключения. Потвърди с потребителя при конфликт. Akrobat 400/800, български глифове, lang=bg-BG, rem + clamp, fluid spacing, container queries; не фиксирай root в px. Един източник за токените.
- Компонентите са основен продукт. Не пишем уникални CSS блокове за всяка страница. Първо инвентар, договори и /ui/ с реални примери, теми, responsive и всички състояния; след това страници. Не раздробявай тривиален markup в безсмислени компоненти.
- WordPress REST API и ACF в него, custom endpoints само при необходимост. Компонентите не fetch-ват директно CMS; ползват нормализирани данни. Различавай спектакъл от конкретно представление. Билетният URL и статус идват от проверени публични данни, не от догадки.
- Всеки PR: типова проверка, build, тестове на засегнатите компоненти, клавиатура, мобилен 320px, 200% текст, 400% zoom/reflow, светла/тъмна тема. Обнови документацията и /ui/. Не твърди, че тест е минал, ако не е изпълнен.

## Първа сесия — само одит
1. Провери repo, git status, налични инструменти, Novamira MCP `novamira-staging1-ijpweb` на `https://staging1.ijpweb.eu/wp-json/mcp/novamira`, Hostinger и достъпа до файловете на двата плъгина. Не записвай credentials. Не изпълнявай write инструменти.
2. Провери REST routes, CPT/taxonomies, ACF, snippets, Entase синхронизация, SEO, redirects, аналитика, cookie consent и PWA. Съпостави с историческите файлове и V15. Документирай проверени факти, липси и разминавания.
3. Представи `docs/wordpress-audit.md`, реален data model, компонентен инвентар и архитектурни решения, план и блокери. Изчакай разрешение за имплементация. Не deploy-вай автоматично.

## HTML-first и преносимост (задължително)
- Astro е потребител на общата Puppetruse Design System, не нейна зависимост. Основните компоненти имат семантичен HTML договор, споделени класове с префикс kt-, CSS токени и framework-independent поведение.
- Поддържай чисти HTML шаблони и partials за прототипи, кампании, WordPress/PHP/Elementor, widgets и PWA. Не създавай независими копия на дизайн системата. Генерирай HTML примерите от общ източник, когато е практично.
- Преносимият CSS не трябва да изисква Astro scoped атрибути, Tailwind build на приемащата платформа или клиентски framework. Предвиди готови CSS/JS assets и scoped embed вариант без глобален reset. Интеракциите използват native HTML и идемпотентно vanilla JS/TS и са съвместими с CSP.
- Прочети и `docs/08-html-portability.md` преди проектиране или промяна на компоненти. Приемането на /ui/ включва проверка на Astro и чист HTML варианти със същите ресурси.
