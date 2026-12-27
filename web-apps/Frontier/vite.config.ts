import { copyFileSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defineConfig } from 'vite'

const routes = ['about', 'notice', 'schedule', 'archive', 'gallery', 'rules', 'members', 'board', 'finance', 'admin']
let outputDir: string
export default defineConfig({
  base: '/Frontier/',
  plugins: [{
    name: 'frontier-static-routes',
    configResolved(config) {
      outputDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const entry = join(outputDir, 'index.html')
      for (const route of routes) {
        const directory = join(outputDir, route)
        mkdirSync(directory, { recursive: true })
        copyFileSync(entry, join(directory, 'index.html'))
      }
      copyFileSync(entry, join(outputDir, '404.html'))
    },
  }],
})
