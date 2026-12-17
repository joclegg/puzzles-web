import { defineConfig, mergeConfig } from 'vite'

import base from './vite.config.ts'

export default mergeConfig(
  base,
  defineConfig({
    base: './',
    publicDir: false,
    build: {
      outDir: 'dist-mines-lab',
      rolldownOptions: { input: 'mines-lab.html' },
    },
  }),
)
