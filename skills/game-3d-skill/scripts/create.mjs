// Create a separate, editable project. Never merge into an existing folder.
import { mkdirSync, cpSync, readdirSync, readFileSync, writeFileSync, realpathSync } from 'node:fs'
import { dirname, resolve, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2)
const horror = args[0] === '--horror'
if (horror) args.shift()
const [out, requestedTitle, ...extra] = args
if (!out?.trim() || out.startsWith('--') || extra.length || requestedTitle?.trim() === '' ||
    (horror && requestedTitle !== undefined)) {
  throw new Error('Usage: node create.mjs <NEW_DIRECTORY> [FLIGHT_TITLE] or node create.mjs --horror <NEW_DIRECTORY>')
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
const src = join(base, 'assets', horror ? 'siaran-terakhir' : 'template')
for (const file of readdirSync(src)) {
  if (['node_modules', 'dist', '.DS_Store', 'Siaran-Terakhir.html'].includes(file)) continue
  cpSync(join(src, file), join(target, file), {
    recursive: true, force: false, errorOnExist: true,
    filter: path => !path.endsWith('.DS_Store') && !(path.startsWith(join(src, 'qa') + sep) && path.endsWith('.jpg'))
  })
}
if (requestedTitle) {
  const file = join(target, 'game/config.js')
  const updated = readFileSync(file,'utf8').replace(/^export const title = .*$/m,
    () => 'export const title = ' + JSON.stringify(requestedTitle.trim()))
  writeFileSync(file, updated)
}
console.log('Project created at', target)
