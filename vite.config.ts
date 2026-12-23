import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import electron from 'vite-plugin-electron/simple'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: './', // Electron loads dist/index.html over file://
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    // electron-updater is a devDependency on purpose: production builds then bundle it into main.js,
    // so the installer needs no node_modules.
    electron({ main: { entry: 'electron/main.ts' }, preload: { input: 'electron/preload.ts' } }),
  ],
})
