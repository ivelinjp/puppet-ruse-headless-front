# Puppetruse Headless — Codex reference kit

Документация и спецификация на компонентната библиотека, не готов работещ Astro сайт. Копирай съдържанието в корена на празното GitHub хранилище (или в отделна branch, ако вече има код). Не презаписвай съществуващи AGENTS.md без съгласуване.

**Начален prompt за Codex:**
> Прочети AGENTS.md и всички документи в docs/. Използвай reference/ като предложени технически контракти. Проучи приложените оригинални референции и наличния MCP/REST/Hostinger достъп. Изпълни само фаза 0 (read-only audit), предложи промени и покажи блокерите. Компонентната библиотека и /ui/ са основен приоритет; не започвай масово изграждане на страници и не променяй WordPress или deployment без разрешение.

| Файл | Предназначение |
|---|---|
| AGENTS.md | постоянни инструкции за Codex |
| docs/01-architecture.md | системна архитектура и layouts |
| docs/02-design-system.md | токени, responsive, бранд и CSS |
| docs/03-components.md | подробен каталог, props, variants, states и приемане |
| docs/04-wordpress-data.md | наблюдавани V15 REST/ACF контракти и audit |
| docs/05-editorial.md | WordPress compatibility, reset, print |
| docs/06-quality-roadmap.md | тестова матрица и фази |
| docs/07-source-inventory.md | произход и конфликти |
| reference/tokens.css | начален CSS за light/dark, fluid type и 7px radius |
| reference/component-contracts.ts | предложени TS модели |

Не са включени шрифтове, тайни, сурови WP exports или лични данни. Предостави на Codex оригиналните материали отделно в локална reference директория извън публичния repository. Прегледай live audit преди имплементация. Компонентите са специфицирани, но не са създадени като работещи Astro файлове. CSS и TS са стартови референции, а не резултат от изпълнени браузърни тестове.

## HTML-first библиотека
Astro остава предпочитаният стек за сайта. Общите HTML/CSS/JS компоненти ще се използват и самостоятелно, в WordPress и други интерфейси. Виж [08 — HTML portability](docs/08-html-portability.md) за структура, exports и критерии. Това е спецификация, а не вече наличен HTML пакет.
