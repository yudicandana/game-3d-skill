// Create a separate, editable project. Never merge into an existing folder.
import { mkdirSync, cpSync, readdirSync, readFileSync, writeFileSync, realpathSync } from 'node:fs'
import { dirname, resolve, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const [out, requestedTitle, ...extra] = process.argv.slice(2)
if (!out || extra.length || requestedTitle?.trim() === '') {
  throw new Error('Usage: node create.mjs <NEW_DIRECTORY> [GAME_TITLE]')
}
const base = realpathSync(fileURLToPath(new URL('../', import.meta.url)))
const target = resolve(out)
const parent = realpathSync(dirname(target))
if (parent === base || parent.startsWith(base + sep)) throw new Error('Choose a project outside the skill.')
try {
  mkdirSync(target)
} catch (e) {
  if (e.code === 'EEXIST') throw new Error('Destination already exists. Choose a new directory or edit the existing project in place.')
  throw e
}
const src = join(base, 'assets/template')
for (const file of readdirSync(src)) cpSync(join(src,file), join(target,file), { recursive: true, force: false, errorOnExist: true })
if (requestedTitle) {
  const file = join(target, 'game/config.js')
  const updated = readFileSync(file,'utf8').replace(/^export const title = .*$/m,
    () => 'export const title = ' + JSON.stringify(requestedTitle.trim()))
  writeFileSync(file, updated)
}
console.log('Project created at', target)
