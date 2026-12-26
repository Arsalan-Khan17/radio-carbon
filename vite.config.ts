import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { contentPlugin } from './build/content-plugin.ts';
import { runtimePlugin } from './build/runtime-plugin.ts';

export default defineConfig({
  // Set BASE_PATH when the site is served from a sub-path, e.g. "/radiocarbon/" on GitHub Pages.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), contentPlugin(), runtimePlugin()],
});
