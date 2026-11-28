# App-next · staging preview

Публикувано на 28.11.2026 г. от `7a0db20e3805eba02e57208749af326f3536cfaa`.

- [Кандидат за преглед](https://staging1.ijpweb.eu/app-next/preview/)
- [Досегашна staging версия](https://staging1.ijpweb.eu/app-next/)

Preview съдържа 24 Astro маршрута и 43 файла. Използва отделни адреси за ресурси, отделен PWA обхват и съществуващия staging PHP dispatcher. Така публичният маршрут запазва `X-Robots-Tag: noindex, nofollow`. Файловете са проверени по SHA-256 при публикацията. Временният ZIP е премахнат след публикуване на пълната директория. SHA-256 на качения ZIP е `359d184f33bc647b46bd36131eb8ba899e7ef2c2ac46bfaa53c79ef6c9bc53ab`.

```bash
node scripts/prepare-akrobat.mjs /path/to/staging-snapshot/dist/assets/fonts
npm run build -- --base /app-next/preview/
```

За preview в генерирания `dist/manifest.webmanifest` се пренасят `id`, `scope`, `start_url` и адресите на иконите под `/app-next/preview/`. Worker-ът определя обхвата си от регистрацията. В локален Chromium build-ът мина проверките на маршрутите, темите и Akrobat, офлайн fallback и отделните билетни часове с фикстури.

Preview е публикуван в нова поддиректория на staging dispatcher-а. Основният `/app-next/` продължава да сочи към предишната сборка. За връщане може да се скрие само директорията `preview`, след проверка на активната версия. Основната версия не зависи от preview.

Публичната WordPress извадка все още няма Entase статус и ID. В preview това води до безопасно състояние без онлайн CTA, когато нужните данни липсват. За прехвърляне на preview към основния маршрут остава проверката на публичния билетен договор и свежестта му.

При публичната проверка всички 43 файла върнаха очакваните байтове и HTTP noindex. В Chromium при 390 px програмата показа 11 реални карти и 0 онлайн бутона от текущия REST отговор. Началният HTML на основния `/app-next/` съвпадна по SHA-256 с базовата линия.
