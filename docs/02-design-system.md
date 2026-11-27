# 02 — Puppetruse Design System

## Източници и приоритет
Нови изрични правила > App Next (структура и теми) > V15 (бранд/визуални варианти) > Child (editorial) > Parent/reset. Токените в reference/tokens.css са предложена консолидация, не визуално одобрен build. Не смесвай бранд и семантични цветове: App Next променя `--navy` на почти бяло в dark; това не трябва да променя истинския бранд navy.

| Brand | Hex | Роля |
|---|---|---|
| Navy | #0B0049 | основен бранд, hero |
| Yellow/lemon | #FFB700 | подчертаване, hover CTA |
| Orange | #FF8C00 | основен CTA |
| Pink | #DB006C | бранд, декоративен акцент |
| Purple | #5C0079 | вторичен бранд |
| Red | #F20A1C | бранд, не автоматично error |

Light: ink #1D1942, muted #595873, paper #FFFFFF, canvas #F7F7FB, line #E5E2EE, focus #B9005B (App Next). V15 canvas #FAFAFD, line #E8E7EF, pink #DB006C, navy-soft #201662. Dark: ink #F0EDF7, heading #F6F2FC, muted #D0CADB, paper #332E47, canvas #242038, line #625B74, focus #FFADD0. Dark CTA text #20142B. Hero navy остава постоянен и в dark. Проверка на contrast за реални двойки, включително hover/focus и текст върху снимки.

| Tone | Light surface / border | Light text (proposal) |
|---|---|---|
| lemon | #FFF0C4 / #FFE099 | #755312 |
| ice | #DCF4FC / #B5E9FA | #075C73 |
| pink | #FCE0EE / #F5B4D4 | #9F004C |
| purple | #ECE0FA / #D8BFF2 | #5C0079 |
| peach | #FFE5CE / #FFC99A | #77400D |
| neutral | #F4F3F9 / #E2DFED | #595873 |

Функционалните info/warning/error/success са отделни от декоративния tone; не разчитай само на цвят. Дни: сряда #FFF0BD, четвъртък #EEE4F4, неделя #FFE3EE (App Next/V15), dark варианти #6B5124/#554068/#6D3851. ISO weekday 1–7; не nth-child. Останалите дни neutral. Текстът изписва деня.

## Типография
Akrobat Regular 400, ExtraBold 800. V15 съдържа други weights, които не са реално декларирани; не наследявай. `lang=bg-BG`, провери locl и действителните български форми, не разчитай само на font-feature-settings. Локални WOFF2 само при разрешение и валидни права; не поставяй фонтове в пакета. Fallback system-ui; font-display: swap; preload само необходимите. Root 100%, без 62.5% и без фиксиран px. `font-synthesis: none` само след проверка на bold/italic fallback, за да не изгубим смисъла на emphasis. CSS токените са визуална скала, не замяна на семантичната йерархия.

| Token | 375px | 1440px | line-height |
|---|---:|---:|---:|
| Display | 48 | 74 | 1.1 |
| H1 | 32 | 41.6 | 1.2 |
| H2 | 28 | 35.2 | 1.2 |
| H3 | 24 | 28.8 | 1.2 |
| H4 | 20.8 | 25.6 | 1.2 |
| Body | 18 | 20 | 1.55 |
| Small | 14 | 16 | 1.45 |
| Caption | 12 | 14 | 1.5 |

Размерите са px еквиваленти при root 16px, clamp с rem и vw, не само vw. H5/H6: предложени body bold/small bold. Статии 1.7 line-height, ограничение 65–72ch (тествай Akrobat). `text-wrap: balance` за кратки заглавия, `pretty` при подходящ browser support; `hyphens:auto` само при работещ bg речник, `overflow-wrap:break-word` за текст; anywhere за URL/аварийно преливане, не `word-break:break-all`. Без изкуствени line breaks или изрязване на важни заглавия. Тестове на 200% текст и 400% zoom.

## Геометрия / responsive
7px радиус = .4375rem при root 16; правоъгълни карти, бутони, панели, изображения, modal, input, nav. Pills fully rounded и кръгли аватари/икони са предложени семантични изключения; декоративните линии могат да са квадратни. Spacing 4/8/12/16/24/32/48/64/96/128 px equivalents. Контейнери 75rem wide, 50rem editorial, 70.5rem app, reading 65–72ch. Gutter clamp(1rem, комбинация rem+vw, 2.25rem). min-block-size вместо fixed height; цели 2.75rem и минимум 44 CSS px при приложимите контроли. rem/em за размери, fr/% за layout, ch за reading, cqi за локални размери, dvh/svh за viewport, px за рамки. App Next 420/640/760/850px и V15 360/400/640/760/870/1080px са исторически референции, не догма. Използвай container queries за cards и локални grids, media queries за shell/nav. Тест 320px. Не прикривай overflow с глобален clip.

## Бранд и ефекти
Шахматен кант от V15 (conic-gradient, tile 16px, лента 7px), жълто underline 58x4px, eyebrow sun dot с halo, геометрични кръгове, feature stamp. Опционални, умерени. Primary orange → yellow hover, navy solid → navy-soft, secondary outline, inverse outline, soft, text, icon. Soft shadow от App Next/V15, elevated shadow и floating nav. Glass mobile ribbon rgba(255,255,255,.95), blur 18px, плътен fallback и dark вариант. Motion 150–200ms; transform/opacity/color/shadow само при нужда, no transition:all; reduced motion, reduced transparency, forced colors. Focus: семантичен токен, видим на всички фонове; inverse ring yellow. Layering малки предвидими z индекси; native dialog top layer.

## CSS организация
Tailwind 4 е предпочитан, провери реалната версия. Един reset (Preflight + минимални overrides), не Hello reset върху Preflight. Декларирай cascade layers в index: theme, base, content, components, utilities; компонентните стилове изрично в components ако utilities трябва да ги надделяват. Не забравяй, че unlayered CSS има предимство над нормалните layered декларации. @import преди обикновени правила; провери build order. Tailwind theme mappings към --kt-* (при v4 @theme inline когато е необходимо); не дублирай стойности. Scoped CSS за конкретен компонент, global за tokens/base и динамичния WordPress HTML. CSS logical properties. Print отделно.

## Преносими стилове
Основните компоненти използват семантични класове kt-* и споделени CSS файлове. Не разчитай на Astro-generated scope attributes за тях. Scoped CSS е допустим за Astro-only композиции. Tailwind остава build инструмент; standalone HTML получава компилирани assets. Поддържай пълен standalone stylesheet и отделен scoped embed stylesheet без глобален reset; темите и токените трябва да работят и върху embed root. Един източник на токени; reference/tokens.css е стартова референция, не паралелна production система. Виж [08](08-html-portability.md).
