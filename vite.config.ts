/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { forexCalendarDev } from './vite/forexCalendar.ts'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  // forexCalendarDev serves /forex-calendar.json to the forex page in dev.
  plugins: [react(), forexCalendarDev()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: ['workspace'],
  },
  build: {
    // The production build is the content of the GitHub Pages site
    // (https://paulocesar.github.io), a sibling git repository.
    outDir: '../paulocesar.github.io',
    // outDir is outside the project root, so emptying it must be explicit.
    // Vite keeps the .git folder when emptying.
    emptyOutDir: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
