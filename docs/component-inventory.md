# Компонентен инвентар — staging App и headless

Дата: 27 ноември 2026 г. Източници: staging Puppetruse App 1.6.62 `design-system/component-registry.json`, `style-contract.json`, README и текущият GitHub код. Регистърът показва налични селектори/контроли, а не автоматично одобрение за новия frontend.

| Група в staging registry | Компоненти | Текущ headless статус |
|---|---|---|
| Навигация и основи | hero, navigation, mobile-navigation, button, content, section-heading, empty-state | Има начален `ProgramHero` и layout; останалите нямат отделни преносими договори |
| Програма | category-filters, program-controls, program-date, event-card, event-actions, event-grid | Има проста картичка дата/час/заглавие и REST списък; няма потвърдени постер, бележка, филтри или действия за билети |
| Спектакли и детайл | catalog-controls, production-card, control-zone, date-slot, catalog-grid, detail-layout, team | Описани/налични в staging; не са пренесени |
| Медия и новини | news-grid, gallery, videos | Описани/налични в staging; не са пренесени |

`ProgramNotice` е допълнителен начален headless компонент и не е доказано идентичен със staging `empty-state` или `event-notice`. Контролите в `/ui/components/` за hero, event и notice управляват ограничен набор локални CSS променливи; това не е пълен еквивалент на staging style contract.

## План за пренос

1. За всеки компонент документирайте отговорност, semantic HTML, части, налични и липсващи данни, всички състояния, стилови настройки и responsive поведение. Съпоставете го с реалния staging код и визуален пример, без да копирате iframe или стар глобален JS runtime.
2. Изберете общ източник за tokens и typed design schema. Определете кои старинни настройки могат да бъдат преобразувани и кои нямат смисъл в HTML-first модела. Съблюдавайте текущото правило за 7px радиус.
3. Изграждайте компонентите по реална употреба: HTML договор и споделени стилове, Astro adapter, ясно обозначени fixtures и пример в каталога. Проверявайте контраст и валидирайте настройките; не наричайте компонент одобрен само след имплементация.
4. Добавете износ на template само след договор за пътища и asset зависимости, прогресивно подобрение, CSP, scoped embed, множество инстанции и тест за съответствие между standalone HTML и Astro.

## Неизвестни

Пълен screenshot inventory и одобрение от потребителя; кои части на App/Family са общи или различни; история и съвместимост на skins; как редакторът ще споделя и версионира стилове, а не само настройки в един браузър; права върху Akrobat и asset файловете. Не е изпълнен пълен визуален, достъпен или production одит.
