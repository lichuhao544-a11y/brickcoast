// BRICKCOAST hand-in. No build, network access or mutable inputs.
import { mkdirSync, cpSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { buildDossier } from './vendor/makefun-game.ts'

const root = fileURLToPath(new URL('.', import.meta.url))
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output'
mkdirSync(destination, {recursive: true})
for (const tree of ['game', 'screenshots']) {
  cpSync(join(root,tree), join(destination,tree), {recursive:true})
}
const bounds = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000
}
const dossier = buildDossier(destination,bounds)
writeFileSync(join(destination,'dossier.json'),dossier)
