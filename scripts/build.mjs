/**
 * dsh-plugin-manager — cross-platform build (node, no bash needed).
 * Steps:
 *   1. Ensure @deepseek-ai/* type deps resolve (paths mapping in tsconfig).
 *   2. typecheck host (tsconfig.json) + client (tsconfig.client.json).
 *   3. compile host src -> lib (tsc).
 *   4. bundle client src/client -> lib/client.js (tsdown).
 * Usage: node scripts/build.mjs
 */
import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const bin = (name) => join(ROOT, 'node_modules', '.bin', name + (process.platform === 'win32' ? '.cmd' : ''))
const run = (cmd, label) => {
  console.log('=== ' + label + ' ===')
  execSync(cmd, { stdio: 'inherit', cwd: ROOT })
}

function ensureBins() {
  for (const b of ['tsc', 'tsdown']) {
    if (!existsSync(bin(b))) {
      // try global passthrough
      try { execSync(b + ' --version', { stdio: 'ignore' }) } catch {
        console.error(`build: missing ${b}. Run: npm install -D typescript tsdown`)
        process.exit(1)
      }
    }
  }
}

ensureBins()
// typecheck
run(`${bin('tsc')} -p tsconfig.json --noEmit`, 'typecheck host')
if (existsSync(join(ROOT, 'src/client'))) run(`${bin('tsc')} -p tsconfig.client.json --noEmit`, 'typecheck client')
// compile host
run(`${bin('tsc')} -p tsconfig.json`, 'compile host -> lib')
// bundle client (only if tsdown config exists)
if (existsSync(join(ROOT, 'tsdown.config.ts'))) run(`${bin('tsdown')}`, 'bundle client -> lib/client.js')
console.log('=== build complete ===')
