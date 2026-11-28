import { readFile, mkdir, writeFile } from 'node:fs/promises';

// The HTML example uses the same tokens and component declarations as Astro.
const tokens = await readFile(new URL('../design-system/css/tokens.css', import.meta.url), 'utf8');
const site = await readFile(new URL('../design-system/css/site.css', import.meta.url), 'utf8');
const pages = await readFile(new URL('../design-system/css/site-pages.css', import.meta.url), 'utf8');
const css = site.replace('@import "tailwindcss";', '*, *::before, *::after { box-sizing: border-box; }')
  .replace('@import "./tokens.css";', tokens)
  .replaceAll("url('/assets/fonts/", "url('./fonts/") + '\n' + pages;
await mkdir(new URL('../public/assets/', import.meta.url), { recursive: true });
await writeFile(new URL('../public/assets/design-system.css', import.meta.url), css);
