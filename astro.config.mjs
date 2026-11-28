import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({ base: '/app-next', vite: { plugins: [tailwindcss()] } });
